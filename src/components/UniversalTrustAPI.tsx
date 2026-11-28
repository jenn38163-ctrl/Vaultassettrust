import React from 'react';
import { 
  Globe, 
  Terminal, 
  ShieldCheck, 
  Activity,
  Code,
  FileText,
  Key,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

interface UniversalTrustAPIProps {
  data: any;
}

const UniversalTrustAPI: React.FC<UniversalTrustAPIProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Universal Trust API</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Institutional Interoperability & Public Attestation</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Integrity</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.apiKeyIntegrity}%</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Endpoints</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.publicEndpoints.length}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Code size={24} /></div>
              Public Endpoint Registry
           </h3>
           <div className="space-y-6">
              {data.publicEndpoints.map((endpoint: any) => (
                <div key={endpoint.id} className="p-8 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between group hover:border-indigo-500/40 transition-all">
                   <div className="flex items-center gap-8">
                      <div className="p-4 bg-white/5 rounded-2xl text-slate-400 font-mono text-xs">
                         GET
                      </div>
                      <div>
                         <p className="text-[11px] font-black text-white uppercase tracking-tight">{endpoint.path}</p>
                         <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-1">Usage: {endpoint.usage}</p>
                      </div>
                   </div>
                   <div className="text-right flex items-center gap-6">
                      <div>
                         <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Latency</p>
                         <p className="text-xs font-black text-emerald-400 uppercase">{endpoint.latency}</p>
                      </div>
                      <button className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all">
                         <Terminal size={14} />
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Developer Ecosystem</h3>
              <div className="space-y-8">
                 <div className="flex items-center gap-4">
                    <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                       <Globe size={24} />
                    </div>
                    <div>
                       <h4 className="text-2xl font-black text-white italic tracking-tighter">{data.registeredThirdParties}</h4>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Active Partner Orgs</p>
                    </div>
                 </div>
                 <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="flex items-center gap-3 mb-4">
                       <FileText size={14} className="text-indigo-400" />
                       <span className="text-[10px] font-black text-white uppercase tracking-widest">SDK Version 1.0.4</span>
                    </div>
                    <p className="text-[9px] font-bold text-slate-600 uppercase leading-relaxed italic">
                       Documentation is synchronized with the latest v5.0 API specifications.
                    </p>
                 </div>
              </div>
           </div>
           
           <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
              <h3 className="text-sm font-black uppercase tracking-widest mb-10">Security Shield</h3>
              <div className="space-y-6">
                 <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/20 rounded-lg"><Key size={14} /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">mTLS Required</span>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/20 rounded-lg"><Activity size={14} /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">DDoS Mitigation ACTIVE</span>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/20 rounded-lg"><ShieldCheck size={14} /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Payload Inspection ON</span>
                 </div>
              </div>
              <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-12">
                 API Dashboard
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalTrustAPI;
