import React from 'react';
import { 
  ShoppingBag, 
  ExternalLink, 
  Star, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Grid,
  Search,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

interface TrustMarketplaceProps {
  data: any;
}

const TrustMarketplace: React.FC<TrustMarketplaceProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Trust Marketplace</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Institutional Integration Ecosystem</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Installations</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.usageStats.activeInstallations}</p>
           </div>
           <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Platform Revenue</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.usageStats.marketplaceRevenue}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.categories.map((cat: any) => (
          <div key={cat.id} className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/[0.08] transition-all cursor-pointer group">
             <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{cat.name}</span>
                <Grid size={16} className="text-indigo-400 group-hover:scale-110 transition-transform" />
             </div>
             <h3 className="text-3xl font-black text-white italic tracking-tighter mb-2">{cat.count}</h3>
             <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Certified Extensions</p>
          </div>
        ))}
      </div>

      <div className="bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
         <div className="flex justify-between items-center mb-12">
            <h3 className="text-xl font-black uppercase tracking-tight italic flex items-center gap-4">
               <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Star size={24} /></div>
               Featured Integrations
            </h3>
            <div className="flex items-center gap-4 px-6 py-3 bg-white/5 border border-white/10 rounded-full">
               <Search size={16} className="text-slate-500" />
               <input type="text" placeholder="SEARCH MARKETPLACE..." className="bg-transparent border-none outline-none text-[10px] font-black text-white placeholder-slate-600 uppercase w-48" />
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.featuredIntegrations.map((int: any) => (
              <div key={int.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] group hover:border-indigo-500/30 transition-all">
                 <div className="flex justify-between items-start mb-8">
                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                       <Layers size={24} />
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                       <CheckCircle2 size={10} className="text-emerald-400" />
                       <span className="text-[8px] font-black text-emerald-400 uppercase">{int.status}</span>
                    </div>
                 </div>
                 
                 <h4 className="text-lg font-black text-white uppercase tracking-tight mb-1">{int.name}</h4>
                 <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">by {int.provider} • {int.category}</p>
                 
                 <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1.5">
                       <Star size={12} className="text-amber-400 fill-amber-400" />
                       <span className="text-[11px] font-black text-white">{int.rating}</span>
                    </div>
                    <button className="px-6 py-3 bg-white text-slate-900 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-[1.05] transition-transform">
                       Install <ExternalLink size={10} />
                    </button>
                 </div>
              </div>
            ))}
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <div className="p-10 bg-indigo-600 rounded-[3rem] text-white">
            <h3 className="text-sm font-black uppercase tracking-widest mb-10">Partner Ecosystem</h3>
            <p className="text-lg font-bold leading-relaxed italic mb-10">
               "Sovereign Trust Marketplace enables institutional partners to build, certify, and distribute high-trust extensions directly to our global tenant network."
            </p>
            <div className="flex gap-6">
               <button className="flex-1 py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-white/10">
                  Developer Portal
               </button>
               <button className="flex-1 py-4 bg-white/10 border border-white/20 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">
                  Certify Extension
               </button>
            </div>
         </div>

         <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem] flex flex-col justify-between">
            <div>
               <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Governance & Security</h3>
               <div className="space-y-6">
                  {[
                    'Automatic Security Sandboxing',
                    'FIPS-Compliant Integration Layer',
                    'Zero-Knowledge Permissioning',
                    'Continuous Dependency Auditing'
                  ].map((rule, i) => (
                    <div key={i} className="flex gap-4">
                       <ShieldCheck size={16} className="text-emerald-400" />
                       <p className="text-xs font-bold text-white uppercase tracking-tight">{rule}</p>
                    </div>
                  ))}
               </div>
            </div>
            <div className="mt-12 flex items-center gap-4 p-6 bg-white/5 border border-white/10 rounded-2xl">
               <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                  <Zap size={20} />
               </div>
               <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-tight">One-Click Provisioning Enabled</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Global rollout active</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default TrustMarketplace;
