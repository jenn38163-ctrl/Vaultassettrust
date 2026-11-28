import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Building2, 
    FileCheck, 
    ArrowRightLeft, 
    Landmark, 
    ShieldCheck, 
    RefreshCcw, 
    Download, 
    ExternalLink,
    Search,
    Filter,
    ChevronDown,
    Activity,
    Info,
    CheckCircle2,
    Clock,
    BookOpen,
    ShoppingBag,
    Calculator
} from 'lucide-react';
import { downloadFile } from '../lib/download';
import USSGLExplorer from './USSGLExplorer';
import FiscalServicesMarketplace from './FiscalServicesMarketplace';
import TreasuryCalculator from './TreasuryCalculator';
import TreasuryCalculatorWidget from './TreasuryCalculatorWidget';

interface Transaction {
    id: string;
    date: string;
    description: string;
    tas: string; // Treasury Account Symbol
    betc: string; // Business Event Type Code
    amount: number;
    type: 'COLLECTION' | 'DISBURSEMENT';
    status: 'REPORTED' | 'PENDING' | 'ADJUSTED';
}

const FBWTControl: React.FC = () => {
    const [subTab, setSubTab] = useState<'LEDGER' | 'USSGL' | 'MARKETPLACE' | 'CALCULATOR'>('LEDGER');
    const [transactions, setTransactions] = useState<Transaction[]>([
        { 
            id: 'TXN-99812-A', 
            date: '2026-06-20', 
            description: 'Institutional Liquidity Seeding (BFS Ref: 001)', 
            tas: '020 000 1234 000', 
            betc: 'COLL', 
            amount: 50000000.00, 
            type: 'COLLECTION', 
            status: 'REPORTED' 
        },
        { 
            id: 'TXN-99815-B', 
            date: '2026-06-21', 
            description: 'Strategic Sovereign Debt Purchase', 
            tas: '020 000 1234 000', 
            betc: 'DISB', 
            amount: -12500000.00, 
            type: 'DISBURSEMENT', 
            status: 'REPORTED' 
        },
        { 
            id: 'TXN-99819-C', 
            date: '2026-06-21', 
            description: 'Fiduciary Maintenance Fee Allocation', 
            tas: '020 000 5678 000', 
            betc: 'DISB', 
            amount: -150000.00, 
            type: 'DISBURSEMENT', 
            status: 'PENDING' 
        }
    ]);

    const [isReclassifying, setIsReclassifying] = useState(false);
    const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);

    const totalBalance = transactions.reduce((acc, curr) => acc + curr.amount, 0);

    const handleReclassify = () => {
        if (!selectedTxn) return;
        setIsReclassifying(true);
        setTimeout(() => {
            setTransactions(prev => prev.map(t => 
                t.id === selectedTxn.id ? { ...t, status: 'ADJUSTED' } : t
            ));
            setIsReclassifying(false);
            setSelectedTxn(null);
        }, 1500);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header / Stats */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                    <button 
                        onClick={() => setSubTab('LEDGER')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'LEDGER' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Transaction Registry
                    </button>
                    <button 
                        onClick={() => setSubTab('USSGL')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'USSGL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        USSGL Framework
                    </button>
                    <button 
                        onClick={() => setSubTab('MARKETPLACE')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'MARKETPLACE' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        FM Marketplace
                    </button>
                    <button 
                        onClick={() => setSubTab('CALCULATOR')}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'CALCULATOR' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Impact Calculator
                    </button>
                </div>
                <div className="hidden md:flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <BookOpen size={12} className="text-indigo-500" /> TFM Volume I Compliance
                </div>
            </div>

            <AnimatePresence mode="wait">
                {subTab === 'LEDGER' ? (
                    <motion.div 
                        key="ledger"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="space-y-8"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Landmark size={80} className="text-white" />
                    </div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <Activity size={12} className="text-emerald-500" /> Fund Balance with Treasury
                    </p>
                    <h3 className="text-4xl font-black text-white italic tracking-tighter">
                        ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </h3>
                    <p className="text-[9px] font-mono text-slate-400 mt-2">BFS ACCOUNT ID: 020-000-1234</p>
                </div>

                <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-xl flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">In-Flight Transactions</p>
                        <Clock size={16} className="text-amber-500" />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black text-slate-900 italic uppercase">
                            {transactions.filter(t => t.status === 'PENDING').length} <span className="text-slate-400 text-sm">Awaiting CARS</span>
                        </h4>
                    </div>
                </div>

                <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-xl text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-20">
                        <ShieldCheck size={100} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Reporting Agency</p>
                        <h4 className="text-lg font-black italic uppercase leading-tight mt-1">
                            Bureau of the Fiscal Service (BFS)
                        </h4>
                    </div>
                    <div className="relative z-10 flex items-center gap-4 mt-4">
                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest">GWA_GATEWAY_UP</span>
                    </div>
                </div>
            </div>

            {/* Main Action Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Transaction Registry</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">TAS/BETC Classification Workflow</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl transition-all">
                                    <Filter size={18} />
                                </button>
                                <button 
                                    onClick={() => downloadFile(JSON.stringify(transactions), 'fbwt-report.json', 'application/json')}
                                    className="px-6 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2"
                                >
                                    <Download size={14} /> Export Report
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto -mx-10">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-y border-slate-100">
                                        <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Date</th>
                                        <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">TAS/BETC</th>
                                        <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Description</th>
                                        <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                                        <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {transactions.map((txn) => (
                                        <tr key={txn.id} className="hover:bg-slate-50 transition-colors group">
                                            <td className="px-10 py-6 font-mono text-[10px] text-slate-500">{txn.date}</td>
                                            <td className="px-10 py-6">
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-black text-slate-900 block">{txn.tas}</span>
                                                    <span className="px-2 py-0.5 bg-slate-100 rounded text-[8px] font-black text-slate-500 uppercase">{txn.betc}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <p className="text-xs font-black text-slate-700 italic uppercase tracking-tight">{txn.description}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${txn.status === 'REPORTED' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{txn.status}</span>
                                                </div>
                                            </td>
                                            <td className={`px-10 py-6 text-right font-black text-sm italic ${txn.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                                                {txn.amount > 0 ? '+' : ''}{txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <button 
                                                    onClick={() => setSelectedTxn(txn)}
                                                    className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                                >
                                                    <RefreshCcw size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-8">
                    {/* Reclassification Sidebar */}
                    <TreasuryCalculatorWidget initialBalance={totalBalance} />

                    <div className="bg-slate-900 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-10">
                            <ArrowRightLeft size={60} className="text-white" />
                        </div>
                        <h4 className="text-xl font-black text-white uppercase italic tracking-tighter mb-6">CARS Adjustment</h4>
                        
                        {selectedTxn ? (
                            <div className="space-y-6">
                                <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-2">Target Transaction</p>
                                    <p className="text-sm font-black text-white italic uppercase">{selectedTxn.description}</p>
                                    <p className="text-[10px] font-mono text-indigo-400 mt-1">{selectedTxn.tas}</p>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[10px] font-black text-white/60 uppercase tracking-widest block mb-2 px-1">Adjust BETC Code</label>
                                        <div className="flex gap-2">
                                            {['COLL', 'DISB', 'ADJ'].map(code => (
                                                <button key={code} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedTxn.betc === code ? 'bg-indigo-600 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}`}>
                                                    {code}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleReclassify}
                                        disabled={isReclassifying}
                                        className="w-full py-5 bg-white text-slate-900 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3"
                                    >
                                        {isReclassifying ? <RefreshCcw size={14} className="animate-spin" /> : <FileCheck size={14} />} 
                                        {isReclassifying ? 'Transmitting to BFS...' : 'Commit Reclassification'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="py-20 text-center space-y-4">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                                    <Info size={24} className="text-white/20" />
                                </div>
                                <p className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-relaxed">
                                    Select a transaction to initiate <br/> CARS System Reclassification
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Resources */}
                    <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10">
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6">Treasury Resources</h4>
                        <div className="space-y-4">
                            <a 
                                href="https://tfx.treasury.gov" 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-500 transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                        <ExternalLink size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-900 uppercase">TFX Portal</p>
                                        <p className="text-[8px] font-bold text-slate-400 uppercase">Treasury Experience</p>
                                    </div>
                                </div>
                                <ChevronDown size={14} className="-rotate-90 text-slate-300 group-hover:text-indigo-500" />
                            </a>
                            <button 
                                onClick={() => setSubTab('MARKETPLACE')}
                                className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-amber-500 transition-all group w-full"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                        <ShoppingBag size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-900 uppercase">FM Marketplace</p>
                                        <p className="text-[8px] font-bold text-slate-400 uppercase">Bureau Services</p>
                                    </div>
                                </div>
                                <ChevronDown size={14} className="-rotate-90 text-slate-300 group-hover:text-amber-500" />
                            </button>
                            <button 
                                onClick={() => setSubTab('CALCULATOR')}
                                className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-500 transition-all group w-full"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                                        <Calculator size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-900 uppercase">Liquidity Calculator</p>
                                        <p className="text-[8px] font-bold text-slate-400 uppercase">Impact Analysis</p>
                                    </div>
                                </div>
                                <ChevronDown size={14} className="-rotate-90 text-slate-300 group-hover:text-indigo-500" />
                            </button>
                            <div className="p-6 bg-indigo-600 rounded-3xl text-white">
                                <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-3">TFM Compliance</p>
                                <p className="text-xs font-bold leading-relaxed mb-4">
                                    All reconciliations must adhere to I TFM 2-5100 guidelines for FBWT.
                                </p>
                                <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                                    View TFM Supplement
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
                ) : subTab === 'USSGL' ? (
                    <motion.div 
                        key="ussgl"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                    >
                        <USSGLExplorer />
                    </motion.div>
                ) : subTab === 'MARKETPLACE' ? (
                    <motion.div 
                        key="marketplace"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                    >
                        <FiscalServicesMarketplace />
                    </motion.div>
                ) : (
                    <motion.div 
                        key="calculator"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                    >
                        <TreasuryCalculator />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FBWTControl;
