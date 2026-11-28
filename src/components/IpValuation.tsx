import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp, DollarSign, Activity, FileText, ChevronRight, BarChart } from 'lucide-react';

export const IpValuation: React.FC = () => {
  const [projectedSubscribers, setProjectedSubscribers] = useState<number>(10000);
  const [arpu, setArpu] = useState<number>(50); // Monthly ARPU
  const [retentionRate, setRetentionRate] = useState<number>(90); // Annual %
  const [discountRate, setDiscountRate] = useState<number>(15); // Discount rate %

  // Basic Pre-Revenue IP DCF calculation based on projected recurring revenue
  const calculateValuation = () => {
    const annualRevenueYear1 = projectedSubscribers * arpu * 12;
    
    // Simplistic 5-year projection assuming 20% YoY growth and churn
    let totalPresentValue = 0;
    const years = 5;
    
    const yearlyProjections = [];
    
    let currentRevenue = annualRevenueYear1;
    for (let i = 1; i <= years; i++) {
      const pv = currentRevenue / Math.pow(1 + (discountRate / 100), i);
      totalPresentValue += pv;
      
      yearlyProjections.push({
        year: i,
        revenue: currentRevenue,
        pv: pv
      });
      
      // Growth factor next year (adjusted for retention)
      currentRevenue = currentRevenue * 1.2 * (retentionRate / 100);
    }

    // Terminal value (very simplistic assumption for pre-revenue IP)
    const terminalGrowthRate = 0.03; 
    const terminalValue = (currentRevenue * (1 + terminalGrowthRate)) / ((discountRate / 100) - terminalGrowthRate);
    const presentTerminalValue = terminalValue / Math.pow(1 + (discountRate / 100), years);
    
    const enterpriseValue = totalPresentValue + presentTerminalValue;

    return { enterpriseValue, yearlyProjections, annualRevenueYear1 };
  };

  const results = calculateValuation();

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-indigo-400" />
            IP Valuation Engine (Pre-Revenue)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Calculate the implied valuation of your Intellectual Property based on forecasted future subscription revenues.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Forecast Parameters
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Projected Subscribers (Year 1)</label>
                <input 
                  type="number" 
                  value={projectedSubscribers}
                  onChange={e => setProjectedSubscribers(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Expected Monthly ARPU ($)</label>
                <input 
                  type="number" 
                  value={arpu}
                  onChange={e => setArpu(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Expected Annual Retention (%)</label>
                <input 
                  type="number" 
                  value={retentionRate}
                  onChange={e => setRetentionRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Discount Rate / WACC (%)</label>
                <input 
                  type="number" 
                  value={discountRate}
                  onChange={e => setDiscountRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
               <TrendingUp className="w-32 h-32" />
            </div>
            
            <h3 className="text-sm font-semibold text-slate-400 mb-2">Implied IP Valuation (Enterprise Value)</h3>
            <div className="text-5xl font-bold text-slate-100 tracking-tight">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(results.enterpriseValue)}
            </div>
            
            <div className="mt-6 grid grid-cols-2 gap-4">
               <div className="bg-slate-950 border border-slate-800/50 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-1">Forecasted Year 1 Revenue</div>
                  <div className="text-lg font-semibold text-indigo-400">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(results.annualRevenueYear1)}
                  </div>
               </div>
               <div className="bg-slate-950 border border-slate-800/50 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-1">Valuation Multiple (Rev)</div>
                  <div className="text-lg font-semibold text-emerald-400">
                    {results.annualRevenueYear1 > 0 ? (results.enterpriseValue / results.annualRevenueYear1).toFixed(2) : '0.00'}x
                  </div>
               </div>
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <BarChart className="w-4 h-4 text-blue-400" />
              5-Year Cash Flow Projection
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="py-3 px-4 text-xs font-medium text-slate-400">Year</th>
                    <th className="py-3 px-4 text-xs font-medium text-slate-400">Projected Revenue</th>
                    <th className="py-3 px-4 text-xs font-medium text-slate-400">Present Value (DCF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {results.yearlyProjections.map((proj, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-3 px-4 text-sm text-slate-300">Year {proj.year}</td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-200">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(proj.revenue)}
                      </td>
                      <td className="py-3 px-4 text-sm text-emerald-400/90">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(proj.pv)}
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

export default IpValuation;
