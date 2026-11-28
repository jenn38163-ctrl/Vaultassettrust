import React, { useState, useEffect } from 'react';
import { Cloud, CheckCircle2, XCircle, AlertCircle, RefreshCw, Activity, ShieldCheck, Globe, Lock, Cpu, Database, Network, Shield, Zap, Users, ShieldAlert, HardDrive } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cloudflareService, CloudflareMatrixResponse, CloudflareZone, CloudflareZeroTrustData } from '../services/CloudflareService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const SECURITY_EVENTS_DATA = [
    { time: '00:00', threats: 120, legitimate: 1500 },
    { time: '04:00', threats: 85, legitimate: 1200 },
    { time: '08:00', threats: 450, legitimate: 4500 },
    { time: '12:00', threats: 890, legitimate: 8500 },
    { time: '16:00', threats: 620, legitimate: 6000 },
    { time: '20:00', threats: 200, legitimate: 2500 },
    { time: '24:00', threats: 150, legitimate: 1800 },
];

export default function CloudflareMonitor({ addToast }: { addToast?: (message: string) => void }) {
    const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SECURITY_WAF' | 'ZERO_TRUST' | 'EDGE_COMPUTE'>('OVERVIEW');
    const [matrix, setMatrix] = useState<CloudflareMatrixResponse | null>(null);
    const [zones, setZones] = useState<CloudflareZone[]>([]);
    const [ztData, setZtData] = useState<CloudflareZeroTrustData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async (isBackgroundPoll = false) => {
        if (!isBackgroundPoll) {
            setLoading(true);
        }
        setError(null);
        try {
            const [matrixRes, zonesRes, ztRes] = await Promise.all([
                cloudflareService.fetchCompatibilityMatrix(),
                cloudflareService.fetchZones(),
                cloudflareService.fetchZeroTrust()
            ]);
            
            setMatrix(prevMatrix => {
                if (isBackgroundPoll && prevMatrix && addToast) {
                    matrixRes.matrix.forEach(newService => {
                        const oldService = prevMatrix.matrix.find(s => s.id === newService.id);
                        if (oldService && oldService.compatibility === 'COMPATIBLE' && newService.compatibility === 'INCOMPATIBLE') {
                            addToast(`WARNING: Cloudflare ${newService.name} is now INCOMPATIBLE`);
                        }
                    });
                }
                return matrixRes;
            });
            
            setZones(zonesRes.zones || []);
            setZtData(ztRes);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch status');
        } finally {
            if (!isBackgroundPoll) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchData();
        const intervalId = setInterval(() => fetchData(true), 30 * 60 * 1000); // Poll every 30 minutes
        return () => clearInterval(intervalId);
    }, []);

    const compatibleCount = matrix?.matrix.filter(s => s.compatibility === 'COMPATIBLE').length || 0;
    const totalCount = matrix?.matrix.length || 0;

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-full flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-orange-500" /> Cloudflare Mission Control
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">Global Edge Network & Zero Trust Access</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                        {['OVERVIEW', 'SECURITY_WAF', 'ZERO_TRUST', 'EDGE_COMPUTE'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors ${
                                    activeTab === tab ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                                }`}
                            >
                                {tab.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={fetchData}
                        disabled={loading}
                        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {error && !matrix && (
                    <div className="text-center p-6 bg-rose-500/10 border border-rose-500/20 rounded-lg mb-6">
                        <AlertCircle className="w-6 h-6 text-rose-400 mx-auto mb-2" />
                        <div className="text-sm text-rose-300">{error}</div>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {activeTab === 'OVERVIEW' && (
                        <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 flex flex-col justify-between">
                                    <div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">API Token Status</div>
                                        {loading ? (
                                            <div className="h-6 w-24 bg-slate-800 animate-pulse rounded"></div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                {matrix?.status === 'ACTIVE' && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
                                                {matrix?.status === 'INVALID' && <AlertCircle className="w-5 h-5 text-rose-500" />}
                                                {matrix?.status === 'API_ERROR' && <AlertCircle className="w-5 h-5 text-amber-500" />}
                                                <span className={`font-mono font-bold text-lg ${
                                                    matrix?.status === 'ACTIVE' ? 'text-emerald-400' :
                                                    matrix?.status === 'INVALID' ? 'text-rose-400' : 'text-amber-400'
                                                }`}>
                                                    {matrix?.status || 'UNKNOWN'}
                                                </span>
                                            </div>
                                        )}
                                        {matrix?.message && matrix.status !== 'ACTIVE' && (
                                            <div className="mt-2 text-[10px] text-amber-500/80 font-mono">
                                                {matrix.message}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-800/50">
                                        <div className="flex justify-between items-center">
                                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Integrated Services</div>
                                            <div className="text-xl font-mono font-black text-white">
                                                {compatibleCount} <span className="text-sm text-slate-500 font-sans">/ {totalCount}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800">
                                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-sky-400" /> Managed Zones
                                    </h4>
                                    <div className="space-y-3">
                                        {loading ? (
                                            <div className="space-y-2">
                                                <div className="h-10 bg-slate-900 animate-pulse rounded"></div>
                                                <div className="h-10 bg-slate-900 animate-pulse rounded"></div>
                                            </div>
                                        ) : zones.length > 0 ? (
                                            zones.map(zone => (
                                                <div key={zone.id} className="flex items-center justify-between p-3 bg-slate-900 rounded border border-slate-800/50">
                                                    <div>
                                                        <div className="font-bold text-slate-300 text-sm">{zone.name}</div>
                                                        <div className="text-[9px] text-slate-500 font-mono mt-1">{zone.id}</div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                                                            {zone.status}
                                                        </span>
                                                        {zone.plan && (
                                                            <span className="text-[9px] text-sky-400 uppercase tracking-widest">{zone.plan.name} Plan</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center text-slate-500 text-sm py-4">No zones found or lacking permissions.</div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-6">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-indigo-400" /> Platform Compatibility Matrix
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {loading ? (
                                        Array(6).fill(0).map((_, i) => (
                                            <div key={i} className="h-12 bg-slate-900 animate-pulse rounded-lg border border-slate-800/50"></div>
                                        ))
                                    ) : (
                                        matrix?.matrix.map((service, idx) => (
                                            <motion.div 
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.02 }}
                                                key={service.id} 
                                                className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800/50"
                                            >
                                                <div className="text-xs font-bold text-slate-300">{service.name}</div>
                                                <div className={`flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                                                    service.compatibility === 'COMPATIBLE' 
                                                        ? 'bg-emerald-500/10 text-emerald-400' 
                                                        : 'bg-rose-500/10 text-rose-400'
                                                }`}>
                                                    {service.compatibility === 'COMPATIBLE' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                </div>
                                            </motion.div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'SECURITY_WAF' && (
                        <motion.div key="security" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-slate-950 p-6 rounded-lg border border-rose-500/20">
                                    <div className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Shield className="w-4 h-4" /> Threats Blocked (24h)
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">2,525</div>
                                    <div className="text-[10px] text-slate-500 mt-2">WAF Managed Rules & Rate Limiting</div>
                                </div>
                                <div className="bg-slate-950 p-6 rounded-lg border border-emerald-500/20">
                                    <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4" /> Legitimate Requests
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">32.5M</div>
                                    <div className="text-[10px] text-slate-500 mt-2">Successfully routed to origins</div>
                                </div>
                                <div className="bg-slate-950 p-6 rounded-lg border border-amber-500/20">
                                    <div className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Activity className="w-4 h-4" /> API Shield Endpoints
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">14</div>
                                    <div className="text-[10px] text-slate-500 mt-2">Schema validation enforcing strict MTLS</div>
                                </div>
                            </div>

                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-6">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">Traffic Analysis</h4>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={SECURITY_EVENTS_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorLegit" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="time" stroke="#475569" fontSize={10} tickMargin={10} />
                                            <YAxis stroke="#475569" fontSize={10} />
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                            <RechartsTooltip 
                                                contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '0.5rem', fontSize: '12px' }}
                                                itemStyle={{ color: '#e2e8f0' }}
                                            />
                                            <Area type="monotone" dataKey="legitimate" stroke="#10b981" fillOpacity={1} fill="url(#colorLegit)" name="Legitimate" />
                                            <Area type="monotone" dataKey="threats" stroke="#f43f5e" fillOpacity={1} fill="url(#colorThreats)" name="Blocked Threats" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'ZERO_TRUST' && (
                        <motion.div key="zerotrust" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 flex items-center justify-between">
                                    <div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                            <Lock className="w-4 h-4 text-indigo-400" /> Active Authenticated Sessions
                                        </div>
                                        <div className="text-3xl font-mono font-black text-white mt-2">{ztData?.activeSessions || 0}</div>
                                    </div>
                                    <div className="h-12 w-12 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                        <Users className="w-5 h-5 text-indigo-400" />
                                    </div>
                                </div>
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 flex items-center justify-between">
                                    <div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                            <ShieldAlert className="w-4 h-4 text-rose-400" /> Blocked Access Attempts
                                        </div>
                                        <div className="text-3xl font-mono font-black text-white mt-2">{ztData?.blockedAttempts24h || 0}</div>
                                    </div>
                                    <div className="h-12 w-12 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                                        <Lock className="w-5 h-5 text-rose-400" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-6">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">Active Zero Trust Policies</h4>
                                <div className="space-y-3">
                                    {ztData?.policies.map(policy => (
                                        <div key={policy.id} className="flex items-center justify-between p-4 bg-slate-900 rounded border border-slate-800/50">
                                            <div>
                                                <div className="font-bold text-slate-200 text-sm">{policy.name}</div>
                                                <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                                                    <Lock className="w-3 h-3" /> Requires: {policy.requirement}
                                                </div>
                                            </div>
                                            <div className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest rounded border border-emerald-500/20">
                                                {policy.action}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'EDGE_COMPUTE' && (
                        <motion.div key="edge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-sky-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Zap className="w-4 h-4" /> Workers Invocations
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">1.2M</div>
                                    <div className="text-[10px] text-slate-500 mt-2">Across 3 deployed scripts</div>
                                </div>
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Database className="w-4 h-4" /> D1 Database Queries
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">452K</div>
                                    <div className="text-[10px] text-slate-500 mt-2">Global distributed reads</div>
                                </div>
                                <div className="bg-slate-950 p-6 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <HardDrive className="w-4 h-4" /> R2 Storage Egress
                                    </div>
                                    <div className="text-3xl font-mono font-black text-white mt-2">42.5 GB</div>
                                    <div className="text-[10px] text-slate-500 mt-2">Zero egress fee object storage</div>
                                </div>
                            </div>

                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-6">
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">Active Deployments</h4>
                                <div className="space-y-4">
                                    {[
                                        { name: 'Fedwire Router', type: 'Worker', route: 'api.treasury.local/fedwire/*', latency: '12ms' },
                                        { name: 'Fiduciary AI Gateway', type: 'Workers AI', route: 'api.treasury.local/ai/*', latency: '450ms' },
                                        { name: 'Asset Ledger DB', type: 'D1', route: 'Internal Binding', latency: '4ms' },
                                        { name: 'Frontend Application', type: 'Pages', route: 'treasury-dashboard.pages.dev', latency: 'CDN Edge' },
                                    ].map((dep, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-900 rounded border border-slate-800/50">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 bg-slate-800 rounded-lg flex items-center justify-center border border-slate-700">
                                                    {dep.type === 'Worker' || dep.type === 'Workers AI' ? <Cpu className="w-5 h-5 text-sky-400" /> : 
                                                     dep.type === 'D1' ? <Database className="w-5 h-5 text-purple-400" /> : 
                                                     <Globe className="w-5 h-5 text-emerald-400" />}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-200 text-sm">{dep.name}</div>
                                                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{dep.route}</div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[9px] font-bold uppercase tracking-widest rounded">
                                                    {dep.type}
                                                </span>
                                                <span className="text-[10px] font-mono text-emerald-400 mt-1">{dep.latency} avg</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
