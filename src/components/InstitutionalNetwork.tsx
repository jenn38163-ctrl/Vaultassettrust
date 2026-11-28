import React from 'react';
import { 
  Globe, 
  Zap, 
  ShieldCheck, 
  FileText, 
  MessageSquare, 
  ArrowRightLeft,
  Server,
  Key,
  BarChart3,
  Search,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

interface InstitutionalNetworkProps {
  data: any;
}

const InstitutionalNetwork: React.FC<InstitutionalNetworkProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Enterprise Trust Network</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Institutional Interoperability & API Infrastructure</p>
        </div>
        <div className="flex gap-4">
           <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Active Nodes</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.exchange.activeInstitutions} Connected</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Globe size={24} /></div>
              Global Trust Exchange (GTX)
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {data.exchange.flows.map((flow: any) => (
                <div key={flow.id} className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                   <div className="flex justify-between items-center mb-4">
                      {flow.type === 'ASSET_TRANSFER' ? <ArrowRightLeft size={16} className="text-indigo-400" /> : flow.type === 'DOC_EXCHANGE' ? <FileText size={16} className="text-indigo-400" /> : <MessageSquare size={16} className="text-indigo-400" />}
                      <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">{flow.status}</span>
                   </div>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{flow.type.replace('_', ' ')}</p>
                   <p className="text-2xl font-black text-white italic tracking-tighter">{flow.volume}</p>
                   <p className="text-[9px] font-bold text-slate-600 mt-2">{flow.count} TX Today</p>
                </div>
              ))}
           </div>

           <div className="space-y-6">
              <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-white/10 pb-4">Connected Peer Institutions</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {data.exchange.nodes.map((node: any) => (
                   <div key={node.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                            <Server size={18} />
                         </div>
                         <div>
                            <p className="text-[11px] font-black text-white uppercase tracking-tight">{node.name}</p>
                            <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{node.region}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                         <span className="text-[8px] font-black text-emerald-400 uppercase">{node.status}</span>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Institutional Gateway</h3>
              <div className="space-y-8">
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase">Daily API Volume</span>
                    <span className="text-lg font-black text-white italic">{data.gateway.requestVolume}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase">Avg Latency</span>
                    <span className="text-lg font-black text-emerald-400 italic">{data.gateway.avgLatency}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <span className="text-[10px] font-black text-slate-500 uppercase">Error Rate</span>
                    <span className="text-lg font-black text-indigo-400 italic">{data.gateway.errorRate}</span>
                 </div>
                 <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Webhook Delivery</p>
                    <div className="flex items-end justify-between">
                       <p className="text-2xl font-black text-white italic tracking-tighter">{data.gateway.webhooks.deliverySuccess}</p>
                       <Zap size={16} className="text-indigo-400 mb-1" />
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
              <h3 className="text-sm font-black uppercase tracking-widest mb-8">Data Governance</h3>
              <div className="space-y-6">
                 <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                    <span className="opacity-70">Highly Sensitive</span>
                    <span>{data.governance.classification.highlySensitive}</span>
                 </div>
                 <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-[14%]"></div>
                 </div>
                 <div className="flex items-center gap-3 mt-8">
                    <ShieldCheck size={14} className="text-emerald-400" />
                    <span className="text-[9px] font-black uppercase tracking-widest">HSM-Backed Encryption</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <Search size={14} className="text-emerald-400" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Lineage Mapped (100%)</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
         <h3 className="text-xl font-black uppercase tracking-tight italic mb-12 flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><BarChart3 size={24} /></div>
            Regulatory Intelligence Packs
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {data.regulatory.activePacks.map((pack: any) => (
              <div key={pack.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] relative overflow-hidden group">
                 <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                    <motion.div 
                       initial={{ width: 0 }}
                       animate={{ width: `${pack.progress}%` }}
                       className="h-full bg-indigo-500"
                    />
                 </div>
                 <div className="flex justify-between items-start mb-6">
                    <h4 className="text-[13px] font-black text-white uppercase tracking-tight max-w-[70%]">{pack.name}</h4>
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${pack.status === 'READY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                       {pack.status}
                    </span>
                 </div>
                 <div className="flex justify-between items-end">
                    <div>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Last Generated</p>
                       <p className="text-[10px] font-bold text-white mt-1">{pack.lastGenerated}</p>
                    </div>
                    <button className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-400 group-hover:text-white group-hover:bg-indigo-600 transition-all">
                       <FileText size={16} />
                    </button>
                 </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default InstitutionalNetwork;
