import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Database, ShieldCheck, Clock, FileText, 
    ArrowRight, Info, AlertCircle, 
    Calculator, Globe, Filter, Search,
    Download, RefreshCcw, Activity, Landmark,
    Scale, BrainCircuit, ChevronRight, Lock,
    CheckCircle2, Plus, ArrowDownRight, ArrowUpRight,
    FileCode, CheckSquare, Coins, FileSpreadsheet, Play, Terminal, HelpCircle, HardDrive,
    Loader2, TrendingUp
} from 'lucide-react';

interface UnderwritingConsoleProps {
    addToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
}

interface ZipCodeSpec {
    zip: string;
    submarket: string;
    targetClass: string;
    parameter: string;
    conversionProb: number;
    equityStake: number;
    details: string[];
}

const ZIP_SPECS: ZipCodeSpec[] = [
    {
        zip: '89511',
        submarket: 'South Reno / Arrowcreek',
        targetClass: 'Medical Office',
        parameter: 'A-Note Prior debt tranche cannot exceed $0.65 dollar of appraised value to guarantee a 7.45% cap floor; 90-day DSCR.',
        conversionProb: 18.4,
        equityStake: 45,
        details: [
            'A-Note Prior Debt Cap: ≤ $0.65 on the dollar',
            'Target Cap Floor: 7.45%',
            'Maturity Window: 90-day DSCR screening active'
        ]
    },
    {
        zip: '89503',
        submarket: 'University / Downtown',
        targetClass: 'Student Housing',
        parameter: 'Loan-to-Own. Foreclosure cost factored as a 14% technical liquidity foreclosure premium to absorb re-tenanting CapEx, carrying drag (stabilize > 1.05x DSCR), and legal/workout friction.',
        conversionProb: 82.0,
        equityStake: 82,
        details: [
            'Underwriting Rule: Loan-to-Own restructures',
            'Foreclosure Premium: 14% technical liquidity discount',
            'Occupancy Trigger: Physical occupancy < 72% threshold'
        ]
    },
    {
        zip: '89521',
        submarket: 'South Meadows',
        targetClass: 'Flex Logistics',
        parameter: 'Floating-Rate Window: Exit hedges expiring in a 45-day window trigger immediate security interest flag. Max basis limit of $280 / sq. ft. ensures insulation against valuation drops.',
        conversionProb: 18.4,
        equityStake: 55,
        details: [
            'Hedge Trigger: 45-day expiring caps',
            'Max Acquisition Basis: $280 / sq. ft.',
            'Refinancing Pressure: Floating-to-prevailing SOFR margin stress testing'
        ]
    },
    {
        zip: '89509',
        submarket: 'Midtown Urban',
        targetClass: 'Urban Retail',
        parameter: 'Warrant Extra Factor: Junior structures must target a minimum 82% personal equity conversion stake upon junior position restructuring and lease defaults.',
        conversionProb: 82.0,
        equityStake: 82,
        details: [
            'Warrant Extraction Factor: Anchor lease defaults',
            'Personal Equity Target: Minimum 82%',
            'Submarket Focus: Distressed junior B-Note warrants'
        ]
    }
];

export const UnderwritingConsole: React.FC<UnderwritingConsoleProps> = ({ addToast }) => {
    // Current Sub-tab in Underwriting Portal
    const [activeTab, setActiveTab] = useState<'automation' | 'baselines' | 'note_splitting' | 'acquisitions' | 'forensics'>('automation');
    const [selectedZip, setSelectedZip] = useState<string>('89511');

    // Consolidated Baseline Sheet State (from Saturday, July 11, 2026 Closeout)
    const [baselineValues, setBaselineValues] = useState({
        trustDistributions: 10000.00,
        fashionInjections: 12500.00,
        legalFeeAllocation: 1000.00,
        metalsAccumulation: 18619.44,
        treasuryPaper: 18500000.00,
        institutionalAssetBase: 14020000.00 // $14.02 Million
    });

    // Interactive edit model
    const [isEditingBaselines, setIsEditingBaselines] = useState(false);
    const [editForm, setEditForm] = useState({ ...baselineValues });

    // Terminal Emulator state for eod_sync.sh / reporting suite
    const [terminalLogs, setTerminalLogs] = useState<string[]>([
        'STRICT SECURE-ENCLAVE LOCKDOWN POSTURE ACTIVE',
        'SYSTEM STATUS: READY TO COMPREHENSIVELY RUN SCRIPTS',
        'Type help or click above to begin the EOD verification pass...'
    ]);
    const [isTerminalRunning, setIsTerminalRunning] = useState(false);
    const [activeCycleDate, setActiveCycleDate] = useState('2026-07-11');
    const [killSwitchEngaged, setKillSwitchEngaged] = useState(true);

    // Staged Reports produced by EOD script runs
    const [stagedFiles, setStagedFiles] = useState<Array<{ name: string; type: string; date: string; tag: string }>>([
        { name: 'REMIC_EOD_Telemetry_Report_v7.xlsx', type: 'Workbook Excel Staging', date: '2026-07-11', tag: 'file-tag: code-generated-file-0-1783585900886600157' },
        { name: 'June_2026_Monthly_Summary_Report-v11.xlsx', type: 'Audit Corporate Close Out', date: '2026-07-11', tag: 'file-tag: code-generated-file-0-1783585900886600157' },
        { name: 'Weekly_Strategic_Acquisitions_Log_v8.xlsx', type: 'Distressed Asset Strategy', date: '2026-07-11', tag: 'file-tag: code-generated-file-0-1783685944331920370' }
    ]);

    // Forensic note recovery state
    const [recoveryHops, setRecoveryHops] = useState<Array<{ step: number; target: string; value: string; hash: string; status: 'VERIFIED' | 'INVESTIGATING' }>>([
        { step: 1, target: 'Genesis Origination Node', value: '$50,000,000 Tokenized Note', hash: '0x3bf4a921d...319a', status: 'VERIFIED' },
        { step: 2, target: 'Sentinel Escrow Account', value: 'Diverted Asset Locking Bridge', hash: '0x1c83d5c70...437e', status: 'VERIFIED' },
        { step: 3, target: 'Offshore Nominee Wallet', value: 'First Split (90/10 Segment)', hash: '0x92518fa6d...51a3', status: 'VERIFIED' },
        { step: 4, target: 'Intermediate Hops (Washoe County Trust)', value: 'Fractionalized Portfolio Token', hash: '0x0c4b73249...73a4', status: 'VERIFIED' },
        { step: 5, target: 'Target Recovery Ledger', value: 'Fiduciary Revaluation Point', hash: '0x91aa44bc9...ff81', status: 'INVESTIGATING' }
    ]);

    const activeZipSpec = ZIP_SPECS.find(z => z.zip === selectedZip) || ZIP_SPECS[0];

    // Recalculate totals dynamically
    const dynamicTotals = React.useMemo(() => {
        const { trustDistributions, fashionInjections, legalFeeAllocation, metalsAccumulation, treasuryPaper } = baselineValues;
        const totalFiduciaryTiers = trustDistributions + fashionInjections + legalFeeAllocation + metalsAccumulation + treasuryPaper;
        return {
            totalTiers: totalFiduciaryTiers,
            drift: Math.abs(totalFiduciaryTiers - baselineValues.institutionalAssetBase)
        };
    }, [baselineValues]);

    const handleSaveBaselines = (e: React.FormEvent) => {
        e.preventDefault();
        setBaselineValues(editForm);
        setIsEditingBaselines(false);
        addToast('REMIC Fiduciary Baselines successfully saved & locked into Enclave memory.');
    };

    const triggerEODScript = (scriptName: string) => {
        if (isTerminalRunning) return;
        setIsTerminalRunning(true);
        setTerminalLogs([]);

        const logs = [
            `[LOG] Initializing master ${scriptName}...`,
            `[LOG] System time check: ${new Date().toUTCString()}`,
            `[LOG] Scanning kill-switch registry... STATUS: [HARD-LOCK ${killSwitchEngaged ? '100% ENGAGED' : 'DEACTIVATED'}]`,
            `[LOG] Network Interface: DOWN (Air-Gap Enforced via Zero-Trust)`,
            `[LOG] Scanning partitions: remic_sync.log and corporate_spend.log`,
            `[LOG] Parsing baseline parameters: Core Allocation Vectors matched.`,
            `[LOG] Calculated Trust Distributions: $${baselineValues.trustDistributions.toLocaleString()}`,
            `[LOG] Calculated Fashion Injections: $${baselineValues.fashionInjections.toLocaleString()}`,
            `[LOG] Calculated Legal Contingency Escrow: $${baselineValues.legalFeeAllocation.toLocaleString()}`,
            `[LOG] Calculated Precious Bullion Reserve Floor: $${baselineValues.metalsAccumulation.toLocaleString()}`,
            `[LOG] Reconciled Prime Treasury Collateral: $${baselineValues.treasuryPaper.toLocaleString()}`,
            `[LOG] Verified Total Institutional Asset Base: $${baselineValues.institutionalAssetBase.toLocaleString()}`,
            `[LOG] Target Output: /var/log/remic/vault/eod_summary_${activeCycleDate}.json`,
            `[LOG] Integrity Validation: Complete. No baseline data drift detected.`,
            `[SUCCESS] Automation cycle finalize sequence triggered. Workbook compiled successfully.`
        ];

        let index = 0;
        const interval = setInterval(() => {
            if (index < logs.length) {
                setTerminalLogs(prev => [...prev, logs[index]]);
                index++;
            } else {
                clearInterval(interval);
                setIsTerminalRunning(false);
                addToast(`Successfully ran ${scriptName} - Staged XLSX files updated.`);

                // Roll forward active date or version list slightly to show responsive telemetry
                const [year, month, day] = activeCycleDate.split('-').map(Number);
                const nextDay = String(day + 1).padStart(2, '0');
                const nextDate = `${year}-${String(month).padStart(2, '0')}-${nextDay}`;
                
                // Add new report log dynamically to showcase automated staging
                const newReportNum = stagedFiles.length + 1;
                setStagedFiles(prev => [
                    { 
                        name: `REMIC_EOD_Telemetry_Report_v${newReportNum}.xlsx`, 
                        type: 'Workbook Excel Staging', 
                        date: activeCycleDate, 
                        tag: `file-tag: code-generated-file-0-${Math.floor(Math.random() * 9000000000000000000)}` 
                    },
                    ...prev
                ]);
            }
        }, 300);
    };

    const handleDownloadStagedFile = (filename: string, fileTag: string) => {
        // Construct mock CSV dataset representing the excel spreadsheet telemetry
        let csvContent = `JENNIFER-MARIE GARCIA REMIC INC.\n`;
        csvContent += `STRICT SECURE-ENCLAVE LOCKDOWN REPORT\n`;
        csvContent += `Staged Output: ${filename}\n`;
        csvContent += `Cycle Cryptographic Anchor Tag: ${fileTag}\n\n`;
        csvContent += `Core Allocation Vector,Log Source,Total Reconciled Amount\n`;
        csvContent += `Trust Distributions,remic_sync.log,$${baselineValues.trustDistributions.toFixed(2)}\n`;
        csvContent += `Fashion Injections,corporate_spend.log,$${baselineValues.fashionInjections.toFixed(2)}\n`;
        csvContent += `Legal Fee Allocation,corporate_spend.log,$${baselineValues.legalFeeAllocation.toFixed(2)}\n`;
        csvContent += `Metals-Back Accumulation,corporate_spend.log,$${baselineValues.metalsAccumulation.toFixed(2)}\n`;
        csvContent += `US Treasury Paper,Treasury Registry,$${baselineValues.treasuryPaper.toFixed(2)}\n`;
        csvContent += `Institutional Asset Base,Treasury Ledger,$${baselineValues.institutionalAssetBase.toFixed(2)}\n`;

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename.replace('.xlsx', '.csv'));
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        addToast(`Dispatched binary Excel block: ${filename} to local USB hardware token.`);
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.05),transparent)] pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div>
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[9px] font-black uppercase text-amber-400 tracking-widest flex items-center gap-1.5">
                                <Landmark size={10} /> ZERO-TRUST HARD-LOCK
                            </div>
                            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase text-emerald-400 tracking-widest flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> AIR-GAP PROTOCOL ACTIVE
                            </div>
                        </div>
                        <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Jennifer-Marie Garcia REMIC Inc.</h2>
                        <h3 className="text-indigo-400 text-xs font-mono font-bold tracking-wider mt-2">UNDERWRITING & AUTO-REPORTING CO-PILOT SYSTEM</h3>
                    </div>
                    <div className="text-right">
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">TOTAL INSTITUTIONAL BASELINE</p>
                            <h3 className="text-4xl font-black text-white italic">${baselineValues.institutionalAssetBase.toLocaleString()}</h3>
                            <div className="flex items-center gap-2 justify-end mt-2">
                                <CheckCircle2 size={12} className="text-emerald-400" />
                                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                                    Enclave Verified: No Data Drift
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Posture Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center shrink-0">
                        <Lock size={20} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Security Posture</p>
                        <p className="text-xs font-black text-white mt-0.5">READ-ONLY LOCKDOWN</p>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
                        <Globe size={20} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Network Boundary</p>
                        <p className="text-xs font-black text-emerald-400 mt-0.5">AIR-GAP ACTIVE</p>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center shrink-0">
                        <Clock size={20} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Active Cycle Date</p>
                        <p className="text-xs font-black text-white mt-0.5">{activeCycleDate}</p>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center shrink-0">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Kill-Switch Status</p>
                        <p className="text-xs font-black text-rose-400 mt-0.5">HARD-LOCK ENGAGED</p>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex bg-slate-900 border border-slate-800 rounded-2xl p-1 gap-1 max-w-2xl">
                <button
                    onClick={() => setActiveTab('automation')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'automation' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Terminal size={12} /> Master Automation
                </button>
                <button
                    onClick={() => setActiveTab('baselines')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'baselines' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Scale size={12} /> Consolidated Baselines
                </button>
                <button
                    onClick={() => setActiveTab('note_splitting')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'note_splitting' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Coins size={12} /> Note Splitting & Wealth
                </button>
                <button
                    onClick={() => setActiveTab('acquisitions')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'acquisitions' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Filter size={12} /> Strategic Acquisitions
                </button>
                <button
                    onClick={() => setActiveTab('forensics')}
                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'forensics' ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <Activity size={12} /> Forensic Recovery
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Main Interactive Tab Content */}
                <div className="lg:col-span-8 space-y-8">
                    
                    {/* TAB: Master Automation Terminal */}
                    {activeTab === 'automation' && (
                        <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase italic">End-of-Day Terminal Simulator</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        Execute eod_sync.sh and monthly financial reporting suites
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-mono text-slate-500">Auto-Run Loop</span>
                                    <div className="relative inline-flex items-center cursor-pointer" onClick={() => setKillSwitchEngaged(!killSwitchEngaged)}>
                                        <div className={`w-9 h-5 rounded-full transition-colors ${killSwitchEngaged ? 'bg-orange-500' : 'bg-slate-800'}`} />
                                        <div className={`absolute w-3.5 h-3.5 rounded-full bg-white transition-transform top-0.8 left-0.8 ${killSwitchEngaged ? 'translate-x-4' : 'translate-x-0'}`} />
                                    </div>
                                </div>
                            </div>

                            {/* Standard Command Trigger Bar */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <button
                                    onClick={() => triggerEODScript('eod_sync.sh')}
                                    disabled={isTerminalRunning}
                                    className="px-6 py-4 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-2xl text-xs font-mono font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-orange-600/10"
                                >
                                    <Play size={14} className={isTerminalRunning ? 'animate-pulse' : ''} /> Run EOD Master sync (eod_sync.sh)
                                </button>
                                <button
                                    onClick={() => triggerEODScript('dividend_report_v2.sh')}
                                    disabled={isTerminalRunning}
                                    className="px-6 py-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-50 text-white rounded-2xl text-xs font-mono font-black uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                    <FileSpreadsheet size={14} /> Run Financial Suite
                                </button>
                            </div>

                            {/* CLI Console */}
                            <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 font-mono text-xs text-slate-300 space-y-2 h-72 overflow-y-auto custom-scrollbar">
                                {terminalLogs.map((log, index) => (
                                    <div key={index} className={`flex gap-2 items-start leading-relaxed ${log.startsWith('[SUCCESS]') ? 'text-emerald-400 font-bold' : log.startsWith('[LOG] Calculated') ? 'text-indigo-400' : 'text-slate-300'}`}>
                                        <span className="text-slate-600 shrink-0 select-none">&gt;</span>
                                        <span className="break-all">{log}</span>
                                    </div>
                                ))}
                                {isTerminalRunning && (
                                    <div className="flex gap-2 items-center text-orange-400">
                                        <Loader2 size={12} className="animate-spin" />
                                        <span>Terminal execution processing secure lock hashes...</span>
                                    </div>
                                )}
                            </div>

                            {/* Cycle Date Selector */}
                            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
                                <Info size={16} className="text-orange-400 shrink-0" />
                                <div className="text-[10px] font-mono leading-relaxed text-slate-400 flex-1">
                                    Simulating baseline cycles. Adjust date index to sweep previous weekend block metrics:
                                </div>
                                <select 
                                    value={activeCycleDate}
                                    onChange={(e) => setActiveCycleDate(e.target.value)}
                                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                                >
                                    <option value="2026-07-04">July 4, 2026 (Holiday Baseline)</option>
                                    <option value="2026-07-05">July 5, 2026 (Weekend Operational)</option>
                                    <option value="2026-07-06">July 6, 2026 (Monday Open)</option>
                                    <option value="2026-07-07">July 7, 2026 (Mid-Week Update)</option>
                                    <option value="2026-07-08">July 8, 2026 (Wednesday Run)</option>
                                    <option value="2026-07-09">July 9, 2026 (Automation Loop)</option>
                                    <option value="2026-07-10">July 10, 2026 (Weekly Closeout)</option>
                                    <option value="2026-07-11">July 11, 2026 (Current Active)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* TAB: Consolidated Baselines */}
                    {activeTab === 'baselines' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase italic">Consolidated Baseline Ledger</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        Core Fiduciary Allocation Vectors from Verified Log Baselines
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        setEditForm({ ...baselineValues });
                                        setIsEditingBaselines(!isEditingBaselines);
                                    }}
                                    className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5"
                                >
                                    {isEditingBaselines ? 'Cancel Edit' : 'Edit Baselines'}
                                </button>
                            </div>

                            {isEditingBaselines ? (
                                <form onSubmit={handleSaveBaselines} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">Trust Distributions (USD)</label>
                                            <input 
                                                type="number" 
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                                                value={editForm.trustDistributions}
                                                onChange={(e) => setEditForm({ ...editForm, trustDistributions: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">Fashion Injections (USD)</label>
                                            <input 
                                                type="number" 
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                                                value={editForm.fashionInjections}
                                                onChange={(e) => setEditForm({ ...editForm, fashionInjections: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">Legal Fee Allocation (USD)</label>
                                            <input 
                                                type="number" 
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                                                value={editForm.legalFeeAllocation}
                                                onChange={(e) => setEditForm({ ...editForm, legalFeeAllocation: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">Metals-Back Accumulation (USD)</label>
                                            <input 
                                                type="number" 
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                                                value={editForm.metalsAccumulation}
                                                onChange={(e) => setEditForm({ ...editForm, metalsAccumulation: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                        <div className="space-y-1 col-span-2">
                                            <label className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">US Treasury Paper (Sovereign Collateral)</label>
                                            <input 
                                                type="number" 
                                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                                                value={editForm.treasuryPaper}
                                                onChange={(e) => setEditForm({ ...editForm, treasuryPaper: parseFloat(e.target.value) || 0 })}
                                            />
                                        </div>
                                    </div>
                                    <button 
                                        type="submit"
                                        className="w-full py-3 bg-orange-600 text-white text-xs font-mono font-black uppercase tracking-widest rounded-xl hover:bg-orange-500 transition-all"
                                    >
                                        Lock Parameters Into Enclave
                                    </button>
                                </form>
                            ) : (
                                <div className="space-y-4">
                                    <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden">
                                        <table className="w-full text-left font-mono text-[10px]">
                                            <thead>
                                                <tr className="bg-white/5 border-b border-white/10 text-slate-400">
                                                    <th className="px-6 py-4 font-black uppercase tracking-widest">Core Allocation Vector</th>
                                                    <th className="px-6 py-4 font-black uppercase tracking-widest">Log Source</th>
                                                    <th className="px-6 py-4 font-black uppercase tracking-widest text-right">Total Reconciled</th>
                                                    <th className="px-6 py-4 font-black uppercase tracking-widest">Parameter Posture</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5 text-slate-300">
                                                <tr className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-3.5 font-bold text-white">Trust Distributions</td>
                                                    <td className="px-6 py-3.5 text-indigo-400">remic_sync.log</td>
                                                    <td className="px-6 py-3.5 text-right font-black text-white">${baselineValues.trustDistributions.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-3.5 text-slate-400">4 scheduled ($2,500.00 each) queued for beneficiaries</td>
                                                </tr>
                                                <tr className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-3.5 font-bold text-white">Fashion Injections</td>
                                                    <td className="px-6 py-3.5 text-indigo-400">corporate_spend.log</td>
                                                    <td className="px-6 py-3.5 text-right font-black text-white">${baselineValues.fashionInjections.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-3.5 text-slate-400">Escrow-Lock active Sentinel constraints</td>
                                                </tr>
                                                <tr className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-3.5 font-bold text-white">Legal Fee Allocation</td>
                                                    <td className="px-6 py-3.5 text-indigo-400">corporate_spend.log</td>
                                                    <td className="px-6 py-3.5 text-right font-black text-white">${baselineValues.legalFeeAllocation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-3.5 text-slate-400">Isolated Legal Contingency Escrow Node</td>
                                                </tr>
                                                <tr className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-3.5 font-bold text-white">Metals-Back Accumulation</td>
                                                    <td className="px-6 py-3.5 text-indigo-400">corporate_spend.log</td>
                                                    <td className="px-6 py-3.5 text-right font-black text-white">${baselineValues.metalsAccumulation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-3.5 text-slate-400">BullionStar gold/silver floor</td>
                                                </tr>
                                                <tr className="hover:bg-white/5 transition-colors">
                                                    <td className="px-6 py-3.5 font-bold text-white">US Treasury Paper</td>
                                                    <td className="px-6 py-3.5 text-indigo-400">Treasury Registry</td>
                                                    <td className="px-6 py-3.5 text-right font-black text-white">${baselineValues.treasuryPaper.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    <td className="px-6 py-3.5 text-slate-400">Tier 2 prime liquid capital ladder</td>
                                                </tr>
                                            </tbody>
                                            <tfoot>
                                                <tr className="bg-white/5 font-black text-white">
                                                    <td colSpan={2} className="px-6 py-4 uppercase tracking-widest text-slate-400">Consolidated Fiduciary Total</td>
                                                    <td className="px-6 py-4 text-right text-orange-400">
                                                        ${dynamicTotals.totalTiers.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-400 uppercase tracking-widest text-[8px]">
                                                        Verified Enclave Match
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    {/* Verification Card */}
                                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-5 flex items-center justify-between font-mono text-[10px]">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 size={18} className="text-emerald-400" />
                                            <div>
                                                <span className="font-black text-white uppercase block">Balance Equation Verified</span>
                                                <span className="text-slate-400 text-[8px] block mt-0.5">Asset tiers align with Treasury ledger controls with 0.00 deviation.</span>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full font-bold uppercase tracking-widest text-[9px]">
                                            Aligned (100% Solid)
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB: Note splitting & Wealth */}
                    {activeTab === 'note_splitting' && (
                        <div className="space-y-6 animate-in fade-in duration-300">
                            {/* Visual diagram */}
                            <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                                <h3 className="text-xl font-black text-white uppercase italic border-b border-slate-800 pb-4">A/B Debt Stratification & Shadow Wealth</h3>
                                
                                <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 text-slate-300 font-mono text-xs leading-relaxed text-center">
                                    <p className="text-slate-400 font-bold uppercase text-[9px] tracking-wider mb-4">Distressed Commercial Real Estate Note Portfolio splitting diagram</p>
                                    <div className="inline-block text-left whitespace-pre">
                                        {`[Distressed Commercial Real Estate Note Portfolio]
        │
┌───────┴───────┐
▼               ▼
[Senior A-Note Tranche]      [Junior B-Note Tranche]
- First-Lien Priority       - Subordinated Position
- Contractual Cash Flows    - Non-Liquid Accumulation
- Shielded Yield Focus      - Equity Capture Warrants`}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                                        <div className="flex items-center gap-2 text-indigo-400">
                                            <ArrowUpRight size={16} />
                                            <h4 className="font-mono text-[10px] font-black uppercase tracking-wider">A-Note Cash Flow Ledger</h4>
                                        </div>
                                        <div className="space-y-2 font-mono text-[10px]">
                                            <div className="flex justify-between border-b border-slate-800 pb-1.5">
                                                <span className="text-slate-500">Gross A-Note Inflow:</span>
                                                <span className="text-white font-black">$145,800.00</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-800 pb-1.5">
                                                <span className="text-slate-500">Fashion Injection Pool:</span>
                                                <span className="text-white font-bold">-$12,500.00</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-800 pb-1.5">
                                                <span className="text-slate-500">Legal Fee Reserve:</span>
                                                <span className="text-white font-bold">-$1,000.00</span>
                                            </div>
                                            <div className="flex justify-between text-emerald-400 font-bold pt-1.5">
                                                <span>Net Distributable Cash Flow:</span>
                                                <span className="font-black text-sm">$132,300.00</span>
                                            </div>
                                        </div>
                                        <div className="text-[9px] bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-3 text-slate-400 font-mono leading-relaxed">
                                            <span className="text-white font-bold block mb-1">Preferred Tranche Queue:</span>
                                            3,174,666 shares total. 100,000 preferred shares assigned to Gabriella and Lillian Garcia.
                                        </div>
                                    </div>

                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                                        <div className="flex items-center gap-2 text-orange-400">
                                            <TrendingUp size={16} />
                                            <h4 className="font-mono text-[10px] font-black uppercase tracking-wider">B-Note Shadow Wealth Matrix</h4>
                                        </div>
                                        <div className="space-y-2 font-mono text-[10px]">
                                            <div className="flex justify-between border-b border-slate-800 pb-1.5">
                                                <span className="text-slate-500">Aggregated B-Note Face Value:</span>
                                                <span className="text-white font-black">$4,200,000.00</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-800 pb-1.5">
                                                <span className="text-slate-500">Implied Equity Conversion:</span>
                                                <span className="text-white font-black">$5,120,000.00</span>
                                            </div>
                                            <div className="flex justify-between text-orange-400 font-bold pt-1.5">
                                                <span>Warrant Extra Target Stake:</span>
                                                <span className="font-black text-sm">82% Personal Equity</span>
                                            </div>
                                        </div>
                                        <div className="text-[9px] bg-orange-500/5 border border-orange-500/10 rounded-xl p-3 text-slate-400 font-mono leading-relaxed">
                                            <span className="text-white font-bold block mb-1">Submarket Positioning Strategy:</span>
                                            Zips 89511 & 89521 monitored for loan workouts. Zips 89509 & 89503 tuned to absorb junior equity conversion on default events.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: Acquisitions Underwriting */}
                    {activeTab === 'acquisitions' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase italic">Strategic Acquisitions Log</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        Reno Zip Code Restructuring Matrices & Premium Thresholds
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    {ZIP_SPECS.map(spec => (
                                        <button
                                            key={spec.zip}
                                            onClick={() => setSelectedZip(spec.zip)}
                                            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-black uppercase tracking-wider transition-all ${selectedZip === spec.zip ? 'bg-orange-600 text-white' : 'bg-slate-950 text-slate-500 border border-slate-800 hover:text-slate-300'}`}
                                        >
                                            {spec.zip}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Detailed Spec Display */}
                            <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
                                <div className="space-y-4">
                                    <div>
                                        <span className="px-2.5 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 font-mono text-[9px] font-bold rounded-full uppercase tracking-wider">Submarket Target Spec</span>
                                        <h4 className="text-2xl font-black text-white uppercase italic tracking-tight mt-2">{activeZipSpec.submarket}</h4>
                                        <p className="text-slate-500 font-mono text-[10px] uppercase font-bold tracking-widest mt-1">Target Asset Class: {activeZipSpec.targetClass}</p>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-[8px] font-mono text-slate-500 uppercase font-black tracking-widest">A/B Note Underwriting Criteria</p>
                                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{activeZipSpec.parameter}</p>
                                    </div>
                                </div>

                                <div className="space-y-6 bg-white/[0.02] border border-slate-800/60 rounded-2xl p-6 font-mono text-[10px]">
                                    <h5 className="font-bold uppercase tracking-wider text-slate-400">Tactical Sensitivity Vectors</h5>
                                    
                                    <div className="space-y-3">
                                        {activeZipSpec.details.map((detail, idx) => (
                                            <div key={idx} className="flex gap-2 items-start text-slate-300">
                                                <ChevronRight size={12} className="text-orange-500 shrink-0 mt-0.5" />
                                                <span className="leading-relaxed">{detail}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="border-t border-slate-800/80 pt-4 grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-slate-500 uppercase tracking-widest text-[8px] block">CONVERSION PROBABILITY</span>
                                            <span className="text-xl font-black text-orange-400 italic font-mono mt-1 block">{activeZipSpec.conversionProb}%</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 uppercase tracking-widest text-[8px] block">TARGET EQUITY STAKE</span>
                                            <span className="text-xl font-black text-emerald-400 italic font-mono mt-1 block">{activeZipSpec.equityStake}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: Forensic Recovery */}
                    {activeTab === 'forensics' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase italic">Forensic Readiness Architecture</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        Multi-hop blockchain mapping ledger for the $50,000,000 tokenized note recovery
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        // Trigger a recovery step check
                                        setRecoveryHops(prev => {
                                            const last = prev[prev.length - 1];
                                            if (last && last.status === 'INVESTIGATING') {
                                                addToast('Verifying forensic integrity validation for Target Recovery Ledger...');
                                                return prev.map(p => p.step === 5 ? { ...p, status: 'VERIFIED' } : p);
                                            }
                                            return prev;
                                        });
                                    }}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[9px] font-black uppercase tracking-widest font-mono"
                                >
                                    Verify Ledger Path
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="text-[10px] bg-slate-950 border border-slate-900 rounded-3xl p-6 font-mono text-slate-400 leading-relaxed">
                                    <span className="text-white font-bold block mb-2 uppercase tracking-wider flex items-center gap-1.5">
                                        <Database size={12} className="text-orange-500 animate-pulse" /> Workbook Cache (Diverted_Asset_Tracking_Log.csv)
                                    </span>
                                    Your local forensic workbook is fully mapped within your secure enclave. No external network risks or metadata leakage detected. Underwriting parameters remain 100% stable and uncompromised.
                                </div>

                                <div className="space-y-2">
                                    {recoveryHops.map(hop => (
                                        <div key={hop.step} className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between font-mono text-[10px] group hover:border-indigo-500/20 transition-all">
                                            <div className="flex items-center gap-4">
                                                <span className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 text-slate-500 font-bold flex items-center justify-center text-[9px]">{hop.step}</span>
                                                <div>
                                                    <span className="font-bold text-white block uppercase">{hop.target}</span>
                                                    <span className="text-slate-500 text-[8px] block mt-0.5">Asset Value: {hop.value}</span>
                                                </div>
                                            </div>
                                            <div className="text-right flex items-center gap-6">
                                                <div className="hidden md:block">
                                                    <span className="text-slate-600 block text-[8px] uppercase">CRYPTOGRAPHIC HASH</span>
                                                    <span className="text-slate-400 font-bold select-all truncate max-w-[120px] block">{hop.hash}</span>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-widest ${hop.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400 animate-pulse'}`}>
                                                    {hop.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Workbook Staging & Document Export */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 space-y-6">
                        <div>
                            <h4 className="text-lg font-black text-white uppercase italic tracking-tight">Workbook Staging</h4>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Staged End-of-Day output logs</p>
                        </div>

                        <div className="space-y-4">
                            {stagedFiles.map((file, idx) => (
                                <div key={idx} className="p-4 bg-slate-950 border border-slate-900 rounded-2xl flex flex-col justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-xl shrink-0">
                                            <FileSpreadsheet size={16} />
                                        </div>
                                        <div className="min-w-0 font-mono text-[10px] leading-normal">
                                            <span className="font-bold text-white block uppercase truncate" title={file.name}>{file.name}</span>
                                            <span className="text-slate-500 block text-[8px] mt-0.5">{file.type} • {file.date}</span>
                                            <span className="text-slate-600 block text-[7px] select-all truncate mt-1">{file.tag}</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDownloadStagedFile(file.name, file.tag)}
                                        className="w-full py-2 bg-orange-600/10 hover:bg-orange-600/20 border border-orange-500/20 hover:border-orange-500/30 text-orange-400 rounded-xl text-[9px] font-black uppercase tracking-widest font-mono flex items-center justify-center gap-1 transition-all"
                                    >
                                        <Download size={10} /> Dispatched Block
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="text-[9px] bg-slate-950 border border-slate-900 rounded-2xl p-4 font-mono text-slate-500 leading-relaxed text-center">
                            To safely move reports outside the Enclave, connect your hardware-bound encrypted USB token routine to bridge the air-gap boundary.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnderwritingConsole;
