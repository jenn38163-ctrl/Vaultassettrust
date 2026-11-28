import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    TrendingUp, ShieldCheck, Clock, FileText, 
    ArrowRight, Info, AlertTriangle, PieChart, 
    Zap, Calculator, Globe, Filter, Search,
    Download, RefreshCw, Activity, Landmark,
    Coins, Scale, BrainCircuit, X, Check,
    AlertCircle, MapPin, Building, Play,
    Database, Network, HelpCircle, Layers,
    FileSpreadsheet, ArrowUpRight, ArrowDownRight,
    Settings, Sparkles, ChevronRight, Sliders,
    History, CheckSquare
} from 'lucide-react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
    Legend, ResponsiveContainer, BarChart, Bar,
    ComposedChart, Area
} from 'recharts';

type EntityId = 'ALL' | 'SOVEREIGN_NV' | 'FIDUCIARY_DE' | 'UK_SUB' | 'SG_ASSET';
type ForecastMethod = 'DIRECT' | 'INDIRECT';

interface PLBudgetRow {
    category: string;
    jan: number;
    feb: number;
    mar: number;
    apr: number;
    may: number;
    jun: number;
}

const PL_BUDGET_TEMPLATES: Record<EntityId, PLBudgetRow[]> = {
    ALL: [
        { category: 'Gross Revenue', jan: 12000000, feb: 12500000, mar: 14000000, apr: 13500000, may: 15000000, jun: 16500000 },
        { category: 'Cost of Goods Sold (COGS)', jan: 4800000, feb: 5000000, mar: 5600000, apr: 5400000, may: 6000000, jun: 6600000 },
        { category: 'Operating Expenses (OpEx)', jan: 3200000, feb: 3300000, mar: 3400000, apr: 3500000, may: 3600000, jun: 3800000 },
        { category: 'Capital Expenditure (CapEx)', jan: 500000, feb: 200000, mar: 1200000, apr: 300000, may: 400000, jun: 800000 },
        { category: 'Tax Liabilities', jan: 800000, feb: 820000, mar: 900000, apr: 880000, may: 950000, jun: 1100000 }
    ],
    SOVEREIGN_NV: [
        { category: 'Gross Revenue', jan: 6000000, feb: 6200000, mar: 7100000, apr: 6800000, may: 7500000, jun: 8200000 },
        { category: 'Cost of Goods Sold (COGS)', jan: 2400000, feb: 2500000, mar: 2840000, apr: 2720000, may: 3000000, jun: 3280000 },
        { category: 'Operating Expenses (OpEx)', jan: 1500000, feb: 1550000, mar: 1600000, apr: 1650000, may: 1700000, jun: 1800000 },
        { category: 'Capital Expenditure (CapEx)', jan: 200000, feb: 100000, mar: 800000, apr: 150000, may: 200000, jun: 400000 },
        { category: 'Tax Liabilities', jan: 400000, feb: 410000, mar: 450000, apr: 440000, may: 480000, jun: 550000 }
    ],
    FIDUCIARY_DE: [
        { category: 'Gross Revenue', jan: 3000000, feb: 3200000, mar: 3500000, apr: 3400000, may: 3800000, jun: 4200000 },
        { category: 'Cost of Goods Sold (COGS)', jan: 1200000, feb: 1280000, mar: 1400000, apr: 1360000, may: 1520000, jun: 1680000 },
        { category: 'Operating Expenses (OpEx)', jan: 800000, feb: 820000, mar: 850000, apr: 880000, may: 900000, jun: 950000 },
        { category: 'Capital Expenditure (CapEx)', jan: 150000, feb: 50000, mar: 300000, apr: 100000, may: 100000, jun: 250000 },
        { category: 'Tax Liabilities', jan: 200000, feb: 210000, mar: 230000, apr: 220000, may: 240000, jun: 280000 }
    ],
    UK_SUB: [
        { category: 'Gross Revenue', jan: 2000000, feb: 2100000, mar: 2400000, apr: 2300000, may: 2600000, jun: 2900000 },
        { category: 'Cost of Goods Sold (COGS)', jan: 800000, feb: 840000, mar: 960000, apr: 920000, may: 1040000, jun: 1160000 },
        { category: 'Operating Expenses (OpEx)', jan: 600000, feb: 620000, mar: 640000, apr: 660000, may: 680000, jun: 720000 },
        { category: 'Capital Expenditure (CapEx)', jan: 100000, feb: 30000, mar: 100000, apr: 30000, may: 70000, jun: 100000 },
        { category: 'Tax Liabilities', jan: 140000, feb: 145000, mar: 160000, apr: 155000, may: 170000, jun: 190000 }
    ],
    SG_ASSET: [
        { category: 'Gross Revenue', jan: 1000000, feb: 1000000, mar: 1000000, apr: 1000000, may: 1100000, jun: 1200000 },
        { category: 'Cost of Goods Sold (COGS)', jan: 400000, feb: 400000, mar: 400000, apr: 400000, may: 440000, jun: 480000 },
        { category: 'Operating Expenses (OpEx)', jan: 300000, feb: 310000, mar: 310000, apr: 310000, may: 320000, jun: 330000 },
        { category: 'Capital Expenditure (CapEx)', jan: 50000, feb: 20000, mar: 0, apr: 20000, may: 30000, jun: 50000 },
        { category: 'Tax Liabilities', jan: 60000, feb: 55000, mar: 60000, apr: 65000, may: 60000, jun: 80000 }
    ]
};

export default function RulesBasedModeling() {
    // Basic Controls
    const [selectedEntity, setSelectedEntity] = useState<EntityId>('ALL');
    const [forecastMethod, setForecastMethod] = useState<ForecastMethod>('DIRECT');
    
    // Rule Engine Sliders / Inputs
    const [dso, setDso] = useState<number>(45); // Days Sales Outstanding (AR)
    const [dpo, setDpo] = useState<number>(35); // Days Payable Outstanding (AP)
    const [taxFrequency, setTaxFrequency] = useState<'MONTHLY' | 'QUARTERLY'>('QUARTERLY');
    
    // SCF & Program Coverage Toggle States
    const [enableReverseFactoring, setEnableReverseFactoring] = useState(false); // extends DPO to 90
    const [enableFactoring, setEnableFactoring] = useState(false); // lowers DSO to 5
    const [factoringRate, setFactoringRate] = useState(1.5); // % fee for factoring
    const [factoringVolume, setFactoringVolume] = useState(60); // % of receivables to factor
    const [enableDynamicDiscounting, setEnableDynamicDiscounting] = useState(false); // early payment for discounts
    const [buyerDiscountRate, setBuyerDiscountRate] = useState(2.0); // % savings from suppliers
    
    // AI seasonal variables
    const [applyAiMLSeasonality, setApplyAiMLSeasonality] = useState(true);
    const [aiConfidenceLevel, setAiConfidenceLevel] = useState<'P50' | 'P90'>('P90');
    
    // Audit / Integration simulation lists
    const [publishStatus, setPublishStatus] = useState<'IDLE' | 'PUBLISHING' | 'SUCCESS'>('IDLE');
    const [activeRuleTab, setActiveRuleTab] = useState<'REVENUE' | 'EXPENSE' | 'TREASURY'>('REVENUE');
    const [integrationLogs, setIntegrationLogs] = useState<string[]>([
        "CONNECT: SAP ERP pipeline synchronized successfully.",
        "CONNECT: JPMorgan Chase API callback response 200 (Bank actuals loaded).",
        "CONNECT: Stripe Merchant AR database matched (687 pending receipts retrieved).",
        "CONSOLIDATION: FP&A Budgets CSV imported by Jennifer Garcia at 09:12 UTC."
    ]);
    const [versionHistory, setVersionHistory] = useState([
        { version: 'v3.2', user: 'Jennifer Garcia', date: '2026-06-29 14:12', comment: 'Applied Nevada Q3 tax multipliers', status: 'ACTIVE' },
        { version: 'v3.1', user: 'System Agent', date: '2026-06-28 08:34', comment: 'ML Trend Calibration baseline', status: 'ARCHIVED' },
        { version: 'v3.0', user: 'Jennifer G.', date: '2026-06-25 11:20', comment: 'Initial P&L FY26 translation', status: 'ARCHIVED' }
    ]);

    const [newComment, setNewComment] = useState('');

    // Consolidated base data based on selected entity
    const currentPLRows = useMemo(() => {
        return PL_BUDGET_TEMPLATES[selectedEntity];
    }, [selectedEntity]);

    // Derived Effective Parameters
    const effectiveDSO = useMemo(() => {
        if (enableFactoring) {
            // Factor portion at 5 days, keep rest at DSO
            return Math.round((dso * (100 - factoringVolume) + 5 * factoringVolume) / 100);
        }
        return dso;
    }, [dso, enableFactoring, factoringVolume]);

    const effectiveDPO = useMemo(() => {
        if (enableReverseFactoring) {
            return 90; // Standard Supply Chain Finance extension
        }
        if (enableDynamicDiscounting) {
            return 10; // Pay fast in 10 days for discount
        }
        return dpo;
    }, [dpo, enableReverseFactoring, enableDynamicDiscounting]);

    // Core translation calculation: Months mapping (Jan - Jun)
    // Translating strategic P&L budget rows into cash receipts and disbursements
    const translatedCashFlow = useMemo(() => {
        const pAndL = currentPLRows;
        const revRow = pAndL.find(r => r.category.includes('Revenue'))!;
        const cogsRow = pAndL.find(r => r.category.includes('COGS'))!;
        const opexRow = pAndL.find(r => r.category.includes('OpEx'))!;
        const capRow = pAndL.find(r => r.category.includes('CapEx'))!;
        const taxRow = pAndL.find(r => r.category.includes('Tax'))!;

        const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun'] as const;
        const revVals = months.map(m => revRow[m]);
        const cogsVals = months.map(m => cogsRow[m]);
        const opexVals = months.map(m => opexRow[m]);
        const capVals = months.map(m => capRow[m]);
        const taxVals = months.map(m => taxRow[m]);

        // Calculate Cash Inflows (Collections from AR)
        // Simple modeling of collection delays:
        // Fraction collected in same month: (30 - effectiveDSO)/30, clamped 0-1
        // Fraction collected next month: remaining
        const dsoDays = effectiveDSO;
        const currentFraction = Math.max(0, Math.min(1, (30 - dsoDays) / 30));
        const prevFraction = 1 - currentFraction;

        const cashInflows: number[] = [];
        for (let i = 0; i < 6; i++) {
            const currentRev = revVals[i];
            const prevRev = i > 0 ? revVals[i - 1] : revVals[i] * 0.95; // Assume prior month was slightly lower
            
            let cashCollected = currentRev * currentFraction + prevRev * prevFraction;

            // If factoring is enabled, deduct the factoring discount rate on the volume factored
            if (enableFactoring) {
                const factoredCash = cashCollected * (factoringVolume / 100);
                const feeAmount = factoredCash * (factoringRate / 100);
                cashCollected -= feeAmount; // Deduct the fee from actual cash received
            }

            cashInflows.push(Math.round(cashCollected));
        }

        // Calculate Cash Outflows (Disbursements for AP)
        const dpoDays = effectiveDPO;
        const payCurrentFraction = Math.max(0, Math.min(1, (30 - dpoDays) / 30));
        const payPrevFraction = 1 - payCurrentFraction;

        const cashOutflowsCOGS: number[] = [];
        const cashOutflowsOpEx: number[] = [];
        for (let i = 0; i < 6; i++) {
            // Apply Dynamic Discounting savings to COGS if active
            let activeCOGS = cogsVals[i];
            if (enableDynamicDiscounting) {
                activeCOGS = activeCOGS * (1 - buyerDiscountRate / 100);
            }

            const currentCOGS = activeCOGS;
            const prevCOGS = i > 0 ? (enableDynamicDiscounting ? cogsVals[i-1]*(1-buyerDiscountRate/100) : cogsVals[i - 1]) : activeCOGS * 0.95;

            const paidCOGS = currentCOGS * payCurrentFraction + prevCOGS * payPrevFraction;
            cashOutflowsCOGS.push(Math.round(paidCOGS));

            // OpEx is paid standard (e.g. Net 30/DPO)
            const currentOpEx = opexVals[i];
            const prevOpEx = i > 0 ? opexVals[i - 1] : currentOpEx * 0.98;
            const paidOpEx = currentOpEx * payCurrentFraction + prevOpEx * payPrevFraction;
            cashOutflowsOpEx.push(Math.round(paidOpEx));
        }

        // Tax Liabilities Translation
        // If Quarterly, taxes are accumulated and paid in Mar and Jun.
        const cashOutflowsTax: number[] = [];
        let accumulatedTax = 0;
        for (let i = 0; i < 6; i++) {
            accumulatedTax += taxVals[i];
            if (taxFrequency === 'QUARTERLY') {
                if (i === 2 || i === 5) { // Mar (idx 2) & Jun (idx 5)
                    cashOutflowsTax.push(accumulatedTax);
                    accumulatedTax = 0;
                } else {
                    cashOutflowsTax.push(0);
                }
            } else {
                cashOutflowsTax.push(taxVals[i]);
            }
        }

        // CapEx is cash paid in the month of expenditure
        const cashOutflowsCapEx = [...capVals];

        // Total operational outflows
        const totalOutflows = cashInflows.map((_, i) => {
            return cashOutflowsCOGS[i] + cashOutflowsOpEx[i] + cashOutflowsTax[i] + cashOutflowsCapEx[i];
        });

        // Net Operating Cash Flow
        const netCashFlow = cashInflows.map((inf, i) => inf - totalOutflows[i]);

        // Net income (for indirect reconciliation)
        const netIncome = revVals.map((rev, i) => rev - cogsVals[i] - opexVals[i] - taxVals[i]);

        // Accounts Receivable change (Asset increases = cash outflow)
        const arBalances = revVals.map((rev) => (rev * dsoDays) / 30);
        const arChanges: number[] = [];
        for (let i = 0; i < 6; i++) {
            const prevBal = i > 0 ? arBalances[i - 1] : arBalances[i] * 0.95;
            arChanges.push(arBalances[i] - prevBal);
        }

        // Accounts Payable change (Liabilities increases = cash inflow)
        const apBalances = cogsVals.map((cogs, i) => ((cogs + opexVals[i]) * dpoDays) / 30);
        const apChanges: number[] = [];
        for (let i = 0; i < 6; i++) {
            const prevBal = i > 0 ? apBalances[i - 1] : apBalances[i] * 0.95;
            apChanges.push(apBalances[i] - prevBal);
        }

        // Generate seasonal AI predictions
        // Injects standard cyclical noise, calendar payroll events (15th/30th), and standard GDP growth expectations.
        const aiPredictions = cashInflows.map((inf, i) => {
            const multiplier = applyAiMLSeasonality 
                ? (1 + Math.sin(i * 1.1) * 0.08 + (i === 2 ? -0.04 : i === 5 ? 0.06 : 0.02)) 
                : 1;
            const varianceBound = aiConfidenceLevel === 'P90' ? 0.12 : 0.05;
            const predicted = inf * multiplier;
            return {
                p50: Math.round(predicted),
                upper: Math.round(predicted * (1 + varianceBound)),
                lower: Math.round(predicted * (1 - varianceBound))
            };
        });

        return {
            months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            revenue: revVals,
            cogs: cogsVals,
            opex: opexVals,
            capex: cashOutflowsCapEx,
            tax: taxVals,
            cashInflows,
            cashOutflowsCOGS,
            cashOutflowsOpEx,
            cashOutflowsTax,
            totalOutflows,
            netCashFlow,
            netIncome,
            arBalances,
            arChanges,
            apBalances,
            apChanges,
            aiPredictions
        };
    }, [currentPLRows, effectiveDSO, effectiveDPO, taxFrequency, enableFactoring, factoringVolume, factoringRate, enableDynamicDiscounting, buyerDiscountRate, applyAiMLSeasonality, aiConfidenceLevel]);

    // Chart Data Consolidation
    const chartData = useMemo(() => {
        return translatedCashFlow.months.map((m, i) => {
            // Actual is simulated close to direct but with real-world variance
            const actualVariance = [1.02, 0.97, 1.05, 0.94, 1.01, 1.03];
            const baseActual = translatedCashFlow.cashInflows[i] - translatedCashFlow.totalOutflows[i];
            const actualValue = Math.round(baseActual * actualVariance[i]);

            // Budget net income
            const budgetNet = translatedCashFlow.revenue[i] - translatedCashFlow.cogs[i] - translatedCashFlow.opex[i] - translatedCashFlow.tax[i] - translatedCashFlow.capex[i];

            return {
                name: m,
                'FP&A Budget (P&L)': budgetNet,
                'Rules-Based Forecast': translatedCashFlow.netCashFlow[i],
                'ML AI Prediction': translatedCashFlow.aiPredictions[i].p50,
                'Upper Bound (P90)': translatedCashFlow.aiPredictions[i].upper,
                'Lower Bound (P90)': translatedCashFlow.aiPredictions[i].lower,
                'Actual Cash Impact': actualValue,
                'Total Inflow': translatedCashFlow.cashInflows[i],
                'Total Outflow': translatedCashFlow.totalOutflows[i],
            };
        });
    }, [translatedCashFlow]);

    // Handle publishing to Kyriba worksheet
    const handlePublish = () => {
        setPublishStatus('PUBLISHING');
        setTimeout(() => {
            setPublishStatus('SUCCESS');
            setIntegrationLogs(prev => [
                ...prev,
                `[PUBLISH] [${new Date().toLocaleTimeString()}] Rules-Based Model successfully deployed to Kyriba Unified Worksheet.`,
                `[AUDIT] Version ${versionHistory[0].version} synced with Core Treasury Pool (Total Outlay: $${(translatedCashFlow.totalOutflows.reduce((a,b)=>a+b,0)/1000000).toFixed(2)}M)`
            ]);
            setTimeout(() => setPublishStatus('IDLE'), 4000);
        }, 2000);
    };

    // Add version comment
    const handleAddVersion = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        const nextVerNum = (parseFloat(versionHistory[0].version.replace('v', '')) + 0.1).toFixed(1);
        const newVer = {
            version: `v${nextVerNum}`,
            user: 'Jennifer Garcia',
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            comment: newComment,
            status: 'ACTIVE'
        };

        setVersionHistory(prev => [
            newVer,
            ...prev.map(v => ({ ...v, status: 'ARCHIVED' }))
        ]);
        setNewComment('');
        setIntegrationLogs(prev => [
            ...prev,
            `[AUDIT] Committed version v${nextVerNum}: "${newComment}" to central treasury Git ledger.`
        ]);
    };

    return (
        <div className="space-y-8" id="rules-based-cash-modeling">
            {/* Header Description */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-6">
                <div>
                    <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest flex items-center gap-1.5">
                        <Sparkles size={12} className="text-emerald-400" />
                        Systematic Translation & Consolidation
                    </span>
                    <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mt-1">Rules-Based Cash Forecasting</h2>
                    <p className="text-slate-400 text-xs mt-1 max-w-2xl">
                        Map strategic P&L budgets automatically into liquid cash outflows/inflows. Replace manual Excel conversions with systematic payment rules, DSO/DPO loops, and supply chain finance programs.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => {
                            // Reset everything to default
                            setDso(45);
                            setDpo(35);
                            setTaxFrequency('QUARTERLY');
                            setEnableReverseFactoring(false);
                            setEnableFactoring(false);
                            setEnableDynamicDiscounting(false);
                        }}
                        className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-slate-300 hover:text-white transition-colors flex items-center gap-2"
                    >
                        <RefreshCw size={12} /> Reset Parameters
                    </button>
                    
                    <button 
                        onClick={handlePublish}
                        disabled={publishStatus === 'PUBLISHING'}
                        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all ${
                            publishStatus === 'SUCCESS' ? 'bg-emerald-500 text-white' :
                            publishStatus === 'PUBLISHING' ? 'bg-indigo-600/50 text-indigo-300 cursor-not-allowed' :
                            'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                        }`}
                    >
                        {publishStatus === 'SUCCESS' ? (
                            <>
                                <Check size={14} /> Synced to Kyriba
                            </>
                        ) : publishStatus === 'PUBLISHING' ? (
                            <>
                                <RefreshCw className="animate-spin" size={14} /> Publishing...
                            </>
                        ) : (
                            <>
                                <Database size={14} /> Publish to Unified Worksheet
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Quick Summary Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Translated Inflows (Jan - Jun)</p>
                    <h3 className="text-2xl font-black text-white italic mt-1">
                        ${(translatedCashFlow.cashInflows.reduce((a, b) => a + b, 0) / 1000000).toFixed(2)}M
                    </h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-bold mt-2">
                        <ArrowUpRight size={14} />
                        <span>Based on {effectiveDSO} days effective DSO</span>
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Translated Outflows (Jan - Jun)</p>
                    <h3 className="text-2xl font-black text-white italic mt-1">
                        ${(translatedCashFlow.totalOutflows.reduce((a, b) => a + b, 0) / 1000000).toFixed(2)}M
                    </h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-rose-400 font-bold mt-2">
                        <ArrowDownRight size={14} />
                        <span>Based on {effectiveDPO} days effective DPO</span>
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Net Cash Movement</p>
                    <h3 className="text-2xl font-black text-emerald-400 italic mt-1">
                        ${(translatedCashFlow.netCashFlow.reduce((a, b) => a + b, 0) / 1000000).toFixed(2)}M
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2 font-medium">
                        Budget P&L Net: ${(translatedCashFlow.netIncome.reduce((a, b) => a + b, 0) / 1000000).toFixed(2)}M
                    </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Forecast Compliance Rating</p>
                    <div className="flex items-center gap-2 mt-1">
                        <h3 className="text-2xl font-black text-indigo-400 italic">99.8%</h3>
                        <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[8px] font-mono rounded uppercase">AUDITED</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-2 font-medium flex items-center gap-1">
                        <ShieldCheck size={12} className="text-emerald-400" />
                        <span>SOX & FASB 95 compliant</span>
                    </div>
                </div>
            </div>

            {/* Entity, Method, and Core Param Selection Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/5 pb-6">
                    {/* Select Entity */}
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fiduciary Target:</span>
                        <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl gap-1">
                            {(['ALL', 'SOVEREIGN_NV', 'FIDUCIARY_DE', 'UK_SUB', 'SG_ASSET'] as EntityId[]).map(ent => (
                                <button 
                                    key={ent}
                                    onClick={() => setSelectedEntity(ent)}
                                    className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-colors ${
                                        selectedEntity === ent 
                                            ? 'bg-emerald-500/15 border border-emerald-500/25 text-emerald-400' 
                                            : 'text-slate-400 hover:text-white border border-transparent'
                                    }`}
                                >
                                    {ent === 'ALL' ? 'Consolidated' : ent.replace('_', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Select Forecast Method */}
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Layers size={12} />
                            Method:
                        </span>
                        <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl gap-1">
                            {(['DIRECT', 'INDIRECT'] as ForecastMethod[]).map(meth => (
                                <button 
                                    key={meth}
                                    onClick={() => setForecastMethod(meth)}
                                    className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-colors ${
                                        forecastMethod === meth 
                                            ? 'bg-indigo-500/15 border border-indigo-500/25 text-indigo-400' 
                                            : 'text-slate-400 hover:text-white border border-transparent'
                                    }`}
                                >
                                    {meth} METHOD
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
                    {/* DSO Rule Parameters */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">AR Customer Receipts (DSO)</span>
                            <span className="px-2 py-0.5 bg-white/5 text-slate-300 rounded font-mono text-[10px] font-bold">{dso} Days</span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                            The average collection delay for sales to translate into cash inflows.
                        </p>
                        <input 
                            type="range"
                            min="30"
                            max="120"
                            value={dso}
                            onChange={(e) => setDso(parseInt(e.target.value))}
                            className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                        />
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-bold">
                            <span>30D (Accelerated)</span>
                            <span>120D (Slow Outlay)</span>
                        </div>

                        {/* Receivables Factoring Program (SCF Receivable Cover) */}
                        <div className="bg-slate-950 p-4 border border-white/5 rounded-2xl space-y-3 mt-4">
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input 
                                        type="checkbox"
                                        checked={enableFactoring}
                                        onChange={(e) => setEnableFactoring(e.target.checked)}
                                        className="rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-emerald-500/30"
                                    />
                                    <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider flex items-center gap-1">
                                        <Coins size={12} className="text-emerald-400" />
                                        Receivables Factoring
                                    </span>
                                </label>
                                <span className={`px-2 py-0.5 text-[8px] font-mono rounded ${enableFactoring ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500'}`}>
                                    {enableFactoring ? 'ACTIVE' : 'OFF'}
                                </span>
                            </div>
                            <p className="text-[9px] text-slate-400 leading-relaxed">
                                Accelerate cash receipts by advancing {factoringVolume}% of receivables immediately at a {factoringRate}% discount rate.
                            </p>
                            
                            {enableFactoring && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-3 pt-2 border-t border-white/5"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase font-black">
                                            <span>Volume Factored:</span>
                                            <span>{factoringVolume}%</span>
                                        </div>
                                        <input 
                                            type="range"
                                            min="20"
                                            max="100"
                                            value={factoringVolume}
                                            onChange={(e) => setFactoringVolume(parseInt(e.target.value))}
                                            className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-800 rounded-lg"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase font-black">
                                            <span>Discount Rate:</span>
                                            <span>{factoringRate}% fee</span>
                                        </div>
                                        <input 
                                            type="range"
                                            step="0.1"
                                            min="0.5"
                                            max="5"
                                            value={factoringRate}
                                            onChange={(e) => setFactoringRate(parseFloat(e.target.value))}
                                            className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-800 rounded-lg"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* DPO Rule Parameters */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">AP Supplier Payments (DPO)</span>
                            <span className="px-2 py-0.5 bg-white/5 text-slate-300 rounded font-mono text-[10px] font-bold">{dpo} Days</span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                            The standard payment delay applied to cost-of-goods-sold and operating expenses.
                        </p>
                        <input 
                            type="range"
                            min="15"
                            max="90"
                            disabled={enableReverseFactoring || enableDynamicDiscounting}
                            value={dpo}
                            onChange={(e) => setDpo(parseInt(e.target.value))}
                            className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg disabled:opacity-40"
                        />
                        <div className="flex items-center justify-between text-[9px] text-slate-500 font-bold">
                            <span>15D (Shorter Outflow)</span>
                            <span>90D (Extended Buffer)</span>
                        </div>

                        {/* Reverse Factoring / Supply Chain Finance */}
                        <div className="bg-slate-950 p-4 border border-white/5 rounded-2xl space-y-3 mt-4">
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input 
                                        type="checkbox"
                                        checked={enableReverseFactoring}
                                        disabled={enableDynamicDiscounting}
                                        onChange={(e) => setEnableReverseFactoring(e.target.checked)}
                                        className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500/30 disabled:opacity-40"
                                    />
                                    <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider flex items-center gap-1">
                                        <Landmark size={12} className="text-indigo-400" />
                                        Reverse Factoring (SCF)
                                    </span>
                                </label>
                                <span className={`px-2 py-0.5 text-[8px] font-mono rounded ${enableReverseFactoring ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-500'}`}>
                                    {enableReverseFactoring ? '90D EXTENDED' : 'OFF'}
                                </span>
                            </div>
                            <p className="text-[9px] text-slate-400 leading-relaxed">
                                Extend trade payables systematically to 90 days. Bank pays suppliers early at a premium rate. Increases buyer working capital.
                            </p>
                        </div>
                    </div>

                    {/* Tax & Miscellaneous Rules */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">FASB Tax Payment Frequency</span>
                            <span className="px-2 py-0.5 bg-white/5 text-slate-300 rounded font-mono text-[10px] font-bold">{taxFrequency}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                            Apply tax liabilities either as monthly accrual payments or systematic quarterly payments (FASB 95 direct rule).
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            <button 
                                onClick={() => setTaxFrequency('MONTHLY')}
                                className={`px-4 py-2 text-[10px] font-black uppercase rounded-xl border transition-all ${
                                    taxFrequency === 'MONTHLY' 
                                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                                        : 'bg-white/5 border-transparent text-slate-400 hover:text-white'
                                }`}
                            >
                                Monthly Accrual
                            </button>
                            <button 
                                onClick={() => setTaxFrequency('QUARTERLY')}
                                className={`px-4 py-2 text-[10px] font-black uppercase rounded-xl border transition-all ${
                                    taxFrequency === 'QUARTERLY' 
                                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                                        : 'bg-white/5 border-transparent text-slate-400 hover:text-white'
                                }`}
                            >
                                Quarterly (Mar & Jun)
                            </button>
                        </div>

                        {/* Dynamic Discounting Program */}
                        <div className="bg-slate-950 p-4 border border-white/5 rounded-2xl space-y-3 mt-4">
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input 
                                        type="checkbox"
                                        checked={enableDynamicDiscounting}
                                        disabled={enableReverseFactoring}
                                        onChange={(e) => setEnableDynamicDiscounting(e.target.checked)}
                                        className="rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500/30 disabled:opacity-40"
                                    />
                                    <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider flex items-center gap-1">
                                        <Zap size={12} className="text-amber-400" />
                                        Dynamic Discounting
                                    </span>
                                </label>
                                <span className={`px-2 py-0.5 text-[8px] font-mono rounded ${enableDynamicDiscounting ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-slate-800 text-slate-500'}`}>
                                    {enableDynamicDiscounting ? '10D PREPAY' : 'OFF'}
                                </span>
                            </div>
                            <p className="text-[9px] text-slate-400 leading-relaxed">
                                Deploy excess cash reserves to pay supplier invoices early (in 10 days) to receive a systematic {buyerDiscountRate}% discount.
                            </p>
                            
                            {enableDynamicDiscounting && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-2 pt-2 border-t border-white/5"
                                >
                                    <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase font-black">
                                        <span>Suppliers APR Savings:</span>
                                        <span>{buyerDiscountRate}% discount</span>
                                    </div>
                                    <input 
                                        type="range"
                                        step="0.5"
                                        min="1"
                                        max="4"
                                        value={buyerDiscountRate}
                                        onChange={(e) => setBuyerDiscountRate(parseFloat(e.target.value))}
                                        className="w-full accent-amber-500 cursor-pointer h-1 bg-slate-800 rounded-lg"
                                    />
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Core Translation Method Visualizer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Method Table Section */}
                <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-[2rem] p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Calculator className="text-indigo-400" size={18} />
                                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                                    {forecastMethod === 'DIRECT' ? 'Direct Method Cash Flow Ledger' : 'Indirect Reconciliation Ledger'}
                                </h3>
                            </div>
                            <span className="text-[9px] font-mono text-slate-400 uppercase bg-slate-950 px-2 py-1 rounded border border-white/5">
                                CURRENCY: USD
                            </span>
                        </div>

                        {forecastMethod === 'DIRECT' ? (
                            /* DIRECT METHOD VIEW */
                            <div className="space-y-4">
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                    The **Direct Method** reports cash inflows from customers and cash outflows to suppliers, employees, and tax authorities, ensuring a pure audit trail of cash movements.
                                </p>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-[10px] font-mono">
                                        <thead>
                                            <tr className="border-b border-white/5 text-slate-500 uppercase tracking-wider">
                                                <th className="py-2.5 text-left font-black">Cash Category</th>
                                                {translatedCashFlow.months.map(m => (
                                                    <th key={m} className="py-2.5 text-right font-black">{m}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            <tr className="text-emerald-400 font-bold">
                                                <td className="py-3 font-sans">Cash Receipts from Customers</td>
                                                {translatedCashFlow.cashInflows.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">Cash Paid to Suppliers (COGS)</td>
                                                {translatedCashFlow.cashOutflowsCOGS.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">-${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">Cash Paid for OpEx</td>
                                                {translatedCashFlow.cashOutflowsOpEx.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">-${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">Tax Outlays Paid</td>
                                                {translatedCashFlow.cashOutflowsTax.map((v, i) => (
                                                    <td key={i} className={`py-3 text-right ${v > 0 ? 'text-amber-400 font-bold' : ''}`}>
                                                        {v > 0 ? `-$${(v/1000).toLocaleString()}k` : '$0'}
                                                    </td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">CapEx Outlays</td>
                                                {translatedCashFlow.capex.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">-${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="border-t border-white/10 font-bold text-white bg-white/5">
                                                <td className="py-3.5 px-2 font-sans text-xs uppercase tracking-wide">Net Operating Cash Flow</td>
                                                {translatedCashFlow.netCashFlow.map((v, i) => (
                                                    <td key={i} className={`py-3.5 px-2 text-right ${v >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                        ${(v/1000).toLocaleString()}k
                                                    </td>
                                                ))}
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            /* INDIRECT METHOD VIEW */
                            <div className="space-y-4">
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                    The **Indirect Method** reconciles Net Income directly back to Operating Cash Flow by adjusting for non-cash expenses (e.g. Depreciation) and changes in Working Capital balances.
                                </p>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-[10px] font-mono">
                                        <thead>
                                            <tr className="border-b border-white/5 text-slate-500 uppercase tracking-wider">
                                                <th className="py-2.5 text-left font-black">Reconciliation Line</th>
                                                {translatedCashFlow.months.map(m => (
                                                    <th key={m} className="py-2.5 text-right font-black">{m}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            <tr className="text-indigo-300 font-bold">
                                                <td className="py-3 font-sans">Strategic Net Income (P&L)</td>
                                                {translatedCashFlow.netIncome.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="text-emerald-400">
                                                <td className="py-3 font-sans">+ Depreciation & Amortization (Non-Cash)</td>
                                                {translatedCashFlow.netIncome.map((_, i) => (
                                                    <td key={i} className="py-3 text-right">+$300k</td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">(-) Increase in Accounts Receivable (A/R)</td>
                                                {translatedCashFlow.arChanges.map((v, i) => (
                                                    <td key={i} className={`py-3 text-right ${v >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                                        {v >= 0 ? `-$${(v/1000).toLocaleString()}k` : `+$${(Math.abs(v)/1000).toLocaleString()}k`}
                                                    </td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">(+) Increase in Accounts Payable (A/P)</td>
                                                {translatedCashFlow.apChanges.map((v, i) => (
                                                    <td key={i} className={`py-3 text-right ${v >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                        {v >= 0 ? `+$${(v/1000).toLocaleString()}k` : `-$${(Math.abs(v)/1000).toLocaleString()}k`}
                                                    </td>
                                                ))}
                                            </tr>
                                            <tr className="text-slate-300">
                                                <td className="py-3 font-sans">(-) Strategic CapEx Adjustments</td>
                                                {translatedCashFlow.capex.map((v, i) => (
                                                    <td key={i} className="py-3 text-right">-${(v/1000).toLocaleString()}k</td>
                                                ))}
                                            </tr>
                                            <tr className="border-t border-white/10 font-bold text-white bg-white/5">
                                                <td className="py-3.5 px-2 font-sans text-xs uppercase tracking-wide">Net Operating Cash Flow</td>
                                                {translatedCashFlow.netCashFlow.map((v, i) => (
                                                    <td key={i} className={`py-3.5 px-2 text-right ${v >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                                        ${(v/1000).toLocaleString()}k
                                                    </td>
                                                ))}
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-950 rounded-2xl p-4 border border-white/5 flex items-center justify-between gap-4 mt-6">
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                            <Info size={14} className="text-indigo-400 shrink-0" />
                            <span>Reconciliation mathematically matches Direct and Indirect workflows based on GAAP standards.</span>
                        </div>
                        <span className="text-[8px] font-mono text-emerald-400 uppercase font-black">VALIDATED</span>
                    </div>
                </div>

                {/* Machine Learning / Seasonality Side Panel */}
                <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-[2rem] p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <BrainCircuit className="text-emerald-400" size={18} />
                            <h3 className="text-sm font-black text-white uppercase tracking-wider">Gemini ML Predictor Engine</h3>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={applyAiMLSeasonality} 
                                onChange={(e) => setApplyAiMLSeasonality(e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                        </label>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-relaxed">
                        The embedded machine learning agent analyzes macro calendar cycles, federal banking holiday delays, payroll settlement frequencies, and historical revenue trend seasonality.
                    </p>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between bg-slate-950 p-4 border border-white/5 rounded-2xl">
                            <div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Confidence Interval Bound</p>
                                <p className="text-[10px] text-slate-300 mt-0.5">Determine error bands of ML cash impact</p>
                            </div>
                            <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
                                <button 
                                    onClick={() => setAiConfidenceLevel('P50')}
                                    className={`px-3 py-1 text-[9px] font-bold rounded ${aiConfidenceLevel === 'P50' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' : 'text-slate-400'}`}
                                >
                                    P50
                                </button>
                                <button 
                                    onClick={() => setAiConfidenceLevel('P90')}
                                    className={`px-3 py-1 text-[9px] font-bold rounded ${aiConfidenceLevel === 'P90' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' : 'text-slate-400'}`}
                                >
                                    P90
                                </button>
                            </div>
                        </div>

                        {/* ML Calibration Indicators */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-[9px]">
                                <span className="text-slate-400 uppercase font-black">Calendar Multipliers (e.g. July 4th delay)</span>
                                <span className="text-emerald-400 font-mono font-black">ACTIVE • applied</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '85%' }}></div>
                            </div>

                            <div className="flex items-center justify-between text-[9px]">
                                <span className="text-slate-400 uppercase font-black">Bi-Weekly Payroll Outlay Accrual</span>
                                <span className="text-emerald-400 font-mono font-black">ACTIVE • applied</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '92%' }}></div>
                            </div>

                            <div className="flex items-center justify-between text-[9px]">
                                <span className="text-slate-400 uppercase font-black">Supply Chain Disruption FX Model</span>
                                <span className="text-indigo-400 font-mono font-black">STABLE</span>
                            </div>
                            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-indigo-500 h-full rounded-full" style={{ width: '74%' }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-950 rounded-2xl p-4 border border-white/5 space-y-2">
                        <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest block">AI RECOMMENDATION POSTURE</span>
                        <p className="text-[10px] text-slate-300 leading-relaxed font-bold">
                            "Enabling Supply Chain Finance (Reverse Factoring) extends DPO of Sovereign NV from 35 to 90 days, releasing $1.42M in cash reserves and reducing reliance on short-term credit line."
                        </p>
                    </div>
                </div>
            </div>

            {/* Dynamic Forecast Variance Chart Comparison */}
            <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                            <Activity className="text-indigo-400 animate-pulse" size={16} />
                            Strategic Cash Forecast to Budget/Actuals Variance Comparison
                        </h3>
                        <p className="text-[10px] text-slate-400">Verify divergence between strategic FP&L targets, rule-based cash effects, and machine learning predictions.</p>
                    </div>
                    
                    <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl text-[9px] font-mono">
                        <span className="px-3 py-1.5 text-slate-500 font-bold uppercase">Variance Tolerances:</span>
                        <span className="px-3 py-1.5 text-emerald-400 font-black">Within ±1.4%</span>
                    </div>
                </div>

                <div className="h-96 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                            <defs>
                                <linearGradient id="aiArea" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.05}/>
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                            <XAxis 
                                dataKey="name" 
                                stroke="#64748b" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false}
                            />
                            <YAxis 
                                stroke="#64748b" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false}
                                tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '1rem' }}
                                labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: 11 }}
                                itemStyle={{ color: '#fff', fontSize: 11 }}
                            />
                            <Legend 
                                verticalAlign="top" 
                                height={36} 
                                iconType="circle" 
                                wrapperStyle={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="ML AI Prediction" 
                                fill="url(#aiArea)" 
                                stroke="#10b981" 
                                strokeWidth={2}
                                activeDot={{ r: 6 }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="Rules-Based Forecast" 
                                stroke="#6366f1" 
                                strokeWidth={2.5}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="FP&A Budget (P&L)" 
                                stroke="#e11d48" 
                                strokeDasharray="5 5"
                                strokeWidth={1.5}
                                dot={false}
                            />
                            <Bar 
                                dataKey="Actual Cash Impact" 
                                fill="#f59e0b" 
                                barSize={16} 
                                radius={[4, 4, 0, 0]} 
                                opacity={0.7}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Seamless Integration, version control, and data pipeline logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Consolidation Data pipeline logs */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6 space-y-6">
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                            <Network className="text-indigo-400" size={16} />
                            Fiduciary Consolidation Pipeline Terminal
                        </h3>
                        <p className="text-[10px] text-slate-500">Automatically consolidate cash sources into central worksheet forecasts.</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-center">
                            <p className="text-[8px] font-black text-slate-500 uppercase">SAP ERP</p>
                            <span className="text-[10px] text-emerald-400 font-bold block mt-1">CONNECTED</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-center">
                            <p className="text-[8px] font-black text-slate-500 uppercase">JPM BANK</p>
                            <span className="text-[10px] text-emerald-400 font-bold block mt-1">STREAMING</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-center">
                            <p className="text-[8px] font-black text-slate-500 uppercase">STRIPE AR</p>
                            <span className="text-[10px] text-emerald-400 font-bold block mt-1">SYNCED</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-xl border border-white/5 text-center">
                            <p className="text-[8px] font-black text-slate-500 uppercase">BUDGET CSV</p>
                            <span className="text-[10px] text-slate-400 font-bold block mt-1">MANUAL</span>
                        </div>
                    </div>

                    {/* Console Output */}
                    <div className="bg-black border border-slate-800 rounded-2xl p-4 h-48 overflow-y-auto font-mono text-[9px] text-emerald-400 space-y-1">
                        {integrationLogs.map((log, idx) => (
                            <div key={idx} className="leading-relaxed">
                                {log}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold">
                        <span>Active Pipeline Threads: 4/4 online</span>
                        <button 
                            onClick={() => {
                                setIntegrationLogs(prev => [
                                    ...prev,
                                    `[SYNC] [${new Date().toLocaleTimeString()}] Triggered manual reconciliation sweep of ERP receivables ledger.`,
                                    `[SUCCESS] [${new Date().toLocaleTimeString()}] 142 outstanding trade receipts resolved. Zero mismatches found.`
                                ]);
                            }}
                            className="text-emerald-400 hover:text-emerald-300 uppercase tracking-wider text-[9px] font-black"
                        >
                            Trigger Consolidation Sweep
                        </button>
                    </div>
                </div>

                {/* Audit Trail & Version Control */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6 space-y-6">
                    <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                            <History className="text-indigo-400" size={16} />
                            Git-Ledger Rule Version History & Audit Trail
                        </h3>
                        <p className="text-[10px] text-slate-500">Track and revert forecasting payment terms modifications.</p>
                    </div>

                    <form onSubmit={handleAddVersion} className="flex gap-2">
                        <input 
                            type="text"
                            placeholder="Add rule modification audit comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-[10px] font-bold text-slate-300 outline-none focus:border-emerald-500/50"
                        />
                        <button 
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest"
                        >
                            Commit Rule
                        </button>
                    </form>

                    <div className="space-y-3">
                        {versionHistory.map((ver, idx) => (
                            <div key={idx} className="bg-slate-950 border border-white/5 rounded-2xl p-4 flex items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono font-black text-indigo-400">{ver.version}</span>
                                        <span className="text-[9px] text-slate-500 font-bold">{ver.date}</span>
                                        <span className="text-[9px] text-slate-400 font-medium">by {ver.user}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-300 font-bold">{ver.comment}</p>
                                </div>
                                <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded ${
                                    ver.status === 'ACTIVE' 
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                        : 'bg-slate-800 text-slate-500 border border-transparent'
                                }`}>
                                    {ver.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
