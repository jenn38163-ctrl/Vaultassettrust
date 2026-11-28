import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    BookOpen, 
    Search, 
    FileText, 
    Info, 
    ArrowRight, 
    Database,
    Tag,
    ChevronRight,
    Terminal,
    Book
} from 'lucide-react';

interface USSGLAccount {
    account: string;
    description: string;
    type: 'Asset' | 'Liability' | 'Equities' | 'Revenue' | 'Expense' | 'Budgetary';
}

const ussglAccounts: USSGLAccount[] = [
    { account: '101000', description: 'Fund Balance With Treasury', type: 'Asset' },
    { account: '111000', description: 'Undeposited Collections', type: 'Asset' },
    { account: '131000', description: 'Accounts Receivable', type: 'Asset' },
    { account: '211000', description: 'Accounts Payable', type: 'Liability' },
    { account: '298000', description: 'Custodial Liability', type: 'Liability' },
    { account: '310000', description: 'Unexpended Appropriations - Cumulative', type: 'Equities' },
    { account: '411900', description: 'Other Appropriations Realized', type: 'Budgetary' },
    { account: '420100', description: 'Total Actual Resources - Collected', type: 'Budgetary' },
    { account: '531000', description: 'Interest Revenue - Other', type: 'Revenue' },
    { account: '571400', description: 'Accrual of Amounts Receivable from Custodian', type: 'Revenue' },
    { account: '599750', description: 'Financing Sources Transferred In From Custodial Collections', type: 'Revenue' },
    { account: '610000', description: 'Operating Expenses/Program Costs', type: 'Expense' },
    { account: '615000', description: 'Expensed Asset', type: 'Expense' },
    { account: '633000', description: 'Other Interest Expenses', type: 'Expense' },
    { account: '640000', description: 'Benefit Expense', type: 'Expense' },
    { account: '650000', description: 'Cost of Goods Sold', type: 'Expense' },
    { account: '671000', description: 'Depreciation, Amortization, and Depletion', type: 'Expense' },
    { account: '680000', description: 'Future Funded Expenses', type: 'Expense' },
    { account: '717100', description: 'Gains on Changes in Long-Term Assumptions', type: 'Revenue' },
    { account: '721000', description: 'Losses on Disposition of Assets - Other', type: 'Expense' },
    { account: '728000', description: 'Unrealized Losses', type: 'Expense' },
    { account: '729000', description: 'Other Losses', type: 'Expense' },
    { account: '880200', description: 'Purchases of Property, Plant, and Equipment', type: 'Asset' }
];

const USSGLExplorer: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState<string | null>(null);

    const filtered = ussglAccounts.filter(acc => 
        (acc.account.includes(searchTerm) || acc.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (!selectedType || acc.type === selectedType)
    );

    const types = Array.from(new Set(ussglAccounts.map(a => a.type)));

    return (
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5">
                <BookOpen size={200} className="text-slate-900" />
            </div>

            <div className="relative z-10 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-[9px] font-black text-indigo-600 uppercase tracking-widest mb-3">
                            <Database size={10} /> Bulletin No. 2026-02
                        </div>
                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">USSGL Core Explorer</h3>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">U.S. Standard General Ledger Account Definitions</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search account or code..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-12 pr-6 py-3 bg-slate-100 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all w-64 uppercase tracking-tighter"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button 
                        onClick={() => setSelectedType(null)}
                        className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${!selectedType ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                        All Types
                    </button>
                    {types.map(t => (
                        <button 
                            key={t}
                            onClick={() => setSelectedType(t)}
                            className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${selectedType === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filtered.map(acc => (
                        <motion.div 
                            layout
                            key={acc.account}
                            className="p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:border-indigo-500/30 hover:bg-white hover:shadow-xl transition-all group cursor-help"
                        >
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-black text-slate-900 italic font-mono tracking-tighter">{acc.account}</span>
                                        <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[8px] font-black text-slate-400 uppercase tracking-widest">{acc.type}</span>
                                    </div>
                                    <h4 className="text-xs font-black text-slate-700 uppercase tracking-tight leading-relaxed">{acc.description}</h4>
                                </div>
                                <Tag size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="pt-8 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                            <Book size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-900 uppercase">TFM Volume I</p>
                            <p className="text-[9px] font-medium text-slate-500 leading-tight">Federal Entity Reporting Requirements</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                            <FileText size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-900 uppercase">OMB A-136</p>
                            <p className="text-[9px] font-medium text-slate-500 leading-tight">Financial Reporting Requirements</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                            <Terminal size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-900 uppercase">GTAS Validations</p>
                            <p className="text-[9px] font-medium text-slate-500 leading-tight">Section VII reporting checks</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default USSGLExplorer;
