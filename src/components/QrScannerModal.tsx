import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  X,
  Camera,
  Check,
  History,
  Volume2,
  VolumeX,
  Trash2,
  Download,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  Search,
  Box,
} from 'lucide-react';
import jsQR from 'jsqr';
import { validateGiai } from '../lib/gs1';

export interface VaultAssetSummary {
  id: string;
  giai: string;
  metal?: string;
  weight?: string | number;
  status?: string;
  spec?: string;
  depot?: string;
}

type VerificationKind =
  | 'MATCHED'
  | 'MATCHED_STATUS_WARNING'
  | 'UNREGISTERED'
  | 'FORMAT_ERROR';

interface VerificationResult {
  code: string;
  kind: VerificationKind;
  headline: string;
  detail: string;
  matchedAsset?: VaultAssetSummary;
  partialMatches: VaultAssetSummary[];
  formatHints: string[];
}

interface ScannedHistoryItem {
  code: string;
  timestamp: string;
  isoTimestamp?: string;
  verificationKind: VerificationKind;
  matchedAssetId?: string;
  assetStatus?: string;
}

interface QrScannerModalProps {
  onScan: (result: string, keepOpen?: boolean) => void;
  onClose: () => void;
  vaultAssets?: VaultAssetSummary[];
}

const DISCREPANCY_STATUS_KEYWORDS = [
  'PENDING',
  'NON_COMPLIANT',
  'DISCREPANCY',
  'SUSPENDED',
  'BLOCKED',
  'FAIL',
  'FROZEN',
  'REVOKED',
  'ALERT',
  'WARN',
];

function verifyScannedGiai(rawCode: string, assets: VaultAssetSummary[]): VerificationResult {
  const code = rawCode.trim();
  const normalized = code.toLowerCase();

  const exactMatch = assets.find(
    (asset) => typeof asset.giai === 'string' && asset.giai.trim().toLowerCase() === normalized
  );

  if (exactMatch) {
    const upperStatus = (exactMatch.status || 'UNKNOWN').toUpperCase();
    const hasStatusDiscrepancy = DISCREPANCY_STATUS_KEYWORDS.some((kw) =>
      upperStatus.includes(kw)
    );

    if (hasStatusDiscrepancy) {
      return {
        code,
        kind: 'MATCHED_STATUS_WARNING',
        headline: 'Matched Asset — Status Discrepancy',
        detail: `Asset ${exactMatch.id} matches this GIAI, but vault custody status is ${upperStatus}. Review before confirming.`,
        matchedAsset: exactMatch,
        partialMatches: [],
        formatHints: [],
      };
    }

    return {
      code,
      kind: 'MATCHED',
      headline: 'Vault Asset Verified',
      detail: `Exact GIAI match found in active vault custody ledger (${exactMatch.id}).`,
      matchedAsset: exactMatch,
      partialMatches: [],
      formatHints: [],
    };
  }

  const partialMatches = assets.filter((asset) => {
    const assetGiai = (asset.giai || '').toLowerCase();
    const assetId = (asset.id || '').toLowerCase();
    const refPart = normalized.includes('.') ? normalized.split('.').slice(1).join('.') : normalized;
    return (
      (refPart.length >= 3 && (assetGiai.includes(refPart) || assetId.includes(refPart))) ||
      (assetId.length >= 3 && normalized.includes(assetId))
    );
  }).slice(0, 3);

  const gs1Validation = validateGiai(code);
  const isStructuralGiai = /^urn:epc:id:giai:[0-9]{6,12}\.[A-Za-z0-9._-]+$/i.test(code);

  if (isStructuralGiai || gs1Validation.isValid) {
    return {
      code,
      kind: 'UNREGISTERED',
      headline: 'Potential Discrepancy — Unregistered GIAI',
      detail:
        partialMatches.length > 0
          ? `Valid GIAI structure, but no exact vault record matches. Found ${partialMatches.length} similar asset reference(s).`
          : 'Valid GIAI structure, but this identifier is not registered in the current vault custody inventory.',
      partialMatches,
      formatHints: gs1Validation.errors,
    };
  }

  return {
    code,
    kind: 'FORMAT_ERROR',
    headline: 'Discrepancy — Invalid GIAI Format',
    detail:
      gs1Validation.errors[0] ||
      'Scanned payload does not conform to GS1 GIAI format (urn:epc:id:giai:<prefix>.<ref>).',
    partialMatches,
    formatHints: gs1Validation.errors,
  };
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  onScan,
  onClose,
  vaultAssets = [],
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Continuous & history states
  const [isContinuous, setIsContinuous] = useState<boolean>(false);
  const [scannedHistory, setScannedHistory] = useState<ScannedHistoryItem[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [flashFeedback, setFlashFeedback] = useState<boolean>(false);

  // Pre-confirmation verification state
  const [pendingScan, setPendingScan] = useState<VerificationResult | null>(null);
  const [lastContinuousCheck, setLastContinuousCheck] = useState<VerificationResult | null>(null);
  const [manualInput, setManualInput] = useState<string>('');

  // Refs synced so rAF loop always reads latest state without restarting camera
  const isContinuousRef = useRef<boolean>(isContinuous);
  const pendingScanRef = useRef<VerificationResult | null>(pendingScan);
  const vaultAssetsRef = useRef<VaultAssetSummary[]>(vaultAssets);
  const lastScannedCodeRef = useRef<string | null>(null);
  const lastScannedTimeRef = useRef<number>(0);

  useEffect(() => {
    isContinuousRef.current = isContinuous;
  }, [isContinuous]);

  useEffect(() => {
    pendingScanRef.current = pendingScan;
  }, [pendingScan]);

  useEffect(() => {
    vaultAssetsRef.current = vaultAssets;
  }, [vaultAssets]);

  const liveManualCheck = useMemo(() => {
    if (!manualInput.trim()) return null;
    return verifyScannedGiai(manualInput, vaultAssets);
  }, [manualInput, vaultAssets]);

  const playBeep = (isWarning = false) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = isWarning ? 'triangle' : 'sine';
      oscillator.frequency.value = isWarning ? 520 : 880;
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);

      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.14);

      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 170);
    } catch (e) {
      console.error('Audio beep failed:', e);
    }
  };

  const recordHistoryItem = (verification: VerificationResult) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const isoTimestamp = new Date().toISOString();
    setScannedHistory((prev) => [
      {
        code: verification.code,
        timestamp,
        isoTimestamp,
        verificationKind: verification.kind,
        matchedAssetId: verification.matchedAsset?.id,
        assetStatus: verification.matchedAsset?.status,
      },
      ...prev,
    ]);
  };

  const processDetectedCode = (codeValue: string) => {
    const verification = verifyScannedGiai(codeValue, vaultAssetsRef.current);
    const hasDiscrepancy = verification.kind !== 'MATCHED';
    playBeep(hasDiscrepancy);
    setFlashFeedback(true);
    setTimeout(() => setFlashFeedback(false), 200);

    if (isContinuousRef.current) {
      setLastContinuousCheck(verification);
      recordHistoryItem(verification);
      onScan(verification.code, true);
    } else {
      setPendingScan(verification);
    }
  };

  useEffect(() => {
    let active = true;
    let localStream: MediaStream | null = null;
    let rafId = 0;

    const scan = () => {
      if (!active) return;

      if (!videoRef.current || !canvasRef.current || pendingScanRef.current) {
        rafId = requestAnimationFrame(scan);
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

        if (code && code.data) {
          const now = Date.now();
          const codeValue = code.data.trim();
          const isSameCode = lastScannedCodeRef.current === codeValue;
          const isCooldownActive = now - lastScannedTimeRef.current < 3000;

          if (!isSameCode || !isCooldownActive) {
            lastScannedCodeRef.current = codeValue;
            lastScannedTimeRef.current = now;
            processDetectedCode(codeValue);
          }
        }
      }

      rafId = requestAnimationFrame(scan);
    };

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        localStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((e) => console.error('Video play failed:', e));
          rafId = requestAnimationFrame(scan);
        }
      } catch {
        if (active) {
          setError('Camera access denied or unavailable. Use manual GIAI verification below.');
        }
      }
    }

    startCamera();

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleConfirmPendingScan = () => {
    if (!pendingScan) return;
    recordHistoryItem(pendingScan);
    onScan(pendingScan.code, false);
    setPendingScan(null);
    onClose();
  };

  const handleDiscardPendingScan = () => {
    setPendingScan(null);
    lastScannedCodeRef.current = null;
    lastScannedTimeRef.current = 0;
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualInput.trim();
    if (!trimmed) return;
    processDetectedCode(trimmed);
    if (isContinuous) {
      setManualInput('');
    }
  };

  const forceReset = () => {
    lastScannedCodeRef.current = null;
    lastScannedTimeRef.current = 0;
    setPendingScan(null);
    setFlashFeedback(true);
    setTimeout(() => setFlashFeedback(false), 200);
  };

  const exportToJson = () => {
    if (scannedHistory.length === 0) return;
    const exportData = {
      exportedAt: new Date().toISOString(),
      scanCount: scannedHistory.length,
      scans: scannedHistory.map((item) => ({
        giai: item.code,
        verificationStatus: item.verificationKind,
        matchedAssetId: item.matchedAssetId || null,
        assetStatus: item.assetStatus || null,
        timestamp: item.timestamp,
        isoTimestamp: item.isoTimestamp || new Date().toISOString(),
      })),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `giai_scan_session_${new Date().toISOString().split('T')[0]}.json`
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCsv = () => {
    if (scannedHistory.length === 0) return;
    const headers = ['Code/GIAI', 'VerificationStatus', 'MatchedAssetId', 'Timestamp'];
    const rows = scannedHistory.map((item) => [
      `"${item.code.replace(/"/g, '""')}"`,
      `"${item.verificationKind}"`,
      `"${(item.matchedAssetId || '').replace(/"/g, '""')}"`,
      `"${item.timestamp.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `scanned_assets_${new Date().toISOString().split('T')[0]}.csv`
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearHistory = () => {
    setScannedHistory([]);
    setLastContinuousCheck(null);
    lastScannedCodeRef.current = null;
    lastScannedTimeRef.current = 0;
  };

  const activeVerification = pendingScan || (isContinuous ? lastContinuousCheck : liveManualCheck);

  const renderVerificationCard = (verification: VerificationResult, requireConfirmation: boolean) => {
    const isMatched = verification.kind === 'MATCHED';
    const isWarning =
      verification.kind === 'MATCHED_STATUS_WARNING' || verification.kind === 'UNREGISTERED';

    const containerTheme = isMatched
      ? 'bg-emerald-950/35 border-emerald-500/40'
      : isWarning
      ? 'bg-amber-950/35 border-amber-500/40'
      : 'bg-rose-950/35 border-rose-500/40';

    const badgeTheme = isMatched
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      : isWarning
      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      : 'bg-rose-500/20 text-rose-300 border-rose-500/40';

    const IconComponent = isMatched
      ? ShieldCheck
      : isWarning
      ? AlertTriangle
      : XCircle;

    const iconColor = isMatched
      ? 'text-emerald-400'
      : isWarning
      ? 'text-amber-400'
      : 'text-rose-400';

    return (
      <div className={`p-3.5 border-b border-slate-800 ${containerTheme} transition-all`}>
        <div className="flex items-start gap-2.5">
          <div className={`p-1.5 rounded-lg bg-slate-950/60 border border-slate-800 ${iconColor} flex-shrink-0`}>
            <IconComponent size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${badgeTheme}`}>
                {verification.headline}
              </span>
              {verification.matchedAsset && (
                <span className="text-[10px] font-mono text-slate-300 flex items-center gap-1">
                  <Box size={11} className={iconColor} />
                  {verification.matchedAsset.id}
                </span>
              )}
            </div>

            <p className="font-mono text-[11px] text-slate-100 mt-1.5 break-all bg-slate-950/70 px-2 py-1 rounded border border-slate-800/80">
              {verification.code}
            </p>
            <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">
              {verification.detail}
            </p>

            {verification.matchedAsset && (
              <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10px]">
                <div className="bg-slate-950/60 border border-slate-800 rounded px-2 py-1">
                  <span className="text-slate-500 block uppercase text-[8px]">Metal / Spec</span>
                  <span className="text-slate-200 font-semibold">
                    {verification.matchedAsset.metal || 'N/A'}
                    {verification.matchedAsset.spec ? ` • ${verification.matchedAsset.spec}` : ''}
                  </span>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded px-2 py-1">
                  <span className="text-slate-500 block uppercase text-[8px]">Weight</span>
                  <span className="text-slate-200 font-semibold">
                    {verification.matchedAsset.weight ?? 'N/A'}
                  </span>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded px-2 py-1">
                  <span className="text-slate-500 block uppercase text-[8px]">Custody Status</span>
                  <span className={`font-bold ${isMatched ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {verification.matchedAsset.status || 'UNKNOWN'}
                  </span>
                </div>
              </div>
            )}

            {verification.partialMatches.length > 0 && (
              <div className="mt-2 bg-slate-950/60 border border-slate-800 rounded p-2">
                <span className="text-[9px] uppercase tracking-wider text-amber-400 font-bold block mb-1">
                  Closest Registered Vault Asset(s)
                </span>
                <div className="space-y-1">
                  {verification.partialMatches.map((pm) => (
                    <div key={pm.id} className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                      <span>{pm.id}</span>
                      <span className="text-slate-400 truncate max-w-[200px]">{pm.giai}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verification.kind === 'FORMAT_ERROR' && verification.formatHints.length > 0 && (
              <ul className="mt-1.5 space-y-0.5 text-[10px] text-rose-300 list-disc list-inside">
                {verification.formatHints.slice(0, 2).map((hint, idx) => (
                  <li key={idx}>{hint}</li>
                ))}
              </ul>
            )}

            {requireConfirmation && (
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleDiscardPendingScan}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors"
                >
                  Rescan
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPendingScan}
                  className={`px-3.5 py-1.5 rounded-lg text-white text-[10px] font-bold uppercase tracking-wider shadow-lg transition-all flex items-center gap-1.5 ${
                    isMatched
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                      : isWarning
                      ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                  }`}
                >
                  <Check size={13} />
                  {isMatched ? 'Confirm Verified Scan' : 'Confirm Anyway'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative w-full max-w-md shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Camera className="text-emerald-400 w-5 h-5 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Asset GS1 Scanner
              </h3>
              <p className="text-[10px] text-slate-400">
                Real-time GIAI verification against {vaultAssets.length} vault asset{vaultAssets.length === 1 ? '' : 's'}
              </p>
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          {/* Scanner Feed Wrapper */}
          <div className="relative overflow-hidden bg-black flex-shrink-0 aspect-[4/3]">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanner Target Finder Crosshairs */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div
                className={`w-56 h-56 border-2 rounded-3xl relative flex items-center justify-center transition-colors ${
                  pendingScan
                    ? pendingScan.kind === 'MATCHED'
                      ? 'border-emerald-400/70'
                      : pendingScan.kind === 'FORMAT_ERROR'
                      ? 'border-rose-400/70'
                      : 'border-amber-400/70'
                    : 'border-emerald-500/30'
                }`}
              >
                <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-emerald-400 rounded-br-xl"></div>

                {!pendingScan && (
                  <div className="w-[90%] h-[2px] bg-emerald-400 shadow-[0_0_10px_#10b981] absolute animate-bounce opacity-80"></div>
                )}
              </div>
            </div>

            {flashFeedback && (
              <div className="absolute inset-0 bg-emerald-500/20 pointer-events-none transition-opacity duration-100 animate-pulse"></div>
            )}

            {/* Controls Overlay */}
            <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center pointer-events-auto bg-slate-950/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    pendingScan
                      ? 'bg-amber-400'
                      : isContinuous
                      ? 'bg-indigo-400 animate-ping'
                      : 'bg-emerald-400 animate-pulse'
                  }`}
                ></span>
                <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">
                  {pendingScan
                    ? 'Awaiting Confirmation'
                    : isContinuous
                    ? 'Continuous Scanning'
                    : 'Single Scan Mode'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={forceReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-black text-[9px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all active:scale-95 group"
                  title="Force Reset Scanner immediately"
                >
                  <RefreshCw
                    size={12}
                    className="group-hover:rotate-180 transition-transform duration-500"
                  />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title={soundEnabled ? 'Mute beep' : 'Unmute beep'}
                >
                  {soundEnabled ? (
                    <Volume2 size={14} />
                  ) : (
                    <VolumeX size={14} className="text-slate-500" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Camera error messages */}
          {error && (
            <div className="p-3 text-rose-400 text-[11px] text-center font-semibold bg-rose-950/20 border-b border-rose-950 flex items-center justify-center gap-2">
              <AlertTriangle size={14} />
              <span>{error}</span>
            </div>
          )}

          {/* Manual / Live GIAI Verification Bar */}
          <form
            onSubmit={handleManualSubmit}
            className="p-3 bg-slate-950/60 border-b border-slate-800 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Verify GIAI manually (urn:epc:id:giai:...)"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1.5 text-[11px] font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
            <button
              type="submit"
              disabled={!manualInput.trim()}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              Verify
            </button>
          </form>

          {/* Real-Time Verification Feedback Card */}
          {activeVerification &&
            renderVerificationCard(activeVerification, Boolean(pendingScan))}

          {/* Mode Selector Panel */}
          <div className="p-3.5 bg-slate-950/30 border-b border-slate-800 flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-200">Continuous Mode</span>
              <span className="text-[9px] text-slate-500">
                Verify and log multiple barcodes without closing
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsContinuous(!isContinuous);
                setPendingScan(null);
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

          {/* Session Scanned History Panel */}
          {(isContinuous || scannedHistory.length > 0) && (
            <div className="flex-1 flex flex-col bg-slate-950/15">
              <div className="p-3 bg-slate-900/60 border-b border-slate-800 flex justify-between items-center px-4">
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <History size={13} />
                  <span className="font-bold uppercase tracking-wider text-[10px]">
                    Session Scans ({scannedHistory.length})
                  </span>
                </div>
                {scannedHistory.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={exportToJson}
                      className="px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 transition-colors flex items-center gap-1 text-[9px] uppercase font-bold cursor-pointer border border-indigo-500/30"
                      title="Download Scanned List as JSON"
                    >
                      <Download size={11} /> JSON
                    </button>
                    <button
                      type="button"
                      onClick={exportToCsv}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-[9px] uppercase font-bold cursor-pointer"
                      title="Download Scanned List as CSV"
                    >
                      <Download size={11} /> CSV
                    </button>
                    <button
                      type="button"
                      onClick={clearHistory}
                      className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                      title="Clear history"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-y-auto p-3 space-y-2 max-h-[160px] custom-scrollbar">
                {scannedHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-600">
                    <p className="text-xs">No assets scanned yet in this session</p>
                    <p className="text-[9px] text-slate-700 mt-0.5">
                      Align a QR code within the frame above or enter a GIAI
                    </p>
                  </div>
                ) : (
                  scannedHistory.map((item, idx) => {
                    const isExact = item.verificationKind === 'MATCHED';
                    const isWarn =
                      item.verificationKind === 'MATCHED_STATUS_WARNING' ||
                      item.verificationKind === 'UNREGISTERED';

                    return (
                      <div
                        key={idx}
                        className="flex justify-between items-center bg-slate-800/40 border border-slate-800/80 rounded-lg p-2 animate-slide-in"
                      >
                        <div className="flex items-center gap-2 overflow-hidden mr-2">
                          <div
                            className={`p-1 rounded-md flex-shrink-0 ${
                              isExact
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : isWarn
                                ? 'bg-amber-500/10 text-amber-400'
                                : 'bg-rose-500/10 text-rose-400'
                            }`}
                          >
                            {isExact ? (
                              <Check size={11} />
                            ) : isWarn ? (
                              <AlertTriangle size={11} />
                            ) : (
                              <XCircle size={11} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div
                              className="font-mono text-[10px] text-slate-300 truncate tracking-wide"
                              title={item.code}
                            >
                              {item.code}
                            </div>
                            <div className="text-[9px] text-slate-500">
                              {item.matchedAssetId
                                ? `${item.matchedAssetId} (${item.assetStatus || 'VERIFIED'})`
                                : item.verificationKind === 'UNREGISTERED'
                                ? 'Unregistered GIAI'
                                : 'Format Discrepancy'}
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono flex-shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {isContinuous && (
          <div className="p-3.5 border-t border-slate-800 bg-slate-950/40 flex justify-end">
            <button
              type="button"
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
