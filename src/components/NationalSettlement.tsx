
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Globe, 
  Activity, 
  Clock, 
  Zap, 
  ArrowRightLeft, 
  CheckCircle2, 
  ShieldAlert,
  Loader2,
  Server
} from 'lucide-react';

const TFX_STAGES = ['AUTHENTICATION', 'FIDELITY_CHECK', 'ASSET_RECON', 'LEDGER_SETTLE', 'FINALIZED'];

const NationalSettlement: React.FC = () => {
  const [fedwireStatus, setFedwireStatus] = useState({
    gateway: 'FED-ECHO-NODE-04',
    aba: '021000021',
    imadSeq: 14022,
    status: 'ACTIVE',
    latency: '4ms'
  });

  const [tfxTransactions, setTfxTransactions] = useState<{ id: string, amount: string, stage: string, progress: number }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setFedwireStatus(prev => ({
        ...prev,
        imadSeq: prev.imadSeq + Math.floor(Math.random() * 2),
        latency: `${Math.floor(Math.random() * 5 + 2)}ms`
      }));

      setTfxTransactions(prev => {
        const updated = prev.map(tx => {
           if (tx.stage === 'FINALIZED') return tx;
           const newProgress = Math.min(100, tx.progress + Math.floor(Math.random() * 20 + 5));
           const stageIndex = Math.min(TFX_STAGES.length - 1, Math.floor((newProgress / 100) * TFX_STAGES.length));
           return { ...tx, progress: newProgress, stage: TFX_STAGES[stageIndex] };
        }).filter(tx => tx.progress < 100 || Math.random() > 0.3);

        if (updated.length < 5 && Math.random() > 0.4) {
           updated.push({
             id: `TFX-${Math.floor(Math.random() * 9000 + 1000)}`,
             amount: (Math.random() * 100000 + 5000).toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
             stage: TFX_STAGES[0],
             progress: 0
           });
        }
        return updated.slice(-6);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">National Settlement</h2>
          <p className="text-slate-500 mt-1">Fedwire Gateway & TFX Institutional Liquidity Management.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] font-black bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-100 shadow-sm uppercase tracking-widest">
            <Activity size={14} className="animate-pulse" /> FED_GATEWAY_ACTIVE
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Fedwire Status Card */}
        <div className="bg-[#0f172a] text-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-800 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Building2 className="text-indigo-400" size={24} />
                <h3 className="font-black uppercase italic tracking-tighter text-xl">Fedwire Status</h3>
              </div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-[9px] font-black rounded-full uppercase tracking-widest border border-emerald-500/30">Live</span>
            </div>

            <div className="space-y-6">
              <StatusItem label="Gateway Node" value={fedwireStatus.gateway} />
              <StatusItem label="ABA Outbound" value={fedwireStatus.aba} />
              <StatusItem label="IMAD Sequence" value={fedwireStatus.imadSeq.toString()} />
              <StatusItem label="Gateway Latency" value={fedwireStatus.latency} isValueGreen />
            </div>

            <div className="mt-10 p-6 bg-white/5 border border-white/10 rounded-3xl">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="text-blue-400" size={18} />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Federal Reserve Connectivity</p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                [SYSTEM] Established mTLS 1.3 tunnel to FRB Services. 
                <br />[AUTH] Medallion Signature verified for signing officer Jennifer Garcia
              </p>
            </div>
          </div>
        </div>

        {/* TFX Real-time Transactions */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-black text-slate-900 text-xl tracking-tight uppercase italic">TFX Active Pipe</h3>
              <p className="text-sm text-slate-400 font-medium italic">Institutional Liquidity Orchestration</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black rounded-lg border border-slate-100 uppercase tracking-widest">
              <Clock size={12} /> Real-time Stream
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {tfxTransactions.map(tx => (
                <motion.div 
                  key={tx.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-5 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-white hover:shadow-lg hover:border-indigo-100 transition-all group"
                >
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border shadow-inner group-hover:bg-indigo-50 transition-colors">
                        <Zap size={20} className="text-indigo-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-slate-900">{tx.id}</span>
                          <span className="px-2 py-0.5 bg-slate-200 text-[8px] font-black rounded text-slate-500 uppercase tracking-widest">{tx.stage}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Settlement in progress...</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-slate-900 italic tracking-tighter">{tx.amount}</p>
                      <div className="flex items-center gap-2 justify-end mt-1">
                        <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                           <motion.div 
                            className="h-full bg-indigo-600"
                            initial={{ width: 0 }}
                            animate={{ width: `${tx.progress}%` }}
                           />
                        </div>
                        <span className="text-[10px] font-black text-slate-500">{tx.progress}%</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {tfxTransactions.length === 0 && (
              <div className="py-20 text-center flex flex-col items-center gap-4">
                <Loader2 size={48} className="text-slate-200 animate-spin" />
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Awaiting liquidity events...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatusItem: React.FC<{ label: string; value: string; isValueGreen?: boolean }> = ({ label, value, isValueGreen }) => (
  <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
    <span className={`text-sm font-black font-mono tracking-tighter ${isValueGreen ? 'text-emerald-400' : 'text-slate-200'}`}>{value}</span>
  </div>
);

export default NationalSettlement;
