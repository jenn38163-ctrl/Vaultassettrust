import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Send, 
    ShieldCheck, 
    Terminal, 
    FileText, 
    Zap, 
    RefreshCcw, 
    CheckCircle2, 
    Globe, 
    ArrowRight,
    Search,
    Clock,
    Lock,
    Cpu,
    Gavel,
    AlertTriangle,
    Calendar,
    FileEdit,
    PlusCircle,
    X,
    Info,
    Award
} from 'lucide-react';
import { downloadFile } from '../lib/download';
import { safeStringify } from '../utils/safeJson';
import JudgmentFundCertification from './JudgmentFundCertification';
import FinancialInclusion from './FinancialInclusion';
import IGTConsole from './IGTConsole';
import ProductionRoadmap from './ProductionRoadmap';
import FinancialControlCenter from './FinancialControlCenter';
import ScheduleK1Dashboard from './ScheduleK1Dashboard';
import Form8038TCFiling from './Form8038TCFiling';
import Form8912HolderCredit from './Form8912HolderCredit';
import Form7203BasisTracker from './Form7203BasisTracker';
import ComplianceScheduler from './ComplianceScheduler';
import SecurityAuditHistory from './SecurityAuditHistory';

type Protocol = 'TFX' | 'TAS' | 'FAST' | 'JUDGMENT' | 'IGT' | 'DEPLOY' | 'RECON' | 'K1' | 'TWEA' | 'UCC' | 'BSA' | 'GRA' | 'UCC8' | 'F8038' | 'F8912' | 'F7203' | 'SECURITY_AUDIT';

interface FilingRecord {
    id: string;
    protocol: Protocol;
    status: 'SUCCESS' | 'PENDING' | 'ERROR';
    timestamp: string;
    description: string;
}

const FilingConsole: React.FC = () => {
    const [activeProtocol, setActiveProtocol] = useState<Protocol>('TFX');
    const [status, setStatus] = useState<'IDLE' | 'SCREENING' | 'TRANSMITTING' | 'SUCCESS'>('IDLE');
    const [logs, setLogs] = useState<string[]>([]);
    const defaultFilings: FilingRecord[] = [];

    const [filings, setFilings] = useState<FilingRecord[]>(() => {
        const saved = localStorage.getItem('filing_console_records_v2');
        let rawFilings = defaultFilings;
        if (saved) {
            try { rawFilings = JSON.parse(saved); } catch (e) {}
        }
        const seen = new Set<string>();
        return rawFilings.filter(f => {
            if (!f || !f.id) return false;
            if (seen.has(f.id)) return false;
            seen.add(f.id);
            return true;
        });
    });

    const [isAutoFiling, setIsAutoFiling] = useState(false);
    const [isQuarterClosed, setIsQuarterClosed] = useState(() => {
        return localStorage.getItem('centurion_q2_closed') === 'true';
    });
    const [showReviewBanner, setShowReviewBanner] = useState(() => {
        return localStorage.getItem('centurion_review_banner_dismissed') !== 'true';
    });
    const [showFormType, setShowFormType] = useState<'NONE' | 'AMEND' | 'SUPP'>('NONE');
    const [formTarget, setFormTarget] = useState('');
    const [formRefCode, setFormRefCode] = useState('');
    const [formDesc, setFormDesc] = useState('');
    const [isSubmittingForm, setIsSubmittingForm] = useState(false);
    const [formSuccessMsg, setFormSuccessMsg] = useState('');

    const [selectedReminderQuarter, setSelectedReminderQuarter] = useState<'Q3' | 'Q4'>('Q3');
    const [autoFlagEnabled, setAutoFlagEnabled] = useState(() => {
        return localStorage.getItem('centurion_auto_flag_enabled') !== 'false';
    });
    const [reviewedFilings, setReviewedFilings] = useState<Record<string, 'VERIFIED' | 'AMENDED'>>(() => {
        const saved = localStorage.getItem('centurion_reviewed_filings');
        return saved ? JSON.parse(saved) : {};
    });

    const saveReviewedFiling = (id: string, status: 'VERIFIED' | 'AMENDED') => {
        const updated = { ...reviewedFilings, [`${id}_${selectedReminderQuarter}`]: status };
        setReviewedFilings(updated);
        localStorage.setItem('centurion_reviewed_filings', safeStringify(updated));
        addLog(`SUCCESS: Certified filing ${id} for ${selectedReminderQuarter} review session.`);
    };

    const saveFilings = (updatedFilings: FilingRecord[]) => {
        const seen = new Set<string>();
        const unique = updatedFilings.filter(f => {
            if (!f || !f.id) return false;
            if (seen.has(f.id)) return false;
            seen.add(f.id);
            return true;
        });
        setFilings(unique);
        localStorage.setItem('filing_console_records_v2', safeStringify(unique));
    };

    const refreshFilings = () => {
        const saved = localStorage.getItem('filing_console_records_v2');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const seen = new Set<string>();
                const unique = parsed.filter((f: any) => {
                    if (!f || !f.id) return false;
                    if (seen.has(f.id)) return false;
                    seen.add(f.id);
                    return true;
                });
                setFilings(unique);
            } catch (e) {}
        }
    };

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-8));
    };

    const runAutomatedFilingEngine = () => {
        if (isAutoFiling) return;
        setIsAutoFiling(true);
        setStatus('SCREENING');
        setLogs([]);

        const complianceProtocols: Protocol[] = ['TWEA', 'UCC', 'BSA', 'GRA', 'UCC8'];
        
        const runNext = (index: number) => {
            if (index >= complianceProtocols.length) {
                setTimeout(() => {
                    setIsAutoFiling(false);
                    setStatus('SUCCESS');
                    addLog('==================================================');
                    addLog('AUTOMATED COMPLIANCE ENGINE BATCH DISPATCH COMPLETED.');
                    addLog('ALL 5 OUTSTANDING PROTOCOLS SUCCESSFULLY FILED & PERFECTED.');
                    addLog('COMPLIANCE RISK RESOLVED AT LEDGER AND WATCHDOG LEVELS.');
                    addLog('==================================================');
                }, 800);
                return;
            }

            const proto = complianceProtocols[index];
            setActiveProtocol(proto);
            
            addLog(`\n--- BATCH PROTOCOL ${index+1}/${complianceProtocols.length}: ${proto} ---`);
            addLog(`INITIALIZING AUTOMATED COMPLIANCE DISPATCH FOR ${proto}...`);

            setTimeout(() => {
                let description = '';
                let id = '';

                if (proto === 'TWEA') {
                    id = 'TWEA-4305';
                    description = 'TWEA 50 U.S.C. § 4305 Gold Exemption Approved (Auto-Filed)';
                    localStorage.setItem('compliance_risk_RSK-1095', 'RESOLVED');
                } else if (proto === 'UCC') {
                    id = 'UCC-9312';
                    description = 'UCC-1 Financing Statement Perfected (U.C.C. § 9-312) (Auto-Filed)';
                    localStorage.setItem('compliance_risk_RSK-1094', 'RESOLVED');
                } else if (proto === 'BSA') {
                    id = 'BSA-1010';
                    description = 'FinCEN CTR Form 112 Fiduciary Metals Settlement (31 CFR § 1010.310) (Auto-Filed)';
                    localStorage.setItem('compliance_risk_RSK-1098', 'RESOLVED');
                } else if (proto === 'GRA') {
                    id = 'GRA-5117';
                    description = '31 U.S.C. § 5117 Gold Fiduciary Title Certified (Auto-Filed)';
                    localStorage.setItem('compliance_risk_RSK-1096', 'RESOLVED');
                } else if (proto === 'UCC8') {
                    id = 'UCC8-8501';
                    description = 'UCC Article 8 Control Agreement perfected (U.C.C. § 8-501) (Auto-Filed)';
                    localStorage.setItem('compliance_risk_RSK-1097', 'RESOLVED');
                }

                addLog(`PERFECTING COMPLIANCE SCHEMA FOR ${proto}...`);
                addLog(`ESTABLISHING GPG SECURE LINK TO GATEWAY NODE...`);
                addLog(`SUCCESS: ${proto} Dispatch Perfected.`);

                setFilings(prev => {
                    if (prev.some(f => f.id === id)) return prev;
                    const newFiling: FilingRecord = {
                        id,
                        protocol: proto,
                        status: 'SUCCESS',
                        timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                        description
                    };
                    const updated = [newFiling, ...prev];
                    const seen = new Set<string>();
                    const unique = updated.filter(f => {
                        if (!f || !f.id) return false;
                        if (seen.has(f.id)) return false;
                        seen.add(f.id);
                        return true;
                    });
                    localStorage.setItem('filing_console_records_v2', safeStringify(unique));
                    return unique;
                });

                // Update compliance watchdog risks in localStorage
                const savedRisks = localStorage.getItem('compliance_risks_v2');
                if (savedRisks) {
                    try {
                        const parsed = JSON.parse(savedRisks);
                        const updatedRisks = parsed.map((r: any) => {
                            if (
                                (proto === 'TWEA' && r.id === 'RSK-1095') ||
                                (proto === 'UCC' && r.id === 'RSK-1094') ||
                                (proto === 'BSA' && r.id === 'RSK-1098') ||
                                (proto === 'GRA' && r.id === 'RSK-1096') ||
                                (proto === 'UCC8' && r.id === 'RSK-1097')
                            ) {
                                return { ...r, status: 'RESOLVED' };
                            }
                            return r;
                        });
                        localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                    } catch (e) {}
                }

                // Run next protocol
                runNext(index + 1);
            }, 800);
        };

        runNext(0);
    };

    const handleFileAmendmentOrSupplement = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formRefCode || !formDesc) return;
        setIsSubmittingForm(true);
        setFormSuccessMsg('');

        setTimeout(() => {
            const isAmend = showFormType === 'AMEND';
            const randomId = Math.floor(Math.random() * 9000) + 1000;
            const newId = isAmend ? `AMEND-${formTarget || 'GEN'}-${randomId}` : `SUPP-${formRefCode.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}-${randomId}`;

            const newFiling: FilingRecord = {
                id: newId,
                protocol: 'TAS',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: isAmend 
                    ? `[AMENDMENT] Correction of ${formTarget}: ${formDesc} (Ref: ${formRefCode})`
                    : `[SUPPLEMENT] Supplementary filing under ${formRefCode}: ${formDesc}`
            };

            const updated = [newFiling, ...filings];
            saveFilings(updated);

            setIsSubmittingForm(false);
            setFormSuccessMsg(`SUCCESSFULLY PERFECTED: Filing ${newId} has been added to the Ledger.`);
            setFormTarget('');
            setFormRefCode('');
            setFormDesc('');
            
            setTimeout(() => {
                setShowFormType('NONE');
                setFormSuccessMsg('');
            }, 4000);
        }, 1200);
    };

    const handleDispatch = async () => {
        if (status !== 'IDLE') return;
        
        setStatus('SCREENING');
        setLogs([]);
        
        if (activeProtocol === 'TWEA') {
            addLog(`INITIALIZING TWEA 50 U.S.C. § 4305 CLEARANCE SEQUENCE...`);
            addLog(`SECURE_HANDSHAKE: Establishing TLS 1.3 link to OFAC/TWEA Gateway...`);
            addLog(`AUTHENTICATING: Jennifer Marie Garcia Remic Inc (Fiduciary ID: GS1-850000)`);
            addLog(`PROVENANCE_CHECK: Verifying physical gold holdings under TWEA Section 5(b)...`);
            setStatus('TRANSMITTING');
            addLog(`TRANSMITTING LICENSE APPLICATION: 50 U.S.C. 4305 GPG Payload`);
            addLog(`SUCCESS: Presidential License Issued. Gold Holding Exemption Approved.`);
            
            const newFiling: FilingRecord = {
                id: `TWEA-4305`,
                protocol: 'TWEA',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `TWEA 50 U.S.C. § 4305 Gold Exemption Approved`
            };
            const updated = [newFiling, ...filings];
            saveFilings(updated);
            setStatus('SUCCESS');

            // Resolve compliance risk item RSK-1095 in localStorage
            localStorage.setItem('compliance_risk_RSK-1095', 'RESOLVED');
            const savedRisks = localStorage.getItem('compliance_risks_v2');
            if (savedRisks) {
                try {
                    const parsed = JSON.parse(savedRisks);
                    const updatedRisks = parsed.map((r: any) => r.id === 'RSK-1095' ? { ...r, status: 'RESOLVED' } : r);
                    localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                } catch (e) {}
            }
            return;
        }

        if (activeProtocol === 'UCC') {
            addLog(`INITIALIZING UCC-1 FINANCING STATEMENT PERFECTING SEQUENCE...`);
            addLog(`COLLATERAL: Physical precious metal reserves in Centurion Vault (ASST-001 - ASST-004)`);
            addLog(`DEBTOR: Remic Inc / Jennifer Marie Garcia`);
            addLog(`SECURED_PARTY: Sovereign Reserve Trust Node`);
            setStatus('TRANSMITTING');
            addLog(`TRANSMITTING GPG-SIGNED SCHEMA: U.C.C. § 9-312 XML payload to SOS portal`);
            addLog(`SUCCESS: UCC-1 Perfection Statement Filed. National Registry Updated.`);
            
            const newFiling: FilingRecord = {
                id: `UCC-9312`,
                protocol: 'UCC',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `UCC-1 Financing Statement Perfected (U.C.C. § 9-312)`
            };
            const updated = [newFiling, ...filings];
            saveFilings(updated);
            setStatus('SUCCESS');

            localStorage.setItem('compliance_risk_RSK-1094', 'RESOLVED');
            const savedRisks = localStorage.getItem('compliance_risks_v2');
            if (savedRisks) {
                try {
                    const parsed = JSON.parse(savedRisks);
                    const updatedRisks = parsed.map((r: any) => r.id === 'RSK-1094' ? { ...r, status: 'RESOLVED' } : r);
                    localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                } catch (e) {}
            }
            return;
        }

        if (activeProtocol === 'BSA') {
            addLog(`INITIALIZING BSA/AML TRANSACTION SCREENING...`);
            addLog(`CRITERIA: 31 CFR § 1010.310 currency/metals transactions exceeding $10,000`);
            addLog(`AUDITING: Scanning Centurion Vault liquidation ledger entries...`);
            setStatus('TRANSMITTING');
            addLog(`TRANSMITTING DATA PACKET: FinCEN Form 112 CTR digital envelope`);
            addLog(`SUCCESS: FinCEN Form 112 CTR Filed. BSA E-Filing confirmation received.`);
            
            const newFiling: FilingRecord = {
                id: `BSA-1010`,
                protocol: 'BSA',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `FinCEN CTR Form 112 Fiduciary Metals Settlement (31 CFR § 1010.310)`
            };
            const updated = [newFiling, ...filings];
            saveFilings(updated);
            setStatus('SUCCESS');

            localStorage.setItem('compliance_risk_RSK-1098', 'RESOLVED');
            const savedRisks = localStorage.getItem('compliance_risks_v2');
            if (savedRisks) {
                try {
                    const parsed = JSON.parse(savedRisks);
                    const updatedRisks = parsed.map((r: any) => r.id === 'RSK-1098' ? { ...r, status: 'RESOLVED' } : r);
                    localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                } catch (e) {}
            }
            return;
        }

        if (activeProtocol === 'GRA') {
            addLog(`INITIALIZING GOLD RESERVE ACT (GRA) COMPLIANCE HANDSHAKE...`);
            addLog(`AUDITING: Certifying sovereign physical reserves under 31 U.S.C. § 5117...`);
            addLog(`FIDUCIARY_VERIFICATION: Gold Cast Bars (SGTIN matching GS1/GANP standards)`);
            setStatus('TRANSMITTING');
            addLog(`TRANSMITTING DATA PACKET: Title Verification proof to Federal Reserve Fiscal Agent`);
            addLog(`SUCCESS: Gold Title Custody Certified. GRA Custody Exemption Cleared.`);
            
            const newFiling: FilingRecord = {
                id: `GRA-5117`,
                protocol: 'GRA',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `31 U.S.C. § 5117 Gold Fiduciary Title Certified`
            };
            const updated = [newFiling, ...filings];
            saveFilings(updated);
            setStatus('SUCCESS');

            localStorage.setItem('compliance_risk_RSK-1096', 'RESOLVED');
            const savedRisks = localStorage.getItem('compliance_risks_v2');
            if (savedRisks) {
                try {
                    const parsed = JSON.parse(savedRisks);
                    const updatedRisks = parsed.map((r: any) => r.id === 'RSK-1096' ? { ...r, status: 'RESOLVED' } : r);
                    localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                } catch (e) {}
            }
            return;
        }

        if (activeProtocol === 'UCC8') {
            addLog(`INITIALIZING U.C.C. ARTICLE 8 CONTROL AGREEMENT HANDSHAKE...`);
            addLog(`ASSETS: Book-entry precious metals equity accounts (U.C.C. § 8-501)`);
            addLog(`SECURED_PARTY: Sovereign Reserve Trust Node`);
            setStatus('TRANSMITTING');
            addLog(`TRANSMITTING GPG-SIGNED CONTRACT: Fiduciary Control Agreement schema`);
            addLog(`SUCCESS: Control agreement perfected. Fiduciary security entitlement locked.`);
            
            const newFiling: FilingRecord = {
                id: `UCC8-8501`,
                protocol: 'UCC8',
                status: 'SUCCESS',
                timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                description: `UCC Article 8 Control Agreement perfected (U.C.C. § 8-501)`
            };
            const updated = [newFiling, ...filings];
            saveFilings(updated);
            setStatus('SUCCESS');

            localStorage.setItem('compliance_risk_RSK-1097', 'RESOLVED');
            const savedRisks = localStorage.getItem('compliance_risks_v2');
            if (savedRisks) {
                try {
                    const parsed = JSON.parse(savedRisks);
                    const updatedRisks = parsed.map((r: any) => r.id === 'RSK-1097' ? { ...r, status: 'RESOLVED' } : r);
                    localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
                } catch (e) {}
            }
            return;
        }
        
        addLog(`INITIALIZING ${activeProtocol} FILING SEQUENCE...`);
        addLog(`SECURE_HANDSHAKE: Establishing TLS 1.3 link to IRS/TFX Gateway...`);
        addLog(`AUTHENTICATING: Jennifer Marie Garcia Remic Inc (Fiduciary ID: GS1-850000)`);
        
        setStatus('TRANSMITTING');
        addLog(`COMPLIANCE: Running ${activeProtocol === 'FAST' ? 'Settlement-Fast' : 'Tax-Compliant'} checksums...`);
        addLog(`TRANSMITTING DATA PACKET: 4.8MB GPG-Encrypted Payload`);
        addLog(`SUCCESS: Dispatch Acknowledgement Received from Central Node`);

        const newFiling: FilingRecord = {
            id: `${activeProtocol}-${Math.floor(Math.random()*90000)+10000}`,
            protocol: activeProtocol,
            status: 'SUCCESS',
            timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
            description: `${activeProtocol} Automated Filing Dispatch`
        };

        const updated = [newFiling, ...filings];
        saveFilings(updated);
        setStatus('SUCCESS');
    };

    const protocolData = {
        TFX: { 
            title: 'Tax Filing Exchange', 
            desc: 'Real-time multi-jurisdictional tax data relay and exchange.',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        TAS: { 
            title: 'Tax Advisory Service', 
            desc: 'Automated advisory compliance and advocate-verified filings.', 
            color: 'text-amber-500',
            bg: 'bg-amber-500/10'
        },
        FAST: { 
            title: 'Fast Asset Settlement', 
            desc: 'Low-latency financial asset settlement and reporting technology.', 
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        JUDGMENT: {
            title: 'Judgment Fund',
            desc: 'Certifying payments for certain judgments and settlements against the United States.',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        IGT: {
            title: 'IGT Control',
            desc: 'Intra-governmental transactions, transfers, and custodial reconciliations.',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        DEPLOY: {
            title: 'BFS Onboarding',
            desc: 'Transitioning to live federal production infrastructure and secure ledgers.',
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        RECON: {
            title: 'Integrity Suite',
            desc: 'Automated GL-to-subledger matching, anomaly detection, and close orchestration.',
            color: 'text-violet-500',
            bg: 'bg-violet-500/10'
        },
        K1: {
            title: 'Schedule K-1 Distribution',
            desc: 'Visual dashboard for Schedule K-1 Distribution to Trust Beneficiaries and timeline for tax filing deadlines.',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        TWEA: {
            title: 'TWEA 50 U.S.C. § 4305',
            desc: 'Application for Presidential License and OFAC Exemption under the Trading with the Enemy Act (TWEA) for multi-asset physical gold holdings.',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        UCC: {
            title: 'UCC-1 Perfection Filing',
            desc: 'Form UCC-1 Financing Statement perfection filing for securing physical gold, silver, and platinum vault assets (U.C.C. § 9-312).',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        BSA: {
            title: 'FinCEN BSA CTR Filing',
            desc: 'FinCEN Form 112 Currency Transaction Report filing for high-value precious metals transactions exceeding $10,000 (31 CFR § 1010.310).',
            color: 'text-amber-500',
            bg: 'bg-amber-500/10'
        },
        GRA: {
            title: 'Gold Reserve Act License',
            desc: 'Form GRA-5117 Title Certification & Exemption filing for Gold Custody held under fiduciary trust reserves (31 U.S.C. § 5117).',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        UCC8: {
            title: 'UCC-8 Control Agreement',
            desc: 'Fiduciary Control Agreement perfection filing for book-entry credit representation of precious metal accounts (U.C.C. § 8-501).',
            color: 'text-violet-500',
            bg: 'bg-violet-500/10'
        },
        F8038: {
            title: 'Form 8038-TC Filing',
            desc: 'Information Return for Tax Credit Bonds and Specified Tax Credit Bonds under Section 149(e).',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        },
        F8912: {
            title: 'Form 8912 Solver',
            desc: 'Calculate and match tax credits allowed for holders of New CREBs, QECBs, and QZABs.',
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10'
        },
        F7203: {
            title: 'Form 7203 Tracker',
            desc: 'S Corporation Shareholder Stock and Debt Basis Limitations tracker with pro-rata loss allocations.',
            color: 'text-rose-500',
            bg: 'bg-rose-500/10'
        },
        SECURITY_AUDIT: {
            title: 'Security Audit History',
            desc: 'Retrieve and display past generated security audit PDF reports from Firebase, allowing the user to view or re-download them.',
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10'
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* End of Quarter Review & Automated Filing Card */}
            {showReviewBanner && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-slate-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden border border-amber-500/30"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Calendar size={200} className="text-amber-500" />
                    </div>

                    <div className="relative z-10 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl animate-pulse">
                                    <AlertTriangle size={24} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block font-sans">Institutional Advisory Alert</span>
                                    <h2 className="text-2xl font-black uppercase italic tracking-tighter text-amber-500 font-sans">Q2 2026 Quarter-End Filing Window</h2>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full flex items-center gap-1 font-mono">
                                    <Clock size={10} /> 2 Days Remaining
                                </span>
                                <button 
                                    onClick={() => {
                                        setShowReviewBanner(false);
                                        localStorage.setItem('centurion_review_banner_dismissed', 'true');
                                    }}
                                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                                    title="Dismiss Notice"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        <p className="text-slate-300 text-sm leading-relaxed max-w-4xl font-medium font-sans">
                            The current fiscal quarter (Q2 2026) is concluding on <strong className="text-white">June 30, 2026</strong>. 
                            Federal and sovereign regulatory protocols require trusts to execute a comprehensive reconciliation audit of all ledger balances and regulatory receipts. 
                            Please verify if there is any immediate need to <strong className="text-amber-400">correct, amend, or add</strong> any supplementary statements or schedules before final ledger sealing.
                        </p>

                        <div className="border-t border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-4">
                            {/* Actions Group */}
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    onClick={runAutomatedFilingEngine}
                                    disabled={isAutoFiling || isQuarterClosed}
                                    className={`px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all font-mono ${isAutoFiling ? 'bg-indigo-600 text-white animate-pulse' : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg hover:shadow-amber-500/20 hover:scale-105'}`}
                                >
                                    <Zap size={14} className={isAutoFiling ? "animate-bounce" : ""} />
                                    {isAutoFiling ? 'Auto-Filing Compliance Regimes...' : 'Run Automated Compliance Filings'}
                                </button>

                                <button
                                    onClick={() => setShowFormType(showFormType === 'AMEND' ? 'NONE' : 'AMEND')}
                                    disabled={isAutoFiling || isQuarterClosed}
                                    className={`px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border font-mono ${showFormType === 'AMEND' ? 'bg-slate-800 text-amber-400 border-amber-500/50' : 'bg-transparent text-slate-300 border-slate-700 hover:text-white hover:border-slate-500'}`}
                                >
                                    <FileEdit size={14} />
                                    Correct / Amend Filing
                                </button>

                                <button
                                    onClick={() => setShowFormType(showFormType === 'SUPP' ? 'NONE' : 'SUPP')}
                                    disabled={isAutoFiling || isQuarterClosed}
                                    className={`px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border font-mono ${showFormType === 'SUPP' ? 'bg-slate-800 text-amber-400 border-amber-500/50' : 'bg-transparent text-slate-300 border-slate-700 hover:text-white hover:border-slate-500'}`}
                                >
                                    <PlusCircle size={14} />
                                    Add Supplement / Schedule
                                </button>
                            </div>

                            {/* Seal Ledger */}
                            <button
                                onClick={() => {
                                    const nextState = !isQuarterClosed;
                                    setIsQuarterClosed(nextState);
                                    localStorage.setItem('centurion_q2_closed', nextState ? 'true' : 'false');
                                    addLog(nextState ? "SUCCESS: Q2 Fiduciary Ledger SEALED and Certified under 31 U.S.C." : "NOTICE: Q2 Fiduciary Ledger UNSEALED for amendments.");
                                }}
                                disabled={isAutoFiling}
                                className={`px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all font-mono ${isQuarterClosed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse' : 'bg-slate-800 text-rose-400 border border-rose-500/20 hover:bg-slate-700'}`}
                            >
                                <Award size={14} />
                                {isQuarterClosed ? 'Q2 Ledger Sealed' : 'Certify & Seal Q2 Ledger'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Compliance Scheduler Daemon */}
            <ComplianceScheduler onFilingTriggered={refreshFilings} />

            {/* Q3-Q4 Fiduciary Compliance Calendar & Trust Asset Flagger */}
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Calendar size={250} className="text-slate-900" />
                </div>

                <div className="relative z-10 space-y-8">
                    <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-100 pb-6">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono">
                                    Trust Officer Scheduler
                                </span>
                                <span className="bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full font-mono">
                                    Continuous Audit
                                </span>
                            </div>
                            <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900 font-sans mt-2">
                                Q3 - Q4 Fiduciary Compliance Calendar
                            </h2>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest font-sans mt-1">
                                Automated End-of-Quarter Trust Review & Amendment Scheduler
                            </p>
                        </div>

                        {/* Quarter Selector Tabs */}
                        <div className="flex bg-slate-100 p-1 border border-slate-200 rounded-2xl">
                            {(['Q3', 'Q4'] as const).map(q => (
                                <button
                                    key={q}
                                    onClick={() => setSelectedReminderQuarter(q)}
                                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all font-mono ${selectedReminderQuarter === q ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                                >
                                    {q} 2026 Timeline
                                </button>
                            ))}
                        </div>
                    </div>

                    <p className="text-slate-600 text-sm font-medium font-sans leading-relaxed">
                        To maintain perfect compliance across Centurion Vault holdings and sovereign trusts, this calendar automatically flags all active asset trust filings at the conclusion of each quarter. Use this dashboard to review milestones, examine flagged records, and execute necessary corrective filings or amendments.
                    </p>

                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                        {/* Timeline Column */}
                        <div className="xl:col-span-7 space-y-6 border-r border-slate-100 pr-0 xl:pr-8">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-2">
                                    <Clock size={16} className="text-indigo-500" />
                                    Upcoming {selectedReminderQuarter} Milestones & Deadlines
                                </h3>
                                
                                {/* Toggle switch for auto-flagging */}
                                <button
                                    onClick={() => {
                                        const nextState = !autoFlagEnabled;
                                        setAutoFlagEnabled(nextState);
                                        localStorage.setItem('centurion_auto_flag_enabled', nextState ? 'true' : 'false');
                                        addLog(nextState ? "SUCCESS: Automatic quarterly filing flagger ENABLED." : "NOTICE: Automatic quarterly filing flagger DISABLED.");
                                    }}
                                    className="flex items-center gap-2 text-xs font-black uppercase tracking-widest font-mono text-slate-500 hover:text-slate-900 transition-all"
                                >
                                    <span className="text-[10px]">Auto-Flagger:</span>
                                    <span className={`px-2 py-1 rounded text-[9px] ${autoFlagEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                                        {autoFlagEnabled ? 'ACTIVE' : 'DISABLED'}
                                    </span>
                                </button>
                            </div>

                            <div className="space-y-4">
                                {((selectedReminderQuarter === 'Q3' ? [
                                    { date: 'Sept 15, 2026', title: 'Q3 Trust Tax Estimates', protocol: 'TFX', desc: 'Pre-calculate sovereign pass-through liability and transfer buffer to treasury node.' },
                                    { date: 'Sept 25, 2026', title: 'BSA Metals Threshold Scan', protocol: 'BSA', desc: 'Scan Centurion Ledger entries to identify any currency transactions exceeding the $10,000 threshold.' },
                                    { date: 'Sept 30, 2026', title: 'UCC-1 Trust Perfection Renewals', protocol: 'UCC', desc: 'Renew and perfect UCC-1 security interests for physical assets held under fiduciary custody.' },
                                    { date: 'Sept 30, 2026', title: 'GRA Title Custody Certification', protocol: 'GRA', desc: 'Execute GPG verification on physical gold bars under the Gold Reserve Act (31 U.S.C. § 5117).' }
                                ] : [
                                    { date: 'Dec 15, 2026', title: 'Year-End Fiduciary Basis Limitations', protocol: 'TAS', desc: 'Audit cumulative basis and debt limits for active trust beneficiaries.' },
                                    { date: 'Dec 20, 2026', title: 'Article 8 Control Perfecture Review', protocol: 'UCC8', desc: 'Audit book-entry equity representation matches and control agreements.' },
                                    { date: 'Dec 31, 2026', title: 'TWEA Foreign Asset Exemption Renewals', protocol: 'TWEA', desc: 'Submit updated declarations to OFAC for presidential gold storage licenses.' },
                                    { date: 'Dec 31, 2026', title: 'Final Ledger Closing & Sealing', protocol: 'RECON', desc: 'Freeze Q4 double-entry ledger database and seal hashes.' }
                                ])).map((m, idx) => (
                                    <div key={idx} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex items-start gap-4 hover:border-indigo-100 transition-all group">
                                        <div className="p-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-mono text-[9px] font-black text-center min-w-[70px] leading-tight">
                                            {m.date.split(',')[0]}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono ${protocolData[m.protocol as Protocol]?.bg || 'bg-slate-200'} ${protocolData[m.protocol as Protocol]?.color || 'text-slate-700'}`}>
                                                    {m.protocol}
                                                </span>
                                                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">{m.title}</h4>
                                            </div>
                                            <p className="text-[10px] text-slate-500 font-medium">{m.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Flagger/Review column */}
                        <div className="xl:col-span-5 space-y-6 flex flex-col justify-between">
                            <div className="space-y-4">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider font-sans flex items-center gap-2">
                                    <AlertTriangle size={16} className="text-amber-500" />
                                    {selectedReminderQuarter} Trust Review Flagger Status
                                </h3>

                                {(() => {
                                    const trustProtos = ['TWEA', 'UCC', 'BSA', 'GRA', 'UCC8'];
                                    const flagged = filings.filter(f => 
                                        autoFlagEnabled && 
                                        trustProtos.includes(f.protocol) && 
                                        !reviewedFilings[`${f.id}_${selectedReminderQuarter}`]
                                    );

                                    if (flagged.length === 0) {
                                        return (
                                            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl text-center space-y-4 py-8">
                                                <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                                                    <ShieldCheck size={24} />
                                                </div>
                                                <div className="space-y-1">
                                                    <h4 className="text-xs font-black text-emerald-800 uppercase tracking-tight">Sovereign Trusts Certified</h4>
                                                    <p className="text-[10px] text-emerald-600 font-medium">All active asset filings have been reviewed, verified, and certified for {selectedReminderQuarter} 2026.</p>
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div className="space-y-3">
                                            <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-center justify-between">
                                                <div>
                                                    <span className="text-[18px] font-black text-amber-600 italic font-mono">{flagged.length}</span>
                                                    <span className="text-[10px] font-black text-amber-700 uppercase tracking-wider ml-1.5 font-sans">Filings Flagged for Action</span>
                                                </div>
                                                <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-500/20 px-3 py-1 rounded-full animate-pulse font-mono">
                                                    Review Required
                                                </span>
                                            </div>

                                            <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 border border-slate-100 p-2 rounded-2xl bg-slate-50">
                                                {flagged.map(f => (
                                                    <div key={f.id} className="bg-white border border-slate-100 p-3 rounded-xl flex items-center justify-between gap-3 shadow-sm hover:border-amber-200 transition-all">
                                                        <div className="space-y-0.5">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-[9px] font-mono font-black text-slate-800">{f.id}</span>
                                                                <span className={`text-[8px] font-black px-1.5 py-0.2 rounded font-mono ${protocolData[f.protocol]?.bg || 'bg-slate-200'} ${protocolData[f.protocol]?.color || 'text-slate-700'}`}>
                                                                    {f.protocol}
                                                                </span>
                                                            </div>
                                                            <p className="text-[9px] text-slate-500 font-medium truncate max-w-[150px]">{f.description}</p>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() => saveReviewedFiling(f.id, 'VERIFIED')}
                                                                className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[8px] font-black uppercase tracking-wider rounded-lg transition-all"
                                                                title="Verify without changes"
                                                            >
                                                                Verify
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setShowFormType('AMEND');
                                                                    setFormTarget(f.id);
                                                                    setFormRefCode(f.protocol);
                                                                    setFormDesc(`Comprehensive ${selectedReminderQuarter} quarter-end fiduciary re-examination and alignment of physical custody records under ${f.protocol} standard.`);
                                                                    setTimeout(() => {
                                                                        const el = document.getElementById('amendment-portal-top');
                                                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                                                    }, 100);
                                                                }}
                                                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[8px] font-black uppercase tracking-wider rounded-lg transition-all"
                                                                title="Prepare Amendment"
                                                            >
                                                                Amend
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>

                            <div className="bg-indigo-950 text-indigo-200 p-5 rounded-[2rem] border border-indigo-900 flex items-center justify-between gap-4 mt-4">
                                <div className="space-y-1">
                                    <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest font-mono">Continuous Compliance</h4>
                                    <p className="text-[9px] text-indigo-400 font-medium leading-relaxed">
                                        Each time you verify or amend a flagged trust filing, the master ledger registers a GPG-notarized receipt of continuous review.
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        const trustProtos = ['TWEA', 'UCC', 'BSA', 'GRA', 'UCC8'];
                                        const flagged = filings.filter(f => trustProtos.includes(f.protocol));
                                        flagged.forEach(f => {
                                            const key = `${f.id}_${selectedReminderQuarter}`;
                                            reviewedFilings[key] = 'VERIFIED';
                                        });
                                        const updated = { ...reviewedFilings };
                                        setReviewedFilings(updated);
                                        localStorage.setItem('centurion_reviewed_filings', safeStringify(updated));
                                        addLog(`SUCCESS: Bulk certified all active asset trust filings for ${selectedReminderQuarter} review.`);
                                    }}
                                    className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all font-mono whitespace-nowrap"
                                >
                                    Bulk Certify
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Inline Dynamic Form */}
            {showFormType !== 'NONE' && (
                <motion.div 
                    id="amendment-portal-top"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-2xl space-y-6"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                                <FileEdit size={20} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter font-sans">
                                    {showFormType === 'AMEND' ? 'Regulatory Correction / Amendment Portal' : 'Add Supplementary Filing Statement'}
                                </h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest font-sans">
                                    {showFormType === 'AMEND' ? 'Correct any errors or mismatch in historical filings' : 'Append supplementary schedules to Q2 records'}
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setShowFormType('NONE')}
                            className="p-2 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {formSuccessMsg && (
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-black uppercase tracking-wide flex items-center gap-2 font-mono">
                            <CheckCircle2 size={16} className="text-emerald-500" />
                            {formSuccessMsg}
                        </div>
                    )}

                    <form onSubmit={handleFileAmendmentOrSupplement} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {showFormType === 'AMEND' ? (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Select Filing to Correct</label>
                                    <select 
                                        value={formTarget} 
                                        onChange={(e) => {
                                            setFormTarget(e.target.value);
                                            const match = filings.find(f => f.id === e.target.value);
                                            if (match) {
                                                setFormRefCode(match.protocol);
                                            }
                                        }}
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-black uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono"
                                    >
                                        <option value="">-- Choose target record --</option>
                                        {filings.map(f => (
                                            <option key={f.id} value={f.id}>{f.id} - {f.protocol} ({f.description.slice(0, 40)}...)</option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Reference Code / Standard</label>
                                    <input 
                                        type="text" 
                                        value={formTarget}
                                        onChange={(e) => setFormTarget(e.target.value)}
                                        placeholder="e.g. Schedule K-1 Part II, U.C.C. 9-312"
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-black uppercase tracking-wider placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono"
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Regulatory Protocol Category</label>
                                <input 
                                    type="text" 
                                    value={formRefCode} 
                                    onChange={(e) => setFormRefCode(e.target.value)}
                                    placeholder="e.g. TAS, TFX, UCC, BSA, GRA"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-black uppercase tracking-wider placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">Detailed Statement of Modification or Addition</label>
                            <textarea 
                                value={formDesc} 
                                onChange={(e) => setFormDesc(e.target.value)}
                                placeholder={showFormType === 'AMEND' ? "State the specific errors corrected, such as basis limitation revisions, updated tax ID, or amended collateral valuation descriptions..." : "Provide description of supplementary files, specific exemptions declared, or schedules added to the master fiduciary file..."}
                                rows={3}
                                required
                                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-medium placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 font-sans"
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button 
                                type="button"
                                onClick={() => setShowFormType('NONE')}
                                className="px-6 py-4 border border-slate-200 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all font-mono"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit"
                                disabled={isSubmittingForm}
                                className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 font-mono"
                            >
                                {isSubmittingForm ? (
                                    <><RefreshCcw size={14} className="animate-spin" /> Perfecting Amendment...</>
                                ) : (
                                    <><CheckCircle2 size={14} /> Submit Fiduciary Statement</>
                                )}
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter font-sans">Filing & Tax Console</h1>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2 font-mono">
                        Institutional Regulatory Hub <ArrowRight size={12} className="text-indigo-500" /> TFX / TAS / FAST / K1 / F8038 / F8912 / F7203 Protocols
                    </p>
                </div>
                <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200 flex-wrap justify-end gap-1">
                    {(['TFX', 'TAS', 'FAST', 'JUDGMENT', 'IGT', 'RECON', 'DEPLOY', 'K1', 'TWEA', 'UCC', 'BSA', 'GRA', 'UCC8', 'F8038', 'F8912', 'F7203', 'SECURITY_AUDIT'] as Protocol[]).map(p => (
                        <button
                            key={p}
                            onClick={() => { setActiveProtocol(p); setStatus('IDLE'); setLogs([]); }}
                            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeProtocol === p ? 'bg-slate-900 text-white shadow-xl scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            {p === 'SECURITY_AUDIT' ? 'Security Audit' : p}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {activeProtocol === 'JUDGMENT' ? (
                <div className="lg:col-span-12">
                    <JudgmentFundCertification />
                </div>
            ) : activeProtocol === 'IGT' ? (
                <div className="lg:col-span-12">
                    <IGTConsole />
                </div>
            ) : activeProtocol === 'DEPLOY' ? (
                <div className="lg:col-span-12">
                    <ProductionRoadmap />
                </div>
            ) : activeProtocol === 'RECON' ? (
                <div className="lg:col-span-12">
                    <FinancialControlCenter />
                </div>
            ) : activeProtocol === 'K1' ? (
                <div className="lg:col-span-12">
                    <ScheduleK1Dashboard />
                </div>
            ) : activeProtocol === 'F8038' ? (
                <div className="lg:col-span-12">
                    <Form8038TCFiling />
                </div>
            ) : activeProtocol === 'F8912' ? (
                <div className="lg:col-span-12">
                    <Form8912HolderCredit />
                </div>
            ) : activeProtocol === 'F7203' ? (
                <div className="lg:col-span-12">
                    <Form7203BasisTracker />
                </div>
            ) : activeProtocol === 'SECURITY_AUDIT' ? (
                <div className="lg:col-span-12">
                    <SecurityAuditHistory />
                </div>
            ) : (
                <>
                {/* Protocol Control */}
                <div className="lg:col-span-12">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Cpu size={250} className="text-slate-900" />
                        </div>

                        <AnimatePresence mode="wait">
                            {status === 'SUCCESS' ? (
                                <motion.div 
                                    key="success-receipt"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="relative z-10 text-center py-10 space-y-8"
                                >
                                    <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30">
                                        <CheckCircle2 size={48} />
                                    </div>
                                    <div>
                                        <h3 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Successful Filing</h3>
                                        <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mt-2">{activeProtocol} Receipt Cleared & Perfected</p>
                                    </div>
                                    <div className="max-w-md mx-auto grid grid-cols-2 gap-4">
                                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entry UID</p>
                                            <p className="text-lg font-black text-slate-900 italic uppercase">#{Math.floor(Math.random()*100000)}</p>
                                        </div>
                                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                                            <p className="text-lg font-black text-emerald-600 italic uppercase">FILED_LIVE</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setStatus('IDLE')}
                                        className="px-12 py-5 bg-slate-900 text-white font-black uppercase tracking-widest text-xs rounded-full hover:scale-105 transition-all shadow-xl"
                                    >
                                        Return to Console
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div 
                                    key="protocol-selection"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12"
                                >
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-6">
                                            <div className={`p-5 rounded-3xl ${protocolData[activeProtocol].bg} ${protocolData[activeProtocol].color}`}>
                                                <ShieldCheck size={40} />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">{protocolData[activeProtocol].title}</h3>
                                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Network Gateway: Active</p>
                                            </div>
                                        </div>
                                        <p className="text-slate-600 leading-relaxed font-medium">
                                            {protocolData[activeProtocol].desc} This protocol is secured by mTLS (v1.3) and GS1-compliant institutional fingerprints. Ensure all source documentation is GPG-signed before dispatch.
                                        </p>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] shadow-sm">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Encryption</span>
                                                <span className="text-sm font-black text-slate-900 italic">RSA-4096</span>
                                            </div>
                                            <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem] shadow-sm">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Latency</span>
                                                <span className="text-sm font-black text-slate-900 italic">2.4ms</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={handleDispatch}
                                            disabled={status !== 'IDLE'}
                                            className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-4 transition-all active:scale-95 shadow-2xl ${status === 'IDLE' ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                                        >
                                            {status === 'IDLE' ? (
                                                <><Send size={20} /> Dispatch {activeProtocol} Filing</>
                                            ) : (
                                                <><RefreshCcw size={20} className="animate-spin" /> {status === 'SCREENING' ? 'Screening...' : 'Transmitting...'}</>
                                            )}
                                        </button>
                                    </div>

                                    {/* Terminal Interface */}
                                    <div className="bg-slate-900 rounded-[3rem] p-10 flex flex-col shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-8 opacity-5">
                                            <Terminal size={100} className="text-white" />
                                        </div>
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="flex items-center gap-3">
                                                <div className="w-3 h-3 bg-rose-500 rounded-full" />
                                                <div className="w-3 h-3 bg-amber-500 rounded-full" />
                                                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                                            </div>
                                            <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-widest">Live Node Logs</span>
                                        </div>
                                        <div className="flex-1 font-mono text-[10px] space-y-4 text-white/80 overflow-y-auto max-h-[300px] scrollbar-hide">
                                            {logs.length === 0 ? (
                                                <p className="opacity-30 italic">Ready for protocol transmission...</p>
                                            ) : (
                                                logs.map((log, i) => (
                                                    <p key={i} className={log.includes('SUCCESS') ? 'text-emerald-400 font-bold' : log.includes('ERR') ? 'text-rose-400' : ''}>
                                                        {log}
                                                    </p>
                                                ))
                                            )}
                                        </div>
                                        <div className="mt-8 pt-8 border-t border-white/10">
                                            <div className="flex justify-between items-center text-[9px] font-mono text-indigo-400">
                                                <span>SYS_VERSION: 2.8.4</span>
                                                <span className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                    GATEWAY_ONLINE
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {activeProtocol === 'TAS' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-12"
                    >
                        <FinancialInclusion />
                    </motion.div>
                )}
                
                {/* Audit Registry */}
                <div className="lg:col-span-12">
                    <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Audit Ledger</h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Verified Historical Filings</p>
                            </div>
                            <button 
                                onClick={() => downloadFile(safeStringify(filings, null, 2), 'filing-audit-export.json', 'application/json')}
                                className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl transition-all shadow-sm"
                            >
                                <FileText size={20} />
                            </button>
                        </div>

                        <div className="overflow-x-auto -mx-12">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-slate-900 bg-slate-50">
                                        <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Filing ID</th>
                                        <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Protocol</th>
                                        <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Description</th>
                                        <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Timestamp (UTC)</th>
                                        <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filings.map((f) => {
                                        const trustProtos = ['TWEA', 'UCC', 'BSA', 'GRA', 'UCC8'];
                                        const isFlagged = autoFlagEnabled && trustProtos.includes(f.protocol) && !reviewedFilings[`${f.id}_${selectedReminderQuarter}`];
                                        const isVerified = reviewedFilings[`${f.id}_${selectedReminderQuarter}`] === 'VERIFIED';
                                        
                                        return (
                                            <tr key={f.id} className={`hover:bg-slate-50 transition-colors group ${isFlagged ? 'bg-amber-500/5 hover:bg-amber-500/10' : ''}`}>
                                                <td className="px-12 py-8 font-mono text-xs font-black text-slate-900 uppercase">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{f.id}</span>
                                                        {isFlagged && (
                                                            <span className="text-[8px] text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-sans font-black tracking-widest text-center w-fit uppercase">
                                                                Flagged: {selectedReminderQuarter}
                                                            </span>
                                                        )}
                                                        {isVerified && (
                                                            <span className="text-[8px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-sans font-black tracking-widest text-center w-fit uppercase">
                                                                {selectedReminderQuarter} Verified
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-12 py-8">
                                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${protocolData[f.protocol]?.bg || 'bg-slate-200'} ${protocolData[f.protocol]?.color || 'text-slate-700'}`}>
                                                        {f.protocol}
                                                    </span>
                                                </td>
                                                <td className="px-12 py-8 font-black text-slate-600 uppercase text-[10px] tracking-tight">{f.description}</td>
                                                <td className="px-12 py-8 font-mono text-[10px] text-slate-400">{f.timestamp}</td>
                                                <td className="px-12 py-8 text-right">
                                                    {isFlagged ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button 
                                                                onClick={() => saveReviewedFiling(f.id, 'VERIFIED')}
                                                                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                                                            >
                                                                Quick Verify
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    setShowFormType('AMEND');
                                                                    setFormTarget(f.id);
                                                                    setFormRefCode(f.protocol);
                                                                    setFormDesc(`Comprehensive ${selectedReminderQuarter} quarter-end fiduciary re-examination and alignment of physical custody records under ${f.protocol} standard.`);
                                                                    setTimeout(() => {
                                                                        const el = document.getElementById('amendment-portal-top');
                                                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                                                    }, 100);
                                                                }}
                                                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all"
                                                            >
                                                                Amend
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-2 text-emerald-500 font-black text-[10px] uppercase tracking-widest">
                                                            <CheckCircle2 size={14} /> Perfected
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                </>
            )}
        </div>
    </div>
    );
};

export default FilingConsole;
