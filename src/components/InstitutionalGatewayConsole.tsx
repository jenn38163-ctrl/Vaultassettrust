import React, { useState, useEffect } from 'react';
import { Network, Activity, ShieldCheck, Database, CheckCircle2, XCircle, RefreshCw, Server } from 'lucide-react';

const integrationMatrix = [
  { provider: 'Fiserv', capability: 'Banking Hub', env: 'CERT \u2192 PROD', profile: 'Profile A', adapter: 'BankingHubAdapter', status: 'Pending' },
  { provider: 'Fiserv', capability: 'Payments', env: 'CERT \u2192 PROD', profile: 'Profile A', adapter: 'PaymentsAdapter', status: 'Pending' },
  { provider: 'Fiserv', capability: 'Embedded Finance', env: 'CERT \u2192 PROD', profile: 'Profile B', adapter: 'EmbeddedFinanceAdapter', status: 'Pending' },
  { provider: 'Fiserv', capability: 'Issuer Solutions', env: 'CERT \u2192 PROD', profile: 'Profile B', adapter: 'IssuerSolutionsAdapter', status: 'Pending' },
  { provider: 'CAS / CHIPS', capability: 'Settlement', env: 'TBD', profile: 'Separate', adapter: 'SettlementAdapter', status: 'TBD' },
  { provider: 'CGW', capability: 'Payment / Financial Rail', env: 'TBD', profile: 'Separate', adapter: 'CGWAdapter', status: 'TBD' },
  { provider: 'Payroll', capability: 'Payroll Operations (jgarcia_remic_ops)', env: 'TBD', profile: 'Separate', adapter: 'PayrollAdapter', status: 'TBD' }
];

export default function InstitutionalGatewayConsole() {
  const [loading, setLoading] = useState(false);
  const [matrixState, setMatrixState] = useState(integrationMatrix);

  const fetchStatuses = async () => {
    setLoading(true);
    // In a real implementation, this would ping a consolidated /api/v1/gateway/status endpoint
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-3">
            <Server className="text-emerald-500" />
            Institutional Gateway Matrix
          </h2>
          <p className="text-slate-400 mt-2">Unified control plane for all external financial infrastructure connections.</p>
        </div>
        <button onClick={fetchStatuses} disabled={loading} className="px-4 py-2 bg-slate-800 text-white rounded-lg flex items-center gap-2 hover:bg-slate-700 transition">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh Gateway
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800/50 text-slate-400 font-mono text-xs uppercase">
              <tr>
                <th className="px-6 py-4">Provider</th>
                <th className="px-6 py-4">Capability</th>
                <th className="px-6 py-4">Environment</th>
                <th className="px-6 py-4">Credential Profile</th>
                <th className="px-6 py-4">STOS Adapter</th>
                <th className="px-6 py-4">Certification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {matrixState.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4 font-bold text-white flex items-center gap-2">
                    {row.provider.includes('Fiserv') ? <Database size={14} className="text-emerald-500" /> : <Network size={14} className="text-blue-500" />}
                    {row.provider}
                  </td>
                  <td className="px-6 py-4">{row.capability}</td>
                  <td className="px-6 py-4 font-mono text-xs">
                    <span className="px-2 py-1 bg-slate-800 rounded text-slate-300">{row.env}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">{row.profile}</td>
                  <td className="px-6 py-4 font-mono text-xs text-emerald-400">{row.adapter}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${row.status === 'Pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-500'}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
