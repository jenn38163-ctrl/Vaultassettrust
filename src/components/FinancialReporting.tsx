import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, TrendingUp, BarChart2, PieChart, Landmark, Scale, FileSpreadsheet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FinancialReporting() {
  const [activeReport, setActiveReport] = useState<'balance_sheet' | 'income' | 'trial_balance'>('balance_sheet');

  const incomeData = [
    { name: 'Jan', revenue: 450000, expenses: 210000 },
    { name: 'Feb', revenue: 520000, expenses: 240000 },
    { name: 'Mar', revenue: 480000, expenses: 230000 },
    { name: 'Apr', revenue: 610000, expenses: 260000 },
    { name: 'May', revenue: 590000, expenses: 250000 },
    { name: 'Jun', revenue: 720000, expenses: 310000 },
  ];

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[800px] text-slate-200">
      <div className="bg-slate-950 px-6 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileSpreadsheet className="text-indigo-500" size={24} />
          <div>
            <h2 className="text-[14px] font-black text-white uppercase tracking-widest">Financial Reporting</h2>
            <p className="text-[10px] text-slate-400 font-mono">Real-time Ledgers & Audit Reports</p>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
             <Download size={14} /> PDF
           </button>
           <button className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors">
             <Download size={14} /> CSV
           </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 bg-slate-950 border-r border-slate-800 p-4 space-y-2">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Core Reports</h3>
          
          <button 
             onClick={() => setActiveReport('balance_sheet')}
             className={`w-full text-left px-4 py-3 rounded-lg text-[11px] font-bold tracking-wider transition-colors flex items-center gap-3 ${activeReport === 'balance_sheet' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:bg-slate-900'}`}
          >
             <Scale size={16} /> Balance Sheet
          </button>
          <button 
             onClick={() => setActiveReport('income')}
             className={`w-full text-left px-4 py-3 rounded-lg text-[11px] font-bold tracking-wider transition-colors flex items-center gap-3 ${activeReport === 'income' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:bg-slate-900'}`}
          >
             <TrendingUp size={16} /> Income Statement
          </button>
          <button 
             onClick={() => setActiveReport('trial_balance')}
             className={`w-full text-left px-4 py-3 rounded-lg text-[11px] font-bold tracking-wider transition-colors flex items-center gap-3 ${activeReport === 'trial_balance' ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-400 hover:bg-slate-900'}`}
          >
             <FileText size={16} /> Trial Balance
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-black/20 custom-scrollbar">
           {activeReport === 'balance_sheet' && (
             <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8 border-b border-slate-800 pb-6">
                   <h1 className="text-2xl font-black text-white uppercase tracking-widest">Balance Sheet</h1>
                   <p className="text-[11px] font-mono text-slate-400 mt-2">As of July 18, 2026</p>
                </div>

                <div className="space-y-6">
                   <div>
                     <h2 className="text-[14px] font-black text-indigo-400 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">Assets</h2>
                     
                     <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider bg-slate-800/30 px-2 py-1">Current Assets</h3>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Operating Cash</span><span>{formatCurrency(12500000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Stablecoins (USDC)</span><span>{formatCurrency(8200000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1 border-b border-slate-800/50 pb-2"><span>Accounts Receivable</span><span>{formatCurrency(1200000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono font-bold text-slate-200 px-4 py-2"><span>Total Current Assets</span><span>{formatCurrency(21900000)}</span></div>
                     </div>

                     <div className="space-y-1 mt-4">
                        <h3 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider bg-slate-800/30 px-2 py-1">Non-Current Assets</h3>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Real Estate Holdings</span><span>{formatCurrency(45000000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Digital Vault (Cold)</span><span>{formatCurrency(3400000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1 border-b border-slate-800/50 pb-2"><span>Intellectual Property</span><span>{formatCurrency(8000000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono font-bold text-slate-200 px-4 py-2"><span>Total Non-Current Assets</span><span>{formatCurrency(56400000)}</span></div>
                     </div>

                     <div className="flex justify-between text-[14px] font-mono font-black text-emerald-400 px-4 py-3 bg-emerald-500/10 mt-2 rounded">
                        <span>Total Assets</span><span>{formatCurrency(78300000)}</span>
                     </div>
                   </div>

                   <div className="pt-6 border-t border-slate-800">
                     <h2 className="text-[14px] font-black text-rose-400 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">Liabilities & Equity</h2>
                     
                     <div className="space-y-1">
                        <h3 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider bg-slate-800/30 px-2 py-1">Current Liabilities</h3>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Accounts Payable</span><span>{formatCurrency(1400000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1 border-b border-slate-800/50 pb-2"><span>Short-Term Debt</span><span>{formatCurrency(5000000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono font-bold text-slate-200 px-4 py-2"><span>Total Current Liabilities</span><span>{formatCurrency(6400000)}</span></div>
                     </div>

                     <div className="space-y-1 mt-4">
                        <h3 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider bg-slate-800/30 px-2 py-1">Equity</h3>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1"><span>Paid-In Capital</span><span>{formatCurrency(60000000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1 border-b border-slate-800/50 pb-2"><span>Retained Earnings</span><span>{formatCurrency(11900000)}</span></div>
                        <div className="flex justify-between text-[12px] font-mono font-bold text-slate-200 px-4 py-2"><span>Total Equity</span><span>{formatCurrency(71900000)}</span></div>
                     </div>

                     <div className="flex justify-between text-[14px] font-mono font-black text-indigo-400 px-4 py-3 bg-indigo-500/10 mt-2 rounded">
                        <span>Total Liabilities & Equity</span><span>{formatCurrency(78300000)}</span>
                     </div>
                   </div>
                </div>
             </div>
           )}

           {activeReport === 'income' && (
             <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                  <h3 className="text-[12px] font-black text-white uppercase tracking-widest mb-6">Revenue vs Expenses (YTD)</h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={incomeData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} />
                        <YAxis stroke="#64748b" tick={{ fontSize: 10, fontFamily: 'monospace' }} tickFormatter={(value) => `$${value/1000}k`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
                          itemStyle={{ fontFamily: 'monospace', fontSize: '11px' }}
                          formatter={(value: number) => formatCurrency(value)}
                        />
                        <Bar dataKey="revenue" fill="#10b981" radius={[2, 2, 0, 0]} name="Revenue" />
                        <Bar dataKey="expenses" fill="#f43f5e" radius={[2, 2, 0, 0]} name="Expenses" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl shadow-lg">
                   <div className="text-center mb-8 border-b border-slate-800 pb-6">
                      <h1 className="text-2xl font-black text-white uppercase tracking-widest">Income Statement</h1>
                      <p className="text-[11px] font-mono text-slate-400 mt-2">For the 6 months ended June 30, 2026</p>
                   </div>
                   
                   <div className="space-y-4">
                      <div className="flex justify-between text-[12px] font-mono text-slate-300 px-4 py-2 border-b border-slate-800">
                         <span className="font-bold">Gross Revenue</span><span className="text-emerald-400">{formatCurrency(3370000)}</span>
                      </div>
                      <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1">
                         <span>Operating Expenses</span><span>{formatCurrency(1100000)}</span>
                      </div>
                      <div className="flex justify-between text-[12px] font-mono text-slate-400 px-4 py-1 border-b border-slate-800 pb-3">
                         <span>Administrative Expenses</span><span>{formatCurrency(400000)}</span>
                      </div>
                      <div className="flex justify-between text-[14px] font-mono font-black text-white px-4 py-3 bg-slate-800/50 rounded">
                         <span>Net Income</span><span className="text-emerald-400">{formatCurrency(1870000)}</span>
                      </div>
                   </div>
                </div>
             </div>
           )}

           {activeReport === 'trial_balance' && (
             <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8 border-b border-slate-800 pb-6">
                   <h1 className="text-2xl font-black text-white uppercase tracking-widest">Trial Balance</h1>
                   <p className="text-[11px] font-mono text-slate-400 mt-2">As of July 18, 2026</p>
                </div>
                
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500">
                      <th className="p-3">Account Code</th>
                      <th className="p-3">Account Name</th>
                      <th className="p-3 text-right">Debit</th>
                      <th className="p-3 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="text-[11px] font-mono text-slate-300">
                    {[
                      { code: '1000', name: 'Cash', debit: 12500000, credit: null },
                      { code: '1100', name: 'Accounts Receivable', debit: 1200000, credit: null },
                      { code: '1500', name: 'Real Estate', debit: 45000000, credit: null },
                      { code: '2000', name: 'Accounts Payable', debit: null, credit: 1400000 },
                      { code: '2500', name: 'Short-Term Debt', debit: null, credit: 5000000 },
                      { code: '3000', name: 'Paid-In Capital', debit: null, credit: 60000000 },
                      { code: '3500', name: 'Retained Earnings', debit: null, credit: 11900000 },
                      { code: '4000', name: 'Revenue', debit: null, credit: 3370000 },
                      { code: '5000', name: 'Expenses', debit: 1500000, credit: null },
                      { code: '5100', name: 'Asset Purchases', debit: 21470000, credit: null },
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                        <td className="p-3 text-slate-500">{row.code}</td>
                        <td className="p-3 text-slate-200">{row.name}</td>
                        <td className="p-3 text-right text-emerald-400">{row.debit ? formatCurrency(row.debit) : '-'}</td>
                        <td className="p-3 text-right text-rose-400">{row.credit ? formatCurrency(row.credit) : '-'}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-950 font-bold border-t-2 border-slate-700">
                      <td className="p-3" colSpan={2}>TOTALS</td>
                      <td className="p-3 text-right text-white">{formatCurrency(81670000)}</td>
                      <td className="p-3 text-right text-white">{formatCurrency(81670000)}</td>
                    </tr>
                  </tbody>
                </table>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
