import React from 'react';
import { 
  Activity, 
  Target, 
  Zap, 
  ShieldCheck, 
  BarChart3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface OperationalExcellenceProps {
  data: any;
}

const OperationalExcellence: React.FC<OperationalExcellenceProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Operational Excellence</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Institutional Reliability & Performance SRE</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Error Budget</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.errorBudget.remaining}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {data.metrics.map((metric: any, i: number) => (
          <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] relative overflow-hidden group">
             <div className="flex justify-between items-start mb-8">
                <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                   <Target size={20} />
                </div>
                <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${metric.status === 'MET' || metric.status === 'EXCEEDED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                   {metric.status}
                </span>
             </div>
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{metric.label}</p>
             <h3 className="text-2xl font-black text-white uppercase tracking-tight italic mb-4">{metric.value}</h3>
             <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Target: {metric.target}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Activity size={24} /></div>
              SRE Performance Analytics
           </h3>
           <div className="space-y-6">
              <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
                 <div className="flex justify-between items-center mb-10">
                    <h4 className="text-sm font-black uppercase tracking-widest">Availability Timeline</h4>
                    <span className="text-xs font-bold italic tracking-tighter">99.999% Core Node Uptime</span>
                 </div>
                 <div className="flex gap-2 h-32 items-end">
                    {[60, 80, 70, 95, 85, 90, 88, 92, 95, 100, 98, 99].map((h, i) => (
                      <div key={i} className="flex-1 bg-white/10 rounded-t-lg relative overflow-hidden group">
                         <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            className="absolute bottom-0 left-0 w-full bg-white"
                         />
                      </div>
                    ))}
                 </div>
                 <div className="mt-8 flex justify-between text-[8px] font-black uppercase opacity-70">
                    <span>-24h</span>
                    <span>-12h</span>
                    <span>Current</span>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">System Reliability</h3>
              <div className="space-y-8">
                 <div className="flex items-center gap-4">
                    <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400"><CheckCircle2 size={24} /></div>
                    <div>
                       <h4 className="text-lg font-black text-white italic tracking-tighter">Healthy</h4>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Infrastructure State</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400"><Zap size={24} /></div>
                    <div>
                       <h4 className="text-lg font-black text-white italic tracking-tighter">Optimized</h4>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Deployment Pipeline</p>
                    </div>
                 </div>
                 <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4">
                    <AlertCircle size={16} className="text-slate-600" />
                    <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">No Active Outages Reported</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default OperationalExcellence;
