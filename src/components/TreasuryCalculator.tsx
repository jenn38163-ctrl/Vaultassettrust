import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
    Calculator, 
    TrendingDown, 
    TrendingUp, 
    CircleEqual,
    RefreshCcw,
    Plus,
    Minus,
    DollarSign,
    Percent,
    PieChart,
    ArrowRight
} from 'lucide-react';

interface CalculationResult {
    initialBalance: number;
    projectedCollections: number;
    projectedDisbursements: number;
    deltaDisbursements: number;
    finalProjectedFBWT: number;
    percentageImpact: number;
}

const TreasuryCalculator: React.FC = () => {
    const [initialBalance, setInitialBalance] = useState<number>(37350000);
    const [plannedCollections, setPlannedCollections] = useState<number>(5000000);
    const [plannedDisbursements, setPlannedDisbursements] = useState<number>(12000000);
    const [deltaDisbursements, setDeltaDisbursements] = useState<number>(0);

    const [results, setResults] = useState<CalculationResult>({
        initialBalance: 0,
        projectedCollections: 0,
        projectedDisbursements: 0,
        deltaDisbursements: 0,
        finalProjectedFBWT: 0,
        percentageImpact: 0
    });

    useEffect(() => {
        const totalDisbursements = plannedDisbursements + deltaDisbursements;
        const finalFBWT = initialBalance + plannedCollections - totalDisbursements;
        const impact = initialBalance !== 0 ? (finalFBWT - initialBalance) / initialBalance * 100 : 0;

        setResults({
            initialBalance,
            projectedCollections: plannedCollections,
            projectedDisbursements: totalDisbursements,
            deltaDisbursements,
            finalProjectedFBWT: finalFBWT,
            percentageImpact: impact
        });
    }, [initialBalance, plannedCollections, plannedDisbursements, deltaDisbursements]);

    const reset = () => {
        setDeltaDisbursements(0);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5">
                <Calculator size={200} className="text-slate-900" />
            </div>

            <div className="relative z-10 space-y-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-100 rounded-full text-[9px] font-black text-amber-600 uppercase tracking-widest mb-3">
                            <Percent size={10} /> Liquidity Projection Tool
                        </div>
                        <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Treasury Impact Calculator</h3>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Simulate Disbursement Variances on Fund Balance</p>
                    </div>

                    <button 
                        onClick={reset}
                        className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-2xl transition-all self-start"
                    >
                        <RefreshCcw size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Inputs */}
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Starting FBWT Balance</label>
                                <div className="relative">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</div>
                                    <input 
                                        type="number" 
                                        value={initialBalance}
                                        onChange={(e) => setInitialBalance(Number(e.target.value))}
                                        className="w-full pl-8 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-black focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
                                    />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Expected Collections</label>
                                <div className="relative">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 font-bold">+</div>
                                    <input 
                                        type="number" 
                                        value={plannedCollections}
                                        onChange={(e) => setPlannedCollections(Number(e.target.value))}
                                        className="w-full pl-8 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-black focus:ring-2 focus:ring-emerald-500 transition-all font-mono text-emerald-600"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-slate-900 rounded-[2.5rem] shadow-xl space-y-6">
                            <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Planned Outlays</h4>
                            
                            <div className="space-y-4">
                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest pl-1">Baseline Disbursements</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-400 font-bold">-</div>
                                        <input 
                                            type="number" 
                                            value={plannedDisbursements}
                                            onChange={(e) => setPlannedDisbursements(Number(e.target.value))}
                                            className="w-full pl-8 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-black text-white focus:ring-2 focus:ring-rose-500 transition-all font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[9px] font-black text-rose-400 uppercase tracking-widest pl-1">Disbursement Variance (What-If)</label>
                                    <div className="flex items-center gap-4">
                                        <input 
                                            type="range" 
                                            min={-plannedDisbursements} 
                                            max={plannedDisbursements * 2} 
                                            step={1000}
                                            value={deltaDisbursements}
                                            onChange={(e) => setDeltaDisbursements(Number(e.target.value))}
                                            className="grow accent-rose-500"
                                        />
                                        <div className="w-32 px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-xs font-mono font-black text-white text-right">
                                            {deltaDisbursements >= 0 ? '+' : ''}{deltaDisbursements.toLocaleString()}
                                        </div>
                                    </div>
                                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Adjust to simulate emergency funding or technical delays</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Results */}
                    <div className="space-y-8 flex flex-col justify-center">
                        <div className="p-10 bg-indigo-600 rounded-[3.5rem] shadow-2xl text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                                <DollarSign size={120} />
                            </div>
                            
                            <div className="relative z-10 space-y-8">
                                <div>
                                    <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.2em] mb-2">Projected FBWT Balance</p>
                                    <h4 className="text-5xl font-black italic tracking-tighter">
                                        ${results.finalProjectedFBWT.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </h4>
                                </div>

                                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10">
                                    <div className="space-y-1">
                                        <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Net Change</p>
                                        <div className="flex items-center gap-2">
                                            {results.percentageImpact >= 0 ? <TrendingUp size={14} className="text-emerald-400" /> : <TrendingDown size={14} className="text-rose-400" />}
                                            <p className={`text-lg font-black italic ${results.percentageImpact >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                {results.percentageImpact.toFixed(2)}%
                                            </p>
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-right">
                                        <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Liquidity Status</p>
                                        <p className={`text-xs font-black uppercase tracking-widest ${results.finalProjectedFBWT > initialBalance * 0.2 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                            {results.finalProjectedFBWT > initialBalance * 0.2 ? 'Adequate Reserves' : 'CRITICAL_BUFFER_DELAY'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-center">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Source</p>
                                <p className="text-xs font-black text-slate-900 font-mono">${results.initialBalance.toLocaleString()}</p>
                            </div>
                            <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-3xl text-center">
                                <Plus size={10} className="text-emerald-400 mx-auto mb-1" />
                                <p className="text-xs font-black text-emerald-600 font-mono">${results.projectedCollections.toLocaleString()}</p>
                            </div>
                            <div className="p-6 bg-rose-50 border border-rose-100 rounded-3xl text-center">
                                <Minus size={10} className="text-rose-400 mx-auto mb-1" />
                                <p className="text-xs font-black text-rose-600 font-mono">${results.projectedDisbursements.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest justify-center">
                            <PieChart size={14} /> Models computed via BFS CARS v2.0 Protocol
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TreasuryCalculator;
