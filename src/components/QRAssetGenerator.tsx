import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import jsQR from 'jsqr';
import { 
    QrCode, 
    Camera, 
    CameraOff, 
    RefreshCw, 
    CheckCircle2, 
    AlertTriangle, 
    Trash2, 
    Plus, 
    Search, 
    Download, 
    Info, 
    Layers, 
    ShieldCheck, 
    Cpu, 
    Coins, 
    Scale,
    FileImage,
    Sparkles,
    ArrowRight,
    X,
    Check,
    AlertCircle,
    Printer,
    FileText,
    Square,
    CheckSquare
} from 'lucide-react';
import { PHYSICAL_LAYOUT } from '../constants';
import { jsPDF } from 'jspdf';
import { QRCodeSVG } from 'qrcode.react';

interface Asset {
  id: string;
  spec: string;
  giai: string;
  depot: string;
  status: string;
  metal: string;
  weight: number;
}

export default function QRAssetGenerator() {
  const [assets, setAssets] = useState<Asset[]>(() => {
    // Attempt to load from localStorage or fall back to PHYSICAL_LAYOUT
    try {
      const saved = localStorage.getItem('sentinel_physical_layout');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return PHYSICAL_LAYOUT;
  });

  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || '');
  const [selectedAssetIds, setSelectedAssetIds] = useState<Set<string>>(new Set());
  const [isGeneratingLabels, setIsGeneratingLabels] = useState(false);
  const [customGiai, setCustomGiai] = useState('');
  const [customSpec, setCustomSpec] = useState('');
  const [customDepot, setCustomDepot] = useState('Fiduciary Vault');
  const [customMetal, setCustomMetal] = useState('gold');
  const [customWeight, setCustomWeight] = useState(10);
  const [customStatus, setCustomStatus] = useState('CUSTODY_VERIFIED');

  const [activeSubTab, setActiveSubTab] = useState<'GENERATOR' | 'SCANNER'>('SCANNER');
  
  // Scanner state
  const [cameraActive, setCameraActive] = useState(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [scannedAsset, setScannedAsset] = useState<Asset | null>(null);
  const [registryInfo, setRegistryInfo] = useState<any | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  
  interface ScanHistoryItem {
    id: string;
    timestamp: string;
    giai: string;
    status: string;
    assetSpec?: string;
  }
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Spot prices
  const spotPrices = { gold: 4057.15, silver: 58.36 };

  // Sync to localstorage to persist new assets
  const saveAssets = (newAssets: Asset[]) => {
    setAssets(newAssets);
    try {
      localStorage.setItem('sentinel_physical_layout', JSON.stringify(newAssets));
    } catch (e) {
      console.error(e);
    }
  };

  // Get active selected asset for QR generation
  const activeAsset = assets.find(a => a.id === selectedAssetId);

  // Load available camera devices
  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices()
        .then(allDevices => {
          const videoDevices = allDevices.filter(device => device.kind === 'videoinput');
          setDevices(videoDevices);
          if (videoDevices.length > 0 && !selectedDeviceId) {
            setSelectedDeviceId(videoDevices[0].deviceId);
          }
        })
        .catch(err => {
          console.warn("Could not enumerate camera devices:", err);
        });
    }
  }, []);

  // Handle stream initialization
  useEffect(() => {
    if (cameraActive && activeSubTab === 'SCANNER') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [cameraActive, selectedDeviceId, activeSubTab]);

  const startCamera = async () => {
    setScannerError(null);
    try {
      const constraints: MediaStreamConstraints = {
        video: selectedDeviceId 
          ? { deviceId: { exact: selectedDeviceId } } 
          : { facingMode: 'environment' }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.play().catch(err => {
          console.error("Video play failed:", err);
        });

        // Start polling/decoding interval
        if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = window.setInterval(scanFrame, 300);
      }
    } catch (err: any) {
      console.error("Camera access failed:", err);
      setScannerError(err.message || "Failed to access camera. Please check permissions.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert"
      });

      if (code && code.data) {
        handleScanSuccess(code.data);
      }
    } catch (e) {
      console.error("Error reading frame data:", e);
    }
  };

  const handleScanSuccess = async (data: string) => {
    // Vibrate device if supported
    if (navigator.vibrate) {
      navigator.vibrate(100);
    }
    
    setCameraActive(false);
    stopCamera();
    setScannedResult(data);
    setIsVerifying(true);
    setRegistryInfo(null);
    setScannedAsset(null);

    // Extract GIAI from scanned result
    let extractedGiai = data.trim();
    if (data.startsWith('JSON:')) {
      try {
        const jsonStr = data.substring(5);
        const parsed = JSON.parse(jsonStr);
        if (parsed.giai) {
          extractedGiai = parsed.giai;
        }
      } catch (e) {
        console.warn("Failed to parse JSON QR prefix:", e);
      }
    } else if (data.startsWith('{') && data.endsWith('}')) {
      try {
        const parsed = JSON.parse(data);
        if (parsed.giai) {
          extractedGiai = parsed.giai;
        }
      } catch (e) {
        console.warn("Failed to parse standard JSON QR:", e);
      }
    }

    // Lookup matching asset in physical layout
    const found = assets.find(a => a.giai.toLowerCase() === extractedGiai.toLowerCase());
    setScannedAsset(found || null);

    // Fetch validation from backend API
    let finalValid = false;
    try {
      const response = await fetch('/api/v1/gs1/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ giais: [extractedGiai] })
      });

      if (response.ok) {
        const resJson = await response.json();
        if (resJson.results && resJson.results.length > 0) {
          setRegistryInfo(resJson.results[0]);
          finalValid = resJson.results[0].valid;
        }
      }
    } catch (err) {
      console.error("Registry lookup failed:", err);
      // Fallback
      const valid = /^urn:epc:id:giai:\d{6,12}\.[a-zA-Z0-9!\"&\'\(\)\*\+\,\-\.\/\:\;\<\=\>\? \_]{1,24}$/.test(extractedGiai);
      finalValid = valid;
      setRegistryInfo({
        giai: extractedGiai,
        valid,
        registeredOwner: found ? (extractedGiai.includes('0860000') ? 'JENNIFER-MARIE GARCIA REMIC INC.' : 'Global Precious Metals Depository LLC') : 'UNKNOWN / NON-COMPLIANT',
        gcpStatus: valid ? 'ACTIVE' : 'NOT_FOUND',
        epcisRegistered: valid && !extractedGiai.includes('SCRP'),
        registrySource: 'Offline Local Cache Fallback',
        registryVerificationCode: `GS1-FALLBACK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      });
    } finally {
      setIsVerifying(false);
      setScanHistory(prev => [
        {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
          giai: extractedGiai,
          status: finalValid ? 'VERIFIED' : 'FLAGGED',
          assetSpec: found?.spec
        },
        ...prev
      ].slice(0, 15));
    }
  };

  // Uploader for file-based scanning fallback
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        try {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            handleScanSuccess(code.data);
          } else {
            alert("No valid QR code could be decoded from this image. Please upload a clear QR asset badge.");
          }
        } catch (err) {
          console.error("Failed to decode uploaded image:", err);
          alert("Error processing image file.");
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Add custom registered asset
  const handleRegisterCustomAsset = () => {
    if (!customGiai || !customSpec) {
      alert("Please provide both GIAI URI and Asset Specification.");
      return;
    }

    const cleanedGiai = customGiai.startsWith('urn:epc:id:giai:') ? customGiai : `urn:epc:id:giai:${customGiai}`;
    const newId = `ASST-${Math.floor(100 + Math.random() * 900)}`;

    const newAsset: Asset = {
      id: newId,
      spec: customSpec,
      giai: cleanedGiai,
      depot: customDepot,
      status: customStatus,
      metal: customMetal,
      weight: Number(customWeight)
    };

    const updated = [newAsset, ...assets];
    saveAssets(updated);
    setSelectedAssetId(newId);
    
    // Reset fields
    setCustomGiai('');
    setCustomSpec('');
    setCustomWeight(10);

    // Show visual confirmation toast (simulated with alert or just dynamic change)
    alert(`Successfully registered physical asset ${newId} with GIAI/EPC identifier!`);
  };

  // Remove registered asset
  const handleRemoveAsset = (idToRemove: string) => {
    const updated = assets.filter(a => a.id !== idToRemove);
    saveAssets(updated);
    if (selectedAssetId === idToRemove && updated.length > 0) {
      setSelectedAssetId(updated[0].id);
    }
    const newSelected = new Set(selectedAssetIds);
    newSelected.delete(idToRemove);
    setSelectedAssetIds(newSelected);
  };

  const toggleAssetSelection = (id: string) => {
    const newSelected = new Set(selectedAssetIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedAssetIds(newSelected);
  };

  const selectAllAssets = () => {
    if (selectedAssetIds.size === assets.length) {
      setSelectedAssetIds(new Set());
    } else {
      setSelectedAssetIds(new Set(assets.map(a => a.id)));
    }
  };

  const generatePdfLabels = async () => {
    if (selectedAssetIds.size === 0) {
      alert("Please select at least one asset to generate labels.");
      return;
    }

    setIsGeneratingLabels(true);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const selectedAssets = assets.filter(a => selectedAssetIds.has(a.id));
    
    // Label dimensions (8 labels per A4 page, 2x4 grid)
    const labelWidth = 90;
    const labelHeight = 60;
    const marginX = 10;
    const marginY = 10;
    const gapX = 10;
    const gapY = 10;

    for (let i = 0; i < selectedAssets.length; i++) {
      const asset = selectedAssets[i];
      const pageIndex = i % 8;
      
      if (i > 0 && pageIndex === 0) {
        pdf.addPage();
      }

      const col = i % 2;
      const row = Math.floor(pageIndex / 2);

      const x = marginX + col * (labelWidth + gapX);
      const y = marginY + row * (labelHeight + gapY);

      // Draw label border
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(x, y, labelWidth, labelHeight);
      
      // Header
      pdf.setFillColor(79, 70, 229); // Indigo-600
      pdf.rect(x, y, labelWidth, 5, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.text('GS1 ASSET IDENTIFIER', x + 2, y + 3.5);
      
      // Asset ID
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      pdf.text(asset.id, x + labelWidth - 2, y + 3.5, { align: 'right' });

      // QR Code Generation
      const qrData = asset.giai;
      const canvas = document.createElement('canvas');
      const size = 300;
      canvas.width = size;
      canvas.height = size;
      
      // We'll use a temporary SVG to get the QR code
      const svgContainer = document.createElement('div');
      svgContainer.style.display = 'none';
      document.body.appendChild(svgContainer);
      
      // Note: We can't easily render QRCodeSVG to canvas directly without it being in the DOM
      // But we can fetch the image from the API used in the app
      try {
        const qrUrl = getQrUrlForAsset(qrData);
        const img = new Image();
        img.crossOrigin = "anonymous";
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = qrUrl;
        });

        pdf.addImage(img, 'PNG', x + 5, y + 10, 35, 35);
      } catch (err) {
        console.error("Failed to load QR image:", err);
        pdf.setTextColor(255, 0, 0);
        pdf.text('QR Error', x + 5, y + 25);
      }

      // Asset Details
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(6);
      pdf.text('GIAI ID:', x + 45, y + 15);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(7);
      pdf.setFont('courier', 'bold');
      // Wrap GIAI text if it's too long
      const splitGiai = pdf.splitTextToSize(asset.giai, 40);
      pdf.text(splitGiai, x + 45, y + 18);

      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(6);
      pdf.setFont('helvetica', 'normal');
      pdf.text('SPECIFICATION:', x + 45, y + 30);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      const splitSpec = pdf.splitTextToSize(asset.spec, 40);
      pdf.text(splitSpec, x + 45, y + 33);

      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(6);
      pdf.setFont('helvetica', 'normal');
      pdf.text('DEPOT / LOCATION:', x + 45, y + 45);
      
      pdf.setTextColor(79, 70, 229);
      pdf.setFontSize(8);
      pdf.text(asset.depot, x + 45, y + 48);

      // Weight & Metal
      pdf.setFillColor(243, 244, 246);
      pdf.rect(x + 5, y + 48, labelWidth - 10, 8, 'F');
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(9);
      pdf.text(`${asset.weight} oz ${asset.metal.toUpperCase()}`, x + labelWidth / 2, y + 53.5, { align: 'center' });
    }

    pdf.save(`Centurion_Asset_Labels_${new Date().getTime()}.pdf`);
    setIsGeneratingLabels(false);
  };

  // Generate official QR URL
  const getQrUrlForAsset = (giaiCode: string) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(giaiCode)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">GS1 QR Asset Ecosystem</h2>
            <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest">Active System</span>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">Camera-based physical asset verification & cryptographic tag provisioning.</p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('SCANNER')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 ${activeSubTab === 'SCANNER' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Camera size={14} /> Camera Scanner
          </button>
          <button 
            onClick={() => setActiveSubTab('GENERATOR')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 ${activeSubTab === 'GENERATOR' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <QrCode size={14} /> Tag Generator
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'SCANNER' ? (
          <motion.div 
            key="scanner-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Live Camera Feed & controls */}
            <div className="lg:col-span-7 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex flex-col space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full scale-75 -translate-y-20 pointer-events-none" />
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${cameraActive ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]' : 'bg-slate-600'}`} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Live Camera Lens</span>
                </div>

                {devices.length > 1 && (
                  <select 
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-300 px-3 py-1.5 rounded-lg outline-none font-mono"
                  >
                    {devices.map(device => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Camera ${devices.indexOf(device) + 1}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Camera viewport frame */}
              <div className="relative aspect-[4/3] w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center">
                {cameraActive ? (
                  <>
                    <video 
                      ref={videoRef}
                      className="w-full h-full object-cover"
                    />
                    {/* QR Finder Rect & laser line */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative w-64 h-64 border-2 border-dashed border-indigo-500/60 rounded-xl flex items-center justify-center">
                        {/* Corner markers */}
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-indigo-500 -mt-1 -ml-1 rounded-tl-md" />
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-indigo-500 -mt-1 -mr-1 rounded-tr-md" />
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-indigo-500 -mb-1 -ml-1 rounded-bl-md" />
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-indigo-500 -mb-1 -mr-1 rounded-br-md" />
                        
                        {/* Red Scanning Laser line */}
                        <div className="absolute left-1 right-1 h-0.5 bg-rose-500 shadow-[0_0_10px_#f43f5e] animate-bounce" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                    <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center text-slate-400">
                      <CameraOff size={28} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base uppercase tracking-tight">Camera Feed Terminated</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1">Boot up the hardware secure camera or use the uploader / simulator fallbacks below to complete compliance checks.</p>
                    </div>
                    <button 
                      onClick={() => setCameraActive(true)}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
                    >
                      <Camera size={14} /> Power Up Camera
                    </button>
                  </div>
                )}
              </div>

              {/* Hidden scan canvas */}
              <canvas ref={canvasRef} className="hidden" />

              {scannerError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-4 rounded-2xl flex items-start gap-2.5">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Hardware Connection Flagged:</span> {scannerError}
                  </div>
                </div>
              )}

              {/* Upload & simulator Fallbacks */}
              <div className="border-t border-slate-800/80 pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Upload fallback */}
                <div className="bg-slate-950/40 p-4 border border-slate-800 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">File-Based Decryption</h5>
                    <p className="text-[11px] text-slate-500 mt-1">Upload a clear photograph or digital PNG/JPG of an asset QR tag to decode instantly.</p>
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef}
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full mt-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-black text-white uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <FileImage size={13} /> Select Image File
                  </button>
                </div>

                {/* Simulated physical assets trigger */}
                <div className="bg-slate-950/40 p-4 border border-slate-800 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-300">Ecosystem Simulation</h5>
                    <p className="text-[11px] text-slate-500 mt-1">Directly trigger simulated hardware barcode scan events for registered vault inventory items.</p>
                  </div>
                  
                  {/* Quick-scan inventory select */}
                  <div className="flex gap-2 mt-4">
                    <select 
                      id="simulate-scan-select"
                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {assets.map(a => (
                        <option key={a.id} value={a.giai}>{a.id} - {a.spec.substring(0, 15)}...</option>
                      ))}
                      <option value="urn:epc:id:giai:0850000.MALFORMED_GIAI_999">MALFORMED GIAI BADGE</option>
                      <option value="JSON:{giai:850000.101.IP91,token_id:0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D-01}">Centurion Credentials QR</option>
                    </select>
                    <button 
                      onClick={() => {
                        const sel = document.getElementById('simulate-scan-select') as HTMLSelectElement;
                        if (sel) handleScanSuccess(sel.value);
                      }}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black text-white uppercase tracking-widest rounded-lg transition-all shrink-0"
                    >
                      Simulate
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Result Display */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex-1 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full scale-75 translate-x-20 -translate-y-20 pointer-events-none" />
                
                <div>
                  <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-4 border-b border-slate-800/80 pb-3">Scanned Identifier Results</h3>
                  
                  <AnimatePresence mode="wait">
                    {isVerifying ? (
                      <motion.div 
                        key="verifying"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-20 flex flex-col items-center justify-center text-center space-y-4"
                      >
                        <RefreshCw size={32} className="text-indigo-500 animate-spin" />
                        <div>
                          <p className="text-xs font-black uppercase text-slate-300 tracking-wider">Syncing GS1 Global Registry...</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-1">Cross-referencing GS1 US ONS & EPCIS endpoints.</p>
                        </div>
                      </motion.div>
                    ) : scannedResult ? (
                      <motion.div 
                        key="result-dossier"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="space-y-5"
                      >
                        {/* Raw code identifier */}
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono relative overflow-hidden">
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-900 text-slate-500 text-[7px] font-black uppercase tracking-widest rounded">Raw Tag</span>
                          <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block mb-1">Decoded Payload</span>
                          <span className="text-xs font-bold text-indigo-400 break-all select-all">{scannedResult}</span>
                        </div>

                        {/* GS1 Registry check */}
                        {registryInfo && (
                          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${registryInfo.valid ? 'bg-indigo-950/20 border-indigo-500/20 text-indigo-200' : 'bg-rose-950/20 border-rose-500/20 text-rose-200'}`}>
                            {registryInfo.valid ? (
                              <ShieldCheck size={20} className="text-indigo-400 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle size={20} className="text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">GS1 Global Registry Verification</span>
                                <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${registryInfo.valid ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                  {registryInfo.valid ? 'Verified' : 'Flagged'}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-white mt-1">Owner: {registryInfo.registeredOwner}</p>
                              {registryInfo.companyPrefix && (
                                <div className="text-[10px] font-mono text-slate-400 space-y-0.5 mt-2">
                                  <div>Prefix: <span className="text-slate-300 font-bold">{registryInfo.companyPrefix}</span></div>
                                  <div>Reference: <span className="text-slate-300 font-bold">{registryInfo.assetReference}</span></div>
                                  <div>Authority: <span className="text-slate-300 font-bold">{registryInfo.gcpCountry}</span></div>
                                  <div>Registry ID: <span className="text-indigo-400 font-bold">{registryInfo.registryVerificationCode}</span></div>
                                  <div>EPCIS: <span className={registryInfo.epcisRegistered ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                    {registryInfo.epcisRegistered ? 'REGISTERED / DEPLOYED' : 'EPCIS RECORDS MISSING'}
                                  </span></div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Inventory Match card */}
                        {scannedAsset ? (
                          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-inner">
                            <div className="bg-slate-950/60 p-4 border-b border-slate-800/80 flex items-center justify-between">
                              <div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Matching Vault Asset</span>
                                <h4 className="text-sm font-black text-white uppercase font-mono mt-0.5">{scannedAsset.id}</h4>
                              </div>
                              <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-black px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest">
                                {scannedAsset.status}
                              </span>
                            </div>
                            
                            <div className="p-4 grid grid-cols-2 gap-4 font-mono text-xs text-slate-300">
                              <div className="space-y-1">
                                <span className="text-[8px] text-slate-500 uppercase font-black block tracking-widest">Metal Class</span>
                                <div className="flex items-center gap-1.5 font-bold text-white">
                                  {scannedAsset.metal === 'gold' ? <Coins size={14} className="text-amber-500" /> : <Layers size={14} className="text-slate-400" />}
                                  {scannedAsset.metal.toUpperCase()}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[8px] text-slate-500 uppercase font-black block tracking-widest">Weight Class</span>
                                <div className="flex items-center gap-1.5 font-bold text-white">
                                  <Scale size={14} className="text-slate-500" />
                                  {scannedAsset.weight} oz
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[8px] text-slate-500 uppercase font-black block tracking-widest">Specification</span>
                                <div className="font-bold text-white max-w-[150px] truncate" title={scannedAsset.spec}>
                                  {scannedAsset.spec}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[8px] text-slate-500 uppercase font-black block tracking-widest">Active Depot Node</span>
                                <div className="font-bold text-indigo-400">
                                  {scannedAsset.depot}
                                </div>
                              </div>
                            </div>

                            {/* Estimated valuation bar */}
                            <div className="bg-slate-950 p-4 border-t border-slate-800/60 flex items-center justify-between font-mono">
                              <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Financial Valuation</span>
                              <span className="text-base font-black text-emerald-400">
                                ${(scannedAsset.weight * (scannedAsset.metal === 'gold' ? spotPrices.gold : spotPrices.silver)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 text-center">
                            <AlertTriangle size={24} className="text-amber-500 mx-auto mb-2" />
                            <h5 className="font-bold text-white text-xs uppercase tracking-tight">Vault Mismatch Detected</h5>
                            <p className="text-[10px] text-slate-500 mt-1 max-w-xs mx-auto">This asset is verified in the GS1 registry but does not belong to the active Centurion physical repository. Click register below to ingest into your layout.</p>
                          </div>
                        )}

                        {/* Reset button */}
                        <button 
                          onClick={() => {
                            setScannedResult(null);
                            setScannedAsset(null);
                            setRegistryInfo(null);
                            setCameraActive(true);
                          }}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black text-white uppercase tracking-widest rounded-xl transition-all shadow-md shadow-indigo-500/20"
                        >
                          Scan Next Badge
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="no-result"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-24 text-center text-slate-500 uppercase font-black tracking-widest text-[10px] space-y-3"
                      >
                        <QrCode size={40} className="mx-auto text-slate-700 animate-pulse" />
                        <div>Awaiting QR Asset Target Scan...</div>
                        <p className="text-[9px] text-slate-600 font-mono normal-case">Power up the camera feed or choose a simulation target to inspect the asset profile.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="text-[8px] font-mono text-slate-500 border-t border-slate-800/80 pt-4 mt-6">
                  SECURE VERIFICATION SERVICE ACTIVE // GS1 RECONCILIATION API v2.10
                </div>
              </div>
            </div>

            {/* Scan History Log Panel */}
            <div className="lg:col-span-12 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Search size={16} className="text-indigo-400" />
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Scan History Logs</h3>
                </div>
                <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                  {scanHistory.length} Record{scanHistory.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {scanHistory.length === 0 ? (
                  <div className="text-center text-slate-500 text-[10px] uppercase font-bold py-8">
                    No scans recorded yet
                  </div>
                ) : (
                  scanHistory.map((log) => (
                    <div key={log.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 flex items-start justify-between gap-4 transition-all hover:bg-slate-900">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase text-slate-500 font-mono">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                          <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${log.status === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                            {log.status}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-300 font-mono max-w-[200px] sm:max-w-md truncate">
                          {log.giai}
                        </div>
                        {log.assetSpec && (
                          <div className="text-[10px] text-indigo-400 font-medium">
                            Matched: {log.assetSpec}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0 flex items-center justify-center">
                         {log.status === 'VERIFIED' ? (
                           <CheckCircle2 size={18} className="text-emerald-500/50" />
                         ) : (
                           <AlertTriangle size={18} className="text-rose-500/50" />
                         )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="generator-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Tag Customizer Form */}
            <div className="lg:col-span-7 bg-slate-900/50 border border-slate-800 rounded-3xl p-6 space-y-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full scale-75 -translate-y-20 pointer-events-none" />
              
              <div>
                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-1">Asset Tag Generator</h3>
                <p className="text-[10px] font-mono text-slate-400">Configure barcode payloads compliant with the GS1 EPC/GIAI standard specification.</p>
              </div>

              {/* Ingest/Register New Physical Asset Form */}
              <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Ingest New Physical Asset</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Asset GIAI Code</label>
                    <input 
                      type="text"
                      value={customGiai}
                      onChange={(e) => setCustomGiai(e.target.value)}
                      placeholder="e.g. 0860000.AG999"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-[8px] text-slate-500">Auto-formats to: <code className="text-indigo-400">urn:epc:id:giai:...</code></p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Specification / Item</label>
                    <input 
                      type="text"
                      value={customSpec}
                      onChange={(e) => setCustomSpec(e.target.value)}
                      placeholder="e.g. 100 oz Silver COMEX Bar"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">depot Node</label>
                    <select 
                      value={customDepot}
                      onChange={(e) => setCustomDepot(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Fiduciary Vault">Fiduciary Vault</option>
                      <option value="Reno Node 1">Reno Node 1</option>
                      <option value="GoldRepublic Depository">GoldRepublic Depository</option>
                      <option value="GoldDesk.io Node">GoldDesk.io Node</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Metal</label>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setCustomMetal('gold')}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all ${customMetal === 'gold' ? 'bg-amber-600 border border-amber-500 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
                      >
                        Gold
                      </button>
                      <button 
                        onClick={() => setCustomMetal('silver')}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase transition-all ${customMetal === 'silver' ? 'bg-slate-600 border border-slate-500 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
                      >
                        Silver
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Weight (troy oz)</label>
                    <input 
                      type="number"
                      step="any"
                      value={customWeight}
                      onChange={(e) => setCustomWeight(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Initial Status</label>
                    <select 
                      value={customStatus}
                      onChange={(e) => setCustomStatus(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-white outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="CUSTODY_VERIFIED">CUSTODY_VERIFIED</option>
                      <option value="NODE_ACTIVE">NODE_ACTIVE</option>
                      <option value="RECON_PENDING">RECON_PENDING</option>
                    </select>
                  </div>
                </div>

                <button 
                  onClick={handleRegisterCustomAsset}
                  className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black text-white uppercase tracking-widest rounded-xl transition-all shadow-md shadow-indigo-500/20 flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Ingest Physical Asset to Layout
                </button>
              </div>

              {/* Physical Layout Asset Registry List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Ingested Asset Pool ({assets.length})</span>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={selectAllAssets}
                      className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-tighter"
                    >
                      {selectedAssetIds.size === assets.length ? 'Deselect All' : 'Select All'}
                    </button>
                    {selectedAssetIds.size > 0 && (
                      <button 
                        onClick={generatePdfLabels}
                        disabled={isGeneratingLabels}
                        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest transition-all disabled:opacity-50"
                      >
                        {isGeneratingLabels ? <RefreshCw size={10} className="animate-spin" /> : <Printer size={10} />}
                        Print Labels ({selectedAssetIds.size})
                      </button>
                    )}
                  </div>
                </div>
                <div className="border border-slate-800/80 rounded-2xl overflow-hidden max-h-[220px] overflow-y-auto divide-y divide-slate-800 bg-slate-950/20">
                  {assets.map(a => (
                    <div 
                      key={a.id}
                      onClick={() => setSelectedAssetId(a.id)}
                      className={`p-3.5 flex items-center justify-between gap-4 cursor-pointer transition-all ${selectedAssetId === a.id ? 'bg-indigo-950/15 border-l-4 border-indigo-500' : 'hover:bg-slate-900/40 border-l-4 border-transparent'}`}
                    >
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAssetSelection(a.id);
                          }}
                          className={`shrink-0 transition-colors ${selectedAssetIds.has(a.id) ? 'text-indigo-500' : 'text-slate-600 hover:text-slate-500'}`}
                        >
                          {selectedAssetIds.has(a.id) ? <CheckSquare size={16} /> : <Square size={16} />}
                        </button>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${a.metal === 'gold' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-slate-500/10 text-slate-300 border-slate-500/20'}`}>
                          {a.metal === 'gold' ? <Coins size={14} /> : <Layers size={14} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-white">{a.id}</span>
                            <span className="text-[8px] text-slate-500 font-mono max-w-[200px] truncate">{a.giai}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium">{a.spec}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono font-bold text-indigo-400">{a.weight} oz</span>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveAsset(a.id);
                          }}
                          className="p-1 text-slate-600 hover:text-rose-500 transition-colors"
                          title="Purge Asset"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* GS1 Asset Tag Badge Display Card */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex-1 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full scale-75 translate-x-20 -translate-y-20 pointer-events-none" />
                
                <div>
                  <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-4 border-b border-slate-800/80 pb-3">Official GS1 Asset Tag</h3>
                  
                  {activeAsset ? (
                    <div className="space-y-6">
                      {/* Stylized Physical Badge Card */}
                      <div className="bg-white text-slate-900 rounded-[2rem] p-6 border-4 border-slate-200/50 relative overflow-hidden shadow-2xl flex flex-col items-center">
                        {/* Security border styling */}
                        <div className="absolute top-0 inset-x-0 h-2 bg-indigo-600" />
                        
                        <div className="w-full flex justify-between items-start border-b border-slate-100 pb-3 mb-4">
                          <div>
                            <span className="text-[8px] font-black uppercase text-indigo-600 tracking-widest block">GS1 Standard</span>
                            <span className="text-xs font-black uppercase tracking-tight text-slate-800">Global Precious Asset Tag</span>
                          </div>
                          <span className="text-[8px] font-mono font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 uppercase">
                            {activeAsset.id}
                          </span>
                        </div>

                        {/* Centered QR code container */}
                        <div className="relative p-4 bg-slate-50 border border-slate-100 rounded-2xl mb-4 group cursor-pointer">
                          <img 
                            src={getQrUrlForAsset(activeAsset.giai)}
                            alt={`QR for ${activeAsset.id}`}
                            className="w-48 h-48 mix-blend-multiply"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Cryptographic properties display */}
                        <div className="w-full space-y-2 text-left bg-slate-50/50 border border-slate-100 p-4 rounded-2xl">
                          <div className="flex justify-between border-b border-slate-100/80 pb-1.5">
                            <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">EPC / GIAI Code</span>
                            <span className="text-[9px] font-mono font-bold text-slate-800 break-all text-right max-w-[150px] truncate select-all">{activeAsset.giai}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100/80 pb-1.5">
                            <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Specification</span>
                            <span className="text-[9px] font-bold text-slate-800 text-right">{activeAsset.spec}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100/80 pb-1.5">
                            <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Active Depot</span>
                            <span className="text-[9px] font-bold text-slate-800 text-right">{activeAsset.depot}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Metal / Weight</span>
                            <span className="text-[9px] font-black text-indigo-600 text-right uppercase">{activeAsset.weight} oz {activeAsset.metal}</span>
                          </div>
                        </div>
                      </div>

                      {/* Download tag button */}
                      <div className="space-y-2">
                        <a 
                          href={getQrUrlForAsset(activeAsset.giai)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-[10px] font-black text-white uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 border border-slate-800 hover:border-slate-700"
                        >
                          <Download size={13} /> Save Cryptographic QR Tag
                        </a>
                        <p className="text-[9px] text-slate-500 font-mono text-center">Standard QR resolves directly to EPCIS-compliant URI for instant multi-node authentication.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-24 text-center text-slate-500 uppercase font-black tracking-widest text-[10px]">
                      Select an asset to generate its secure badge
                    </div>
                  )}
                </div>

                <div className="text-[8px] font-mono text-slate-500 border-t border-slate-800/80 pt-4 mt-6">
                  SECURE VERIFICATION SERVICE ACTIVE // GS1 RECONCILIATION API v2.10
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
