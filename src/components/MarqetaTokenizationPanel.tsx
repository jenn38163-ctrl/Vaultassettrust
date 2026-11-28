import React, { useState, useEffect } from 'react';
import { marqetaService } from '../services/marqetaService';
import { 
  CreditCard, 
  Cpu, 
  ShieldCheck, 
  RefreshCcw, 
  Fingerprint, 
  Lock, 
  X,
  Plus,
  Terminal,
  Eye,
  EyeOff,
  Clock,
  ShieldAlert,
  Zap,
  MoreHorizontal
} from 'lucide-react';

const MarqetaTokenizationPanel: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'idle' | 'eligible' | 'provisioning' | 'complete'>('idle');
  const [tokenData, setTokenData] = useState<any>(null);

  // Card Reveal States
  const [revealStatus, setRevealStatus] = useState<'idle' | 'authorizing' | 'decrypting' | 'revealed'>('idle');
  const [revealedData, setRevealedData] = useState<{pan: string, cvv: string, expiry: string} | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    let timer: any;
    if (revealStatus === 'revealed' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && revealStatus === 'revealed') {
      handleMask();
    }
    return () => clearInterval(timer);
  }, [revealStatus, timeLeft]);

  const handleStartFlow = async () => {
    setLoading(true);
    setStep('idle');
    
    // 1. Eligibility
    const { isEligible } = await marqetaService.checkEligibility('4821');
    if (isEligible) {
      setStep('eligible');
      await new Promise(r => setTimeout(r, 1000));
      
      // 2. Tokenize
      setStep('provisioning');
      const result = await marqetaService.requestOpaquePaymentCard({});
      setTokenData(result);
      setStep('complete');
    }
    setLoading(false);
  };

  const handleReveal = async () => {
    setRevealStatus('authorizing');
    await new Promise(r => setTimeout(r, 1200));
    setRevealStatus('decrypting');
    
    const result = await marqetaService.revealCardData('4821');
    if (result.success) {
      setRevealedData(result);
      setRevealStatus('revealed');
      setTimeLeft(30);
    }
  };

  const handleMask = () => {
    setRevealStatus('idle');
    setRevealedData(null);
    setTimeLeft(0);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[3rem] shadow-sm overflow-hidden flex flex-col h-full animate-in slide-in-from-bottom-4 duration-500">
      <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Cpu size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Marqeta DiGi Console</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Push Provisioning & VTS Network Tokenization</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">PCI Level 1 Node</span>
        </div>
      </div>

      <div className="p-10 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-8">
            <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6">
               <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <CreditCard size={16} /> Source Instrument
                  </h4>
                  {revealStatus === 'revealed' ? (
                     <div className="flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-600 rounded-full border border-rose-100 animate-pulse">
                        <Clock size={12} />
                        <span className="text-[10px] font-black">{timeLeft}s Visibility</span>
                     </div>
                  ) : null}
               </div>
               
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-inner group relative overflow-hidden">
                  {/* Status Overlay */}
                  {revealStatus !== 'idle' && revealStatus !== 'revealed' && (
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center space-y-3">
                        <RefreshCcw className="text-indigo-600 animate-spin" size={24} />
                        <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">
                           {revealStatus === 'authorizing' ? 'Validating Hardware ID...' : 'Enclave Decrypting...'}
                        </p>
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-8 bg-slate-900 rounded-md"></div>
                    {revealStatus === 'revealed' ? (
                       <button onClick={handleMask} className="p-1.5 bg-slate-100 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors">
                          <EyeOff size={16} />
                       </button>
                    ) : (
                       <button onClick={handleReveal} className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600 hover:bg-indigo-100 transition-colors">
                          <Eye size={16} />
                       </button>
                    )}
                  </div>

                  <p className={`text-xl font-mono font-bold tracking-widest transition-all duration-500 ${revealStatus === 'revealed' ? 'text-indigo-600' : 'text-slate-800'}`}>
                    {revealStatus === 'revealed' ? revealedData?.pan : '•••• •••• •••• 4821'}
                  </p>

                  <div className="flex justify-between items-end mt-8">
                    <div>
                       <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Holder Name</span>
                       <span className="text-sm font-bold text-slate-900 uppercase">Jennifer Garcia</span>
                    </div>
                    <div className="flex gap-8">
                       <div className="text-right">
                          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Expiry</span>
                          <span className="text-sm font-mono font-bold text-slate-700">
                             {revealStatus === 'revealed' ? revealedData?.expiry : '••/••'}
                          </span>
                       </div>
                       <div className="text-right">
                          <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">CVV</span>
                          <span className="text-sm font-mono font-bold text-slate-700">
                             {revealStatus === 'revealed' ? revealedData?.cvv : '•••'}
                          </span>
                       </div>
                    </div>
                  </div>
               </div>

               <p className="text-[10px] text-slate-400 leading-relaxed italic text-center px-4">
                  "Secure Reveal initiates a direct handshake between the **Evervault Enclave** and the browser's secure memory context."
               </p>
            </div>

            <div className="bg-[#0f172a] text-white rounded-[2rem] p-8 shadow-xl relative overflow-hidden">
               <div className="flex items-center gap-4 mb-6">
                  <Fingerprint size={20} className="text-indigo-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Enclave Context</span>
               </div>
               <div className="space-y-3">
                  <EnclaveDetail label="Whitelisted IP" value="2600:1900:0:2105::601" />
                  <EnclaveDetail label="Device Serial" value="R5GL4084ZGL" />
                  <EnclaveDetail label="Enclave App" value="mq_token_provisioner" />
                  <EnclaveDetail label="PII Policy" value="strict-no-log" />
                  {revealStatus === 'revealed' && (
                     <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-3">
                        <ShieldAlert size={16} className="text-indigo-400" />
                        <span className="text-[9px] font-black uppercase tracking-tight text-indigo-300">Decryption Key: RSA-4096_JMG_ENCLAVE</span>
                     </div>
                  )}
               </div>
            </div>
          </div>

          <div className="flex flex-col">
             <div className="flex-1 bg-slate-50 rounded-[2rem] border border-slate-200 p-8 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Provisioning Log</h4>
                  <Terminal size={14} className="text-slate-400" />
                </div>
                
                <div className="space-y-4 font-mono text-[10px]">
                   <LogItem label="NODE_START" msg="Initializing secure provisioner..." complete />
                   <LogItem label="ELIG_CHK" msg="Checking network token eligibility..." complete={step !== 'idle'} active={step === 'eligible'} />
                   <LogItem label="TRID_MAP" msg="Requesting network token from VTS..." complete={step === 'complete'} active={step === 'provisioning'} />
                   {revealStatus !== 'idle' && (
                      <LogItem 
                        label="ENCLAVE_HUD" 
                        msg={revealStatus === 'authorizing' ? 'Verifying Hardware Identity Signature...' : revealStatus === 'decrypting' ? 'Deciphering RSA-4096 Data Pack...' : 'Secure Stream Reveal ACTIVE'} 
                        active={revealStatus !== 'revealed'} 
                        complete={revealStatus === 'revealed'} 
                      />
                   )}
                   {step === 'complete' && (
                     <div className="pt-4 border-t border-slate-200 animate-in fade-in">
                        <p className="text-emerald-600 font-bold mb-2">PROVISIONING_COMPLETE</p>
                        <div className="bg-white p-3 rounded-lg border border-slate-200 text-slate-500 break-all">
                           {tokenData?.opaqueBlob || "ev:debug:Tk9DOm51bWJlcitO..."}
                        </div>
                     </div>
                   )}
                </div>
             </div>
             
             <button 
               onClick={handleStartFlow}
               disabled={loading || step === 'complete'}
               className="w-full mt-6 py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl flex items-center justify-center gap-3 disabled:bg-emerald-500 disabled:shadow-none"
             >
               {loading ? <RefreshCcw size={18} className="animate-spin" /> : step === 'complete' ? <ShieldCheck size={18} /> : <Plus size={18} />}
               {loading ? 'Communicating...' : step === 'complete' ? 'Device Provisioned' : 'Start Provisioning'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EnclaveDetail: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center text-[10px]">
    <span className="font-bold text-slate-500 uppercase tracking-widest">{label}:</span>
    <span className="font-mono text-indigo-300">{value}</span>
  </div>
);

const LogItem: React.FC<{ label: string; msg: string; active?: boolean; complete?: boolean }> = ({ label, msg, active, complete }) => (
  <div className={`flex gap-3 ${active ? 'text-indigo-600' : complete ? 'text-slate-500' : 'text-slate-300'}`}>
    <span className="font-black shrink-0">[{label}]</span>
    <span>{msg}</span>
    {active && <span className="animate-pulse">_</span>}
  </div>
);

export default MarqetaTokenizationPanel;
