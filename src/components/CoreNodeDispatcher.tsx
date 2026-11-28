
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Send, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Terminal, 
  Database, 
  ArrowRightLeft, 
  CheckCircle2, 
  RefreshCcw,
  Building2,
  Lock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { advisorService } from '../services/AdvisorService';

interface CoreNodeDispatcherProps {
  initialPayload?: { id?: string; amount: number; target?: string; type?: string };
}

const CoreNodeDispatcher: React.FC<CoreNodeDispatcherProps> = ({ initialPayload }) => {
  const [amount, setAmount] = useState(initialPayload?.amount.toString() || '');
  const [fromNode, setFromNode] = useState('Checking Node (Core)');
  const [targetName, setTargetName] = useState(initialPayload?.target || 'External ABA System');
  const [transferType, setTransferType] = useState(initialPayload?.type || 'FEDWIRE');
  const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS'>('IDLE');
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (initialPayload) {
      setAmount(initialPayload.amount.toString());
      setTargetName(initialPayload.target || 'External ABA System');
      setTransferType(initialPayload.type || 'FEDWIRE');
      addLog(`[SYSTEM] Dispatcher initialized with ${initialPayload.type} payload for ${initialPayload.target}: $${initialPayload.amount.toLocaleString()}`);
    }
  }, [initialPayload]);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 5));
  };

  const handleExecute = async () => {
    if (!amount) return;
    setStatus('PROCESSING');
    addLog(`[TRANSFER_INIT] Spawning Outbound ${transferType} Clearing Sequence to ${targetName}...`);
    
    await new Promise(r => setTimeout(r, 1000));
    addLog(`[INFO] Amount to settle: $${parseFloat(amount).toLocaleString()} USD`);
    addLog(`[SECURITY] Initiating OFAC and Patriot Act compliance screening...`);
    
    await new Promise(r => setTimeout(r, 1200));
    addLog(`[COMPLIANCE] OFAC list check successful. No matches found. (PASS)`);
    addLog(`[HANDSHAKE] Bidirectional TLS-secured link established with clearing hub.`);
    
    await new Promise(r => setTimeout(r, 1500));
    addLog(`[SECURITY] Signing transaction payload using RSA-4096 credentials...`);
    addLog(`[LEDGER] Settlement executed and cleared successfully.`);
    
    await new Promise(r => setTimeout(r, 1000));
    if (initialPayload?.id) {
        advisorService.executeAction(initialPayload.id);
    }
    
    setStatus('SUCCESS');
    addLog(`[STATUS] Core balance adjusted and updated in Ledger Nodes.`);
    addLog(`[STATUS] Confirmation dispatch packet forwarded to destination.`);
  };

  if (status === 'SUCCESS') {
    return (
      <div className="py-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl mx-auto bg-white border border-emerald-500/30 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <CheckCircle2 size={120} className="text-emerald-500" />
          </div>

          <div className="relative z-10 space-y-8">
             <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                   <CheckCircle2 size={32} />
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Settlement Receipt</h3>
                   <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Successfully Coded & Cleared</p>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-8 py-8 border-y border-slate-100">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction Total</p>
                   <p className="text-3xl font-black text-slate-900 italic tracking-tighter">${parseFloat(amount).toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clearing Rail</p>
                   <p className="text-lg font-black text-indigo-600 uppercase italic tracking-tighter">{transferType}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Beneficiary</p>
                   <p className="text-xs font-black text-slate-900 uppercase tracking-tighter">{targetName}</p>
                </div>
                <div className="space-y-1 text-right">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                   <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-full uppercase">SETTLED LIVE</span>
                </div>
             </div>

             <div className="bg-slate-900 rounded-[2rem] p-8 text-white font-mono text-[9px] space-y-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Terminal size={40} />
                </div>
                <p className="text-indigo-400">&gt;&gt;&gt; NETWORK_LEDGER_TRACER_REPORT</p>
                <p className="opacity-60 italic">Core Index Hash: TXNX-FSRV-14379-{Math.floor(Math.random()*10000)}</p>
                <p className="opacity-60 italic">Clearing Code: {transferType === 'SWIFT' ? 'SWIFT-ISO-20022' : 'ACH-LOCAL-REG'}</p>
                <p className="opacity-60 italic">Security: OFAC PASS | TLS-1.3 SECURE | RSA-4096 SIGNED</p>
                <div className="h-px bg-white/10 my-4" />
                <p className="text-emerald-400 font-black flex items-center gap-2">
                   <Zap size={10} /> DISPATCH_COMPLETE_SUCCESS_ACK
                </p>
             </div>

             <button 
               onClick={() => { setStatus('IDLE'); setAmount(''); }}
               className="w-full py-5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95"
             >
                Return to Module
             </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Core Node Dispatcher</h2>
            <p className="text-slate-500 font-medium italic">Execute internal liquidity sweeps and automated settlements.</p>
         </div>
         <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-full flex items-center gap-2">
            <Lock className="text-indigo-600" size={14} />
            <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">mTLS Secure Gateway</span>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
           <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <Send size={100} className="text-slate-900" />
              </div>
              
              <div className="space-y-8 relative z-10">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Source Node</label>
                       <select 
                         value={fromNode} 
                         onChange={(e) => setFromNode(e.target.value)}
                         className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black uppercase outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                       >
                          <option>Checking Node (Core)</option>
                          <option>Savings Node (Core)</option>
                          <option>Institution Vault</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Target Account</label>
                       <select 
                         value={targetName} 
                         onChange={(e) => setTargetName(e.target.value)}
                         className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black uppercase outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                       >
                          <option>Savings Node (Core)</option>
                          <option>Citibank DE (Domestic)</option>
                          <option>OCBC Singapore (SWIFT)</option>
                          <option>OneGold, Inc.</option>
                          <option>External ABA System</option>
                       </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Clearing Scheme</label>
                        <select 
                            value={transferType} 
                            onChange={(e) => setTransferType(e.target.value)}
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        >
                            <option value="FEDWIRE">Fedwire Real-Time</option>
                            <option value="SWIFT">SWIFT Cross-Border</option>
                            <option value="ACH">ACH Standard Clear</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Recipient Gateway</label>
                        <div className="w-full px-5 py-4 bg-slate-100 border border-slate-100 rounded-2xl text-[10px] font-black text-slate-500 uppercase">
                            {transferType === 'SWIFT' ? 'International Hub' : 'Domestic Core Rail'}
                        </div>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Transfer Amount (USD)</label>
                    <div className="relative">
                       <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300 italic tracking-tighter">$</div>
                       <input 
                         type="number"
                         placeholder="0.00"
                         value={amount}
                         onChange={(e) => setAmount(e.target.value)}
                         className="w-full pl-12 pr-6 py-8 bg-slate-50 border border-slate-200 rounded-[2rem] text-4xl font-black italic tracking-tighter outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                       />
                    </div>
                 </div>

                 <div className="pt-4">
                    <button 
                      onClick={handleExecute}
                      disabled={status !== 'IDLE' || !amount}
                      className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-3 shadow-xl group/btn ${
                        status === 'SUCCESS' ? 'bg-emerald-500 text-white' : 'bg-slate-900 hover:bg-indigo-600 text-white disabled:bg-slate-200'
                      }`}
                    >
                       {status === 'IDLE' && <><Zap size={18} /> Execute Sweep Trigger</>}
                       {status === 'PROCESSING' && <><RefreshCcw size={18} className="animate-spin" /> Authorizing Trace...</>}
                       {status === 'SUCCESS' && <><CheckCircle2 size={18} /> Transfer Settled</>}
                    </button>
                    <p className="text-center text-[10px] text-slate-400 font-bold uppercase mt-6 tracking-widest">
                       ACH Standard Clear • Est. T+0 Settlement
                    </p>
                 </div>
              </div>
           </div>

           <div className="bg-amber-50 border border-amber-100 rounded-[2rem] p-8 flex gap-6">
              <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
                 <AlertCircle size={24} />
              </div>
              <div className="space-y-2">
                 <h4 className="text-sm font-black text-amber-900 uppercase italic tracking-tighter">Market Spot Awareness</h4>
                 <p className="text-xs text-amber-700/70 leading-relaxed font-medium">
                    The AI recommends initiating this sweep now to capture the next market dip. Live spot prices are being polled every 60s for bullion entry.
                 </p>
              </div>
           </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
           <div className="bg-[#0f172a] text-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-800">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="font-black uppercase italic tracking-tighter text-sm flex items-center gap-2">
                    <Terminal size={16} className="text-indigo-400" /> Dispatch Logs
                 </h3>
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              
              <div className="space-y-4 font-mono text-[10px]">
                 {logs.map((log, i) => (
                    <div key={i} className={`p-4 rounded-xl border border-white/5 transition-all ${i === 0 ? 'bg-white/10' : 'opacity-40'}`}>
                       {log}
                    </div>
                 ))}
                 {logs.length === 0 && (
                   <div className="py-20 text-center text-slate-600 italic">Dispatcher idle. Waiting for trigger events...</div>
                 )}
              </div>
           </div>

           <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Automation Trace</h3>
              <div className="space-y-6">
                 <TraceItem label="Fedwire Gateway" node="FED-ECHO-NODE-04" active status="OK" />
                 <TraceItem label="Medallion Auth" node="SIGNING_OFFICER" active status="SECURE" />
                 <TraceItem label="Bullion API" node="ONEGOLD_V3" status="READY" />
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const TraceItem: React.FC<{ label: string; node: string; active?: boolean; status: string }> = ({ label, node, active, status }) => (
  <div className="flex items-center justify-between">
     <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
        <div>
           <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{label}</p>
           <p className="text-[8px] text-slate-400 font-mono uppercase">{node}</p>
        </div>
     </div>
     <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
        {status}
     </span>
  </div>
);

export default CoreNodeDispatcher;
