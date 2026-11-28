import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, ShieldCheck, CreditCard, Cpu, 
  ArrowRight, Loader2, CheckCircle, Zap, 
  Lock, Wifi, RefreshCw, SmartphoneNfc,
  ChevronRight, Database, Info
} from 'lucide-react';
import { launchSamsungPayIntent } from '../utils/samsungPay';

interface DeviceInfo {
  walletId: string;
  deviceId: string;
  model: string;
  secureElementVersion: string;
}

interface ProvisioningStatus {
  step: 'IDLE' | 'DISCOVERY' | 'MDES_HANDSHAKE' | 'SE_BINDING' | 'SUCCESS' | 'ERROR';
  message: string;
}

export const WalletProvisioningHub: React.FC<{ selectedAsset?: any }> = ({ selectedAsset }) => {
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [status, setStatus] = useState<ProvisioningStatus>({ step: 'IDLE', message: 'System Ready' });
  const [pushReceipt, setPushReceipt] = useState<string | null>(null);

  // 1. DISCOVERY: Simulate native Samsung Pay SDK getWalletInfo()
  const discoverHardware = async () => {
    setStatus({ step: 'DISCOVERY', message: 'Invoking Native SamsungPay SDK (getWalletInfo)...' });
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockDevice: DeviceInfo = {
      walletId: "SW-099-FID-8812-UX",
      deviceId: `HARDWARE-${Math.random().toString(36).substring(7).toUpperCase()}`,
      model: "VaultDevice-X1 (Knox Secure)",
      secureElementVersion: "v4.2.1-HSM"
    };
    
    setDevice(mockDevice);
    setStatus({ step: 'IDLE', message: 'Hardware Instance Verified' });
  };

  // 2. MDES HANDSHAKE: Call Backend to package token via MDES Token Connect
  const startProvisioning = async () => {
    if (!device || !selectedAsset) return;

    setStatus({ step: 'MDES_HANDSHAKE', message: 'Requesting MDES Token Connect (PushAccountReceipt)...' });
    
    try {
      const response = await fetch('/api/mdes/push-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceWalletId: device.walletId,
          deviceId: device.deviceId,
          assetId: selectedAsset.id
        })
      });

      if (!response.ok) throw new Error('MDES API Handshake Failed');
      
      const data = await response.json();
      setPushReceipt(data.pushAccountReceipt);
      
      // 3. SE BINDING: Simulate CardManager.addCard injection into hardware
      setStatus({ step: 'SE_BINDING', message: 'Injecting Payload into Local Secure Element (Samsung Knox)...' });
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setStatus({ step: 'SUCCESS', message: 'Asset Token Securely Bound to Hardware' });
    } catch (err) {
      setStatus({ step: 'ERROR', message: 'Provisioning Failed: Check Device Integrity' });
    }
  };

  // 3. LAUNCH INTENT: Construct the Samsung Pay Deep Link / Web Fallback
  const launchWalletIntent = () => {
    if (!pushReceipt) return;
    
    const responseId = "628414"; // Mock MDES Response ID
    launchSamsungPayIntent(responseId, [pushReceipt]);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col lg:flex-row min-h-[600px]">
      {/* Left Panel: Provisioning Flow */}
      <div className="flex-1 p-8 border-r border-white/5 bg-slate-900/30">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-indigo-500/10 rounded-2xl">
            <SmartphoneNfc size={24} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">
              Secure <span className="text-indigo-500">Provisioning</span>
            </h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Mastercard MDES Token Connect Hub</p>
          </div>
        </div>

        {/* Steps Visualizer */}
        <div className="space-y-6">
          <div className={`p-5 rounded-3xl border transition-all ${device ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-900 border-white/5'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${device ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                  <Smartphone size={16} />
                </div>
                <span className="text-xs font-black text-white uppercase tracking-wider">1. Local Hardware Context</span>
              </div>
              {!device ? (
                <button 
                  onClick={discoverHardware}
                  disabled={status.step !== 'IDLE'}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Query SDK
                </button>
              ) : (
                <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                  <CheckCircle size={12} />
                  Linked
                </div>
              )}
            </div>
            {device && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Device ID</p>
                  <p className="text-[10px] text-white font-mono">{device.deviceId}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Wallet ID</p>
                  <p className="text-[10px] text-white font-mono truncate">{device.walletId}</p>
                </div>
              </div>
            )}
          </div>

          <div className={`p-5 rounded-3xl border transition-all ${status.step === 'MDES_HANDSHAKE' ? 'bg-indigo-500/10 border-indigo-500/40 animate-pulse' : status.step === 'SUCCESS' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-900 border-white/5 opacity-50'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${pushReceipt ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                <ShieldCheck size={16} />
              </div>
              <span className="text-xs font-black text-white uppercase tracking-wider">2. MDES Push Receipt</span>
            </div>
            {pushReceipt && (
              <div className="p-3 bg-slate-950 rounded-xl border border-white/5 mt-3">
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Encrypted Payload</p>
                <p className="text-[10px] text-indigo-400 font-mono break-all">{pushReceipt}</p>
              </div>
            )}
          </div>

          <div className={`p-5 rounded-3xl border transition-all ${status.step === 'SE_BINDING' ? 'bg-indigo-500/10 border-indigo-500/40 animate-pulse' : status.step === 'SUCCESS' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-slate-900 border-white/5 opacity-50'}`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${status.step === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                <Cpu size={16} />
              </div>
              <span className="text-xs font-black text-white uppercase tracking-wider">3. Secure Element Injection</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-12">
          {status.step === 'SUCCESS' ? (
            <div className="space-y-4">
              <button
                onClick={launchWalletIntent}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] text-sm font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-600/30"
              >
                Finalize in Samsung Wallet
                <SmartphoneNfc size={18} />
              </button>
              <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
                <p className="text-[8px] text-slate-500 uppercase font-black tracking-widest mb-2">Generated Callback URI</p>
                <code className="text-[10px] text-indigo-400 break-all font-mono block mb-2">
                  samsungpay://pushAccount?responseId=628414&receipts={pushReceipt}
                </code>
                <p className="text-[9px] text-slate-600 leading-tight">
                  This intent triggers the local Samsung Pay application to pull the encrypted card profiles from MDES.
                </p>
              </div>
            </div>
          ) : (
            <button
              onClick={startProvisioning}
              disabled={!device || !selectedAsset || ['MDES_HANDSHAKE', 'SE_BINDING'].includes(status.step)}
              className={`w-full py-5 rounded-[2rem] text-sm font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${
                !device || !selectedAsset 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/20'
              }`}
            >
              {status.step === 'IDLE' && (
                <>
                  Initiate Hardware Bind
                  <ArrowRight size={18} />
                </>
              )}
              {(status.step === 'MDES_HANDSHAKE' || status.step === 'SE_BINDING') && (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Processing Transaction...
                </>
              )}
            </button>
          )}
          
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className={`w-2 h-2 rounded-full ${status.step === 'ERROR' ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`} />
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{status.message}</span>
          </div>
        </div>
      </div>

      {/* Right Panel: Selected Asset & Metadata */}
      <div className="lg:w-[380px] bg-slate-950/50 p-8 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 relative z-10">Target Asset</h3>
        
        {selectedAsset ? (
          <div className="space-y-8 relative z-10">
            <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-950 border border-white/5 rounded-[2rem] shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <CreditCard size={24} className="text-indigo-400" />
                <Wifi size={16} className="text-slate-700" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-white italic leading-tight">{selectedAsset.spec}</h4>
                <p className="text-[10px] text-slate-500 font-mono">{selectedAsset.giai}</p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div>
                  <p className="text-[8px] text-slate-600 uppercase font-black tracking-widest mb-0.5">Asset ID</p>
                  <p className="text-xs font-bold text-white">{selectedAsset.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] text-slate-600 uppercase font-black tracking-widest mb-0.5">Depot</p>
                  <p className="text-xs font-bold text-white">{selectedAsset.depot}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-xs">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="text-slate-400">GS1 Registry Status: <span className="text-white font-bold">VERIFIED</span></span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="text-slate-400">Mastercard Network: <span className="text-white font-bold">ACTIVE</span></span>
              </div>
              <div className="flex items-center gap-3 text-xs text-indigo-400">
                <Lock size={14} />
                <span className="font-bold">Hardware Level Encryption (L3)</span>
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <Info size={14} className="text-slate-500" />
                <span className="text-[10px] font-black text-white uppercase tracking-wider">Samsung Pay SDK Context</span>
              </div>
              <p className="text-[9px] text-slate-500 leading-relaxed">
                Tokens are bound using AIDL background processes. The app package name must match the Samsung Developer Profile signature.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-white/5 rounded-[3rem]">
            <CreditCard size={48} className="text-slate-800 mb-4" />
            <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">No Asset Selected</p>
            <p className="text-[10px] text-slate-700 mt-2">Please select an asset from the main ledger to initiate the provisioning flow.</p>
          </div>
        )}

        <div className="mt-auto pt-8 border-t border-white/5 text-[9px] font-black text-slate-600 uppercase tracking-widest flex items-center justify-between">
          <span>MDES v1.4.2</span>
          <span className="flex items-center gap-1">
            <Database size={10} />
            MASTERCARD-SYNC
          </span>
        </div>
      </div>
    </div>
  );
};
