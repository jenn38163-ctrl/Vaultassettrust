
import React from 'react';
import { 
  Coins, 
  Plus, 
  ExternalLink,
  Copy,
  Database,
  ShieldCheck,
  Zap,
  CreditCard
} from 'lucide-react';
import { liveTokens } from '../liveData';

const AssetTokens: React.FC = () => {
  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
             <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Asset Token Ledger</h2>
             <span className="px-2 py-1 bg-indigo-500 text-white rounded-lg text-[8px] font-black uppercase tracking-widest animate-pulse">Master Registry</span>
          </div>
          <p className="text-slate-500 mt-1">Registry of fractionalized trust assets and fiduciary tokens powering the REMIC infrastructure.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Total Token Classes</p>
            <p className="text-xl font-black text-slate-900">{liveTokens.length}</p>
          </div>
          <div className="h-10 w-px bg-slate-200"></div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Ledger Status</p>
            <div className="text-sm font-black text-emerald-500 uppercase flex items-center gap-1.5 justify-end">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              Synchronized
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {liveTokens.map(token => (
          <div key={token.id} className="bg-[#0f172a] text-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-800 hover:border-indigo-500/50 transition-all group relative overflow-hidden flex flex-col">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all"></div>
            
            <div className="relative z-10 flex-1">
              <div className="flex items-start justify-between mb-10">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-[1.25rem] flex items-center justify-center text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                    {token.type === 'Credit' ? <CreditCard size={32} /> : <Coins size={32} />}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter leading-tight">{token.name}</h3>
                    <p className="text-xs text-indigo-400 font-black uppercase tracking-widest mt-1">{token.symbol}</p>
                  </div>
                </div>
                <span className="px-4 py-1.5 bg-white/5 border border-white/10 text-[10px] font-black rounded-full uppercase tracking-widest text-slate-400">
                  {token.type === 'Fiduciary' ? 'Fiduciary Trust Asset' : 
                   token.type === 'Credit' ? 'Credit Certificate' :
                   token.symbol === 'VTS-NET' ? 'Cloud Token Framework Asset' : 'Base Asset Trust Unit'}
                </span>
              </div>

              <p className="text-sm text-slate-400 italic leading-relaxed mb-10 pr-10">
                {token.symbol === 'VTS-NET' ? '"Network token provisioned via Cloud Token Framework (CTF) for secure digital commerce lifecycle management."' :
                 token.type === 'Fiduciary' ? '"Administrative/Fiduciary Trust Assets for platform governance."' : 
                 token.type === 'Credit' ? '"Certificates representing credit facility utilization."' :
                 '"Underlying base units representing fractional trust ownership."'}
              </p>

              <div className="grid grid-cols-2 gap-10 mb-10">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                    {token.symbol === 'VTS-NET' ? 'Total Supply' : 'Circulating Supply'}
                  </p>
                  <p className="text-2xl font-black tracking-tight">{token.supply.toLocaleString()} <span className="text-xs font-bold text-slate-500 ml-1">UNITS</span></p>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">CUSIP</p>
                    <div className="flex items-center justify-between group/code">
                       <span className="text-[11px] font-mono text-slate-300">{token.cusip}</span>
                       <Copy size={12} className="text-slate-600 group-hover/code:text-indigo-400 cursor-pointer" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ISIN</p>
                    <div className="flex items-center justify-between group/code">
                       <span className="text-[11px] font-mono text-slate-300">{token.isin}</span>
                       <Copy size={12} className="text-slate-600 group-hover/code:text-indigo-400 cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button className="w-full py-4 bg-white/5 hover:bg-indigo-600 border border-white/10 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 group-hover:border-indigo-500/30 group-hover:text-white">
              <Database size={14} className="group-hover:text-white text-indigo-400" />
              View On-Chain Metadata
            </button>
          </div>
        ))}

        {/* New Asset Class Placeholder */}
        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-indigo-300 transition-all min-h-[400px]">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-300 group-hover:text-indigo-500 group-hover:scale-110 transition-all shadow-sm border border-slate-100 mb-6">
            <Plus size={40} />
          </div>
          <h4 className="font-black text-slate-900 uppercase tracking-tighter italic text-xl mb-2">Propose Asset Class</h4>
          <p className="text-xs text-slate-400 max-w-[250px] leading-relaxed">Submit a new fractionalized asset pool proposal to the CAF Fiduciary governance layer.</p>
        </div>
      </div>
    </div>
  );
};

export default AssetTokens;
