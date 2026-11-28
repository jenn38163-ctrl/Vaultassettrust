import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ShieldCheck, Scale, CheckCircle2, ChevronDown, ChevronUp, FileText, Lock, FileDown, Activity, Info, Bell } from 'lucide-react';
import { safeStringify } from '../utils/safeJson';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

interface AuditRisk {
    id: string;
    code: string;
    title: string;
    description: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
    status: 'ACTIVE' | 'RESOLVING' | 'RESOLVED';
    recommendedAction: string;
}

export default function ComplianceWatchdog() {
    const [highUrgencyLogs, setHighUrgencyLogs] = useState<any[]>([]);

    useEffect(() => {
      const logsRef = collection(db, 'security_audit_logs');
      const q = query(logsRef, orderBy('timestamp', 'desc'), limit(5));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const newLogs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setHighUrgencyLogs(newLogs);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'security_audit_logs');
      });
      return () => unsubscribe();
    }, []);
    const defaultRisks: AuditRisk[] = [
        {
            id: 'RSK-1092',
            code: '31 CFR § 202.6',
            title: 'Collateral Buffer Deficiency',
            description: 'Live yield volatility threatens $554K buffer. Policy mandates 1.05x minimum floor for collateral security on government trust deposits.',
            severity: 'CRITICAL',
            status: 'ACTIVE',
            recommendedAction: 'Execute REMIC Allocation'
        },
        {
            id: 'RSK-1093',
            code: 'BSA/AML § 314(a)',
            title: 'Beneficiary Screening Timeout',
            description: 'Asynchronous validation delayed for PTY-LMG. Federal Treasury / FinCEN watchlists require manual screening refresh.',
            severity: 'HIGH',
            status: 'ACTIVE',
            recommendedAction: 'Force Retry Verification'
        },
        {
            id: 'RSK-1094',
            code: 'U.C.C. § 9-312',
            title: 'Perfection of Security Interest',
            description: 'Unperfected lien on Centurion Vault holdings. Policy mandates a perfected UCC-1 Financing Statement representing physical reserves.',
            severity: 'MEDIUM',
            status: 'ACTIVE',
            recommendedAction: 'Sign & File Form UCC-1'
        },
        {
            id: 'RSK-1095',
            code: '50 U.S.C. § 4305',
            title: 'Trading with the Enemy Act (TWEA) Clearance',
            description: 'Holding of physical gold assets requires GPG-signed OFAC foreign transaction clearance and presidential executive exemption audit.',
            severity: 'HIGH',
            status: 'ACTIVE',
            recommendedAction: 'Apply TWEA Section 5(b) License'
        },
        {
            id: 'RSK-1096',
            code: '31 U.S.C. § 5117',
            title: 'Gold Reserve Act Title Compliance',
            description: 'Custody certification and GPG validation required to verify physical gold bar ownership title under the Gold Reserve Act of 1934.',
            severity: 'CRITICAL',
            status: 'ACTIVE',
            recommendedAction: 'Certify Sovereign Gold Title'
        },
        {
            id: 'RSK-1097',
            code: 'U.C.C. § 8-501',
            title: 'Security Entitlements Perfection',
            description: 'Book-entry gold credit entries mapped to our Double Entry Ledger must be secured under a Fiduciary Control Agreement.',
            severity: 'HIGH',
            status: 'ACTIVE',
            recommendedAction: 'Sign Control Agreement'
        },
        {
            id: 'RSK-1098',
            code: '31 CFR § 1010.310',
            title: 'BSA Metals Transaction Monitoring',
            description: 'Liquidation and conversion threshold exceeded. Trigger and file FinCEN CTR Form 112 for precious metals transaction exceeding $10,000.',
            severity: 'HIGH',
            status: 'ACTIVE',
            recommendedAction: 'Submit FinCEN CTR Form'
        }
    ];

    const [risks, setRisks] = useState<AuditRisk[]>(() => {
        const savedRisks = localStorage.getItem('compliance_risks_v2');
        if (savedRisks) {
            try {
                return JSON.parse(savedRisks);
            } catch (e) {
                // ignore
            }
        }
        return defaultRisks.map(r => {
            const savedStatus = localStorage.getItem(`compliance_risk_${r.id}`);
            if (savedStatus) {
                return { ...r, status: savedStatus as any };
            }
            return r;
        });
    });
    
    const [expandedRisk, setExpandedRisk] = useState<string | null>(risks.length > 0 ? risks[0].id : null);

    const saveRisks = (updatedRisks: AuditRisk[]) => {
        setRisks(updatedRisks);
        localStorage.setItem('compliance_risks_v2', safeStringify(updatedRisks));
        updatedRisks.forEach(r => {
            localStorage.setItem(`compliance_risk_${r.id}`, r.status);
        });
    };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRiskForRemediation, setSelectedRiskForRemediation] = useState<AuditRisk | null>(null);
    const [remediationStatus, setRemediationStatus] = useState<string>('INITIATING');

    const openRemediationModal = (risk: AuditRisk) => {
        setSelectedRiskForRemediation(risk);
        setRemediationStatus('INITIATING');
        setIsModalOpen(true);
    };

    const handleRemediationSubmit = () => {
        if (selectedRiskForRemediation) {
            handleResolve(selectedRiskForRemediation.id);
            setIsModalOpen(false);
            setSelectedRiskForRemediation(null);
        }
    };

    const generatePDFReport = () => {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Compliance Watchdog Summary Report', 14, 22);
        
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
        
        let yPos = 40;
        risks.forEach((risk, index) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text(`${index + 1}. ${risk.code} - ${risk.title}`, 14, yPos);
            
            yPos += 6;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Severity: ${risk.severity} | Status: ${risk.status}`, 14, yPos);
            
            yPos += 6;
            const splitDescription = doc.splitTextToSize(`Description: ${risk.description}`, 180);
            doc.text(splitDescription, 14, yPos);
            yPos += (splitDescription.length * 5) + 5;
        });

        doc.save('compliance-summary-report.pdf');
    };

    const handleResolve = (id: string) => {
        // Step 1: Set status to 'RESOLVING'
        setRisks(prev => {
            const updated = prev.map(risk => 
                risk.id === id ? { ...risk, status: 'RESOLVING' as const } : risk
            );
            localStorage.setItem('compliance_risks_v2', safeStringify(updated));
            updated.forEach(r => {
                localStorage.setItem(`compliance_risk_${r.id}`, r.status);
            });
            return updated;
        });

        setTimeout(() => {
            // Step 2: Transition status to 'RESOLVED'
            setRisks(prev => {
                const updated = prev.map(risk => 
                    risk.id === id ? { ...risk, status: 'RESOLVED' as const } : risk
                );
                localStorage.setItem('compliance_risks_v2', safeStringify(updated));
                updated.forEach(r => {
                    localStorage.setItem(`compliance_risk_${r.id}`, r.status);
                });
                return updated;
            });

            // Step 3: Inject successful filing record
            const defaultFilings = [
                { id: 'TFX-88291', protocol: 'TFX' as const, status: 'SUCCESS' as const, timestamp: '2026-06-20 14:22:01', description: 'Q2 Sovereign Tax Relay' },
                { id: 'FAST-99012', protocol: 'FAST' as const, status: 'SUCCESS' as const, timestamp: '2026-06-20 15:05:44', description: 'Institutional Asset Clearing' },
                { id: 'TAS-44321', protocol: 'TAS' as const, status: 'SUCCESS' as const, timestamp: '2026-06-20 16:10:12', description: 'Fiduciary Settlement Pack' }
            ];
            const savedFilingsStr = localStorage.getItem('filing_console_records_v2');
            let filings: any[] = [];
            if (savedFilingsStr) {
                try { filings = JSON.parse(savedFilingsStr); } catch(e) {}
            } else {
                filings = defaultFilings;
            }

            let newFiling: any = null;
            if (id === 'RSK-1092') {
                newFiling = {
                    id: 'IGT-2026-REALLOC',
                    protocol: 'IGT',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'REMIC Collateral buffer reallocated under 31 CFR § 202.6'
                };
            } else if (id === 'RSK-1093') {
                newFiling = {
                    id: 'TAS-314A',
                    protocol: 'TAS',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'BSA/AML § 314(a) Beneficiary Screening Verified (Via Compliance Watchdog)'
                };
            } else if (id === 'RSK-1094') {
                newFiling = {
                    id: 'UCC-9312',
                    protocol: 'UCC',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'UCC-1 Lien Perfection Financing Statement filed under U.C.C. § 9-312'
                };
            } else if (id === 'RSK-1095') {
                newFiling = {
                    id: 'TWEA-4305',
                    protocol: 'TWEA',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'TWEA 50 U.S.C. § 4305 Gold Exemption Approved (Via Compliance Watchdog)'
                };
            } else if (id === 'RSK-1096') {
                newFiling = {
                    id: 'GRA-5117',
                    protocol: 'GRA',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: '31 U.S.C. § 5117 Gold Title Exemption License Issued'
                };
            } else if (id === 'RSK-1097') {
                newFiling = {
                    id: 'UCC8-8501',
                    protocol: 'UCC8',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'Fiduciary Control Agreement perfected under U.C.C. § 8-501'
                };
            } else if (id === 'RSK-1098') {
                newFiling = {
                    id: 'BSA-1010',
                    protocol: 'BSA',
                    status: 'SUCCESS',
                    timestamp: new Date().toISOString().replace('T', ' ').split('.')[0],
                    description: 'FinCEN CTR Form 112 Fiduciary Metals Settlement filed (31 CFR § 1010.310)'
                };
            }

            if (newFiling && !filings.some(f => f.id === newFiling.id)) {
                const combined = [newFiling, ...filings];
                const seen = new Set<string>();
                const unique = combined.filter(f => {
                    if (!f || !f.id) return false;
                    if (seen.has(f.id)) return false;
                    seen.add(f.id);
                    return true;
                });
                localStorage.setItem('filing_console_records_v2', safeStringify(unique));
            }
        }, 1500);
    };

    return (
        <div className="h-full flex flex-col overflow-y-auto bg-slate-950 p-6 space-y-6">
            <AnimatePresence>
                {highUrgencyLogs.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-rose-950/20 border border-rose-500/30 p-4 rounded-xl flex items-center gap-4"
                    >
                        <Bell className="text-rose-500 shrink-0" size={20} />
                        <div className="flex-1">
                            <h4 className="text-sm font-black text-rose-300 uppercase tracking-widest">High Urgency Security Alert</h4>
                            <p className="text-xs text-rose-200">{highUrgencyLogs[0].message}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-[2rem]">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/20 flex items-center justify-center border border-rose-500/50">
                        <Scale size={24} className="text-rose-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white uppercase italic tracking-tighter">Compliance Watchdog</h1>
                        <p className="text-xs text-rose-400 font-bold uppercase tracking-widest mt-1">Active Regulatory Audits & Risk Assessment</p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button 
                        onClick={generatePDFReport}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-slate-700 rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                        <FileDown size={14} /> PDF Report
                    </button>
                    <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2">
                        <AlertTriangle size={14} className="text-rose-500" />
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Risks: <span className="text-rose-500">{risks.filter(r => r.status === 'ACTIVE').length}</span></span>
                    </div>
                    <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2">
                        <ShieldCheck size={14} className="text-emerald-500" />
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Policy Engine: <span className="text-emerald-500">ENGAGED</span></span>
                    </div>
                    {risks.filter(r => r.status === 'ACTIVE').length > 0 && (
                        <button 
                            onClick={() => {
                                risks.filter(r => r.status === 'ACTIVE').forEach(r => handleResolve(r.id));
                            }}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-500/30"
                        >
                            Batch Approve All ({risks.filter(r => r.status === 'ACTIVE').length})
                        </button>
                    )}
                </div>
            </div>

            {/* Historical Audit Score Trends */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem]">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-3">
                        <Activity className="text-indigo-500" size={20} />
                        <div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Historical Audit Score Trends</h3>
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">12-Month Performance (Mock Pool)</p>
                        </div>
                    </div>
                </div>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                            { month: 'Jan', score: 92 }, { month: 'Feb', score: 90 }, { month: 'Mar', score: 85 },
                            { month: 'Apr', score: 88 }, { month: 'May', score: 91 }, { month: 'Jun', score: 94 },
                            { month: 'Jul', score: 96 }, { month: 'Aug', score: 89 }, { month: 'Sep', score: 82 },
                            { month: 'Oct', score: 84 }, { month: 'Nov', score: 87 }, { month: 'Dec', score: 90 },
                        ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                            <YAxis domain={[0, 100]} stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                itemStyle={{ color: '#818cf8', fontSize: '12px', fontWeight: 'bold' }}
                            />
                            <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Risk List */}
            <div className="space-y-4">
                <AnimatePresence>
                    {risks.map(risk => (
                        <motion.div 
                            key={risk.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`border rounded-[2rem] overflow-hidden transition-all ${
                                risk.status === 'RESOLVED' 
                                    ? 'bg-emerald-500/5 border-emerald-500/20' 
                                    : risk.status === 'RESOLVING'
                                        ? 'bg-indigo-500/5 border-indigo-500/20'
                                        : risk.severity === 'CRITICAL'
                                            ? 'bg-rose-500/10 border-rose-500/30'
                                            : 'bg-slate-900 border-slate-800'
                            }`}
                        >
                            <div 
                                className="px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-slate-800/30"
                                onClick={() => setExpandedRisk(expandedRisk === risk.id ? null : risk.id)}
                            >
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-950 border border-slate-800">
                                        {risk.status === 'RESOLVED' ? (
                                            <CheckCircle2 size={20} className="text-emerald-500" />
                                        ) : risk.severity === 'CRITICAL' ? (
                                            <AlertTriangle size={20} className="text-rose-500" />
                                        ) : risk.severity === 'HIGH' ? (
                                            <AlertTriangle size={20} className="text-amber-500" />
                                        ) : (
                                            <FileText size={20} className="text-slate-400" />
                                        )}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-[10px] font-mono text-slate-500">{risk.code}</span>
                                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                                                risk.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-400' :
                                                risk.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' :
                                                risk.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400' :
                                                'bg-slate-500/20 text-slate-400'
                                            }`}>
                                                {risk.status === 'RESOLVED' ? 'RESOLVED' : risk.severity}
                                            </span>
                                        </div>
                                        <h3 className={`text-base font-black uppercase tracking-widest ${risk.status === 'RESOLVED' ? 'text-slate-500 line-through' : 'text-white'}`}>
                                            {risk.title}
                                        </h3>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    {risk.status === 'ACTIVE' && (
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openRemediationModal(risk);
                                            }}
                                            className={`px-5 py-2.5 font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-lg ${
                                                risk.severity === 'CRITICAL' ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/30' :
                                                'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/30'
                                            }`}
                                        >
                                            Resolve Now
                                        </button>
                                    )}
                                    {risk.status === 'RESOLVING' && (
                                        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-xl">
                                            <span className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></span>
                                            <span className="text-[10px] font-black uppercase tracking-widest">Executing...</span>
                                        </div>
                                    )}
                                    {expandedRisk === risk.id ? <ChevronUp size={20} className="text-slate-500" /> : <ChevronDown size={20} className="text-slate-500" />}
                                </div>
                            </div>
                            
                            <AnimatePresence>
                                {expandedRisk === risk.id && (
                                    <motion.div 
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="border-t border-slate-800 bg-slate-900/50"
                                    >
                                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Audit Description</h4>
                                                <p className="text-sm text-slate-300 leading-relaxed">{risk.description}</p>
                                                
                                                <div className="mt-6 flex items-center gap-4">
                                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                                                        <Lock size={12} className="text-slate-400" />
                                                        Requires Auth
                                                    </div>
                                                    <div className="text-[10px] font-mono text-slate-500">
                                                        Trace ID: {risk.id}-{Date.now().toString().slice(-6)}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
                                                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Resolution Action Matrix</h4>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                                                        <span className="text-xs text-slate-400">Primary Fix</span>
                                                        <span className="text-xs font-mono text-white">{risk.recommendedAction}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                                                        <span className="text-xs text-slate-400">System State</span>
                                                        <span className="text-[10px] font-black uppercase text-amber-500">Pre-Execution Validation</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs text-slate-400">Est. Time</span>
                                                        <span className="text-xs font-mono text-white">&lt; 2s</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </AnimatePresence>
                
                {risks.every(r => r.status === 'RESOLVED') && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 text-center bg-emerald-500/10 border border-emerald-500/30 rounded-[2rem]"
                    >
                        <ShieldCheck size={48} className="text-emerald-500 mx-auto mb-4" />
                        <h2 className="text-xl font-black text-white uppercase tracking-widest mb-2">All Clear</h2>
                        <p className="text-sm text-slate-400 uppercase tracking-widest">No active regulatory risks detected. Policy engine is satisfied.</p>
                    </motion.div>
                )}
            </div>

            <AnimatePresence>
                {isModalOpen && selectedRiskForRemediation && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-800">
                                <h2 className="text-lg font-black text-white uppercase tracking-widest">Remediation Workflow</h2>
                                <p className="text-xs text-slate-400 mt-1">{selectedRiskForRemediation.code} - {selectedRiskForRemediation.title}</p>
                            </div>
                            <div className="p-6 space-y-6">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Current Status</label>
                                    <select
                                        value={remediationStatus}
                                        onChange={(e) => setRemediationStatus(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500"
                                    >
                                        <option value="INITIATING">Initiating Fix</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="AWAITING_APPROVAL">Awaiting Approval</option>
                                        <option value="RESOLVED">Mark as Resolved</option>
                                    </select>
                                </div>
                                
                                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-3">
                                    <Info className="text-indigo-400 shrink-0" size={16} />
                                    <p className="text-xs text-indigo-300 leading-relaxed">
                                        Changing the status to "Mark as Resolved" will trigger the automated reconciliation protocol and record the action in the filing console.
                                    </p>
                                </div>
                            </div>
                            <div className="p-6 border-t border-slate-800 flex justify-end gap-3 bg-slate-950/50">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRemediationSubmit}
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg"
                                >
                                    Confirm Update
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
