import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, TrendingUp, AlertCircle, Activity, FileCheck, RefreshCcw } from 'lucide-react';
import MdesRiskRadar from './MdesRiskRadar';

export default function RiskMitigationDashboard() {
  const [buffer, setBuffer] = useState(554000);
  const [risks, setRisks] = useState<any[]>([]);
  const [mitigations, setMitigations] = useState<any[]>([]);

  useEffect(() => {
    // Mock fetching data from local storage
    const risksData = localStorage.getItem('compliance_risks_v2');
    const mitigationData = localStorage.getItem('filing_console_records_v2');
    
    if (risksData) setRisks(JSON.parse(risksData));
    if (mitigationData) setMitigations(JSON.parse(mitigationData));
  }, []);

  const activeRisks = risks.filter(r => r.status === 'ACTIVE');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Risk Mitigation Dashboard</h2>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Real-time Liquidity and Compliance Oversight</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
            <TrendingUp size={14} className="text-emerald-400" /> Current Buffer
          </h4>
          <p className="text-3xl font-black text-white">${buffer.toLocaleString()}</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
            <AlertCircle size={14} className="text-rose-400" /> Active Violations
          </h4>
          <p className="text-3xl font-black text-white">{activeRisks.length}</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
            <Activity size={14} className="text-indigo-400" /> Mitigation Status
          </h4>
          <p className="text-3xl font-black text-white">{mitigations.length > 0 ? 'Active' : 'Stable'}</p>
        </div>
      </div>

      <MdesRiskRadar />

      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Recent Mitigations</h3>
        <div className="space-y-4">
          {mitigations.slice(0, 5).map((m: any) => (
            <div key={m.id} className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center gap-4">
                <FileCheck className="text-emerald-500" size={16} />
                <div>
                  <p className="text-xs font-black text-white">{m.description}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{m.timestamp}</p>
                </div>
              </div>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">{m.status}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
