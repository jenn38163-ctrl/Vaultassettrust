import React from 'react';
import { 
  Database, 
  Zap, 
  Activity, 
  TrendingUp, 
  ShieldCheck, 
  Search, 
  BarChart3,
  Cpu,
  Brain
} from 'lucide-react';
import { motion } from 'motion/react';

interface EnterpriseDataPlatformProps {
  data: any;
}

const EnterpriseDataPlatform: React.FC<EnterpriseDataPlatformProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Enterprise Data Platform</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Unified Institutional Data Lake & Analytics Engine</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Data Lake Size</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.dataLakeSize}</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Lineage Nodes</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.lineageNodes.toLocaleString()}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem]">
           <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Query Performance</h3>
           <div className="grid grid-cols-2 gap-10">
              <div>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Avg Latency</p>
                 <h2 className="text-5xl font-black text-white italic tracking-tighter">{data.queryPerformance.avgLatency}</h2>
              </div>
              <div>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">P99 Latency</p>
                 <h2 className="text-5xl font-black text-indigo-400 italic tracking-tighter">{data.queryPerformance.p99}</h2>
              </div>
           </div>
           <div className="mt-12 h-32 flex items-end gap-1">
              {[40, 70, 50, 90, 60, 80, 45, 100, 75, 85].map((h, i) => (
                <div key={i} className="flex-1 bg-indigo-500/20 rounded-t-lg relative overflow-hidden group">
                   <div className="absolute bottom-0 left-0 w-full bg-indigo-500 transition-all duration-1000" style={{ height: `${h}%` }}></div>
                </div>
              ))}
           </div>
        </div>

        <div className="p-10 bg-indigo-600 rounded-[3rem] text-white flex flex-col justify-between">
           <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-10">Intelligent Insights</h3>
              <div className="space-y-6">
                 {data.insights.map((insight: any) => (
                   <div key={insight.id} className="p-6 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="p-3 bg-white/10 rounded-xl">
                            {insight.id === 'ins-1' ? <TrendingUp size={18} /> : insight.id === 'ins-2' ? <ShieldCheck size={18} /> : <Zap size={18} />}
                         </div>
                         <div>
                            <p className="text-[11px] font-black uppercase tracking-tight">{insight.title}</p>
                            <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">{insight.impact}</p>
                         </div>
                      </div>
                      <div className="text-right">
                         <p className="text-[8px] font-black opacity-60 uppercase">Confidence</p>
                         <p className="text-sm font-black italic">{(insight.confidence * 100).toFixed(0)}%</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           <button className="w-full mt-10 py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-white/10">
              Generate Detailed Analytics
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Search size={24} /></div>
              Data Lineage & Governance
           </h3>
           <div className="relative p-10 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden">
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                 <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-transparent to-transparent"></div>
              </div>
              <div className="grid grid-cols-3 gap-12 relative z-10">
                 {[
                   { label: 'Sources', count: 124, icon: <Database size={24} /> },
                   { label: 'Transforms', count: 842, icon: <Cpu size={24} /> },
                   { label: 'Analytics', count: 56, icon: <BarChart3 size={24} /> }
                 ].map((node, i) => (
                   <div key={i} className="text-center space-y-4">
                      <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mx-auto text-indigo-400 shadow-2xl shadow-indigo-500/10">
                         {node.icon}
                      </div>
                      <div>
                         <p className="text-2xl font-black text-white italic tracking-tighter">{node.count}</p>
                         <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{node.label} Indexed</p>
                      </div>
                   </div>
                 ))}
              </div>
              <div className="mt-12 flex justify-center">
                 <div className="px-6 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-3">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest italic">100% Data Lineage Integrity Verified</span>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between">
           <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Data Policies</h3>
              <div className="space-y-8">
                 {[
                   { label: 'Encryption', val: 'AES-256-GCM', status: 'ACTIVE' },
                   { label: 'Retention', val: '7Y Institutional', status: 'ENFORCED' },
                   { label: 'Audit Logging', val: 'Immutable Chain', status: 'ENABLED' },
                   { label: 'Classification', val: 'Automated AI', status: 'ACTIVE' }
                 ].map((p, i) => (
                   <div key={i} className="flex justify-between items-center border-b border-white/5 pb-4">
                      <div>
                         <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{p.label}</p>
                         <p className="text-xs font-bold text-white uppercase tracking-tight">{p.val}</p>
                      </div>
                      <span className="text-[8px] font-black text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">{p.status}</span>
                   </div>
                 ))}
              </div>
           </div>
           <div className="mt-12">
              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4">
                 <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                    <Brain size={20} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-white uppercase tracking-tight">AI Data Indexing Active</p>
                    <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Optimizing query paths...</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EnterpriseDataPlatform;
