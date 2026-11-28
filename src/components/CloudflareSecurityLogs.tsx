import React, { useState, useEffect } from 'react';
import { 
    ShieldAlert, ShieldCheck, Shield, Users, Globe, Activity, Search, 
    RefreshCw, AlertTriangle, Check, Trash2, X, Plus, Filter, 
    Download, ArrowRight, Ban, Info, AlertCircle, FileSpreadsheet, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend 
} from 'recharts';

interface SecurityEvent {
    id: string;
    ip: string;
    country: string;
    countryCode: string;
    action: 'Blocked' | 'Challenged' | 'Logged' | string;
    rule: string;
    threatScore: number;
    timestamp: string;
    userAgent: string;
    path: string;
}

interface BlockedIP {
    id?: string;
    ip: string;
    reason: string;
    timestamp: string;
    cfSuccess?: boolean;
    cfMessage?: string;
}

interface SecurityLogsData {
    firewallActivity: Array<{ time: string; blocked: number; challenged: number; allowed: number }>;
    threatCategories: Array<{ category: string; count: number; percentage: number; color: string }>;
    visitorDistribution: Array<{ country: string; countryCode: string; requests: number; blocked: number }>;
    securityEvents: SecurityEvent[];
}

export default function CloudflareSecurityLogs({ addToast }: { addToast?: (message: string) => void }) {
    const [data, setData] = useState<SecurityLogsData | null>(null);
    const [blockedIps, setBlockedIps] = useState<BlockedIP[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [lastSynced, setLastSynced] = useState<Date | null>(null);

    // Filter and search states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAction, setSelectedAction] = useState<string>('ALL');
    const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
    
    // IP Block input states
    const [newIp, setNewIp] = useState('');
    const [blockReason, setBlockReason] = useState('');
    const [showBlockModal, setShowBlockModal] = useState(false);

    // Fetch primary logs data and custom blocklist
    const fetchSecurityData = async (isPoll = false) => {
        if (!isPoll) setLoading(true);
        setError(null);
        try {
            const [logsRes, blockRes] = await Promise.all([
                fetch('/api/cloudflare/security-logs'),
                fetch('/api/cloudflare/firewall/blocked-ips')
            ]);

            if (!logsRes.ok || !blockRes.ok) {
                throw new Error('Failed to retrieve logs or blocklists from server.');
            }

            const logsData = await logsRes.json();
            const blockedData = await blockRes.json();

            setData(logsData);
            setBlockedIps(blockedData);
            setLastSynced(new Date());
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Error executing analytics queries.');
        } finally {
            if (!isPoll) setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecurityData();
        const interval = setInterval(() => fetchSecurityData(true), 60 * 1000); // Live sync every minute
        return () => clearInterval(interval);
    }, []);

    // Handle blocking a new IP
    const handleBlockIp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newIp.trim()) return;

        // Simple IP validation
        const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[a-fA-F0-9]{1,4}:){7}[a-fA-F0-9]{1,4}$/;
        if (!ipRegex.test(newIp.trim())) {
            if (addToast) addToast('Invalid IP Address format');
            return;
        }

        setActionLoading('BLOCKING');
        try {
            const res = await fetch('/api/cloudflare/firewall/block', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ip: newIp.trim(), reason: blockReason })
            });
            const result = await res.json();
            
            if (res.ok && result.success) {
                if (addToast) {
                    addToast(`IP ${newIp} Blocked successfully!`);
                    if (result.cfSuccess) {
                        addToast(`Cloudflare WAF Rule Deployed!`);
                    }
                }
                setNewIp('');
                setBlockReason('');
                setShowBlockModal(false);
                fetchSecurityData(true);
            } else {
                throw new Error(result.error || result.message || 'Block instruction rejected.');
            }
        } catch (err: any) {
            if (addToast) addToast(`WAF Block Error: ${err.message}`);
        } finally {
            setActionLoading(null);
        }
    };

    // Handle unblocking an IP
    const handleUnblockIp = async (ip: string) => {
        setActionLoading(ip);
        try {
            const res = await fetch('/api/cloudflare/firewall/unblock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ip })
            });
            const result = await res.json();

            if (res.ok && result.success) {
                if (addToast) {
                    addToast(`IP ${ip} Whitelisted/Unblocked!`);
                    if (result.cfSuccess) {
                        addToast(`Cloudflare WAF Rule Revoked.`);
                    }
                }
                fetchSecurityData(true);
            } else {
                throw new Error(result.error || result.message || 'Unblock instruction rejected.');
            }
        } catch (err: any) {
            if (addToast) addToast(`WAF Unblock Error: ${err.message}`);
        } finally {
            setActionLoading(null);
        }
    };

    // Export logs to CSV
    const exportLogsToCSV = () => {
        if (!data || data.securityEvents.length === 0) return;
        
        const headers = 'ID,IP Address,Country,Action,Triggered Rule,Threat Score,Timestamp,Request Path,User Agent\n';
        const rows = data.securityEvents.map(evt => {
            return `"${evt.id}","${evt.ip}","${evt.country}","${evt.action}","${evt.rule.replace(/"/g, '""')}","${evt.threatScore}","${evt.timestamp}","${evt.path}","${evt.userAgent.replace(/"/g, '""')}"`;
        }).join('\n');

        const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Cloudflare_Security_Logs_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (addToast) addToast('Security Logs CSV Export Complete');
    };

    // Pre-populate IP from Security Log event directly into the blocker
    const initiateBlockFromLog = (ip: string, reason: string) => {
        setNewIp(ip);
        setBlockReason(`Blocked: Triggered security rule [${reason}]`);
        setShowBlockModal(true);
    };

    // Filtered events calculation
    const filteredEvents = data?.securityEvents.filter(evt => {
        const matchesSearch = 
            evt.ip.toLowerCase().includes(searchTerm.toLowerCase()) ||
            evt.rule.toLowerCase().includes(searchTerm.toLowerCase()) ||
            evt.path.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesAction = selectedAction === 'ALL' || evt.action.toUpperCase() === selectedAction.toUpperCase();
        const matchesCountry = selectedCountry === 'ALL' || evt.country.toUpperCase() === selectedCountry.toUpperCase();

        return matchesSearch && matchesAction && matchesCountry;
    }) || [];

    // Unique countries list for logs filter
    const countriesInLogs = Array.from(new Set(data?.securityEvents.map(e => e.country) || []));

    if (loading && !data) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 h-full flex flex-col justify-center items-center">
                <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
                <p className="text-xs text-slate-400 font-mono uppercase tracking-widest">Compiling Cloudflare Threat Intel Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-full flex flex-col overflow-hidden">
            {/* Header section */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-rose-500" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">
                            Cloudflare Security Analytics
                        </h3>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">
                        WAF Firewall Logs, Threat Categories & Real-time Edge Mitigation
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    {lastSynced && (
                        <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-500 uppercase bg-slate-950 px-2 py-1.5 border border-slate-800 rounded">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Synced: {lastSynced.toLocaleTimeString()}
                        </div>
                    )}
                    <button 
                        onClick={() => fetchSecurityData()}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                        title="Force sync"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button 
                        onClick={() => setShowBlockModal(true)}
                        className="px-3 py-1.5 bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600/30 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer flex items-center gap-1.5"
                    >
                        <Ban className="w-3.5 h-3.5" /> Deploy IP Block
                    </button>
                </div>
            </div>

            {/* Error alerts */}
            {error && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/20 rounded p-4 flex items-center gap-3 text-rose-300 text-xs">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    <div>{error}</div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto pr-1 space-y-6 custom-scrollbar">
                
                {/* Row 1: Charts section */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Block Activity Chart (8 columns) */}
                    <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-lg p-5">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Activity className="w-4 h-4 text-indigo-400" /> Firewall Blocking Activity (12h)
                            </h4>
                            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest px-2 py-0.5 bg-indigo-500/10 rounded">
                                WAF Blocks & Challenges
                            </span>
                        </div>
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data?.firewallActivity} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorChallenged" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#fb923c" stopOpacity={0.15}/>
                                            <stop offset="95%" stopColor="#fb923c" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                    <XAxis dataKey="time" stroke="#475569" fontSize={9} fontClassName="font-mono" />
                                    <YAxis stroke="#475569" fontSize={9} fontClassName="font-mono" />
                                    <RechartsTooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#cbd5e1' }}
                                        labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '10px' }}
                                        itemStyle={{ fontSize: '11px' }}
                                    />
                                    <Area type="monotone" dataKey="blocked" name="Blocked (Rate Limit/WAF)" stroke="#f43f5e" strokeWidth={1.5} fillOpacity={1} fill="url(#colorBlocked)" />
                                    <Area type="monotone" dataKey="challenged" name="Challenged (JS/CAPTCHA)" stroke="#fb923c" strokeWidth={1.5} fillOpacity={1} fill="url(#colorChallenged)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Threat Categories Breakdown (4 columns) */}
                    <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                                <Shield className="w-4 h-4 text-orange-500" /> Security Vector Breakdown
                            </h4>
                            <div className="space-y-3.5">
                                {data?.threatCategories.map((item, idx) => (
                                    <div key={idx} className="space-y-1">
                                        <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-slate-300 font-medium truncate max-w-[200px]" title={item.category}>
                                                {item.category}
                                            </span>
                                            <span className="font-mono font-bold text-slate-400 shrink-0">
                                                {item.count.toLocaleString()} ({item.percentage}%)
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full rounded-full transition-all duration-1000"
                                                style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-800/60 mt-4 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                            <span>TOTAL THREAT INTELLIGENCE HANDSHAKES</span>
                            <span className="text-rose-400 font-bold">3,839 ATTACKS</span>
                        </div>
                    </div>
                </div>

                {/* Row 2: Live custom Firewall Rules blocklist & Countries */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    
                    {/* Firewall Blocklist (8 columns) */}
                    <div className="xl:col-span-8 bg-slate-950 border border-slate-800 rounded-lg p-5 flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <Lock className="w-4 h-4 text-rose-400" />
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Active Fiduciary IP Access Control list
                                </h4>
                            </div>
                            <span className="text-[9px] font-mono text-slate-500 uppercase">
                                Total Restricted: {blockedIps.length}
                            </span>
                        </div>

                        <div className="flex-1 min-h-[160px] overflow-y-auto max-h-[220px] custom-scrollbar border border-slate-900 rounded bg-slate-950/60 p-2">
                            {blockedIps.length === 0 ? (
                                <div className="h-full flex flex-col justify-center items-center py-6 text-center">
                                    <ShieldCheck className="w-8 h-8 text-emerald-500/40 mb-2" />
                                    <p className="text-[10px] text-slate-500 uppercase font-mono">Zero IP Addresses currently blocked</p>
                                    <p className="text-[9px] text-slate-600 font-mono mt-1">Manual security blocks will persist in Firestore</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {blockedIps.map((block, idx) => (
                                        <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-3 bg-slate-900/40 border border-slate-800 rounded hover:border-slate-700 transition-colors gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-rose-500/10 border border-rose-500/20 p-1.5 rounded text-rose-400">
                                                    <Ban className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-mono font-bold text-slate-200">{block.ip}</span>
                                                        {block.cfSuccess && (
                                                            <span className="text-[8px] font-mono bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1 rounded uppercase">Cloudflare WAF</span>
                                                        )}
                                                    </div>
                                                    <p className="text-[10px] text-slate-400 mt-1">{block.reason}</p>
                                                    <p className="text-[8px] text-slate-500 font-mono mt-0.5">Blocked on: {new Date(block.timestamp).toLocaleString()}</p>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleUnblockIp(block.ip)}
                                                disabled={actionLoading === block.ip}
                                                className="self-end md:self-center px-2.5 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 rounded text-[9px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40 shrink-0 flex items-center gap-1 cursor-pointer"
                                            >
                                                {actionLoading === block.ip ? (
                                                    <>
                                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                                        REVOKING...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Check className="w-3 h-3" />
                                                        REVOKE BLOCK
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Visitor Distribution Countries (4 columns) */}
                    <div className="xl:col-span-4 bg-slate-950 border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                <Globe className="w-4 h-4 text-emerald-400" /> Threat Traffic Source
                            </h4>
                            <div className="space-y-2 max-h-[190px] overflow-y-auto custom-scrollbar pr-1">
                                {data?.visitorDistribution.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-1.5 border-b border-slate-900 last:border-0 text-[10px]">
                                        <div className="flex items-center gap-2 truncate">
                                            <span className="font-mono text-slate-500 shrink-0">{item.countryCode}</span>
                                            <span className="text-slate-300 font-medium truncate">{item.country}</span>
                                        </div>
                                        <div className="text-right font-mono text-xs shrink-0 flex items-center gap-2">
                                            <span className="text-slate-400" title="Legitimate requests">{item.requests.toLocaleString()} rqs</span>
                                            <span className="text-rose-400 font-bold bg-rose-500/10 px-1 rounded" title="WAF blocks">{item.blocked.toLocaleString()} blocked</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 3: Live firewall security events log table */}
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
                    
                    {/* Filter and control panel */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-4 border-b border-slate-900 gap-4">
                        <div className="flex flex-col">
                            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                                <Activity className="w-4 h-4 text-rose-500" /> Real-time WAF Firewalled Events
                            </h4>
                            <p className="text-[10px] text-slate-500 mt-0.5">Filter, inspect payloads, or click WAF action on suspicious vectors</p>
                        </div>

                        {/* Controls */}
                        <div className="flex flex-wrap items-center gap-2 md:self-end">
                            {/* Search bar */}
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                                <input 
                                    type="text"
                                    placeholder="Search IP, Path, Rule..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-slate-200 text-[11px] placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 w-44 font-mono"
                                />
                                {searchTerm && (
                                    <button onClick={() => setSearchTerm('')} className="absolute right-2 top-2 text-slate-500 hover:text-slate-300">
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            {/* Action filter */}
                            <select
                                value={selectedAction}
                                onChange={(e) => setSelectedAction(e.target.value)}
                                className="bg-slate-900 border border-slate-800 rounded text-slate-300 text-[11px] px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50"
                            >
                                <option value="ALL">All Actions</option>
                                <option value="BLOCKED">Blocked</option>
                                <option value="CHALLENGED">Challenged</option>
                                <option value="LOGGED">Logged</option>
                            </select>

                            {/* Country filter */}
                            <select
                                value={selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value)}
                                className="bg-slate-900 border border-slate-800 rounded text-slate-300 text-[11px] px-2.5 py-1.5 focus:outline-none focus:border-indigo-500/50 max-w-[120px]"
                            >
                                <option value="ALL">All Countries</option>
                                {countriesInLogs.map((c, i) => (
                                    <option key={i} value={c}>{c}</option>
                                ))}
                            </select>

                            {/* Export CSV button */}
                            <button
                                onClick={exportLogsToCSV}
                                className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                                title="Export current logs as CSV"
                            >
                                <Download className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                            <thead>
                                <tr className="border-b border-slate-900 text-slate-500 uppercase tracking-wider text-[9px] font-bold">
                                    <th className="pb-2.5 font-semibold">Event / IP Address</th>
                                    <th className="pb-2.5 font-semibold">Location</th>
                                    <th className="pb-2.5 font-semibold">Endpoint Path</th>
                                    <th className="pb-2.5 font-semibold">Mitigation Action</th>
                                    <th className="pb-2.5 font-semibold">Rule Triggered</th>
                                    <th className="pb-2.5 font-semibold text-center">Threat Rating</th>
                                    <th className="pb-2.5 font-semibold text-right">Timestamp</th>
                                    <th className="pb-2.5 font-semibold text-right">WAF Admin</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {filteredEvents.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-8 text-center text-slate-500 font-mono text-[10px] uppercase tracking-widest">
                                                No threats matching filters detected at edge
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredEvents.map((evt) => (
                                            <tr key={evt.id} className="border-b border-slate-900/60 last:border-0 hover:bg-slate-900/30 transition-colors">
                                                {/* Event IP */}
                                                <td className="py-3 font-mono">
                                                    <div className="flex flex-col">
                                                        <span className="text-slate-200 font-bold">{evt.ip}</span>
                                                        <span className="text-[9px] text-slate-600 truncate max-w-[150px]" title={evt.userAgent}>
                                                            {evt.userAgent}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Location */}
                                                <td className="py-3 text-slate-300">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-mono text-slate-500 text-[10px] bg-slate-900 px-1 py-0.5 rounded border border-slate-800">
                                                            {evt.countryCode}
                                                        </span>
                                                        <span>{evt.country}</span>
                                                    </div>
                                                </td>

                                                {/* Path */}
                                                <td className="py-3 font-mono text-indigo-400">
                                                    {evt.path}
                                                </td>

                                                {/* Action */}
                                                <td className="py-3">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                                        evt.action === 'Blocked' 
                                                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                                                            : evt.action === 'Challenged' 
                                                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                                                            : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                                    }`}>
                                                        {evt.action}
                                                    </span>
                                                </td>

                                                {/* Triggered rule */}
                                                <td className="py-3 text-slate-400 truncate max-w-[180px]" title={evt.rule}>
                                                    {evt.rule}
                                                </td>

                                                {/* Threat Rating */}
                                                <td className="py-3 text-center">
                                                    <div className="flex items-center justify-center gap-1 font-mono">
                                                        <span className={`font-bold ${
                                                            evt.threatScore >= 90 ? 'text-rose-500' : evt.threatScore >= 70 ? 'text-amber-500' : 'text-blue-400'
                                                        }`}>
                                                            {evt.threatScore}
                                                        </span>
                                                        <span className="text-slate-600">/100</span>
                                                    </div>
                                                </td>

                                                {/* Timestamp */}
                                                <td className="py-3 text-right text-slate-500 font-mono">
                                                    {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                </td>

                                                {/* Block Actions */}
                                                <td className="py-3 text-right">
                                                    {blockedIps.some(b => b.ip === evt.ip) ? (
                                                        <span className="text-[9px] font-mono text-rose-500 uppercase font-black bg-rose-500/5 border border-rose-500/20 px-2 py-1 rounded">
                                                            BLOCKED
                                                        </span>
                                                    ) : (
                                                        <button 
                                                            onClick={() => initiateBlockFromLog(evt.ip, evt.rule)}
                                                            className="px-2 py-1 bg-slate-900 border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded text-[9px] font-bold uppercase transition-all cursor-pointer"
                                                        >
                                                            Block IP
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>

                </div>

            </div>

            {/* IP Block deploy modal */}
            <AnimatePresence>
                {showBlockModal && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" 
                            onClick={() => !actionLoading && setShowBlockModal(false)} 
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            exit={{ opacity: 0, scale: 0.95 }} 
                            className="relative z-10 w-full max-w-md bg-slate-900 border border-slate-800 rounded-lg p-6 shadow-2xl"
                        >
                            <div className="flex items-center gap-3 mb-4 text-rose-400">
                                <Ban className="w-5 h-5" />
                                <h3 className="font-bold uppercase tracking-wider text-sm">Deploy Cloudflare WAF Block</h3>
                            </div>
                            
                            <form onSubmit={handleBlockIp} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[9px] text-slate-500 uppercase font-bold font-mono">IPv4 or IPv6 Access Rule Address</label>
                                    <input 
                                        type="text"
                                        required
                                        placeholder="e.g. 192.0.2.146"
                                        value={newIp}
                                        onChange={(e) => setNewIp(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 text-xs font-mono placeholder-slate-600 focus:outline-none focus:border-rose-500/50"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[9px] text-slate-500 uppercase font-bold font-mono">Reason / Trigger Rule Notes</label>
                                    <textarea 
                                        placeholder="e.g. Malicious login attempts or SQL injection fingerprint"
                                        value={blockReason}
                                        onChange={(e) => setBlockReason(e.target.value)}
                                        rows={3}
                                        className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 text-xs placeholder-slate-600 focus:outline-none focus:border-rose-500/50 resize-none"
                                    />
                                </div>

                                <div className="bg-slate-950 border border-slate-850 rounded p-3 text-[10px] text-slate-500 leading-relaxed">
                                    <p className="font-bold text-rose-500 uppercase mb-1">🔥 Firewall Propagation Handshake</p>
                                    <p>Deploying this access rule persists the IP in the fiduciary database and immediately broadcasts a WAF API instruction to the active Cloudflare Zones list.</p>
                                </div>

                                <div className="flex justify-end gap-3 pt-2">
                                    <button 
                                        type="button"
                                        onClick={() => setShowBlockModal(false)} 
                                        disabled={actionLoading !== null}
                                        className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        CANCEL
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={actionLoading !== null}
                                        className="px-4 py-2 bg-rose-600/20 text-rose-400 border border-rose-500/30 rounded text-xs font-mono font-bold hover:bg-rose-600/30 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {actionLoading ? (
                                            <>
                                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                                Broadcasting...
                                            </>
                                        ) : (
                                            <>
                                                <Lock className="w-3.5 h-3.5" />
                                                Deploy Block
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
