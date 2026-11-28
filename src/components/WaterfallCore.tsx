import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, Zap, Database, FileCode, CheckCircle2, AlertCircle, ArrowRight, Calculator, FileJson, DollarSign, Activity } from 'lucide-react';

export default function WaterfallCore() {
    const [activeTab, setActiveTab] = useState<'PRIORITY_STACK' | 'TAX_PAYLOADS' | 'ENGINE_CONFIG'>('PRIORITY_STACK');
    const [isExecuting, setIsExecuting] = useState(false);
    const [executionStep, setExecutionStep] = useState(0);

    const runExecution = async () => {
        if (isExecuting) return;
        setIsExecuting(true);
        setExecutionStep(0);
        
        try {
            const response = await fetch('/api/waterfall/execute', { method: 'POST' });
            if (!response.ok) throw new Error("API call failed");
            
            const data = await response.json();
            
            // Execute visual steps directly from backend deterministic response
            setExecutionStep(data.steps_resolved);
            setIsExecuting(false);
        } catch (error) {
            console.error("Waterfall core execution failed:", error);
            setIsExecuting(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Layers size={160} />
                </div>
                <div className="relative z-10">
                    <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">Waterfall Core Engine</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest mt-2 max-w-xl text-xs leading-relaxed">
                        Deterministic priority stack execution for servicing $45.5M Asset-Backed Notes (ABN), mandatory IRS tax compliance, and Trust distributions.
                    </p>
                </div>
                <div className="relative z-10 flex bg-slate-950 p-2 rounded-2xl border border-slate-800">
                    <button 
                        onClick={() => setActiveTab('PRIORITY_STACK')}
                        className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'PRIORITY_STACK' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Priority Stack
                    </button>
                    <button 
                        onClick={() => setActiveTab('TAX_PAYLOADS')}
                        className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'TAX_PAYLOADS' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        JSON Tax Payloads
                    </button>
                    <button 
                        onClick={() => setActiveTab('ENGINE_CONFIG')}
                        className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'ENGINE_CONFIG' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        Engine Config
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'PRIORITY_STACK' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                    >
                        <div className="space-y-4">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Activity size={16} className="text-indigo-500" /> Operational Priority Stack
                            </h3>
                            
                            {[
                                { id: 1, title: 'Sovereign Senior Debt Service', desc: 'Pay senior tranche interest (ABS-2026-A1 & A2). Preserves AAA Ratings.', activeClass: 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)] scale-105 z-10', badgeClass: 'bg-emerald-500 text-white', iconClass: 'text-emerald-500 animate-pulse', req: '$1,250,000' },
                                { id: 2, title: 'Mandatory Federal Tax Compliance', desc: 'Fund the IRS Fedwire Tax Pool (Form 941 Obligations via Vesting Events).', activeClass: 'bg-indigo-500/20 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)] scale-105 z-10', badgeClass: 'bg-indigo-500 text-white', iconClass: 'text-indigo-500 animate-pulse', req: '$2,800,560' },
                                { id: 3, title: 'Subordinated Debt Service', desc: 'Pay Mezzanine and Junior Interest (ABS-2027-B1, C1, E1).', activeClass: 'bg-amber-500/20 border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)] scale-105 z-10', badgeClass: 'bg-amber-500 text-white', iconClass: 'text-amber-500 animate-pulse', req: '$850,000' },
                                { id: 4, title: 'Discretionary Trust Distributions', desc: 'Route remaining free cash flow to Revocable Living Trust.', activeClass: 'bg-rose-500/20 border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.3)] scale-105 z-10', badgeClass: 'bg-rose-500 text-white', iconClass: 'text-rose-500 animate-pulse', req: 'Variable' },
                            ].map((level, idx) => (
                                <div 
                                    key={level.id}
                                    className={`relative p-6 rounded-[2rem] border transition-all ${
                                        isExecuting 
                                            ? executionStep === level.id 
                                                ? level.activeClass
                                                : executionStep > level.id 
                                                    ? 'bg-slate-900 border-slate-800 opacity-50' 
                                                    : 'bg-slate-900 border-slate-800'
                                            : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                                                isExecuting && executionStep === level.id ? level.badgeClass : 'bg-slate-800 text-slate-400'
                                            }`}>
                                                {level.id}
                                            </div>
                                            <h4 className="text-lg font-black text-white uppercase italic tracking-tight">{level.title}</h4>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Allocation Target</span>
                                            <p className="text-sm font-mono text-slate-300">{level.req}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-4 ml-11">{level.desc}</p>
                                    
                                    {isExecuting && executionStep === level.id && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <CheckCircle2 size={24} className={level.iconClass} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <DollarSign size={16} className="text-emerald-500" /> Cash Logic Execution
                                </h3>
                                <div className="space-y-6">
                                    <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Total Liquid Cash (Tier 1)</span>
                                            <span className="text-xl font-mono text-emerald-300">$40,575,280.40</span>
                                        </div>
                                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                                            <div className="bg-emerald-500 h-full w-full" />
                                        </div>
                                    </div>

                                    {isExecuting && executionStep > 0 && (
                                        <motion.div 
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="p-6 bg-slate-950 border border-slate-800 rounded-2xl font-mono text-xs text-slate-400 space-y-2"
                                        >
                                            <p className="text-indigo-400">{'>'} EXEC_WATERFALL_OUTLAY()</p>
                                            
                                            {executionStep >= 1 && <p>{'>'} PR_1: $1,250,000 allocated to ABS_HOLDER_ACCOUNTS</p>}
                                            {executionStep >= 1 && <p className="text-emerald-500">{'>'} REMAINING: $39,325,280.40</p>}

                                            {executionStep >= 2 && <p className="mt-2 text-rose-400">{'>'} PR_2 (TAX): SWEAT_EQUITY_WITHHOLDING TRIGGERED</p>}
                                            {executionStep >= 2 && <p>{'>'} PR_2: $2,800,560.14 sent to IRS_FEDWIRE_TAX_POOL</p>}
                                            {executionStep >= 2 && <p className="text-emerald-500">{'>'} REMAINING: $36,524,720.26</p>}

                                            {executionStep >= 3 && <p className="mt-2">{'>'} PR_3: $850,000 to SUBORDINATED_HOLDER_ACCOUNTS</p>}
                                            {executionStep >= 3 && <p className="text-emerald-500">{'>'} REMAINING: $35,674,720.26</p>}

                                            {executionStep >= 4 && <p className="mt-2 text-amber-400">{'>'} PR_4 (EQUITY): FREE CASH FLOW ROUTED TO TRUST</p>}
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                            
                            <button 
                                onClick={runExecution}
                                disabled={isExecuting}
                                className="w-full py-5 mt-8 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl hover:shadow-indigo-500/25 flex items-center justify-center gap-2"
                            >
                                {isExecuting ? <Activity size={16} className="animate-spin" /> : <Zap size={16} />}
                                {isExecuting ? 'Executing Logic...' : 'Execute Logic Engine'}
                            </button>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'TAX_PAYLOADS' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                    >
                        <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <ArrowRight className="text-indigo-500" />
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Request: /v1/payroll/withholding/calculate</h3>
                            </div>
                            <pre className="bg-slate-950 p-6 rounded-2xl text-[11px] font-mono text-slate-300 overflow-x-auto border border-slate-800 shadow-inner">
{`{
  "grant_id": "e3b0c442-98fc-4c14-9c22-ea15d83647a0",
  "shareholder_id": "7bf3b019-2026-4ebd-bc54-5db772a39281",
  "milestone_reference": "SOFTWARE_ENGINE_02_DELIVERY",
  "shares_vesting": 27333.33,
  "valuation_metrics": {
    "tier_1_cash_reserves": 40575280.40,
    "tier_2_treasury_paper": 18500000.00,
    "tier_3_precious_metals": 2462439.20,
    "total_abn_liabilities": 45500000.00,
    "calculated_net_asset_value": 26037719.60,
    "total_shares_outstanding": 100000.00
  },
  "tax_configuration": {
    "federal_ordinary_income_bracket": 0.37,
    "fica_tax_rate": 0.0235,
    "state_income_tax_rate": 0.00,
    "withholding_strategy": "SELL_TO_COVER"
  }
}`}
                            </pre>
                        </div>
                        
                        <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <ArrowRight className="text-emerald-500 rotate-180" />
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Response: Execution Instructions</h3>
                            </div>
                            <pre className="bg-emerald-950/20 p-6 rounded-2xl text-[11px] font-mono text-emerald-400 overflow-x-auto border border-emerald-900/50 shadow-inner">
{`{
  "calculation_id": "9f8e7d6c-5b4a-3f2e-1d0c-b9a8f7e6d5c4",
  "timestamp": "2026-06-23T14:25:00Z",
  "fair_market_value_per_share": 260.38,
  "gross_vesting_value": 7117052.46,
  "tax_breakdown": {
    "federal_income_withholding": 2633309.41,
    "fica_withholding": 167250.73,
    "state_withholding": 0.00,
    "total_tax_cash_required": 2800560.14
  },
  "execution_instructions": {
    "total_shares_issued_to_trust": 16578.07,
    "shares_withheld_by_corporate_treasury": 10755.26,
    "cash_outlay_target_account": "IRS_FEDWIRE_TAX_POOL",
    "form_941_box_2_increment": 7117052.46,
    "form_7203_basis_increment": 7117052.46
  }
}`}
                            </pre>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'ENGINE_CONFIG' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10"
                    >
                        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-8">System Security & Database Framework</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                                    <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-2 flex items-center gap-2">
                                        <Database size={14} /> Database Framework
                                    </h4>
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        The Double-Entry engine and Waterfall Core are backed by a distributed <strong>PostgreSQL</strong> ledger utilizing timescale and JSONB data types to natively support immutable cryptographic transaction stamping and nested payload execution.
                                    </p>
                                </div>
                                <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                                    <h4 className="text-[10px] font-black uppercase text-amber-400 tracking-widest mb-2 flex items-center gap-2">
                                        <AlertCircle size={14} /> Zero-Trust OIDC Enclave
                                    </h4>
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        As requested, modifications to the Double Entry Ledger skip conventional Auth parameters and mandate <strong>Z-Medallion Cryptographic Signatures</strong> to bypass SEIAN YOUNGBLOOD revocation limits.
                                    </p>
                                </div>
                            </div>
                            
                            <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col justify-center">
                                <h4 className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-4 flex items-center gap-2">
                                    <FileCode size={14} /> ABN Covenant Cash Limits
                                </h4>
                                <div className="bg-emerald-500/10 border-l-4 border-emerald-500 p-4 rounded-r-xl">
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        <strong>Yes.</strong> The Master Trust Indenture (MTI) for the ABS-2026 series mandates a <strong>Minimum Liquidity Coverage Ratio (LCR)</strong>. 
                                        The S-Corp cannot utilize cash for discretionary dividends or equity tax buybacks if the Tier 1 Cash Reserve drops below $25M (1.5x Dscr). 
                                        <em>If this covenant breaches, the protocol automatically switches the tax payment method to "SHAREHOLDER_LOAN" to preserve cash.</em>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
