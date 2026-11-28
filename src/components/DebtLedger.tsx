
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  FileText, 
  ArrowUpRight, 
  ShieldCheck,
  Download,
  Database,
  Lock,
  Plus,
  Scale
} from 'lucide-react';
import { liveDebtInstruments } from '../liveData';

import { downloadFile } from '../lib/download';

const DebtLedger: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = liveDebtInstruments.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cusip.includes(searchTerm) ||
    item.isin.includes(searchTerm)
  );

  const totalPrincipal = liveDebtInstruments.reduce((acc, curr) => acc + curr.principal, 0);

  const handleExportRegistry = () => {
    const csvContent = [
      ['ID', 'CUSIP', 'ISIN', 'Principal', 'Coupon', 'Maturity'],
      ...liveDebtInstruments.map(item => [
        item.id,
        item.cusip,
        item.isin,
        item.principal,
        item.coupon,
        item.maturityDate
      ])
    ].map(e => e.join(",")).join("\n");
    
    downloadFile(csvContent, `debt-ledger-registry-${new Date().getTime()}.csv`, 'text/csv');
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Stats Panel - Matches Screenshot */}
        <div className="lg:w-1/3 space-y-6">
          <div className="bg-[#0f172a] text-white rounded-[2rem] p-10 shadow-2xl border border-slate-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/10">
                  <Lock size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase italic tracking-tighter">Debt Note Registry</h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Institutional record of SECURED PROMISSORY NOTES.</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Total Principal Issued</p>
                   <p className="text-3xl font-black text-white tracking-tighter">${totalPrincipal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Registry Count</p>
                     <p className="text-xl font-black text-indigo-400">{liveDebtInstruments.length} Instruments</p>
                  </div>
                  <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Weighted Avg Coupon</p>
                     <p className="text-xl font-black text-emerald-400">9.73%</p>
                  </div>
                </div>
              </div>

              <button className="w-full mt-8 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-900/40 transition-all flex items-center justify-center gap-2">
                Issue New Note <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
             <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shadow-inner">
                   <Scale size={20} />
                </div>
                <h3 className="font-black text-slate-900 uppercase italic tracking-tighter">Security Rails</h3>
             </div>
             <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Filings (LTM)</p>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                   <span>UCC-1 Perfected</span>
                   <span className="text-emerald-500">12</span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                   <span>UCC-9 Perfected</span>
                   <span className="text-emerald-500">8</span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-700">
                   <span>Trust Indentures</span>
                   <span className="text-indigo-500">2</span>
                </div>
             </div>
          </div>
        </div>

        {/* Right Registry List - Matches Screenshot */}
        <div className="lg:w-2/3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Filter by CUSIP or Identification..." 
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                 <button 
                  onClick={handleExportRegistry}
                  className="p-2.5 bg-slate-100 rounded-xl text-slate-500 hover:text-indigo-600 transition-colors"
                 >
                    <Download size={18} />
                 </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50 border-b border-slate-100">
                    <th className="py-5 px-10">Identification</th>
                    <th className="py-5 px-10">Tranche / Security</th>
                    <th className="py-5 px-10 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(item => (
                    <tr key={item.id} className="text-sm hover:bg-slate-50/80 transition-colors group">
                      <td className="py-8 px-10">
                        <div>
                          <p className="font-black text-slate-900 uppercase tracking-tighter text-lg">{item.id}</p>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase w-12">CUSIP:</span>
                              <span className="text-[11px] font-mono text-slate-600">{item.cusip}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase w-12">ISIN:</span>
                              <span className="text-[11px] font-mono text-slate-600">{item.isin}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-8 px-10">
                        <div className="flex flex-col gap-3">
                          <span className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border w-fit ${
                            item.tranche === 'SUPER-SENIOR' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}>
                            {item.tranche.replace('-', ' ')}
                          </span>
                          
                          <div className="flex flex-wrap gap-2">
                            {item.securityInterests?.map(si => (
                              <div key={si.id} className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-[9px] font-black uppercase rounded-lg border border-amber-200 shadow-sm animate-in fade-in slide-in-from-top-1">
                                <ShieldCheck size={10} />
                                {si.referenceNumber}
                              </div>
                            ))}
                            {!item.securityInterests && (
                               <div className="flex items-center gap-2">
                                <ShieldCheck size={14} className="text-emerald-500" />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CAF Verified</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-8 px-10 text-right">
                        <Link 
                          to={`/depot/note/${item.id}`}
                          className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-indigo-600 transition-all shadow-lg shadow-slate-900/10"
                        >
                          Access Detail <ArrowUpRight size={14} />
                        </Link>
                      </td>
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

export default DebtLedger;
