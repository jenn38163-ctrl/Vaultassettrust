import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Database, 
  Activity, 
  ShieldCheck, 
  ExternalLink, 
  Lock, 
  Zap, 
  Globe,
  RefreshCcw,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Link2,
  FileKey,
  Key,
  Copy,
  Plus,
  ArrowDownToLine,
  ChevronDown,
  ShieldAlert,
  Info,
  Trash2,
  X,
  Gauge,
  Activity as ActivityIcon,
  ToggleLeft,
  CircleOff
} from 'lucide-react';
import { liveInfrastructure, SECURE_CONFIG } from '../liveData';
import { sprint4Api } from '../lib/api';

const Infrastructure: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'endpoints' | 'credentials'>('credentials');
  const [credDirection, setCredDirection] = useState<'inbound' | 'outbound'>('inbound');
  const [metrics, setMetrics] = useState<any>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [resilience, setResilience] = useState<any[]>([]);

  useEffect(() => {
    fetchMetrics();
    fetchResilience();
    const interval = setInterval(() => {
      fetchMetrics();
      fetchResilience();
    }, 30000); 
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoadingMetrics(true);
      const data = await sprint4Api.getMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchResilience = async () => {
    try {
      const data = await sprint4Api.getResilienceStatus();
      setResilience(data);
    } catch (error) {
      console.error('Failed to fetch resilience status:', error);
    }
  };
  
  const [xPayTokens, setXPayTokens] = useState([
    { id: 't1', key: 'EM7CQH6UL1S15NE9882D21OKJpXTuF8oz1VwfmkLslvLKv4I', status: 'active', created: '2025-11-12' },
    { id: 't2', key: 'X2DN5FTK89KD7EAECU7921r5MOplwGH9VLEe7lxkDecFBUL2g', status: 'active', created: '2026-01-05' }
  ]);

  const [sslCerts, setSslCerts] = useState([
    { id: 's1', username: 'MO6897C88VO9Z4AD33...', status: 'active' },
    { id: 's2', username: 'Pending', status: 'pending' }
  ]);

  const [casConfigs, setCasConfigs] = useState([
    { id: 'cas1', name: SECURE_CONFIG.CAS_NAME || 'jgarcia_remic_ops', mid: SECURE_CONFIG.CAS_MID || '-225920', terminalId: SECURE_CONFIG.CAS_TERMINAL_ID || '410', network: 'Visa VTS', status: 'active', created: '2026-06-26' }
  ]);

  const [newCasName, setNewCasName] = useState('');
  const [newCasMid, setNewCasMid] = useState('');
  const [newCasTerminal, setNewCasTerminal] = useState('');
  const [newCasNetwork, setNewCasNetwork] = useState('Visa VTS');

  const handleAddXPayToken = () => {
    if (xPayTokens.length >= 10) return;
    const newKey = Array.from({length: 48}, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random() * 62))).join('');
    setXPayTokens([...xPayTokens, { 
      id: `t${Date.now()}`, 
      key: newKey, 
      status: 'active', 
      created: new Date().toISOString().split('T')[0] 
    }]);
  };

  const handleRemoveToken = (id: string) => {
    setXPayTokens(xPayTokens.filter(t => t.id !== id));
  };

  const handleAddSSL = () => {
    if (sslCerts.length >= 4) return;
    setSslCerts([...sslCerts, { 
      id: `s${Date.now()}`, 
      username: 'NEW_CERT_' + Math.floor(Math.random() * 1000), 
      status: 'pending' 
    }]);
  };

  const handleAddCasConfig = () => {
    if (!newCasName || !newCasMid || !newCasTerminal) return;
    setCasConfigs([...casConfigs, {
      id: `cas${Date.now()}`,
      name: newCasName,
      mid: newCasMid,
      terminalId: newCasTerminal,
      network: newCasNetwork,
      status: 'active',
      created: new Date().toISOString().split('T')[0]
    }]);
    setNewCasName('');
    setNewCasMid('');
    setNewCasTerminal('');
  };

  const handleRemoveCasConfig = (id: string) => {
    setCasConfigs(casConfigs.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Cloud Infrastructure</h2>
          <p className="text-slate-500">Authorized endpoints, Kong gateways, and fiduciary data relays.</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
           <button 
             onClick={() => setActiveTab('endpoints')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'endpoints' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Endpoints
           </button>
           <button 
             onClick={() => setActiveTab('credentials')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'credentials' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Credentials
           </button>
        </div>
      </div>

      {activeTab === 'endpoints' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <Cpu size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 uppercase tracking-tighter">Kong Gateway Cluster</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Konnect Environment: 199733e5e2</p>
                  </div>
                </div>
                <span className="px-4 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-full uppercase tracking-widest">Cluster Health: 100%</span>
              </div>

              <div className="divide-y divide-slate-100">
                 <GatewayNode 
                  name="Control Plane (US-Konnect)" 
                  status="Connected" 
                  endpoint="199733e5e2.us.cp.konghq.com" 
                  role="Cluster Master"
                  latency="14ms"
                />
                <GatewayNode 
                  name="Data Plane Node (Data Center A)" 
                  status="Online" 
                  endpoint="kong/kong-gateway:3.12" 
                  role="Data Plane"
                  latency="8ms"
                  isDataPlane
                />
                <GatewayNode 
                  name="Telemetry Server" 
                  status="Active" 
                  endpoint="199733e5e2.us.tp.konghq.com" 
                  role="Vitals / Logs"
                  latency="22ms"
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
                    <Globe size={24} />
                  </div>
                  <h3 className="font-black text-slate-900 uppercase tracking-tighter">RPC Node Registry</h3>
                </div>
                <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-full uppercase tracking-widest">Multi-Chain Sync</span>
              </div>

              <div className="divide-y divide-slate-100">
                {liveInfrastructure.map(node => (
                  <div key={node.id} className="p-8 hover:bg-slate-50/50 transition-colors group">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner ${node.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600'}`}>
                          {node.type === 'RPC' ? <Zap size={28} /> : node.type === 'Database' ? <Database size={28} /> : node.type === 'Gateway' ? <Link2 size={28} /> : <Server size={28} />}
                        </div>
                        <div>
                          <h4 className="font-black text-slate-900 text-lg uppercase tracking-tight group-hover:text-indigo-600 transition-colors">{node.name}</h4>
                          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-1">
                            <span className="bg-slate-100 px-2 py-0.5 rounded-lg text-slate-500 font-black uppercase tracking-widest text-[9px]">{node.provider}</span>
                            <span className="truncate max-w-[250px]">{node.url}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-10">
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Latency</p>
                          <p className="text-lg font-black font-mono text-emerald-600">{node.lastPing}</p>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                          <CheckCircle2 size={12} /> {node.status}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-10">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <Gauge size={24} />
                  </div>
                  <h3 className="font-black text-slate-900 uppercase tracking-tighter">System Diagnostics</h3>
                </div>
                <button onClick={fetchMetrics} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <RefreshCcw size={16} className={loadingMetrics ? 'animate-spin' : ''} />
                </button>
              </div>

              {metrics ? (
                <div className="grid grid-cols-2 gap-6">
                  <MetricCard 
                    label="System Uptime" 
                    value={`${Math.floor(metrics.uptime / 3600)}h ${Math.floor((metrics.uptime % 3600) / 60)}m`} 
                    sub="Continuous Operation"
                  />
                  <MetricCard 
                    label="Heap Usage" 
                    value={`${(metrics.memory.heapUsed / 1024 / 1024).toFixed(1)} MB`} 
                    sub={`Total: ${(metrics.memory.heapTotal / 1024 / 1024).toFixed(1)} MB`}
                  />
                  <MetricCard 
                    label="Throughput" 
                    value={`${metrics.requests_total.toLocaleString()}`} 
                    sub="Requests Served"
                  />
                  <MetricCard 
                    label="Avg Latency" 
                    value={`${metrics.db_latency_avg_ms} ms`} 
                    sub="Firestore Response"
                    trend={metrics.db_latency_avg_ms < 50 ? 'GOOD' : 'HIGH'}
                  />
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">
                  Initializing diagnostic bridge...
                </div>
              )}
            </div>

            {/* Platform Resilience (Sprint 6) */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                  <ActivityIcon size={24} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-tighter">Platform Resilience</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Circuit Breakers & Dependency Guardrails</p>
                </div>
              </div>

              <div className="space-y-4">
                {resilience.length > 0 ? resilience.map((cb, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        cb.state === 'CLOSED' ? 'bg-emerald-100 text-emerald-600' : 
                        cb.state === 'OPEN' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {cb.state === 'CLOSED' ? <Zap size={16} /> : <CircleOff size={16} />}
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{cb.service} Dependency</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                          Failures: <span className={cb.failures > 0 ? 'text-rose-500' : ''}>{cb.failures}</span> / Threshold: 5
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                        cb.state === 'CLOSED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                        cb.state === 'OPEN' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {cb.state}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="py-8 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">
                    No active circuit breakers detected.
                  </div>
                )}
              </div>
            </div>

            <div className="bg-[#0f172a] text-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-800 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
              <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 flex items-center gap-3">
                <Lock size={20} className="text-indigo-400" /> Security Vault
              </h3>
              <div className="space-y-8">
                <ConfigItem label="QuickNode Secret" value="QN_daf0dde6bc5...843a" />
                <ConfigItem label="Evervault App" value="app_648456158494" />
                <ConfigItem label="Supabase URL" value={SECURE_CONFIG.SUPABASE_URL} />
                <ConfigItem label="Visa Merchant" value="10110462_1761065403" />
                
                <button className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-indigo-900/40 text-xs">
                  Rotate Keys
                </button>
              </div>
            </div>

            <div className="bg-indigo-900 text-indigo-50 rounded-[2.5rem] p-10 shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform">
              <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                    <Database className="text-indigo-300" size={24} />
                  </div>
                  <h4 className="text-lg font-black uppercase tracking-tighter italic">Infura Gas Layer</h4>
                </div>
                <p className="text-sm text-indigo-200 leading-relaxed mb-8">
                  Transaction prioritization is managed by the Infura Aggressive Gas API. Current threshold optimized for <span className="text-white font-black underline decoration-indigo-400">Polygon L2</span>.
                </p>
                <div className="p-6 bg-black/30 rounded-3xl border border-white/5 shadow-inner">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Target Fee Threshold</p>
                  <p className="text-2xl font-black font-mono tracking-tighter">0.012 ETH <span className="text-xs font-bold opacity-40 ml-1">/ TX</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
           {/* Credentials Interface Header */}
           <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-10">
              <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
                 <button 
                  onClick={() => setCredDirection('inbound')}
                  className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${credDirection === 'inbound' ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' : 'bg-transparent text-slate-400 border-transparent hover:bg-slate-50'}`}
                 >
                   Inbound
                 </button>
                 <button 
                  onClick={() => setCredDirection('outbound')}
                  className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${credDirection === 'outbound' ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' : 'bg-transparent text-slate-400 border-transparent hover:bg-slate-50'}`}
                 >
                   Outbound
                 </button>
              </div>

              <div className="flex items-start gap-4 text-xs font-medium text-slate-500 mb-10 leading-relaxed">
                 <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                 <p>
                    You may use <span className="text-indigo-600 font-bold underline cursor-pointer">Two-way SSL <ExternalLink size={10} className="inline ml-0.5" /></span> or <span className="text-indigo-600 font-bold underline cursor-pointer">X-Pay Token <ExternalLink size={10} className="inline ml-0.5" /></span> for Visa to authenticate API calls.
                 </p>
              </div>

              {/* Two-Way SSL Section */}
              <div className="mb-16">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                    <div>
                       <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Two-Way SSL</h3>
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">You can have up to 4 active certificates.</p>
                    </div>
                    <button 
                      onClick={handleAddSSL}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
                      disabled={sslCerts.length >= 4}
                    >
                       <Plus size={18} /> Add Two-Way SSL
                    </button>
                 </div>

                 <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                   <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/50">
                           <th className="py-6 px-10 w-16"></th>
                           <th className="py-6 px-10">Username</th>
                           <th className="py-6 px-10 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sslCerts.map((cert) => (
                          <tr key={cert.id} className="hover:bg-slate-50 transition-colors group">
                             <td className="py-8 px-10"><ChevronDown size={18} className="text-slate-300" /></td>
                             <td className="py-8 px-10">
                                <div className="flex items-center gap-3">
                                   <span className={`font-mono font-bold text-sm ${cert.status === 'pending' ? 'text-slate-400 italic' : 'text-slate-900'}`}>{cert.username}</span>
                                   <Copy size={14} className="text-slate-300 hover:text-indigo-600 cursor-pointer" />
                                </div>
                             </td>
                             <td className="py-8 px-10 text-right">
                                <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${
                                  cert.status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-200'
                                }`}>
                                   {cert.status === 'active' ? <CheckCircle2 size={12} /> : <RefreshCcw size={12} className="animate-spin" />}
                                   {cert.status === 'active' ? 'Certificate active' : 'CSR not started'}
                                </span>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                 </div>

                 <div className="mt-8 space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Common Certificates</p>
                    <div className="bg-slate-50 border border-slate-100 rounded-3xl divide-y divide-slate-100">
                       <CommonCertItem name="Visa Development Platform Root Certificate" action="Sandbox Root CA" />
                       <CommonCertItem name="Visa Development Platform Intermediate Certificate" action="Sandbox Issuing CA" />
                       <CommonCertItem name="DigiCert Global Root CA certificate" action="DigiCert Global Root CA" />
                    </div>
                 </div>
              </div>

              {/* X-Pay Token Section - MANAGING SECURE CARD SETTLEMENT */}
              <div className="pt-10 border-t border-slate-100">
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                    <div>
                       <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">X-Pay Token Management</h3>
                          <span className="bg-amber-100 text-amber-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">PCI Level 1</span>
                       </div>
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Authorized for secure card settlement and TRID handling. Max 10 active tokens.</p>
                    </div>
                    <button 
                      onClick={handleAddXPayToken}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-slate-200 flex items-center gap-2 active:scale-95 disabled:bg-slate-200"
                      disabled={xPayTokens.length >= 10}
                    >
                       <Plus size={18} /> Add X-Pay Token
                    </button>
                 </div>

                 <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm mb-10">
                   <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/50">
                           <th className="py-6 px-10">Institutional API Key</th>
                           <th className="py-6 px-10">Created</th>
                           <th className="py-6 px-10">Status</th>
                           <th className="py-6 px-10 text-right">Management</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {xPayTokens.map((token) => (
                          <tr key={token.id} className="hover:bg-slate-50 transition-colors group">
                             <td className="py-8 px-10">
                                <div className="flex items-center gap-3">
                                   <span className="font-mono text-sm text-slate-600 font-bold truncate max-w-[320px]">{token.key}</span>
                                   <Copy size={14} className="text-slate-300 hover:text-indigo-600 cursor-pointer" />
                                </div>
                             </td>
                             <td className="py-8 px-10 text-xs font-bold text-slate-400 font-mono">{token.created}</td>
                             <td className="py-8 px-10">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></div>
                                  <span className="text-[10px] font-black uppercase text-emerald-600 tracking-tighter">Active Settlement</span>
                                </div>
                             </td>
                             <td className="py-8 px-10 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button className="p-2.5 bg-slate-100 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Rotate Token">
                                      <RefreshCcw size={16} />
                                   </button>
                                   <button 
                                      onClick={() => handleRemoveToken(token.id)}
                                      className="p-2.5 bg-slate-100 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all" 
                                      title="Revoke Token"
                                    >
                                      <Trash2 size={16} />
                                   </button>
                                </div>
                             </td>
                          </tr>
                        ))}
                        {xPayTokens.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-20 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">No active X-Pay tokens configured</td>
                          </tr>
                        )}
                      </tbody>
                   </table>
                 </div>

               {/* Cardholder Authorization System (CAS) Section */}
               <div className="pt-10 border-t border-slate-100 mt-16 mb-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                     <div>
                        <div className="flex items-center gap-3">
                           <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Cardholder Authorization System (CAS)</h3>
                           <span className="bg-indigo-100 text-indigo-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Active Routing</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Configured Merchant IDs (MIDs) and Terminal identifiers for real-time auth processing.</p>
                     </div>
                  </div>

                  {/* CAS Form */}
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5">Profile Name</label>
                      <input 
                        type="text"
                        value={newCasName}
                        onChange={(e) => setNewCasName(e.target.value)}
                        placeholder="e.g. jgarcia_remic_ops"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5">Merchant ID (MID)</label>
                      <input 
                        type="text"
                        value={newCasMid}
                        onChange={(e) => setNewCasMid(e.target.value)}
                        placeholder="e.g. -225920"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5">Terminal ID / Port</label>
                      <input 
                        type="text"
                        value={newCasTerminal}
                        onChange={(e) => setNewCasTerminal(e.target.value)}
                        placeholder="e.g. 410"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <button 
                        onClick={handleAddCasConfig}
                        disabled={!newCasName || !newCasMid || !newCasTerminal}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-md shadow-indigo-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-1.5"
                      >
                        <Plus size={14} /> Register CAS
                      </button>
                    </div>
                  </div>

                  {/* CAS Table */}
                  <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                       <thead>
                         <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest bg-slate-50/50">
                            <th className="py-6 px-10">CAS Profile</th>
                            <th className="py-6 px-10">Merchant ID (MID)</th>
                            <th className="py-6 px-10">Terminal ID</th>
                            <th className="py-6 px-10">Network</th>
                            <th className="py-6 px-10">Status</th>
                            <th className="py-6 px-10 text-right">Action</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100 bg-white">
                         {casConfigs.map((cfg) => (
                           <tr key={cfg.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="py-8 px-10">
                                 <span className="font-mono text-sm text-indigo-600 font-bold">{cfg.name}</span>
                              </td>
                              <td className="py-8 px-10 text-xs font-bold font-mono text-slate-700">{cfg.mid}</td>
                              <td className="py-8 px-10 text-xs font-bold font-mono text-slate-500">{cfg.terminalId}</td>
                              <td className="py-8 px-10 text-xs font-bold text-slate-400 font-mono">{cfg.network}</td>
                              <td className="py-8 px-10">
                                 <div className="flex items-center gap-2">
                                   <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></div>
                                   <span className="text-[10px] font-black uppercase text-emerald-600 tracking-tighter">Authorized</span>
                                 </div>
                              </td>
                              <td className="py-8 px-10 text-right">
                                 <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                       onClick={() => handleRemoveCasConfig(cfg.id)}
                                       className="p-2.5 bg-slate-100 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all" 
                                       title="Revoke Profile"
                                    >
                                       <Trash2 size={16} />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                         ))}
                         {casConfigs.length === 0 && (
                           <tr>
                             <td colSpan={6} className="py-20 text-center text-slate-400 font-black uppercase tracking-widest text-[10px]">No active CAS gateways registered</td>
                           </tr>
                         )}
                       </tbody>
                    </table>
                  </div>
               </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Visa VTS & VIAP Payload Encryption (MLE & FLE)</p>
                        <div className="bg-slate-50 border border-slate-200 p-8 rounded-[2rem] overflow-hidden group">
                           <div className="flex items-center gap-4 mb-8">
                             <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                                <ShieldCheck className="text-indigo-600" size={24} />
                             </div>
                             <div>
                                <h4 className="font-black text-slate-900 uppercase tracking-tight">JWE Encryption & JWS Signature</h4>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Symmetric A256GCM & RS256/PS256 Key Exchange</p>
                             </div>
                           </div>
                           <div className="space-y-4">
                              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visa Sign ID (kid)</span>
                                 <span className="text-sm font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">715EA257</span>
                              </div>
                              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visa Enc ID (kid)</span>
                                 <span className="text-sm font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">77F95D98</span>
                              </div>
                              <div className="flex justify-between items-center pt-2">
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inbound Cert ID (kid)</span>
                                 <span className="text-sm font-mono font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">49YOKJPH154IHNJ6L3CH...</span>
                              </div>
                           </div>
                           <div className="mt-8 flex gap-2">
                             <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 focus:outline-none">
                                <CheckCircle2 size={12} /> JWE Verified
                             </span>
                             <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 focus:outline-none">
                                <CheckCircle2 size={12} /> JWS Signing Intact
                             </span>
                           </div>
                        </div>
                    </div>
                    <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8">
                       <h4 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                          <ShieldAlert size={14} className="text-indigo-600" /> Security Advisory
                       </h4>
                       <p className="text-xs text-indigo-700 leading-relaxed mb-4">
                          Visa Token Services (VTS) enforces JSON Object Signing and Encryption (JOSE). Ensure your payload conforms to JWE standard using: <span className="font-mono bg-indigo-100 px-1 py-0.5 rounded">RSA-OAEP-256</span> algorithm & <span className="font-mono bg-indigo-100 px-1 py-0.5 rounded">A256GCM</span> encoding.
                       </p>
                       <p className="text-xs text-indigo-700 leading-relaxed mb-6">
                          For Inbound requests, sign using your private key generated with <span className="font-mono bg-indigo-100 px-1 py-0.5 rounded">alg: PS256</span>. Outbound will be signed with Visa's signing cert.
                       </p>
                       <button className="text-[10px] font-black text-indigo-600 uppercase underline decoration-indigo-300 tracking-widest hover:text-indigo-800 transition-colors">
                          Download Public Keys
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; sub: string; trend?: 'GOOD' | 'HIGH' }> = ({ label, value, sub, trend }) => (
  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <div className="flex items-baseline gap-2">
      <span className="text-lg font-black text-slate-900 tracking-tight">{value}</span>
      {trend && (
        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${trend === 'GOOD' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
          {trend}
        </span>
      )}
    </div>
    <p className="text-[9px] text-slate-500 font-medium mt-1">{sub}</p>
  </div>
);

const CommonCertItem: React.FC<{ name: string; action: string }> = ({ name, action }) => (
  <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
     <span className="text-xs font-bold text-slate-600">{name}</span>
     <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors">
        <ArrowDownToLine size={14} /> {action}
     </button>
  </div>
);

const GatewayNode: React.FC<{ name: string; status: string; endpoint: string; role: string; latency: string; isDataPlane?: boolean }> = ({ name, status, endpoint, role, latency, isDataPlane }) => (
  <div className="p-8 hover:bg-slate-50/80 transition-all group border-b border-slate-50 last:border-0">
     <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
           <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDataPlane ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-900'}`}>
              <Link2 size={24} />
           </div>
           <div>
              <p className="font-black text-slate-900 uppercase tracking-tight">{name}</p>
              <p className="text-[10px] font-mono text-slate-400 font-bold mt-1">{endpoint}</p>
           </div>
        </div>
        <div className="flex items-center gap-8">
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</p>
              <p className="text-xs font-black text-slate-700">{role}</p>
           </div>
           <div className="text-right w-16">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ping</p>
              <p className="text-xs font-black font-mono text-emerald-600">{latency}</p>
           </div>
           <div className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[9px] font-black uppercase tracking-widest border border-emerald-100">
              {status}
           </div>
        </div>
     </div>
  </div>
);

const ConfigItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="group">
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
      {label}
    </p>
    <div className="p-4 bg-white/5 border border-white/10 rounded-2xl font-mono text-[10px] text-slate-400 group relative overflow-hidden transition-all hover:border-indigo-500/50">
      {value}
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl cursor-pointer">
        <span className="text-[8px] font-black uppercase tracking-widest flex items-center gap-2">
          <RefreshCcw size={10} /> Rotate Registry Key
        </span>
      </div>
    </div>
  </div>
);

export default Infrastructure;