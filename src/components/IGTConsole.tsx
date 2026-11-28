import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Zap, 
    ArrowDownRight, 
    ArrowUpRight, 
    Plus, 
    CheckCircle2, 
    XCircle, 
    AlertTriangle, 
    FileText, 
    Shield, 
    RefreshCcw, 
    Search,
    Filter,
    X,
    Building2,
    DollarSign,
    Layers
} from 'lucide-react';
import { downloadFile } from '../lib/download';

export interface IGTTransfer {
    id: string;
    type: 'SF 1151 (CARS)' | 'IPAC' | 'CUSTODIAL_SETTLEMENT';
    category: string;
    transferringAccount: string;
    receivingAccount: string;
    amount: number;
    status: 'MATCHED' | 'UNMATCHED';
    direction: 'INCOMING' | 'OUTGOING';
    date: string;
}

const IGTConsole: React.FC = () => {
    const [subTab, setSubTab] = useState<'TRANSFERS' | 'CUSTODIAL'>('TRANSFERS');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    const [transfers, setTransfers] = useState<IGTTransfer[]>([
        {
            id: 'IGT-1001',
            type: 'SF 1151 (CARS)',
            category: 'Inter-Agency Fund Transfer',
            transferringAccount: '020 000 1234',
            receivingAccount: '070 000 5678',
            amount: 2500000.00,
            status: 'MATCHED',
            direction: 'INCOMING',
            date: '2026-08-01'
        },
        {
            id: 'IGT-1002',
            type: 'IPAC',
            category: 'Inter-Agency Payment Collection',
            transferringAccount: '020 000 1234',
            receivingAccount: '014 000 9999',
            amount: 840000.00,
            status: 'UNMATCHED',
            direction: 'OUTGOING',
            date: '2026-08-03'
        },
        {
            id: 'IGT-1003',
            type: 'CUSTODIAL_SETTLEMENT',
            category: 'Custodial Category Identification',
            transferringAccount: '020 000 1111',
            receivingAccount: '020 000 2222',
            amount: 150000.00,
            status: 'MATCHED',
            direction: 'INCOMING',
            date: '2026-08-04'
        }
    ]);

    // New Transfer Form State
    const [newTransfer, setNewTransfer] = useState<Partial<IGTTransfer>>({
        type: 'SF 1151 (CARS)',
        category: 'Inter-Agency Transfer',
        transferringAccount: '020 000 1000',
        receivingAccount: '050 000 2000',
        amount: 100000,
        status: 'MATCHED',
        direction: 'INCOMING'
    });

    const handleAddTransfer = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTransfer.amount || newTransfer.amount <= 0) return;

        const created: IGTTransfer = {
            id: `IGT-${Math.floor(1004 + transfers.length)}`,
            type: newTransfer.type || 'SF 1151 (CARS)',
            category: newTransfer.category || 'General Reciprocal Record',
            transferringAccount: newTransfer.transferringAccount || '020 000 0000',
            receivingAccount: newTransfer.receivingAccount || '000 000 0000',
            amount: Number(newTransfer.amount),
            status: newTransfer.status || 'MATCHED',
            direction: newTransfer.direction || 'INCOMING',
            date: new Date().toISOString().split('T')[0]
        };

        setTransfers(prev => [created, ...prev]);
        setShowAddModal(false);
        setNewTransfer({
            type: 'SF 1151 (CARS)',
            category: 'Inter-Agency Transfer',
            transferringAccount: '020 000 1000',
            receivingAccount: '050 000 2000',
            amount: 100000,
            status: 'MATCHED',
            direction: 'INCOMING'
        });
    };

    const toggleMatchStatus = (id: string) => {
        setTransfers(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'MATCHED' ? 'UNMATCHED' : 'MATCHED' } : t));
    };

    const filteredTransfers = transfers.filter(t => {
        const matchesSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              t.transferringAccount.includes(searchTerm) ||
                              t.receivingAccount.includes(searchTerm);
        if (subTab === 'CUSTODIAL') {
            return matchesSearch && t.type === 'CUSTODIAL_SETTLEMENT';
        }
        return matchesSearch;
    });

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Top Banner */}
            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group border border-slate-800">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Layers size={280} />
                </div>
                
                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest text-indigo-400">
                            <Shield size={12} /> Appendix 9 & 10 Protocol
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-black italic uppercase tracking-tighter leading-none">
                            IGT Control <br /> & Reciprocals
                        </h2>
                        <p className="text-slate-400 text-xs font-medium max-w-md">
                            Intragovernmental Transactions (IGT) Hub enforcing USSGL rules, IPAC outlays, and SF 1151 non-expenditure CARS transfers.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex bg-slate-800 p-1.5 rounded-2xl border border-slate-700">
                            <button 
                                onClick={() => setSubTab('TRANSFERS')}
                                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${subTab === 'TRANSFERS' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                Transfers Hub
                            </button>
                            <button 
                                onClick={() => setSubTab('CUSTODIAL')}
                                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${subTab === 'CUSTODIAL' ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                Custodial Ledger
                            </button>
                        </div>

                        <button 
                            onClick={() => setShowAddModal(true)}
                            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center gap-2"
                        >
                            <Plus size={16} /> Add IGT Record
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick Filter & Search Bar */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 border border-slate-200 rounded-3xl shadow-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                        type="text"
                        placeholder="Search IGT ID, Account, or Category..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => downloadFile(JSON.stringify(transfers), 'igt-reciprocal-ledger.json', 'application/json')}
                        className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2"
                    >
                        <FileText size={14} /> Export IGT Ledger
                    </button>
                </div>
            </div>

            {/* Main Content Sections */}
            <div className="space-y-8">
                {/* List Section */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">
                                {subTab === 'CUSTODIAL' ? 'Custodial & Non-Entity Collections' : 'Inter-Agency Transfers & Reciprocals'}
                            </h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                Reciprocal Category Identification & Reconciliation
                            </p>
                        </div>
                        <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                            {filteredTransfers.length} Active Records
                        </span>
                    </div>

                    <div className="space-y-4">
                        {filteredTransfers.length === 0 ? (
                            <div className="p-12 text-center text-slate-400 font-bold italic">
                                No IGT records found. Click "+ Add IGT Record" to add one.
                            </div>
                        ) : (
                            filteredTransfers.map((item) => (
                                <motion.div 
                                    key={item.id}
                                    whileHover={{ y: -2 }}
                                    className="p-6 border border-slate-100 rounded-3xl bg-slate-50/80 hover:bg-white hover:border-indigo-200 hover:shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.direction === 'INCOMING' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                                            {item.direction === 'INCOMING' ? <ArrowDownRight size={24} /> : <ArrowUpRight size={24} />}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">{item.id}</span>
                                                <span className="text-[10px] font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-mono">{item.type}</span>
                                            </div>
                                            <div className="text-xs font-mono font-bold text-slate-700 flex items-center gap-2">
                                                <span>{item.transferringAccount}</span>
                                                <span className="text-slate-400">↔</span>
                                                <span>{item.receivingAccount}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between md:justify-end gap-8">
                                        <div className="text-right">
                                            <p className="text-xl font-black text-slate-900 tracking-tight">
                                                ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.date}</p>
                                        </div>

                                        <button 
                                            onClick={() => toggleMatchStatus(item.id)}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all ${item.status === 'MATCHED' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 hover:bg-emerald-500/20' : 'bg-amber-500/10 text-amber-600 border border-amber-500/30 hover:bg-amber-500/20'}`}
                                        >
                                            {item.status === 'MATCHED' ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                                            {item.status}
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Reciprocal Protocol Knowledge Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 text-white flex items-start gap-6 shadow-xl">
                    <div className="w-14 h-14 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-500/30">
                        <Zap size={28} />
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-lg font-black uppercase italic tracking-tighter">Reciprocal Protocol Knowledge</h4>
                        <p className="text-xs text-slate-300 font-medium leading-relaxed">
                            Expenditure transfers result in an <span className="text-rose-400 font-bold uppercase">OUTLAY</span> and are executed via IPAC. Non-expenditure transfers record the movement of fund balance and authority via <span className="text-emerald-400 font-mono font-bold">SF 1151 IN CARS</span>.
                        </p>
                    </div>
                </div>

                {/* Trading Partner Roles */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-xl">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Trading Partner Roles</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-3">
                            <div className="flex items-center gap-2 text-indigo-600 text-xs font-black uppercase tracking-wider">
                                <ArrowUpRight size={16} /> Transferring Entity
                            </div>
                            <ul className="text-[11px] font-bold text-slate-600 space-y-2 uppercase tracking-wide">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>Analyze Statutory Authority</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>Identify Eliminating USSGL</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>Define Accounting Treatment</li>
                            </ul>
                        </div>

                        <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-3">
                            <div className="flex items-center gap-2 text-emerald-600 text-xs font-black uppercase tracking-wider">
                                <ArrowDownRight size={16} /> Receiving Entity
                            </div>
                            <ul className="text-[11px] font-bold text-slate-600 space-y-2 uppercase tracking-wide">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Confirm Treatment Acceptance</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Monitor Transfer Differences</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Facilitate Remediation</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Reciprocal Errors Section */}
                <div className="bg-rose-500/5 border border-rose-500/20 rounded-[2.5rem] p-8 space-y-6">
                    <div className="flex items-center gap-3 text-rose-600">
                        <AlertTriangle size={20} />
                        <h4 className="text-sm font-black uppercase tracking-widest">Reciprocal Errors & Discrepancies</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-rose-100 space-y-1">
                            <p className="text-xs font-black text-rose-900 uppercase tracking-wider">Indicator Mismatch</p>
                            <p className="text-[11px] text-slate-600 font-medium">Exchange vs Non-exchange reporting discrepancy causes RC separation issues.</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-rose-100 space-y-1">
                            <p className="text-xs font-black text-rose-900 uppercase tracking-wider">Timing Difference</p>
                            <p className="text-[11px] text-slate-600 font-medium">Transactions recorded in different FYs. Must reconcile within same FY.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal to Add New IGT Record */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-8 w-full max-w-lg space-y-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 uppercase italic">Add IGT Record</h3>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Intragovernmental Transfer / Custodial Entry</p>
                                </div>
                                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500">
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleAddTransfer} className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Transfer Protocol Type</label>
                                    <select 
                                        value={newTransfer.type}
                                        onChange={(e) => setNewTransfer({ ...newTransfer, type: e.target.value as any })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="SF 1151 (CARS)">SF 1151 (CARS Non-Expenditure)</option>
                                        <option value="IPAC">IPAC Expenditure Outlay</option>
                                        <option value="CUSTODIAL_SETTLEMENT">Custodial Settlement Collection</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Transferring Account</label>
                                        <input 
                                            type="text"
                                            value={newTransfer.transferringAccount}
                                            onChange={(e) => setNewTransfer({ ...newTransfer, transferringAccount: e.target.value })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="020 000 1234"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Receiving Account</label>
                                        <input 
                                            type="text"
                                            value={newTransfer.receivingAccount}
                                            onChange={(e) => setNewTransfer({ ...newTransfer, receivingAccount: e.target.value })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="070 000 5678"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Amount ($ USD)</label>
                                        <input 
                                            type="number"
                                            step="0.01"
                                            value={newTransfer.amount}
                                            onChange={(e) => setNewTransfer({ ...newTransfer, amount: parseFloat(e.target.value) || 0 })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Match Status</label>
                                        <select 
                                            value={newTransfer.status}
                                            onChange={(e) => setNewTransfer({ ...newTransfer, status: e.target.value as any })}
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                            <option value="MATCHED">MATCHED</option>
                                            <option value="UNMATCHED">UNMATCHED</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Category / Description</label>
                                    <input 
                                        type="text"
                                        value={newTransfer.category}
                                        onChange={(e) => setNewTransfer({ ...newTransfer, category: e.target.value })}
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Reciprocal Category Description"
                                    />
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setShowAddModal(false)}
                                        className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-wider"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="w-1/2 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg"
                                    >
                                        Add Record
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IGTConsole;
