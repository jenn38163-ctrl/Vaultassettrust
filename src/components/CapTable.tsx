import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Users, ShieldCheck, PieChart, Layers, 
    ChevronRight, Filter, Search, Download,
    ArrowUpRight, Target, UserCheck, Scale, Globe, Building2, CheckCircle2,
    Calendar, Clock, Timer, LayoutTemplate, ExternalLink, HardDrive, ShieldAlert,
    Wallet, TrendingUp, AlertTriangle, Briefcase, Activity, PanelRightClose, ArrowRightLeft
} from 'lucide-react';
import { 
    PieChart as RePieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

interface Stakeholder {
    name: string;
    type: 'COMMON' | 'PREFERRED' | 'OPTIONS' | 'SAFE' | 'CONVERTIBLE';
    shares: number;
    equity: number; // percentage
    vested: number; // percentage
    status: 'ACTIVE' | 'TERMINATED' | 'Vesting';
    startDate: string;
    cliffDate: string;
    maturationDate: string;
    health?: 'HEALTHY' | 'WARNING' | 'CRITICAL';
    transactions?: { date: string, type: string, amount: number }[];
}

interface CapTableProps {
    addToast?: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

interface EscrowAuditEntry {
    id: string;
    recipient: string;
    amount: number;
    event: 'ESCROW_CREATED' | 'BANK_LINKED' | 'DISBURSED' | 'FAILED';
    timestamp: string;
    details: string;
}

const CapTable: React.FC<CapTableProps> = ({ addToast }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStakeholder, setSelectedStakeholder] = useState<Stakeholder | null>(null);

    const escrowAuditLog: EscrowAuditEntry[] = [
        { id: 'TX-9901', recipient: 'Gabrielle Garcia', amount: 15000, event: 'DISBURSED', timestamp: '2026-07-10 14:30:22', details: 'Automated disbursement via ACH Enclave.' },
        { id: 'TX-9902', recipient: 'Seian Youngblood', amount: 12500, event: 'ESCROW_CREATED', timestamp: '2026-07-12 09:15:00', details: 'Fiduciary escrow initiated; awaiting bank linkage.' },
        { id: 'TX-9903', recipient: 'Lillian Garcia', amount: 10000, event: 'BANK_LINKED', timestamp: '2026-07-14 11:45:10', details: 'OAuth2 linkage verified; payout queued for T+1.' },
        { id: 'TX-9904', recipient: 'Advisor Group X', amount: 5000, event: 'ESCROW_CREATED', timestamp: '2026-07-15 08:00:00', details: 'mTLS handshake required for institution node.' },
    ];

    const stakeholders: Stakeholder[] = [
        { 
            name: 'JMG Revocable Living Trust', type: 'PREFERRED', shares: 2603226, equity: 82.0, vested: 100, status: 'ACTIVE', 
            startDate: '2025-02-25', cliffDate: '2026-02-25', maturationDate: '2029-02-25', health: 'HEALTHY',
            transactions: [
                { date: '2025-02-25', type: 'Initial Grant', amount: 2603226 },
                { date: '2026-01-10', type: 'Trust Rebalancing', amount: 0 }
            ]
        },
        { 
            name: 'Gabrielle Garcia', type: 'PREFERRED', shares: 100000, equity: 3.15, vested: 100, status: 'ACTIVE', 
            startDate: '2025-02-25', cliffDate: '2026-02-25', maturationDate: '2029-02-25', health: 'HEALTHY' 
        },
        { 
            name: 'Lillian Garcia', type: 'PREFERRED', shares: 100000, equity: 3.15, vested: 100, status: 'ACTIVE', 
            startDate: '2025-02-25', cliffDate: '2026-02-25', maturationDate: '2029-02-25', health: 'HEALTHY' 
        },
        { 
            name: 'Founders Common Pool', type: 'COMMON', shares: 371440, equity: 11.7, vested: 100, status: 'ACTIVE', 
            startDate: '2025-02-25', cliffDate: '2026-02-25', maturationDate: '2029-02-25', health: 'WARNING' 
        },
        { 
            name: 'Executive Option Pool', type: 'OPTIONS', shares: 50000, equity: 1.57, vested: 25, status: 'Vesting', 
            startDate: '2025-06-01', cliffDate: '2026-06-01', maturationDate: '2029-06-01', health: 'HEALTHY' 
        },
        { 
            name: 'Advisory Board SAFE', type: 'SAFE', shares: 25000, equity: 0.79, vested: 100, status: 'ACTIVE', 
            startDate: '2025-03-15', cliffDate: '2025-03-15', maturationDate: '2025-03-15', health: 'HEALTHY' 
        },
        { 
            name: 'Institutional Convertible Note', type: 'CONVERTIBLE', shares: 25000, equity: 0.79, vested: 0, status: 'ACTIVE', 
            startDate: '2025-05-10', cliffDate: '2026-05-10', maturationDate: '2029-05-10', health: 'CRITICAL' 
        },
    ];

    const dividendProjection = [
        { quarter: 'Q3 2026', current: 150000, projected: 165000 },
        { quarter: 'Q4 2026', current: 155000, projected: 180000 },
        { quarter: 'Q1 2027', current: 0, projected: 195000 },
        { quarter: 'Q2 2027', current: 0, projected: 210000 },
    ];

    const pendingPayouts = [
        { recipient: 'Seian Youngblood', amount: 12500, status: 'ESCROW_ACTIVE', reason: 'No linked bank account', type: 'Dividend' },
        { recipient: 'Advisor Group X', amount: 5000, status: 'PENDING_LINK', reason: 'Awaiting mTLS auth', type: 'Advisory Fee' },
        { recipient: 'Global Staff Q3', amount: 45000, status: 'ESCROW_ACTIVE', reason: 'Wallet not synchronized', type: 'Bonus' },
    ];

    const capTableTemplates = [
        { name: 'Series A Issuance', description: 'Standard DE Preferred terms', icon: Briefcase },
        { name: 'ISO Option Grant', description: 'Section 422 compliance', icon: ShieldCheck },
        { name: 'Convertible Note Conversion', description: 'Calculates interest & cap', icon: ArrowRightLeft },
        { name: 'Secondary Sale Auth', description: 'Board consent for transfers', icon: Scale },
        { name: 'Warrant Issuance', description: 'Strategic partner warrants', icon: Target },
        { name: '409A Valuation Refresh', description: 'Annual FMV certification', icon: Activity },
    ];

    const dilutionData = [
        { name: 'JMG Revocable Trust', value: 82.0, color: '#6366f1' },
        { name: 'Gabrielle Preferred', value: 3.15, color: '#ec4899' },
        { name: 'Lillian Preferred', value: 3.15, color: '#f43f5e' },
        { name: 'Founders Common', value: 11.7, color: '#8b5cf6' },
        { name: 'Other Holders', value: 3.15, color: '#10b981' },
    ];

    const handleSimulateDilution = () => {
        if (addToast) {
            addToast(
                'ALERT: MAJOR SHAREHOLDER DILUTION DETECTED (JMG Trust -2.5%)', 
                'RECALCULATE 409A', 
                () => console.log('Recalculating...')
            );
        }
    };

    const filteredStakeholders = stakeholders.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">
            
            {/* Stakeholder Detail Drawer */}
            <AnimatePresence>
                {selectedStakeholder && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedStakeholder(null)}
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[60]"
                        />
                        <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            className="fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 z-[70] shadow-2xl p-10 overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Stakeholder Intel</h3>
                                <button onClick={() => setSelectedStakeholder(null)} className="p-2 text-slate-500 hover:text-white transition-colors">
                                    <PanelRightClose size={24} />
                                </button>
                            </div>

                            <div className="space-y-8">
                                <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Core Identity</p>
                                    <h4 className="text-xl font-black text-white uppercase">{selectedStakeholder.name}</h4>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-400/30 px-2 py-0.5 rounded-full">{selectedStakeholder.type}</span>
                                        <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${selectedStakeholder.health === 'HEALTHY' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-rose-400/10 text-rose-400'}`}>
                                            {selectedStakeholder.health}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Vesting Status</p>
                                        <p className="text-lg font-black text-white">{selectedStakeholder.vested}%</p>
                                    </div>
                                    <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Equity Stake</p>
                                        <p className="text-lg font-black text-emerald-400">{selectedStakeholder.equity}%</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transaction History</p>
                                    {(selectedStakeholder.transactions || []).length > 0 ? (
                                        selectedStakeholder.transactions?.map((t, idx) => (
                                            <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
                                                <div>
                                                    <p className="text-[9px] font-black text-white uppercase">{t.type}</p>
                                                    <p className="text-[8px] text-slate-500">{t.date}</p>
                                                </div>
                                                <p className="text-xs font-black text-white">+{t.amount.toLocaleString()}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-10 text-center border border-dashed border-slate-800 rounded-3xl">
                                            <p className="text-[9px] font-black text-slate-600 uppercase">No recent activity</p>
                                        </div>
                                    )}
                                </div>

                                <button className="w-full py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl hover:bg-indigo-500 transition-all">
                                    Generate K-1 Statement
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Authorized Shares (DE)', value: '3,174,666', sub: '$1.00 Par Value Authorized', icon: Layers, color: 'text-indigo-400' },
                    { label: 'Current 409A FMV', value: '$206.00', sub: 'Updated: 2 weeks ago', icon: Target, color: 'text-emerald-400' },
                    { label: 'Implated Market Cap', value: '$653,981,196', sub: 'Based on $206/share 409A', icon: PieChart, color: 'text-indigo-400' },
                    { label: 'Incorporation Date', value: '02-25-2025', sub: 'Wilmington, Delaware', icon: Users, color: 'text-slate-400' },
                ].map((stat, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 group">
                        <div className="flex items-center gap-3 mb-6 text-slate-500">
                            <stat.icon size={18} className={stat.color} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{stat.label}</span>
                        </div>
                        <h4 className="text-3xl font-black text-white italic tracking-tighter mb-2">{stat.value}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">{stat.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Visual Ownership Breakdown */}
                <div className="lg:col-span-4 space-y-8">
                    {/* Shareholder Heatmap - NEW INTERACTIVE ELEMENT */}
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                        <h4 className="text-xl font-black text-white uppercase italic tracking-tighter mb-8">Shareholder Health Map</h4>
                        <div className="grid grid-cols-4 gap-3">
                            {stakeholders.map((s, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setSelectedStakeholder(s)}
                                    className={`aspect-square rounded-xl border transition-all hover:scale-105 active:scale-95 flex flex-col items-center justify-center gap-2 group ${
                                        s.health === 'HEALTHY' ? 'bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20' : 
                                        s.health === 'WARNING' ? 'bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20' : 
                                        'bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20'
                                    }`}
                                >
                                    <UserCheck size={16} className={
                                        s.health === 'HEALTHY' ? 'text-emerald-400' : 
                                        s.health === 'WARNING' ? 'text-amber-400' : 'text-rose-400'
                                    } />
                                    <div className="opacity-0 group-hover:opacity-100 absolute -bottom-8 bg-slate-950 text-[8px] font-black text-white px-2 py-1 rounded whitespace-nowrap z-20 pointer-events-none">
                                        {s.name}
                                    </div>
                                </button>
                            ))}
                            {/* Empty slots for visual grid consistency */}
                            {[...Array(9)].map((_, i) => (
                                <div key={i} className="aspect-square rounded-xl bg-white/5 border border-white/5 opacity-30" />
                            ))}
                        </div>
                        <p className="mt-8 text-[9px] text-slate-500 font-medium leading-relaxed italic text-indigo-400">
                            Interactive Map: Click cells to expand granular stakeholder vesting and transaction drawers.
                        </p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <PieChart size={120} />
                        </div>
                        <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-8 relative z-10">Ownership Mix</h4>
                        <div className="h-[240px] relative z-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <RePieChart>
                                    <Pie
                                        data={dilutionData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {dilutionData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                        itemStyle={{ fontSize: '10px', textTransform: 'uppercase', color: '#fff' }}
                                    />
                                </RePieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-8 space-y-4">
                            {dilutionData.map((d, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                                        <span className="text-[10px] font-black text-slate-400 uppercase">{d.name}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-black text-white">{d.value}%</span>
                                        <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full" style={{ backgroundColor: d.color, width: `${d.value}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ZTNA & Device Security Section - NEW */}
                    <div className="bg-rose-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-rose-500/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-20">
                            <ShieldAlert size={80} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 bg-white/20 rounded-2xl">
                                    <HardDrive size={24} />
                                </div>
                                <h4 className="text-xl font-black uppercase italic tracking-tighter">Device & ZTNA</h4>
                            </div>
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center bg-white/10 p-4 rounded-2xl">
                                    <span className="text-[10px] font-black uppercase tracking-widest">Sentinel Device-01</span>
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-emerald-400 text-slate-900 rounded">Verified</span>
                                </div>
                                <div className="flex justify-between items-center bg-white/10 p-4 rounded-2xl border border-white/20">
                                    <span className="text-[10px] font-black uppercase tracking-widest">mTLS Enclave</span>
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-white text-rose-600 rounded animate-pulse">ZTNA ACTIVE</span>
                                </div>
                            </div>
                            <button className="w-full py-4 bg-white text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-50 transition-all font-mono">
                                Revoke Legacy Nodes
                            </button>
                        </div>
                    </div>
                </div>
 
                {/* Stakeholder Ledger */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Cap Table Management Templates - NEW */}
                    <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Governance Templates</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Pre-validated Board Action Workflows</p>
                            </div>
                            <LayoutTemplate className="text-indigo-400" size={24} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {capTableTemplates.map((t, i) => (
                                <button key={i} className="p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-indigo-500 transition-all text-left group">
                                    <div className="w-10 h-10 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                                        <t.icon size={20} />
                                    </div>
                                    <h4 className="text-[11px] font-black text-white uppercase mb-1">{t.name}</h4>
                                    <p className="text-[9px] text-slate-500 font-medium">{t.description}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                            <div>
                                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Stakeholder Ledger</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Full Ownership Record & Vesting Profiles</p>
                            </div>
                            <div className="flex gap-3">
                                <button 
                                    onClick={handleSimulateDilution}
                                    className="px-6 py-3 bg-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-rose-500 transition-all flex items-center gap-2"
                                >
                                    <TrendingUp size={14} /> Simulate Dilution
                                </button>
                                <button className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all">
                                    <Download size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="relative group mb-8">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
                            <input 
                                type="text" 
                                placeholder="SEARCH STAKEHOLDER, SECURITY TYPE, OR GRANT ID..."
                                className="w-full bg-slate-900 border border-slate-800 rounded-3xl py-5 pl-16 pr-8 text-[11px] font-black text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-all uppercase tracking-widest"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="space-y-4">
                            {filteredStakeholders.map((s, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => setSelectedStakeholder(s)}
                                    className="group p-8 bg-white/[0.02] border border-white/5 rounded-[2.5rem] hover:bg-white/[0.04] transition-all cursor-pointer"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform shadow-lg border border-indigo-600/20">
                                                <UserCheck size={24} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-400/30 px-2 py-0.5 rounded-full">{s.type}</span>
                                                    <h4 className="text-lg font-black text-white uppercase tracking-tight">{s.name}</h4>
                                                </div>
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                                    Status: <span className={s.status === 'ACTIVE' ? 'text-emerald-400' : 'text-amber-400'}>{s.status}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-12">
                                            <div className="text-right">
                                                <p className="text-xl font-black text-white italic leading-none">{s.shares.toLocaleString()}</p>
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Total Shares</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xl font-black text-emerald-400 italic leading-none">{s.equity}%</p>
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Stake</p>
                                            </div>
                                            <div className="w-[100px] text-right">
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Vesting</p>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                        <motion.div 
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${s.vested}%` }}
                                                            className="h-full bg-indigo-500" 
                                                        />
                                                    </div>
                                                    <span className="text-[9px] font-black text-white">{s.vested}%</span>
                                                </div>
                                            </div>
                                            <button className="p-3 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors">
                                                <ChevronRight size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Visual Vesting Timeline Section */}
                    <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                            <div>
                                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Vesting Timeline</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Lifecycle Tracking: Cliffs & Maturation</p>
                            </div>
                            <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-3">
                                <Timer size={14} className="text-indigo-400" />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Real-time Forecast</span>
                            </div>
                        </div>

                        <div className="space-y-12">
                            {stakeholders.filter(s => s.vested < 100 || s.status === 'Vesting' || s.type === 'OPTIONS').map((s, i) => (
                                <div key={i} className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-600/20">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-white uppercase tracking-tight">{s.name}</h4>
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{s.type} • {s.shares.toLocaleString()} SHARES</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                                                {s.vested}% Vested
                                            </span>
                                        </div>
                                    </div>

                                    <div className="relative pt-8 pb-4">
                                        {/* Timeline Track */}
                                        <div className="h-2 bg-slate-800 rounded-full w-full relative">
                                            {/* Progress Fill */}
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${s.vested}%` }}
                                                className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full relative"
                                            >
                                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-4 border-indigo-500 shadow-lg shadow-indigo-500/50" />
                                            </motion.div>

                                            {/* Cliff Marker */}
                                            <div 
                                                className="absolute top-0 w-0.5 h-6 bg-rose-500 -translate-y-2 group"
                                                style={{ left: '25%' }} // Mocking cliff at 25% of timeline
                                            >
                                                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="bg-rose-600 text-white text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">
                                                        Cliff: {s.cliffDate}
                                                    </div>
                                                </div>
                                                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2">
                                                    <p className="text-[8px] font-black text-rose-500 uppercase tracking-tighter">Cliff</p>
                                                </div>
                                            </div>

                                            {/* Start Marker */}
                                            <div className="absolute left-0 top-full mt-2">
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Start</p>
                                                <p className="text-[9px] font-black text-white uppercase tracking-tighter mt-0.5">{s.startDate}</p>
                                            </div>

                                            {/* Maturation Marker */}
                                            <div className="absolute right-0 top-full mt-2 text-right">
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Maturation</p>
                                                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-tighter mt-0.5">{s.maturationDate}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ERISA Bond & Jurisdiction Compliance Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <Scale size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                                        <ShieldCheck size={20} />
                                    </div>
                                    <h4 className="text-sm font-black text-white uppercase tracking-widest">ERISA Bond Portfolio</h4>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Nevada Bond (NV-89501)</p>
                                            <p className="text-xs font-black text-white uppercase">Sovereign Fiduciary Bond</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-black text-emerald-400">$1,000,000</p>
                                            <p className="text-[8px] font-black text-slate-500 uppercase">Coverage Limit</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Delaware Bond (DE-19801)</p>
                                            <p className="text-xs font-black text-white uppercase">Corporate ERISA Fidelity</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-black text-indigo-400">$2,500,000</p>
                                            <p className="text-[8px] font-black text-slate-500 uppercase">Coverage Limit</p>
                                        </div>
                                    </div>
                                </div>
                                <p className="mt-6 text-[9px] text-slate-500 font-medium leading-relaxed italic">
                                    "Dual-jurisdiction bonding active. Nevada bond covers personal fiduciary liability; Delaware bond covers plan assets & corporate fidelity."
                                </p>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 relative overflow-hidden">
                             <div className="absolute top-0 right-0 p-8 opacity-5">
                                <Globe size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                                        <Building2 size={20} />
                                    </div>
                                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Jurisdiction Status</h4>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Nevada (NV)</p>
                                        <div className="flex items-center justify-center gap-2 mb-1">
                                            <CheckCircle2 size={12} className="text-emerald-400" />
                                            <span className="text-xs font-black text-white">ACTIVE</span>
                                        </div>
                                        <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">Registered Agent Secured</p>
                                    </div>
                                    <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-center">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Delaware (DE)</p>
                                        <div className="flex items-center justify-center gap-2 mb-1">
                                            <CheckCircle2 size={12} className="text-indigo-400" />
                                            <span className="text-xs font-black text-white">ACTIVE</span>
                                        </div>
                                        <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">Franchise Tax Current</p>
                                    </div>
                                </div>
                                <div className="mt-6 space-y-3">
                                    <button className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Wilmington Portal</span>
                                        <ExternalLink size={14} className="text-slate-600 group-hover:text-indigo-400" />
                                    </button>
                                    <button className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group">
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nevada Trust Portal</span>
                                        <ExternalLink size={14} className="text-slate-600 group-hover:text-emerald-400" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dividend Projection Section - NEW */}
                    <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Dividend Distribution Forecast</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Predictive Cash Flow Analysis (Next 4 Quarters)</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-xs font-black text-indigo-400 leading-none">$750,000</p>
                                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-1">Total Annual Target</p>
                                </div>
                                <Activity className="text-indigo-400" size={24} />
                            </div>
                        </div>

                        <div className="h-[240px] mb-8">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dividendProjection}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis dataKey="quarter" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                        itemStyle={{ fontSize: '10px', textTransform: 'uppercase' }}
                                    />
                                    <Legend verticalAlign="top" height={36}/>
                                    <Bar dataKey="current" name="Confirmed Payout" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="projected" name="AI Projected" fill="#10b981" fillOpacity={0.2} stroke="#10b981" strokeDasharray="5 5" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-[9px] text-slate-500 italic">
                            "AI projection based on current equity growth rates (8.4% YoY) and historical Q3/Q4 dividend trends."
                        </p>
                    </div>

                    {/* Pending Payouts & Escrow Section - NEW */}
                    <div className="bg-indigo-950/20 border border-indigo-500/30 rounded-[3rem] p-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-10 opacity-5">
                            <Wallet size={120} />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-8">Pending Distributions & Escrow</h4>
                            <div className="space-y-4">
                                {pendingPayouts.map((p, i) => (
                                    <div key={i} className="p-6 bg-slate-900 border border-slate-800 rounded-[2rem] flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                                                <Clock size={20} />
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-black text-white uppercase mb-1">{p.recipient}</h5>
                                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{p.type} • {p.reason}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-8">
                                            <div className="text-right">
                                                <p className="text-lg font-black text-white">${p.amount.toLocaleString()}</p>
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Amount Due</p>
                                            </div>
                                            <div className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                                                p.status === 'ESCROW_ACTIVE' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                                            }`}>
                                                {p.status === 'ESCROW_ACTIVE' ? <span className="flex items-center gap-2"><CheckCircle2 size={12} /> Escrow Active</span> : p.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 flex items-start gap-4 p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                                <AlertTriangle className="text-amber-500 shrink-0" size={16} />
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                    "Automatic Escrow: Payouts without linked bank accounts are automatically moved to JMG Fiduciary Escrow (DE-882). Funds will self-deliver upon OAuth2 bank linkage."
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Escrow Fiduciary Audit Log - NEW SECTION */}
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-10 opacity-5">
                            <ShieldCheck size={120} />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-10">
                                <div>
                                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Escrow Fiduciary Audit Log</h3>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Immutable Ledger of Payout Lifecycle Events</p>
                                </div>
                                <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                                    <Activity className="text-indigo-400" size={24} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="grid grid-cols-12 px-6 py-3 border-b border-white/5 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                    <div className="col-span-2">ID / Ref</div>
                                    <div className="col-span-3">Stakeholder</div>
                                    <div className="col-span-2">Action / Event</div>
                                    <div className="col-span-2">Timestamp</div>
                                    <div className="col-span-3 text-right">Fiduciary Detail</div>
                                </div>
                                {escrowAuditLog.map((log, i) => (
                                    <div key={i} className="grid grid-cols-12 px-6 py-5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors rounded-2xl items-center border border-transparent hover:border-white/5">
                                        <div className="col-span-2 font-mono text-[10px] text-indigo-400">{log.id}</div>
                                        <div className="col-span-3">
                                            <p className="text-[11px] font-black text-white uppercase">{log.recipient}</p>
                                            <p className="text-[9px] text-slate-500">${log.amount.toLocaleString()}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <span className={`text-[8px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-full ${
                                                log.event === 'DISBURSED' ? 'bg-emerald-400/10 text-emerald-400' :
                                                log.event === 'BANK_LINKED' ? 'bg-indigo-400/10 text-indigo-400' :
                                                'bg-slate-400/10 text-slate-400'
                                            }`}>
                                                {log.event.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="col-span-2 text-[10px] font-medium text-slate-400 font-mono">{log.timestamp}</div>
                                        <div className="col-span-3 text-right text-[9px] italic text-slate-500 leading-relaxed">
                                            "{log.details}"
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="mt-10 flex items-center justify-between p-6 bg-indigo-600/5 border border-indigo-600/20 rounded-3xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                                        <ShieldCheck size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-black text-white uppercase italic tracking-tight">Ledger Integrity: Verified</p>
                                        <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">SHA-256 Merkle Root: 8f2a...c91e</p>
                                    </div>
                                </div>
                                <button className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-400 transition-all">
                                    Download Compliance PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CapTable;
