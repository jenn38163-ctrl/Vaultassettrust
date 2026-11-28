import React from 'react';
import { 
  Cpu, 
  Brain, 
  ShieldAlert, 
  Zap, 
  BarChart, 
  Bot,
  Terminal,
  Eye,
  CheckCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface EnterpriseAIStudioProps {
  data: any;
}

const EnterpriseAIStudio: React.FC<EnterpriseAIStudioProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Enterprise AI Studio</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Governed Institutional Decision Support</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Explainability</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.governance.explainabilityScore}%</p>
           </div>
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">HITL Rate</p>
              <p className="text-lg font-black text-indigo-400 italic tracking-tighter">{data.governance.humanInTheLoopRate}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {data.assistants.map((assistant: any) => (
          <div key={assistant.id} className="group p-8 bg-white/5 border border-white/10 rounded-[2.5rem] hover:bg-white/[0.08] transition-all">
             <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 w-fit mb-8">
                {assistant.id === 'tr' ? <Eye size={24} /> : assistant.id === 'ta' ? <BarChart size={24} /> : assistant.id === 'ca' ? <ShieldAlert size={24} /> : <Zap size={24} />}
             </div>
             <h3 className="text-lg font-black text-white uppercase tracking-tight italic mb-2">{assistant.name}</h3>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-8">{assistant.role} Assistant</p>
             
             <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black">
                   <span className="text-slate-600 uppercase">Confidence</span>
                   <span className="text-indigo-400">{(assistant.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-500" style={{ width: `${assistant.confidence * 100}%` }}></div>
                </div>
             </div>
             
             <div className="mt-8 flex items-center justify-between">
                <span className={`text-[9px] font-black px-3 py-1 rounded-full ${assistant.status === 'READY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                   {assistant.status}
                </span>
                <button className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest">Connect</button>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Bot size={24} /></div>
              AI Governance Console
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-8">
                 <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Decision Audit Trail</h4>
                    <div className="space-y-6">
                       {[1,2].map(i => (
                         <div key={i} className="flex gap-4 border-b border-white/5 pb-6 last:border-0 last:pb-0">
                            <div className="p-2 bg-white/5 rounded-lg text-slate-400 h-fit"><Terminal size={12} /></div>
                            <div>
                               <p className="text-[11px] font-black text-white uppercase tracking-tight">Recommendation #{1024 + i}</p>
                               <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Trust Distribution Approval • Confidence 0.98</p>
                               <div className="mt-2 flex items-center gap-2">
                                  <CheckCircle size={10} className="text-emerald-400" />
                                  <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">VERIFIED BY HUMAN</span>
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
              <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
                 <h3 className="text-sm font-black uppercase tracking-widest mb-10">Policy Enforcement</h3>
                 <div className="space-y-6">
                    {[
                      'Mandatory Human Approval for Transfers > $100k',
                      'Explainability Audit on every distribution',
                      'Drift monitoring active on all models'
                    ].map((p, i) => (
                      <div key={i} className="flex gap-4">
                         <div className="w-1.5 h-1.5 bg-white rounded-full mt-1.5"></div>
                         <p className="text-xs font-bold leading-relaxed">{p}</p>
                      </div>
                    ))}
                 </div>
                 <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-12 shadow-xl shadow-white/10">
                    Update AI Policies
                 </button>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">AI Performance Index</h3>
              <div className="flex items-end gap-3 mb-8">
                 <h2 className="text-5xl font-black text-white italic tracking-tighter">0.992</h2>
                 <p className="text-[10px] font-black text-emerald-400 mb-2">+0.4%</p>
              </div>
              <div className="flex gap-1 h-20 items-end">
                 {[40, 60, 55, 80, 70, 90, 85, 95].map((h, i) => (
                   <div key={i} className="flex-1 bg-indigo-500/20 rounded-t-lg relative overflow-hidden group">
                      <div className="absolute bottom-0 left-0 w-full bg-indigo-500 transition-all duration-1000" style={{ height: `${h}%` }}></div>
                   </div>
                 ))}
              </div>
           </div>
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">System Load</h3>
              <div className="flex items-center justify-between mb-4">
                 <span className="text-[10px] font-black text-white uppercase tracking-tight italic">Token Usage</span>
                 <span className="text-[10px] font-black text-indigo-400 tracking-widest uppercase">42%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-500" style={{ width: '42%' }}></div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EnterpriseAIStudio;
