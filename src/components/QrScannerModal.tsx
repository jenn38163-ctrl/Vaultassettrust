import React, { useRef, useEffect, useState } from 'react';
import { X, Camera, Check, History, Volume2, VolumeX, Trash2, Download, RefreshCw } from 'lucide-react';
import jsQR from 'jsqr';

interface QrScannerModalProps {
  onScan: (result: string, keepOpen?: boolean) => void;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Continuous mode states
  const [isContinuous, setIsContinuous] = useState<boolean>(false);
  const [scannedHistory, setScannedHistory] = useState<Array<{ code: string; timestamp: string }>>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [flashFeedback, setFlashFeedback] = useState<boolean>(false);

  // Cooldown refs to prevent rapid double-scans of the same code
  const lastScannedCodeRef = useRef<string | null>(null);
  const lastScannedTimeRef = useRef<number>(0);

  useEffect(() => {
    let active = true;
    let localStream: MediaStream | null = null;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        localStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(e => console.error("Video play failed:", e));
          requestAnimationFrame(scan);
        }
      } catch (err) {
        if (active) {
          setError('Camera access denied or unavailable.');
        }
      }
    }
    startCamera();

    return () => {
      active = false;
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.value = 880; // Crisp high-pitch beep
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // Gentle volume
      
      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.12);
      
      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 150);
    } catch (e) {
      console.error("Audio beep failed:", e);
    }
  };

  const scan = () => {
    if (!videoRef.current || !canvasRef.current) {
      requestAnimationFrame(scan);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        const now = Date.now();
        const codeValue = code.data;

        // In continuous mode, implement a 2-second cooldown for the same code to prevent duplicate scan storms
        if (isContinuous) {
          const isSameCode = lastScannedCodeRef.current === codeValue;
          const isCooldownActive = now - lastScannedTimeRef.current < 3000;

          if (!isSameCode || !isCooldownActive) {
            lastScannedCodeRef.current = codeValue;
            lastScannedTimeRef.current = now;

            // Trigger success feedback
            playBeep();
            setFlashFeedback(true);
            setTimeout(() => setFlashFeedback(false), 200);

            // Add to session history
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setScannedHistory(prev => [{ code: codeValue, timestamp }, ...prev]);

            // Notify parent, but tell it to keep open
            onScan(codeValue, true);
          }
        } else {
          // Single-scan mode: play feedback beep, notify parent, and close modal
          playBeep();
          onScan(codeValue, false);
          onClose();
          return;
        }
      }
    }
    requestAnimationFrame(scan);
  };

  const forceReset = () => {
    lastScannedCodeRef.current = null;
    lastScannedTimeRef.current = 0;
    // Trigger visual feedback to confirm reset
    setFlashFeedback(true);
    setTimeout(() => setFlashFeedback(false), 200);
  };

  const exportToCsv = () => {
    if (scannedHistory.length === 0) return;
    const headers = ['Code/GIAI', 'Timestamp'];
    const rows = scannedHistory.map(item => [
      `"${item.code.replace(/"/g, '""')}"`,
      `"${item.timestamp.replace(/"/g, '""')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `scanned_assets_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearHistory = () => {
    setScannedHistory([]);
    lastScannedCodeRef.current = null;
    lastScannedTimeRef.current = 0;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Camera className="text-emerald-400 w-5 h-5 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Asset GS1 Scanner</h3>
              <p className="text-[10px] text-slate-400">Scan physical QR / GIAI barcodes</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
            title="Close scanner"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scanner Feed Wrapper */}
        <div className="relative overflow-hidden bg-black flex-shrink-0 aspect-square">
          <video 
            ref={videoRef} 
            className="w-full h-full object-cover" 
            playsInline 
            muted 
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Scanner Target Finder Crosshairs */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-emerald-500/30 rounded-3xl relative flex items-center justify-center">
              {/* Corner Brackets */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl"></div>
              
              {/* Laser line effect */}
              <div className="w-[90%] h-[2px] bg-emerald-400 shadow-[0_0_10px_#10b981] absolute animate-bounce opacity-80"></div>
            </div>
          </div>

          {/* Flash Feedback Layer */}
          {flashFeedback && (
            <div className="absolute inset-0 bg-emerald-500/20 pointer-events-none transition-opacity duration-100 animate-pulse"></div>
          )}

          {/* Controls Overlay (Mute & Mode Indicators) */}
          <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center pointer-events-auto bg-slate-950/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800/80">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isContinuous ? 'bg-indigo-400 animate-ping' : 'bg-emerald-400 animate-pulse'}`}></span>
              <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">
                {isContinuous ? 'Continuous Scanning Active' : 'Single Scan Mode'}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={forceReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-black text-[9px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all active:scale-95 group"
                title="Force Reset Scanner immediately"
              >
                <RefreshCw size={12} className="group-hover:rotate-180 transition-transform duration-500" />
                Force Reset
              </button>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title={soundEnabled ? "Mute beep" : "Unmute beep"}
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} className="text-slate-500" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mode Selector Panel */}
        <div className="p-4 bg-slate-950/30 border-b border-slate-800 flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-200">Continuous Mode</span>
            <span className="text-[9px] text-slate-500">Scan multiple barcodes without closing</span>
          </div>
          <button
            onClick={() => {
              setIsContinuous(!isContinuous);
              clearHistory();
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
              isContinuous ? 'bg-indigo-600' : 'bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isContinuous ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Camera error messages */}
        {error && (
          <div className="p-4 text-rose-500 text-xs text-center font-semibold bg-rose-950/20 border-b border-rose-950 flex items-center justify-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Session Scanned History Panel */}
        {isContinuous && (
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/15">
            <div className="p-3 bg-slate-900/60 border-b border-slate-800 flex justify-between items-center px-4">
              <div className="flex items-center gap-2 text-slate-400 text-xs">
                <History size={13} />
                <span className="font-bold uppercase tracking-wider text-[10px]">Session Scans ({scannedHistory.length})</span>
              </div>
              {scannedHistory.length > 0 && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={exportToCsv}
                    className="text-slate-500 hover:text-indigo-400 transition-colors flex items-center gap-1 text-[9px] uppercase font-bold cursor-pointer"
                    title="Download Scanned List"
                  >
                    <Download size={11} /> Download Scanned List
                  </button>
                  <button 
                    onClick={clearHistory}
                    className="text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-1 text-[9px] uppercase font-bold cursor-pointer"
                    title="Clear history"
                  >
                    <Trash2 size={11} /> Clear
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[160px] custom-scrollbar">
              {scannedHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-600">
                  <p className="text-xs">No assets scanned yet in this session</p>
                  <p className="text-[9px] text-slate-700 mt-0.5">Align a QR code within the frame above</p>
                </div>
              ) : (
                scannedHistory.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="flex justify-between items-center bg-slate-800/40 border border-slate-800/80 rounded-lg p-2 animate-slide-in"
                  >
                    <div className="flex items-center gap-2 overflow-hidden mr-2">
                      <div className="bg-emerald-500/10 text-emerald-400 p-1 rounded-md flex-shrink-0">
                        <Check size={11} />
                      </div>
                      <span className="font-mono text-[10px] text-slate-300 truncate tracking-wide" title={item.code}>
                        {item.code}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">{item.timestamp}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {isContinuous && (
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg transition-all flex items-center gap-2 uppercase tracking-wider"
            >
              <Check size={14} /> Done ({scannedHistory.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
