import React from 'react';
import { motion } from 'motion/react';
import { 
    Flag, 
    Landmark, 
    ShieldCheck, 
    CreditCard, 
    ArrowRight, 
    Globe, 
    Share2, 
    Zap,
    Heart,
    HandIcon
} from 'lucide-react';

const FinancialInclusion: React.FC = () => {
    return (
        <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity">
                <Flag size={200} />
            </div>

            <div className="relative z-10 flex flex-col md:flex-row gap-10 items-center">
                <div className="space-y-6 flex-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-[9px] font-black uppercase tracking-[0.2em]">
                        <Heart size={10} className="text-rose-400" /> Join the Get Banked Movement
                    </div>
                    
                    <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none">
                        Get Banked. <br/> Secure Your Future.
                    </h3>
                    
                    <p className="text-indigo-100 font-medium leading-relaxed max-w-lg">
                        Opening a bank account is a critical step towards financial goals. FDIC research shows bankable moments like tax refunds are perfect catalysts for financial inclusion.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                            <ShieldCheck className="text-emerald-400 mb-2" size={20} />
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1">FDIC Insured</p>
                            <p className="text-[9px] text-white/60">Your money is protected against loss or theft.</p>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                            <Zap className="text-amber-400 mb-2" size={20} />
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1">Direct Deposit</p>
                            <p className="text-[9px] text-white/60">Safest and quickest way to receive your money.</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <a 
                            href="https://fdic.gov/GetBanked" 
                            target="_blank" 
                            rel="noreferrer"
                            className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center gap-2"
                        >
                            <Globe size={14} /> FDIC.gov/GetBanked
                        </a>
                        <button className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all">
                            <Share2 size={20} />
                        </button>
                    </div>
                </div>

                <div className="w-full md:w-80 space-y-4">
                    <div className="p-6 bg-white rounded-[2rem] text-slate-900 border-4 border-indigo-400 shadow-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                                <CreditCard size={18} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sample Campaign</span>
                        </div>
                        <p className="text-[10px] font-bold italic border-l-2 border-indigo-500 pl-3 py-1 bg-slate-50">
                            "Preparing to file your tax return? Remember the safest and quickest way to receive your money is by choosing direct deposit. #GetBanked @FDICgov"
                        </p>
                        <div className="mt-4 flex justify-between items-center">
                            <span className="text-[8px] font-black uppercase tracking-widest bg-slate-100 px-2 py-1 rounded">Institutional Post</span>
                            <ArrowRight size={12} className="text-indigo-500" />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 justify-center">
                        <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Partner Sites:</span>
                        <div className="flex gap-2 text-[8px] font-black uppercase">
                            <span className="text-white/60 hover:text-white transition-colors cursor-pointer underline">USA.gov</span>
                            <span className="text-white/60 hover:text-white transition-colors cursor-pointer underline">IRS.gov</span>
                            <span className="text-white/60 hover:text-white transition-colors cursor-pointer underline">TreasuryDirect</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialInclusion;
