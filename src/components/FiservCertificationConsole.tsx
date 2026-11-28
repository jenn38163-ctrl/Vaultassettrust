import React, { useState, useEffect } from 'react';
import { Network, Activity, Lock, CheckCircle2, AlertTriangle, ShieldCheck, Database, FileKey, XCircle, RefreshCw } from 'lucide-react';

const products = [
  { id: 'BANKING_HUB', name: 'Banking Hub', env: 'CERT' },
  { id: 'PAYMENTS', name: 'Payments', env: 'CERT' },
  { id: 'EMBEDDED_FINANCE', name: 'Embedded Finance', env: 'CERT' },
  { id: 'ISSUER_SOLUTIONS', name: 'Issuer Solutions', env: 'CERT' }
];

export default function FiservCertificationConsole() {
  const [statuses, setStatuses] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    setLoading(true);
    const newStatuses: Record<string, any> = {};
    for (const p of products) {
      try {
        const res = await fetch(`/api/v1/fiserv/oauth/status?product=${p.id}`);
        const data = await res.json();
        newStatuses[p.id] = data;
      } catch (err) {
        newStatuses[p.id] = { success: false, error: err };
      }
    }
    setStatuses(newStatuses);
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    if (status?.includes('PRODUCTION_CONNECTED')) return 'text-emerald-500';
    if (status?.includes('CERTIFICATION_CONNECTED')) return 'text-amber-500';
    if (status?.includes('ERROR')) return 'text-rose-500';
    return 'text-slate-500';
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-3">
            <ShieldCheck className="text-emerald-500" />
            Fiserv Integration Certification
          </h2>
          <p className="text-slate-400 mt-2">Test and validate multi-product API integration before production.</p>
        </div>
        <button onClick={fetchStatuses} disabled={loading} className="px-4 py-2 bg-slate-800 text-white rounded-lg flex items-center gap-2 hover:bg-slate-700 transition">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh Status
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {products.map(p => {
          const s = statuses[p.id];
          const isReady = s?.success && s?.tokenState?.status === 'ACTIVE';
          const statusText = s?.config?.environment === 'sandbox' ? 'CERT ── READY' : (s?.config?.environment === 'production' ? 'PROD ── READY' : 'UNCONFIGURED');
          
          return (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Database size={18} className="text-slate-400" />
                  {p.name}
                </h3>
                <span className={`text-sm font-mono font-bold ${isReady ? 'text-emerald-500' : 'text-slate-500'}`}>
                  {isReady ? statusText : 'NOT READY'}
                </span>
              </div>
              
              <div className="space-y-2 mt-4 text-sm text-slate-400 font-mono">
                <div className="flex justify-between">
                  <span>OAuth Configuration</span>
                  {s?.config?.isActive ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-slate-600" />}
                </div>
                <div className="flex justify-between">
                  <span>API Connectivity</span>
                  {s?.tokenState?.status === 'ACTIVE' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-slate-600" />}
                </div>
                <div className="flex justify-between">
                  <span>Required API Tests</span>
                  <XCircle size={16} className="text-slate-600" />
                </div>
                <div className="flex justify-between">
                  <span>Audit Evidence</span>
                  <span className="text-slate-500">SEALED</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
