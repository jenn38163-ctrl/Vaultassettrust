import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, CheckCircle2, XCircle, RefreshCw, Send, Copy, Check, Terminal, Globe, Lock, Activity, AlertTriangle } from 'lucide-react';

interface WebhookLog {
  id: string;
  timestamp: string;
  transactionId: string;
  amount?: number;
  currency?: string;
  productType?: string;
  status: 'ALLOWED' | 'BLOCKED';
  responseCode: number;
  reason: string;
  payload: any;
  clientIp?: string;
}

export function ShieldWallWebhookPanel() {
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [testTxId, setTestTxId] = useState(`TX-TEST-${Math.floor(Math.random() * 90000 + 10000)}`);
  const [testAmount, setTestAmount] = useState('2500');
  const [shouldFail, setShouldFail] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const webhookUrl = `${window.location.origin}/api/webhooks/shieldwall`;

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/webhooks/shieldwall/logs');
      const data = await res.json();
      if (data.list) {
        setLogs(data.list);
      }
    } catch (err) {
      console.error('Failed to fetch ShieldWall logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleTestWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // 1. Configure test rule
      await fetch('/api/webhooks/shieldwall/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: testTxId,
          amount: Number(testAmount) || 2500,
          currency: 'USD',
          shouldFail
        })
      });

      // 2. Dispatch webhook request to /api/webhooks/shieldwall
      const dispatchRes = await fetch('/api/webhooks/shieldwall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: testTxId,
          amount: Number(testAmount) || 2500,
          currency: 'USD',
          productType: 'VOUCHER',
          createdAt: new Date().toISOString()
        })
      });

      const resultJson = await dispatchRes.json().catch(() => ({ status: dispatchRes.status }));
      setTestResult({
        status: dispatchRes.status,
        ok: dispatchRes.ok,
        data: resultJson
      });

      await fetchLogs();
    } catch (err: any) {
      setTestResult({
        status: 500,
        ok: false,
        data: { error: err.message || 'Network error' }
      });
    } finally {
      setLoading(false);
    }
  };

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-xl relative overflow-hidden border border-indigo-500/20">
        <div className="absolute -right-12 -bottom-12 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold tracking-wider uppercase">
              <Shield size={14} /> Transaction Security & ShieldWall
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
              ShieldWall Webhook Receiver & Security Gate
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              ShieldWall intercepts, verifies, and audits real-time transaction payloads before they enter fulfillment networks. Return <span className="font-mono text-emerald-400 font-bold">200 OK</span> for verified transactions or <span className="font-mono text-rose-400 font-bold">404 Not Found</span> to block suspicious or unrecognized transactions.
            </p>
          </div>
          <div className="flex flex-col gap-3 shrink-0">
            <button
              onClick={fetchLogs}
              className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Security Logs
            </button>
          </div>
        </div>
      </div>

      {/* Webhook Endpoint Info Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Globe size={22} />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Active Webhook Ingest URL</span>
            <code className="text-xs font-mono font-bold text-slate-800 break-all">{webhookUrl}</code>
          </div>
        </div>
        <button
          onClick={copyWebhookUrl}
          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
        >
          {copiedUrl ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          {copiedUrl ? 'Copied URL' : 'Copy Endpoint'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Test / Simulate Webhook */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Terminal size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight italic">
                Simulate ShieldWall Request
              </h3>
              <p className="text-xs text-slate-500">Dispatch a test transaction payload to verify security filtering.</p>
            </div>
          </div>

          <form onSubmit={handleTestWebhook} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Transaction ID
              </label>
              <input
                type="text"
                value={testTxId}
                onChange={(e) => setTestTxId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Amount (USD Cents)
              </label>
              <input
                type="number"
                value={testAmount}
                onChange={(e) => setTestAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/60 cursor-pointer" onClick={() => setShouldFail(!shouldFail)}>
              <input
                type="checkbox"
                checked={shouldFail}
                onChange={(e) => setShouldFail(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <div className="select-none">
                <span className="block text-xs font-bold text-slate-800">Simulate Blocked / Fraudulent Transaction</span>
                <span className="block text-[10px] text-slate-500">Forces ShieldWall to respond with 404 Not Found & reject payload</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
              Dispatch Test Webhook POST
            </button>
          </form>

          {testResult && (
            <div className={`p-5 rounded-2xl border text-xs space-y-2 ${
              testResult.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5 uppercase tracking-wider">
                  {testResult.ok ? <CheckCircle2 size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-rose-600" />}
                  HTTP Response: {testResult.status} {testResult.ok ? 'OK (Allowed)' : 'NOT FOUND (Blocked)'}
                </span>
              </div>
              <pre className="bg-white/80 p-3 rounded-xl font-mono text-[11px] overflow-x-auto border border-black/5 text-slate-800">
                {JSON.stringify(testResult.data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Right Column: Recent Webhook Logs & Live Monitoring */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <Activity size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight italic">
                  ShieldWall Webhook Audit Trail
                </h3>
                <p className="text-xs text-slate-500">Live stream of verification checks and decisions.</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-mono font-bold rounded-full">
              {logs.length} Total Events
            </span>
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 font-medium text-xs">
                No webhook verification events recorded yet. Dispatch a test webhook above.
              </div>
            ) : (
              logs.map((log) => (
                <div 
                  key={log.id} 
                  className={`p-4 rounded-2xl border transition-all ${
                    log.status === 'ALLOWED' 
                      ? 'bg-emerald-50/30 border-emerald-100 hover:border-emerald-200' 
                      : 'bg-rose-50/30 border-rose-100 hover:border-rose-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase ${
                        log.status === 'ALLOWED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        HTTP {log.responseCode} {log.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-800">{log.transactionId}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="mt-2 text-xs space-y-1">
                    <p className="text-slate-700 font-medium">{log.reason}</p>
                    <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono pt-1">
                      <span>Amount: ${((log.amount || 0) / 100).toFixed(2)} {log.currency || 'USD'}</span>
                      <span>IP: {log.clientIp || '127.0.0.1'}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
