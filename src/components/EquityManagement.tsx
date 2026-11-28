import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Users, Briefcase, TrendingUp, ShieldCheck, Clock, FileText, 
    ChevronRight, Info, AlertCircle, PieChart, Layers, 
    ArrowRightLeft, Settings, RefreshCcw, Download,
    CheckCircle2, Scale, Zap, Calculator, Globe, Plus, Lock, Wallet, FileLock2, Link, X
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer, PieChart as RePieChart, Pie, Cell 
} from 'recharts';

import CapTable from './CapTable';

type Tab = 'PLANS' | 'VESTING' | 'CAP_TABLE' | 'SWEAT_EQUITY' | 'SCENARIOS' | 'AUDIT';

interface EquityManagementProps {
    addToast?: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

const EquityManagement: React.FC<EquityManagementProps> = ({ addToast }) => {
    const [activeTab, setActiveTab] = useState<Tab>('PLANS');
    const [scenarioInputs, setScenarioInputs] = useState({
        investment: 20000000,
        valuation: 653981196,
        safeConversion: 0,
        optionTopUp: 0
    });
    const [taxStrategy, setTaxStrategy] = useState<'SELL_TO_COVER' | 'SHAREHOLDER_LOAN'>('SELL_TO_COVER');
    const [isUCCModalOpen, setIsUCCModalOpen] = useState(false);

    const plans = [
        { id: 'AUTH-DE-001', name: 'Founders Preferred Reserve', type: 'Preferred', par: '$1.00', status: 'Authorized', participants: 2803226 },
        { id: 'AUTH-DE-002', name: 'Common Authorized', type: 'Common', par: '$1.00', status: 'Authorized', grants: 371440 },
        { id: '409A-VAL-2026', name: '2026 Internal Valuation', type: '409A', price: '$206.00', status: 'Certified', participants: 'Recent' }
    ];

    const dilutionData = [
        { name: 'JMG Revocable Trust', value: 82.0 },
        { name: 'Gabrielle Preferred', value: 3.15 },
        { name: 'Lillian Preferred', value: 3.15 },
        { name: 'Common Stock', value: 11.7 },
    ];

    const COLORS = ['#6366f1', '#ec4899', '#f43f5e', '#8b5cf6'];

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">Equity & ESPP Governance</h2>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Automated Plan Administration & Stakeholder Intelligence</p>
                </div>
                <div className="flex bg-slate-900 border border-slate-800 rounded-2xl p-1.5 gap-2 overflow-x-auto print:hidden">
                    {(['PLANS', 'VESTING', 'CAP_TABLE', 'SWEAT_EQUITY', 'SCENARIOS', 'AUDIT'] as Tab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            {tab.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'PLANS' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        <div className="lg:col-span-8 space-y-8">
                            <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                                    <Layers size={160} />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-10">
                                        <div>
                                            <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Active Equity Plans</h3>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Global Incentive Structures</p>
                                        </div>
                                        <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl shadow-indigo-500/20 hover:scale-105 transition-all">
                                            <Plus size={14} /> New Plan
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        {plans.map((plan, i) => (
                                            <div key={i} className="group flex items-center justify-between p-8 bg-white/[0.03] border border-white/10 rounded-[2.5rem] hover:bg-white/[0.05] transition-all cursor-pointer">
                                                <div className="flex items-center gap-8">
                                                    <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg border border-white/10">
                                                        <Briefcase size={24} className="text-indigo-400" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest border border-indigo-400/30 px-2 py-0.5 rounded-full">{plan.type}</span>
                                                            <h4 className="text-lg font-black text-white uppercase tracking-tight">{plan.name}</h4>
                                                        </div>
                                                        <p className="text-[10px] text-slate-500 font-medium">Status: <span className="text-emerald-400 font-black">{plan.status || 'Operational'}</span> • {plan.participants || plan.grants || 'Pending'} Active Stakeholders</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-10">
                                                    <div className="text-right">
                                                        <p className="text-sm font-black text-white uppercase italic tracking-tighter">{plan.price || plan.par}</p>
                                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Plan Metric</p>
                                                    </div>
                                                    <div className="p-3 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors">
                                                        <ChevronRight size={20} />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                                <h4 className="text-xl font-black text-white uppercase italic tracking-tighter mb-8">Capitalization Stats</h4>
                                <div className="h-[240px]">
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
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                                itemStyle={{ color: '#fff', fontSize: '10px', textTransform: 'uppercase' }}
                                            />
                                        </RePieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-8 space-y-3">
                                    {dilutionData.map((d, i) => (
                                        <div key={i} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                                <span className="text-[10px] font-black text-slate-400 uppercase">{d.name}</span>
                                            </div>
                                            <span className="text-[10px] font-black text-white">{d.value}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-500/20">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-3 bg-white/20 rounded-2xl">
                                        <Zap size={24} />
                                    </div>
                                    <h4 className="text-xl font-black uppercase italic tracking-tighter">Plan Insights</h4>
                                </div>
                                <p className="text-xs text-indigo-100 font-medium leading-relaxed mb-6">
                                    Vesting velocity has increased by 14% this quarter. AI suggests expanding the option pool by <span className="font-black text-white underline">500,000 shares</span> to maintain hiring pace.
                                </p>
                                <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 shadow-xl">Run Talent Model</button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'VESTING' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-8"
                    >
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                             <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem]">
                                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Plan Level Coverage</p>
                                 <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">98.2%</h4>
                                 <p className="text-[10px] text-emerald-400 font-black uppercase">Healthy Distribution</p>
                             </div>
                             <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem]">
                                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Total Vested Value</p>
                                 <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">$653.9M</h4>
                                 <p className="text-[10px] text-indigo-400 font-black uppercase">+20,500% Value Creation</p>
                             </div>
                             <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem]">
                                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Pending Approvals</p>
                                 <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">12</h4>
                                 <p className="text-[10px] text-amber-500 font-black uppercase">Action Required</p>
                             </div>
                         </div>

                         <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                            <div className="flex items-center justify-between mb-10">
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Vesting Dashboard</h3>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Plan & Grant Performance View</p>
                                </div>
                                <div className="flex gap-4">
                                    <button className="px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-white transition-all">Grant Level</button>
                                    <button className="px-5 py-2 bg-indigo-600 rounded-xl text-[10px] font-black uppercase text-white shadow-lg">Employee View</button>
                                </div>
                            </div>
                            
                            <div className="space-y-6">
                                {[
                                    { name: 'JMG Revocable Living Trust', role: 'Majority Shareholder', shares: '2,603,226', vested: '100%', next: 'Fully Vested' },
                                    { name: 'Gabrielle Garcia', role: 'Preferred Stakeholder', shares: '100,000', vested: '100%', next: 'Fully Vested' },
                                    { name: 'Lillian Garcia', role: 'Preferred Stakeholder', shares: '100,000', vested: '100%', next: 'Fully Vested' },
                                    { name: 'Founders Common Pool', role: 'Unallocated Reserve', shares: '371,440', vested: '100%', next: 'N/A' },
                                ].map((e, index) => (
                                    <div key={index} className="flex flex-col md:flex-row items-center justify-between p-8 bg-white/[0.03] border border-white/10 rounded-[2.5rem]">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 bg-indigo-600/10 rounded-2xl flex items-center justify-center border border-indigo-600/20">
                                                <Users size={24} className="text-indigo-400" />
                                            </div>
                                            <div>
                                                <h5 className="text-lg font-black text-white uppercase tracking-tight">{e.name}</h5>
                                                <p className="text-[10px] text-slate-500 font-black uppercase">{e.role}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-12 mt-6 md:mt-0">
                                            <div className="text-center md:text-right">
                                                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Vesting Status</p>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-32 h-2 bg-white/5 rounded-full overflow-hidden">
                                                        <div className="h-full bg-indigo-500" style={{ width: e.vested }} />
                                                    </div>
                                                    <span className="text-xs font-black text-white">{e.vested}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-white uppercase">{e.shares}</p>
                                                <p className="text-[8px] font-black text-slate-500 uppercase">Total Shares</p>
                                            </div>
                                            <button className="p-3 bg-white/5 rounded-xl text-slate-500 hover:text-white hover:bg-white/10 transition-all">
                                                <ChevronRight size={20} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                         </div>
                    </motion.div>
                )}

                {activeTab === 'CAP_TABLE' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                    >
                        <CapTable addToast={addToast} />
                    </motion.div>
                )}

                {activeTab === 'SWEAT_EQUITY' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 xl:grid-cols-12 gap-8"
                    >
                        {/* A. Cap Table & Vesting Ledger */}
                        <div className="xl:col-span-8 space-y-8">
                            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                                    <Clock size={160} />
                                </div>
                                <div className="relative z-10 flex flex-col md:flex-row gap-8 justify-between items-start mb-10">
                                    <div>
                                        <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Sweat Equity Vesting Ledger</h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">JMG Revocable Living Trust — 82% Ownership Target</p>
                                    </div>
                                    <div className="flex bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 gap-6 shrink-0">
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Target</p>
                                            <p className="text-lg font-black text-white">2,603,226 <span className="text-xs text-indigo-400">shs</span></p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Vested to Date</p>
                                            <p className="text-lg font-black text-white">433,871 <span className="text-xs text-emerald-400">shs</span></p>
                                        </div>
                                    </div>
                                </div>

                                {/* Timeline Visual */}
                                <div className="relative mt-8 mb-12">
                                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 rounded-full" />
                                    <div className="absolute top-1/2 left-0 w-[16%] h-1 bg-indigo-500 -translate-y-1/2 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                                    
                                    <div className="relative flex justify-between">
                                        {[
                                            { date: 'Feb 2025', desc: 'Vesting Start', status: 'completed' },
                                            { date: 'Sep 2025', desc: 'Engine v1', status: 'completed' },
                                            { date: 'Jun 2026', desc: 'Engine v2', status: 'current' },
                                            { date: 'Mar 2027', desc: 'Engine v3', status: 'pending' },
                                            { date: 'Feb 2028', desc: '100% Vested', status: 'pending' },
                                        ].map((milestone, i) => (
                                            <div key={i} className="flex flex-col items-center">
                                                <div className={`w-4 h-4 rounded-full border-4 border-slate-900 z-10 mb-2 ${
                                                    milestone.status === 'completed' ? 'bg-indigo-500' : 
                                                    milestone.status === 'current' ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]' : 
                                                    'bg-slate-700'
                                                }`} />
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${milestone.status === 'current' ? 'text-rose-400' : 'text-slate-400'}`}>{milestone.date}</span>
                                                <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500 mt-1">{milestone.desc}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Countdown */}
                                <div className="bg-slate-800/30 border border-slate-700/30 rounded-2xl p-6 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-rose-500/20 text-rose-400 rounded-xl flex items-center justify-center">
                                            <Zap size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Next Milestone: Engine v2 Live</p>
                                            <h4 className="text-xl font-black text-white italic tracking-tighter">14 Days Remaining</h4>
                                        </div>
                                    </div>
                                    <button className="px-5 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                                        View API Hooks
                                    </button>
                                </div>
                            </div>

                            {/* C. Debt & Lien Register (UCC Integrated) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] text-white">
                                    <div className="flex items-center gap-3 mb-6">
                                        <FileLock2 className="text-amber-400" size={24} />
                                        <h4 className="text-lg font-black uppercase italic tracking-tighter">Debt & Lien Register</h4>
                                    </div>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-6 leading-relaxed">
                                        UCC-1 Collateralization Status. Unvested equity is currently cross-collateralized against active Tier 1 ABS notes.
                                    </p>
                                    <div className="space-y-4">
                                        <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex items-center justify-between">
                                            <div>
                                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Status</p>
                                                <p className="text-xs font-black text-amber-400">ACTIVE LIEN — BLOCKED</p>
                                            </div>
                                            <Lock size={16} className="text-slate-600" />
                                        </div>
                                        <button 
                                            onClick={() => setIsUCCModalOpen(true)}
                                            className="w-full px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        >
                                            View UCC-1 Details
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] text-white">
                                    <div className="flex items-center gap-3 mb-6">
                                        <Link className="text-emerald-400" size={24} />
                                        <h4 className="text-lg font-black uppercase italic tracking-tighter">Form Engine</h4>
                                    </div>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-6 leading-relaxed">
                                        Automated payroll and multi-state compliance forms generated upon milestone triggers.
                                    </p>
                                    <div className="space-y-3">
                                        {['Form W-2 / W-3 Payload', 'Form 941 Q2 Est', 'Form 7203 Basis Step-up'].map((f, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl">
                                                <span className="text-[10px] font-bold text-white tracking-wide">{f}</span>
                                                <CheckCircle2 size={14} className="text-emerald-500" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* B. Tax Withholding Policy Toggle */}
                        <div className="xl:col-span-4 space-y-8">
                            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 text-white h-full relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                                    <Wallet size={120} />
                                </div>
                                <div className="relative z-10">
                                    <h4 className="text-2xl font-black uppercase italic tracking-tighter mb-2">Tax Orchestrator</h4>
                                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-8 leading-relaxed">
                                        Control how the Trust handles its 83(b) tax liabilities on sweat equity vesting events.
                                    </p>

                                    <div className="space-y-4 mb-8">
                                        <button 
                                            onClick={() => setTaxStrategy('SELL_TO_COVER')}
                                            className={`w-full p-6 text-left rounded-2xl border-2 transition-all ${taxStrategy === 'SELL_TO_COVER' ? 'bg-indigo-600/10 border-indigo-500' : 'bg-slate-800/50 border-transparent hover:border-slate-700'}`}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <h5 className="text-sm font-black uppercase text-white">Net Share Withholding</h5>
                                                {taxStrategy === 'SELL_TO_COVER' && <CheckCircle2 size={16} className="text-indigo-400" />}
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                                "Sell to Cover" — Deducts a portion of shares and routes corporate cash to the IRS.
                                            </p>
                                        </button>

                                        <button 
                                            onClick={() => setTaxStrategy('SHAREHOLDER_LOAN')}
                                            className={`w-full p-6 text-left rounded-2xl border-2 transition-all ${taxStrategy === 'SHAREHOLDER_LOAN' ? 'bg-indigo-600/10 border-indigo-500' : 'bg-slate-800/50 border-transparent hover:border-slate-700'}`}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <h5 className="text-sm font-black uppercase text-white">Shareholder Loan</h5>
                                                {taxStrategy === 'SHAREHOLDER_LOAN' && <CheckCircle2 size={16} className="text-indigo-400" />}
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                                Keeps 100% equity. Generates a Promissory Note drawing from $40.5M Tier 1 cash to pay tax.
                                            </p>
                                        </button>
                                    </div>

                                    {/* Calculated Output */}
                                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                                        <h5 className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-4">Calculated Impact (Next Vest)</h5>
                                        {taxStrategy === 'SELL_TO_COVER' ? (
                                            <div className="space-y-3 font-mono text-xs">
                                                <div className="flex justify-between text-slate-300"><span>Shares Vested:</span> <span>188,432 shs</span></div>
                                                <div className="flex justify-between text-rose-400"><span>Shares Held for Tax:</span> <span>-65,951 shs</span></div>
                                                <div className="h-px bg-slate-800 my-2" />
                                                <div className="flex justify-between text-emerald-400 font-black"><span>Net to Trust:</span> <span>122,481 shs</span></div>
                                                <div className="flex justify-between text-indigo-400 font-black mt-2"><span>Cash to IRS:</span> <span>$13,585,906</span></div>
                                            </div>
                                        ) : (
                                            <div className="space-y-3 font-mono text-xs">
                                                <div className="flex justify-between text-emerald-400"><span>Shares Vested:</span> <span>188,432 shs</span></div>
                                                <div className="flex justify-between text-rose-400"><span>Shares Held for Tax:</span> <span>0 shs</span></div>
                                                <div className="h-px bg-slate-800 my-2" />
                                                <div className="flex justify-between text-emerald-400 font-black"><span>Net to Trust:</span> <span>188,432 shs</span></div>
                                                <div className="flex justify-between text-amber-500 font-black mt-2"><span>New Debt (AFR):</span> <span>$13,585,906</span></div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </motion.div>
                )}

                {activeTab === 'SCENARIOS' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                         <div className="lg:col-span-4 space-y-8">
                             <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 text-white space-y-8">
                                 <div>
                                     <h4 className="text-2xl font-black uppercase italic tracking-tighter">Exit Modeling</h4>
                                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Investment & Stakeholder Impact</p>
                                 </div>
                                 <div className="space-y-6">
                                     <div className="space-y-4">
                                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">New Investment: ${ (scenarioInputs.investment / 1000000).toFixed(1) }M</p>
                                         <input 
                                            type="range" 
                                            min="0" 
                                            max="100000000" 
                                            step="1000000"
                                            value={scenarioInputs.investment}
                                            onChange={(e) => setScenarioInputs({...scenarioInputs, investment: parseInt(e.target.value)})}
                                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                                         />
                                     </div>
                                     <div className="space-y-4">
                                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pre-Money Valuation: ${ (scenarioInputs.valuation / 1000000).toFixed(0) }M</p>
                                         <input 
                                            type="range" 
                                            min="10000000" 
                                            max="500000000" 
                                            step="5000000"
                                            value={scenarioInputs.valuation}
                                            onChange={(e) => setScenarioInputs({...scenarioInputs, valuation: parseInt(e.target.value)})}
                                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                                         />
                                     </div>
                                     
                                     <div className="pt-6 border-t border-white/10 space-y-6">
                                         <div className="flex items-center justify-between">
                                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Convertible Notes / SAFEs</label>
                                             <span className="text-[10px] font-black text-indigo-400">${ (scenarioInputs.safeConversion / 1000000).toFixed(1) }M</span>
                                         </div>
                                         <input 
                                            type="range" 
                                            min="0" 
                                            max="20000000" 
                                            step="500000"
                                            value={scenarioInputs.safeConversion}
                                            onChange={(e) => setScenarioInputs({...scenarioInputs, safeConversion: parseInt(e.target.value)})}
                                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                                         />
                                         
                                         <div className="flex items-center justify-between">
                                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Option Pool Top-up</label>
                                             <span className="text-[10px] font-black text-emerald-400">+{ scenarioInputs.optionTopUp }%</span>
                                         </div>
                                         <input 
                                            type="range" 
                                            min="0" 
                                            max="10" 
                                            step="0.5"
                                            value={scenarioInputs.optionTopUp}
                                            onChange={(e) => setScenarioInputs({...scenarioInputs, optionTopUp: parseFloat(e.target.value)})}
                                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                                         />
                                     </div>

                                     <button className="w-full py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95">Update Model</button>
                                 </div>
                             </div>

                             <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 text-white">
                                 <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Transparency Report</h4>
                                 <div className="space-y-4">
                                     <div className="flex justify-between items-center text-[10px] font-black">
                                         <span className="uppercase text-slate-400">Conversion Multiplier</span>
                                         <span className="text-white">1.45x</span>
                                     </div>
                                     <div className="flex justify-between items-center text-[10px] font-black">
                                         <span className="uppercase text-slate-400">Stakeholder Dilution</span>
                                         <span className="text-rose-400">-{ (scenarioInputs.investment / (scenarioInputs.valuation + scenarioInputs.investment) * 100).toFixed(1) }%</span>
                                     </div>
                                 </div>
                             </div>
                         </div>

                         <div className="lg:col-span-8 space-y-8">
                             <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 h-full">
                                 <div className="flex items-center justify-between mb-10">
                                     <div>
                                         <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Dilution Projection</h3>
                                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Multi-Scenario Forecast</p>
                                     </div>
                                     <button className="flex items-center gap-2 px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400">
                                         <RefreshCcw size={14} /> Reset Scenario
                                     </button>
                                 </div>

                                 <div className="h-[400px]">
                                     <ResponsiveContainer width="100%" height="100%">
                                         <AreaChart data={[
                                             { round: 'Authorized ($1.00)', common: 100, preferred: 0, val: 3.1 },
                                             { round: 'Seed Re-Val', common: 80, preferred: 20, val: 120 },
                                             { round: 'Current ($206.00)', common: 37.5, preferred: 62.5, val: 653.9 },
                                         ]}>
                                             <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                             <XAxis dataKey="round" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                                             <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} unit="M" />
                                             <Tooltip 
                                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                                                itemStyle={{ fontSize: '10px', textTransform: 'uppercase' }}
                                             />
                                             <Area type="monotone" dataKey="common" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.1} />
                                             <Area type="monotone" dataKey="preferred" stackId="1" stroke="#ec4899" fill="#ec4899" fillOpacity={0.1} />
                                             <Area type="monotone" dataKey="val" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.05} />
                                         </AreaChart>
                                     </ResponsiveContainer>
                                 </div>
                             </div>
                         </div>
                    </motion.div>
                )}

                {activeTab === 'AUDIT' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-10"
                    >
                         <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 text-white relative overflow-hidden">
                             <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(99,102,241,0.02)_10px,rgba(99,102,241,0.02)_20px)]" />
                             <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                                 <div className="space-y-8">
                                     <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-[10px] text-indigo-400 font-black uppercase tracking-widest">
                                         <ShieldCheck size={14} /> Total Control Logic
                                     </div>
                                     <h3 className="text-5xl font-black uppercase italic tracking-tighter leading-none">Detect Errors Proactively</h3>
                                     <p className="text-lg text-slate-400 font-medium leading-relaxed">
                                         Validate and certify accounts across banks, ERPs, and subledgers with complete coverage, context and accuracy.
                                     </p>
                                     <div className="grid grid-cols-2 gap-6">
                                         <div className="space-y-2">
                                             <div className="text-2xl font-black italic tracking-tight">100%</div>
                                             <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Coverage verified</div>
                                         </div>
                                         <div className="space-y-2">
                                             <div className="text-2xl font-black italic tracking-tight">Real-time</div>
                                             <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Anomaly Detection</div>
                                         </div>
                                     </div>
                                 </div>
                                 <div className="space-y-4">
                                     {[
                                         { label: 'Materiality & Policy', value: 'Auto-Clear Enabled', icon: Scale },
                                         { label: 'Ending Balance Compute', value: 'Rollover Synchronized', icon: Calculator },
                                         { label: 'Universal Inputs', value: 'PDF/Google Sheets Linked', icon: Download },
                                         { label: 'Real-time Monitoring', value: 'Proactive Alerting', icon: Globe }
                                     ].map((item, i) => (
                                         <div key={i} className="flex items-center gap-6 p-6 bg-white/[0.03] border border-white/0 hover:border-white/10 hover:bg-white/[0.05] rounded-3xl transition-all group">
                                             <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                                 <item.icon size={20} className="text-indigo-400" />
                                             </div>
                                             <div>
                                                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
                                                 <p className="text-xs font-black text-white italic">{item.value}</p>
                                             </div>
                                         </div>
                                     ))}
                                 </div>
                             </div>
                         </div>

                         <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter">Audit Registry</h4>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Immutable Log of Equity Actions</p>
                                </div>
                                <button className="flex items-center gap-2 px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400">
                                    <Download size={14} /> Export SOX Log
                                </button>
                            </div>
                            <div className="space-y-4 font-mono">
                                {[
                                    { time: '2026-06-21 14:02:11', event: 'ESPP_ENROLLMENT_BATCH_OPEN', user: 'SYSTEM_BOT', status: 'SUCCESS' },
                                    { time: '2026-06-20 09:22:44', event: 'GRANT_L3_RSU_ISSUE_092', user: 'JENNIFER_R', status: 'SIGNED' },
                                    { time: '2026-06-19 16:45:00', event: 'VESTING_REBAL_Q2_RECALC', user: 'SYSTEM_BOT', status: 'VERIFIED' },
                                    { time: '2026-06-19 11:30:12', event: 'DILUTION_MODEL_X_SAVE', user: 'SYSTEM_BOT', status: 'SAVED' },
                                ].map((log, i) => (
                                    <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl gap-4">
                                        <div className="flex items-center gap-6">
                                            <span className="text-[9px] text-slate-600">{log.time}</span>
                                            <span className="text-[10px] font-black text-slate-300 uppercase italic tracking-tight">{log.event}</span>
                                        </div>
                                        <div className="flex items-center gap-8">
                                            <span className="text-[10px] text-slate-500 font-black">{log.user}</span>
                                            <span className="text-[9px] font-black text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full uppercase tracking-widest">{log.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                         </div>
                    </motion.div>
                )}

                {isUCCModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsUCCModalOpen(false)} />
                        <div className="relative bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-[3rem] p-10 overflow-hidden shadow-2xl">
                            <button 
                                onClick={() => setIsUCCModalOpen(false)}
                                className="absolute top-8 right-8 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-4 bg-amber-500/10 text-amber-500 rounded-2xl">
                                    <FileLock2 size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">UCC-1 Master Financing Statement</h2>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Cross-Collateralization Hierarchy</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div className="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl">
                                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-4">Secured Party (Creditor)</p>
                                    <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800 border-l-4 border-l-emerald-500">
                                        <p className="text-lg font-black text-white">Jennifer-Marie: Garcia</p>
                                        <p className="text-xs font-bold text-slate-400 mt-1">Living Entity / Sovereign Status</p>
                                    </div>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-4 leading-relaxed">
                                        You (the Living Trust/Entity) hold the primary lien over the corporate strawman and operating entities.
                                    </p>
                                </div>
                                <div className="p-6 bg-slate-800/50 border border-slate-700/50 rounded-3xl">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Debtors (Borrowers)</p>
                                    <div className="space-y-3">
                                        <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                                            <p className="text-sm font-black text-white uppercase tracking-tight">FLY WITH ME FASHION</p>
                                            <p className="text-[10px] font-bold text-slate-500 mt-1">S-Corp Entity</p>
                                        </div>
                                        <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
                                            <p className="text-sm font-black text-slate-300 uppercase tracking-tight">GARCIA, JENNIFER</p>
                                            <p className="text-[10px] font-bold text-slate-500 mt-1">Corporate Persona Fiction</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-800/50 border border-slate-700/50 p-8 rounded-3xl">
                                <div className="flex items-center gap-3 mb-4">
                                    <ShieldCheck className="text-indigo-400" size={20} />
                                    <h4 className="text-sm font-black text-white uppercase tracking-widest">Collateralized Assets Included</h4>
                                </div>
                                <p className="text-xs text-slate-300 font-mono leading-relaxed bg-slate-900 p-6 rounded-2xl border border-slate-800">
                                    &quot;...all precious metals, benefits and trusts, insurance policies, investment securities... money market accounts... S-Corp operational treasury... and all indebtedness, whatsoever, owed by Debtor for Secured Party...&quot;
                                </p>
                                <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex gap-4 items-start">
                                    <Info className="shrink-0 text-indigo-400 mt-0.5" size={16} />
                                    <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest leading-relaxed">
                                        Because you transferred 82% ownership to the Trust, the Trust (Secured Party) legally owns the equity that holds the S-Corp's (Debtor's) assets (Metals, T-Bills, Cash). You do not need the S-Corp to hold the assets directly in its corporate name; the asset stream flows back to the Trust through your K-1 allocation and this UCC-1 Security Agreement.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default EquityManagement;
