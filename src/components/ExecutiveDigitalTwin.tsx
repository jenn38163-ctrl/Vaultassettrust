import React from 'react';
import { 
  History, 
  Activity, 
  Zap, 
  ShieldCheck, 
  Cpu,
  RefreshCcw,
  Bot
} from 'lucide-react';
import { motion } from 'motion/react';

interface ExecutiveDigitalTwinProps {
  data: any;
}

const ExecutiveDigitalTwin: React.FC<ExecutiveDigitalTwinProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Executive Digital Twin</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Real-Time Institutional Simulation & Stress Testing</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Sim Mode</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.simulationMode}</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Entities</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.entities.trusts}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10 flex flex-col justify-center items-center min-h-[500px] relative overflow-hidden">
           <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #6366f1 1px, transparent 0)', backgroundSize: '40px 40px' }} />
           
           <div className="relative w-80 h-80">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-indigo-500/20 border-t-indigo-500"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-8 rounded-full border border-emerald-500/10 border-t-emerald-500/30"
              />
              <div className="absolute inset-16 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center">
                 <Bot size={64} className="text-indigo-400" />
              </div>
              
              {/* Floating Entity Markers */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 px-4 py-1 bg-white/5 border border-white/10 rounded-full text-[8px] font-black uppercase text-indigo-400">Trusts</div>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-4 px-4 py-1 bg-white/5 border border-white/10 rounded-full text-[8px] font-black uppercase text-emerald-400">Liquidity</div>
              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 px-4 py-1 bg-white/5 border border-white/10 rounded-full text-[8px] font-black uppercase text-amber-400">Sec</div>
           </div>
           
           <div className="mt-12 text-center">
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Autonomous Twin Synchronization ACTIVE</p>
              <div className="flex justify-center gap-2">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                 <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Simulation Scenarios</h3>
              <div className="space-y-6">
                 {data.scenarios.map((s: any) => (
                   <div key={s.id} className="p-6 bg-white/5 border border-white/10 rounded-2xl group hover:border-indigo-500/40 transition-all cursor-pointer">
                      <div className="flex justify-between items-center mb-4">
                         <h4 className="text-[11px] font-black text-white uppercase tracking-tight">{s.name}</h4>
                         <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${s.resilience === 'OPTIMAL' || s.resilience === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                            {s.resilience}
                         </span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Impact</span>
                         <span className="text-[10px] font-black text-rose-400 uppercase tracking-tighter">{s.impact}</span>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           
           <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
              <h3 className="text-sm font-black uppercase tracking-widest mb-10">Twin Intelligence</h3>
              <div className="space-y-6 mb-10">
                 <div className="flex justify-between text-[10px] font-black uppercase">
                    <span className="opacity-70">Predictive Accuracy</span>
                    <span>99.4%</span>
                 </div>
                 <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-[99%]" />
                 </div>
              </div>
              <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-white/10 flex items-center justify-center gap-3">
                 <RefreshCcw size={14} />
                 Reset Simulation
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDigitalTwin;
