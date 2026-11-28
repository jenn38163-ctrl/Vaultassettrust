
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Coins, 
  Layers, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck, 
  ArrowDownCircle, 
  Zap,
  Activity,
  Briefcase,
  ChevronDown,
  Play
} from 'lucide-react';
import { livePools, liveDebtInstruments, liveAssets } from '../liveData';
import { backendCore } from '../services/backendCore';
import { Asset } from '../types';

const WaterfallStep: React.FC<{ rank: number; label: string; percentage: string; status: string; active?: boolean }> = ({ rank, label, percentage, status, active }) => (
  <div className={`flex items-center gap-6 p-6 rounded-3xl border transition-all duration-300 ${active ? 'bg-indigo-50 border-indigo-200 shadow-lg' : 'bg-slate-50 border-slate-100'}`}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-2xl shrink-0 ${active ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
      {rank}
    </div>
    <div className="flex-1">
      <p className={`font-black uppercase tracking-tight ${active ? 'text-indigo-900' : 'text-slate-900'}`}>{label}</p>
      <p className={`text-[10px] font-bold uppercase tracking-widest ${active ? 'text-indigo-500' : 'text-slate-400'}`}>{status}</p>
    </div>
    <div className="text-right">
      <p className={`text-xl font-black ${active ? 'text-indigo-600' : 'text-slate-500'}`}>{percentage}</p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Allocation</p>
    </div>
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${active ? 'bg-indigo-600' : 'bg-slate-200'}`}>
      <ArrowDownCircle size={24} />
    </div>
  </div>
);

const PoolManagement: React.FC = () => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [distributions, setDistributions] = useState<any[]>([]);
  const [assets] = useState<Asset[]>(liveAssets);

  const totalCollateralValue = assets.reduce((sum, asset) => sum + asset.value, 0);

  const handleSweep = async () => {
    setIsExecuting(true);
    setShowOverlay(true);
    
    // Execute synchronous logic directly
    const results = backendCore.executeWaterfallSweep(125000);
    setDistributions(results);

    setIsExecuting(false);
  };

  return (
    <div className="space-y-10 pb-20 relative">
      {showOverlay && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center p-8">
           <div className="w-full max-w-2xl bg-white rounded-[3rem] p-12 shadow-2xl animate-in zoom-in duration-500 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-2 overflow-hidden">
                 <div className="h-full bg-indigo-600 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
              </div>
              
              <div className="flex flex-col items-center text-center space-y-8">
                 <div className="w-20 h-20 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20 rotate-12 animate-bounce">
                    <Zap size={40} />
                 </div>
                 <div>
                    <h2 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Waterfall Execution</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-2">Allocating $125,000.00 Yield across the mesh</p>
                 </div>

                 <div className="w-full space-y-4">
                    {distributions.map((d, i) => (
                       <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-left-4" style={{ animationDelay: `${i * 200}ms` }}>
                          <div className="flex items-center gap-4">
                             <div className="w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-[10px] font-black text-slate-400">#{d.priority}</div>
                             <span className="font-black text-slate-700 uppercase tracking-tighter text-sm">{d.name}</span>
                          </div>
                          <span className="font-mono font-black text-emerald-600">+${d.amount.toLocaleString()}</span>
                       </div>
                    ))}
                 </div>

                 {!isExecuting && (
                    <div className="flex flex-col items-center gap-6">
                       <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">
                          <ShieldCheck size={16} /> Sweep Confirmed & Anchored to Monad
                       </div>
                       <button 
                          onClick={() => setShowOverlay(false)}
                          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-black uppercase tracking-widest text-[10px] transition-all"
                       >
                          Close Details
                       </button>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Pool Manager</h2>
          <p className="text-slate-500 mt-1">Institutional yield engine and algorithmic waterfall control.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSweep}
            disabled={isExecuting}
            className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center gap-3 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
          >
            <Play size={18} fill="currentColor" />
            Execute Monthly Sweep
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden p-10">
              <div className="flex items-center gap-4 mb-12 pb-8 border-b border-slate-100">
                 <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-slate-900 shadow-xl shadow-amber-100">
                    <ArrowDownCircle size={28} />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Distribution Waterfall</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Yield Seniority & Lien Priority Ranks</p>
                 </div>
              </div>

              <div className="space-y-4">
                 <WaterfallStep rank={1} label="Trustee & Agent Fees" percentage="1.0%" status="Fixed Priority" />
                 <WaterfallStep rank={2} label="Series A (Senior Notes)" percentage="50.0%" status="Primary Pool" active />
                 <WaterfallStep rank={3} label="Series B (Secured Interest)" percentage="30.0%" status="Yield Enhanced" />
                 <WaterfallStep rank={4} label="Residual Interests" percentage="19.0%" status="Junior/Equity" />
              </div>
           </div>

           <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-black text-slate-900 uppercase tracking-tighter italic">Aggregated Collateral</h3>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Value: ${totalCollateralValue.toLocaleString()}</span>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead>
                      <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/20">
                         <th className="py-5 px-8">Asset Name</th>
                         <th className="py-5 px-8">Type</th>
                         <th className="py-5 px-8">Jurisdiction</th>
                         <th className="py-5 px-8 text-right">Value</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {assets.map(asset => (
                       <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors">
                         <td className="py-6 px-8">
                           <p className="font-bold text-slate-800">{asset.name}</p>
                           <p className="text-xs font-mono text-slate-400">{asset.id}</p>
                         </td>
                         <td className="py-6 px-8"><span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-slate-200">{asset.type}</span></td>
                         <td className="py-6 px-8 text-sm font-bold text-slate-500">{asset.jurisdiction}</td>
                         <td className="py-6 px-8 text-right font-mono font-bold text-emerald-600">${asset.value.toLocaleString()}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export default PoolManagement;
