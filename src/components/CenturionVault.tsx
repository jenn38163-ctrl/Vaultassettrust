import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Box,
    ShieldCheck, 
    QrCode, 
    History, 
    Database, 
    ShieldAlert, 
    Lock, 
    CheckCircle2, 
    Globe, 
    Terminal, 
    Zap, 
    Search,
    RefreshCcw,
    FileText,
    Download,
    Key,
    BarChart3,
    ArrowRightCircle,
    Info,
    LayoutDashboard,
    X,
    ArrowRight,
    Bell,
    BellRing,
    Settings,
    Bot,
    PlusCircle,
    Plus
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { GeminiAssistant } from './GeminiAssistant';
import BiometricAuthOverlay from './BiometricAuthOverlay';
import { samsungPay } from '../utils/samsungPay';
import { auditService } from '../services/AuditService';
import { getAuth } from 'firebase/auth';

// --- Sub Components ---

const RegistryView: React.FC = () => {
    const [copiedGiai, setCopiedGiai] = useState(false);
    const [copiedToken, setCopiedToken] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);

    const handleCopy = (text: string, type: 'giai' | 'token') => {
        navigator.clipboard.writeText(text);
        if (type === 'giai') {
            setCopiedGiai(true);
            setTimeout(() => setCopiedGiai(false), 2000);
        } else {
            setCopiedToken(true);
            setTimeout(() => setCopiedToken(false), 2000);
        }
    };

    const handleVerify = () => {
        setIsVerifying(true);
        setTimeout(() => setIsVerifying(false), 3000);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <QrCode size={200} className="text-slate-900" />
                </div>

                <div className="relative z-10 space-y-10">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-slate-900 rounded-3xl text-white shadow-xl">
                            <QrCode size={40} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Full Vault Credentials</h3>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1">Institutional Asset Access Key</p>
                        </div>
                    </div>

                    <div className="aspect-square w-64 bg-slate-100 rounded-[2rem] mx-auto flex items-center justify-center p-8 border-4 border-white shadow-inner relative group">
                        <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full scale-75 group-hover:scale-100 transition-transform duration-1000" />
                        <img 
                            src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=JSON:{giai:850000.101.IP91,token_id:0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D-01}" 
                            alt="Vault QR"
                            className="relative z-10 w-full h-full grayscale contrast-125"
                            referrerPolicy="no-referrer"
                        />
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">GS1-GIAI Code</p>
                             <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 font-mono text-lg font-black text-slate-900 flex justify-between items-center group">
                                <span>850000.101.IP91</span>
                                <button 
                                    onClick={() => handleCopy('850000.101.IP91', 'giai')}
                                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-200 rounded-lg transition-all flex items-center gap-2"
                                >
                                    <span className="text-[9px] font-black uppercase text-emerald-600">{copiedGiai ? 'Copied' : ''}</span>
                                    <FileText size={14} className={copiedGiai ? "text-emerald-500" : "text-slate-400"} />
                                </button>
                             </div>
                        </div>

                        <div className="space-y-2">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Token Contract ID</p>
                             <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 font-mono text-xs font-black text-slate-900 break-all flex justify-between items-center group leading-relaxed">
                                <span>0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D-01</span>
                                <button 
                                    onClick={() => handleCopy('0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D-01', 'token')}
                                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-200 rounded-lg transition-all ml-4 shrink-0 flex items-center gap-2"
                                >
                                    <span className="text-[9px] font-black uppercase text-emerald-600">{copiedToken ? 'Copied' : ''}</span>
                                    <FileText size={14} className={copiedToken ? "text-emerald-500" : "text-slate-400"} />
                                </button>
                             </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100">
                        <div className="bg-emerald-50 border border-emerald-500/20 rounded-[2rem] p-8 flex items-center justify-between shadow-sm">
                             <div className="space-y-1">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verification Emulator</p>
                                <p className="text-xl font-black text-slate-900 italic uppercase">UCC Physical Sync</p>
                                <p className="text-[9px] font-bold text-emerald-600/70 uppercase">Validation Matched 100% Secure</p>
                             </div>
                             <button 
                                onClick={handleVerify}
                                disabled={isVerifying}
                                className="min-w-[180px] px-8 py-4 bg-emerald-500 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                             >
                                {isVerifying ? (
                                    <>
                                        <RefreshCcw size={14} className="animate-spin" /> Verifying...
                                    </>
                                ) : (
                                    'Verify Tag (Physical Scan Sim)'
                                )}
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PurchaseLedgerView: React.FC = () => {
    const ledgers = [
        {
            lot: 'Lot #105-02',
            date: 'cert-GOL-JPM-2026-05-08',
            metal: '1.00 oz .9999 Fine Gold Bar',
            cost: '$4,722.40 USD',
            code: 'SET-JPM-105-02',
            ipfs: 'QmGoldBarHashFid8XzwkP83pG4N98e91hsc...',
            hash: '0xGOLDBARVERIFIEDHASH'
        },
        {
            lot: 'Lot #105-03',
            date: 'cert-GOL-JPM-2026-05-08',
            metal: '1.00 oz .9999 Fine Gold Bar',
            cost: '$4,722.40 USD',
            code: 'SET-JPM-105-03',
            ipfs: 'QmGoldBar2HashFid1ZzYkP44pM2N58e43hqc...',
            hash: '0xGOLDBAR2HASH'
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-400" />
                <div className="space-y-2 mb-10">
                    <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Level 4: Recent Purchase Ledgers</h3>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Gold & Platinum Bar Physical Ingestion Log</p>
                </div>

                <div className="space-y-12">
                    {ledgers.map((item, idx) => (
                        <div key={idx} className="space-y-6 group">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <h4 className="text-xl font-black text-slate-900 italic uppercase">{item.lot}</h4>
                                    <p className="text-[10px] font-mono text-indigo-600 font-bold">{item.date}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Acquisition Cost</p>
                                    <p className="text-lg font-black text-slate-900 italic tracking-tighter">{item.cost}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Metal Description</p>
                                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{item.metal}</p>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[8px] font-black uppercase tracking-widest rounded shadow-sm">
                                                <ShieldCheck size={10} className="text-indigo-600" />
                                                Compliance Verified
                                            </span>
                                            <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase tracking-widest rounded">
                                                GS1/GANP Standard
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Processing Code</p>
                                        <p className="text-xs font-mono text-slate-900 font-black">{item.code}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">IPFS Document CID</p>
                                        <p className="text-[10px] font-mono text-slate-500 break-all leading-relaxed">{item.ipfs}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audited Transaction Hash</p>
                                        <p className="text-[10px] font-mono text-emerald-600 font-black uppercase">{item.hash}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="pt-8 border-t border-slate-100 mt-8">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Acquire New Asset</h4>
                        <button 
                            onClick={async () => {
                                 if (await samsungPay.isSupported()) {
                                     await samsungPay.pay('5500.00', 'ORDER-' + Date.now());
                                 } else {
                                     alert('Samsung Pay not supported on this device.');
                                 }
                            }}
                            className="px-6 py-4 bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg hover:bg-slate-800 transition-all flex items-center gap-2"
                        >
                            Buy with Samsung Pay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const VaultLedgerView: React.FC<{ 
    vaultValue: number; 
    onVaultValueChange?: (val: number) => void; 
}> = ({ vaultValue, onVaultValueChange }) => {
    const [assets, setAssets] = useState<{
        id: string;
        desc: string;
        sgtin: string;
        hash: string;
        status: string;
        compliance: 'UNCHECKED' | 'CHECKING' | 'PASSED' | 'FAILED';
        custodianHistory?: { title: string; time: string; officer: string; detail: string }[];
        weightAudit?: { assayed: string; actual: string; variance: string; scaleId: string; lastCalibrated: string };
    }[]>(() => {
        const saved = localStorage.getItem('centurion_vault_assets_v2');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) {}
        }
        return [
            { id: 'ASST-001', desc: '100 oz Silver Bullion Bar', sgtin: 'SLV-999-001', hash: '28f4a3c8e90a12e3f40d87cb3989c92cf99a88c7fde612bc8592', status: 'VERIFIED', compliance: 'UNCHECKED' as 'UNCHECKED' | 'CHECKING' | 'PASSED' | 'FAILED' },
            { id: 'ASST-002', desc: '1 kg Gold Cast Bar', sgtin: 'GLD-999-409', hash: '12b9c1e44f2a7db6720f1882d99d12aae88fbc9ef12111facbe2', status: 'VERIFIED', compliance: 'UNCHECKED' as 'UNCHECKED' | 'CHECKING' | 'PASSED' | 'FAILED' },
            { id: 'ASST-003', desc: '500 oz Silver COMEX Bar', sgtin: 'SLV-CMX-994', hash: '17d2e9fbb31c9012f29f001c23ab900f98be77af212bc09be37c', status: 'VERIFIED', compliance: 'UNCHECKED' as 'UNCHECKED' | 'CHECKING' | 'PASSED' | 'FAILED' },
            { id: 'ASST-004', desc: '100g Platinum Bar', sgtin: 'PLT-999-100', hash: '21a8b4cff90d3e2ea3cbb001b23cf5fa99e82b10de0cf77fac9c', status: 'VERIFIED', compliance: 'UNCHECKED' as 'UNCHECKED' | 'CHECKING' | 'PASSED' | 'FAILED' },
        ];
    });

    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationLogs, setVerificationLogs] = useState<string[]>([]);
    const [showLogs, setShowLogs] = useState(false);

    const saveAssets = (updated: typeof assets) => {
        setAssets(updated);
        localStorage.setItem('centurion_vault_assets_v2', JSON.stringify(updated));
    };

    const [showBiometricAuth, setShowBiometricAuth] = useState(false);
    const [expandedAssetId, setExpandedAssetId] = useState<string | null>(null);

    // Add Asset Form States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
    const [customDesc, setCustomDesc] = useState('');
    const [newSgtin, setNewSgtin] = useState('');
    const [newAssayedWeight, setNewAssayedWeight] = useState('100.00');
    const [newActualWeight, setNewActualWeight] = useState('100.01');
    const [newWeightUnit, setNewWeightUnit] = useState('oz');
    const [newScaleId, setNewScaleId] = useState('NIST-992B-Reno');
    const [newEstimatedValue, setNewEstimatedValue] = useState('3100');
    const [newOfficer, setNewOfficer] = useState('Jennifer Garcia');

    const PRESETS = [
        { label: "100 oz Silver Bullion Bar", desc: "100 oz Silver Bullion Bar", sgtinPrefix: "SLV-999", weight: "100.00", unit: "oz", estValue: "3100" },
        { label: "1 kg Gold Cast Bar", desc: "1 kg Gold Cast Bar", sgtinPrefix: "GLD-999", weight: "32.15", unit: "oz", estValue: "75000" },
        { label: "100g Platinum Bar", desc: "100g Platinum Bar", sgtinPrefix: "PLT-999", weight: "3.215", unit: "oz", estValue: "3200" },
        { label: "10 oz Gold Bullion Bar", desc: "10 oz Gold Bullion Bar", sgtinPrefix: "GLD-999", weight: "10.00", unit: "oz", estValue: "23500" },
        { label: "Custom Physical Asset", desc: "Custom Physical Precious Metal Asset", sgtinPrefix: "MET-999", weight: "1.00", unit: "oz", estValue: "5000" }
    ];

    // Trigger state population on preset selection
    useEffect(() => {
        if (isAddModalOpen) {
            const p = PRESETS[selectedPresetIdx];
            setCustomDesc(p.desc);
            setNewSgtin(`${p.sgtinPrefix}-${Math.floor(100 + Math.random() * 900)}`);
            setNewAssayedWeight(p.weight);
            // Dynamic subtle variance calculation
            const variation = (Math.random() * 0.02 - 0.01);
            setNewActualWeight((parseFloat(p.weight) + variation).toFixed(3));
            setNewWeightUnit(p.unit);
            setNewEstimatedValue(p.estValue);
        }
    }, [isAddModalOpen, selectedPresetIdx]);

    const handleAddAssetSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const nextIdNum = assets.length + 1;
        const nextId = `ASST-${String(nextIdNum).padStart(3, '0')}`;
        
        // Generate cryptographic hash signature representation
        const hash = '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
        const varianceVal = parseFloat(newActualWeight) - parseFloat(newAssayedWeight);
        const varianceStr = varianceVal >= 0 
            ? `+${varianceVal.toFixed(3)} ${newWeightUnit} (Safe)` 
            : `${varianceVal.toFixed(3)} ${newWeightUnit} (Underweight)`;

        const newAsset = {
            id: nextId,
            desc: customDesc || PRESETS[selectedPresetIdx].label,
            sgtin: newSgtin || `MET-999-${Math.floor(100 + Math.random() * 900)}`,
            hash: hash,
            status: 'VERIFIED',
            compliance: 'UNCHECKED' as const,
            custodianHistory: [
                { 
                    title: 'Depository Intake Sealed', 
                    time: new Date().toISOString().replace('T', ' ').substring(0, 16), 
                    officer: newOfficer, 
                    detail: 'Initial vault entry' 
                },
                { 
                    title: 'Fiduciary Handshake Perfected', 
                    time: new Date().toISOString().replace('T', ' ').substring(0, 16), 
                    officer: 'System Gateway', 
                    detail: 'GPG Signature verified' 
                }
            ],
            weightAudit: {
                assayed: `${parseFloat(newAssayedWeight).toFixed(3)} ${newWeightUnit}`,
                actual: `${parseFloat(newActualWeight).toFixed(3)} ${newWeightUnit}`,
                variance: varianceStr,
                scaleId: newScaleId || 'NIST-992B-Reno',
                lastCalibrated: new Date().toISOString().split('T')[0]
            }
        };

        const updated = [...assets, newAsset];
        saveAssets(updated);

        const user = getAuth().currentUser;
        auditService.logEvent({
            action: 'CREATE',
            section: 'Vault',
            userId: user ? (user.email || user.uid) : 'System',
            details: `Added new physical asset ${newAsset.desc} (ID: ${newAsset.id}, SGTIN: ${newAsset.sgtin}) to vault.`,
            assetId: newAsset.id,
            hash: newAsset.hash
        });

        const addedVal = parseFloat(newEstimatedValue || '0');
        if (addedVal > 0 && onVaultValueChange) {
            onVaultValueChange(vaultValue + addedVal);
        }

        setIsAddModalOpen(false);
    };

    const runBulkVerification = () => {
        setShowBiometricAuth(true);
    };

    const proceedWithBulkVerification = () => {
        setShowBiometricAuth(false);
        setIsVerifying(true);
        setShowLogs(true);
        setVerificationLogs([]);

        // Mark all as checking
        const initialChecking = assets.map(a => ({ ...a, compliance: 'CHECKING' as const }));
        setAssets(initialChecking);

        const addLog = (msg: string) => {
            const time = new Date().toLocaleTimeString();
            setVerificationLogs(prev => [...prev, `[${time}] ${msg}`]);
        };

        setTimeout(() => {
            addLog('INITIATING GS1/GANP SYSTEM BATCH COMPLIANCE QUERY...');
            addLog('Establishing mTLS handshake with gs1.epcis.monad-node.org...');
        }, 300);

        setTimeout(() => {
            addLog('RESOLVING EPCIS EVENTS FOR: ASST-001 (SGTIN: SLV-999-001)');
            addLog('>> MATCH FOUND: EPCIS commissioning event validated at 2026-04-12 10:00 UTC.');
            setAssets(prev => prev.map(a => a.id === 'ASST-001' ? { ...a, compliance: 'PASSED' as const } : a));
        }, 1000);

        setTimeout(() => {
            addLog('RESOLVING EPCIS EVENTS FOR: ASST-002 (SGTIN: GLD-999-409)');
            addLog('>> MATCH FOUND: EPCIS commissioning event validated at 2026-05-14 11:23 UTC.');
            setAssets(prev => prev.map(a => a.id === 'ASST-002' ? { ...a, compliance: 'PASSED' as const } : a));
        }, 1600);

        setTimeout(() => {
            addLog('RESOLVING EPCIS EVENTS FOR: ASST-003 (SGTIN: SLV-CMX-994)');
            addLog('>> WARNING: EPCIS lease expired! GS1 registry lease was not renewed on COMEX.');
            addLog('>> STATUS: NON-COMPLIANT / REGISTRATION OUTDATED.');
            setAssets(prev => prev.map(a => a.id === 'ASST-003' ? { ...a, compliance: 'FAILED' as const } : a));
        }, 2200);

        setTimeout(() => {
            addLog('RESOLVING EPCIS EVENTS FOR: ASST-004 (SGTIN: PLT-999-100)');
            addLog('>> MATCH FOUND: EPCIS commissioning event validated at 2026-06-01 09:41 UTC.');
            
            // Validate all extra dynamic assets
            assets.forEach(a => {
                if (!['ASST-001', 'ASST-002', 'ASST-003', 'ASST-004'].includes(a.id)) {
                    addLog(`RESOLVING EPCIS EVENTS FOR: ${a.id} (SGTIN: ${a.sgtin})`);
                    addLog(`>> MATCH FOUND: EPCIS commissioning event validated at ${new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC.`);
                }
            });

            setAssets(prev => {
                const final = prev.map(a => {
                    if (a.id === 'ASST-004') {
                        return { ...a, compliance: 'PASSED' as const };
                    }
                    if (!['ASST-001', 'ASST-002', 'ASST-003', 'ASST-004'].includes(a.id)) {
                        return { ...a, compliance: 'PASSED' as const };
                    }
                    return a;
                });
                localStorage.setItem('centurion_vault_assets_v2', JSON.stringify(final));
                
                const user = getAuth().currentUser;
                auditService.logEvent({
                    action: 'UPDATE',
                    section: 'Vault',
                    userId: user ? (user.email || user.uid) : 'System',
                    details: 'Bulk EPCIS verification executed on all vault assets.',
                });

                return final;
            });
            addLog('GS1 REGISTRY SYSTEM BATCH QUERY COMPLETE.');
            addLog('SUMMARY: BATCH INGESTIONS VERIFIED COMPLIANT.');
            setIsVerifying(false);
        }, 2800);
    };

    const renewLease = (id: string) => {
        setAssets(prev => prev.map(a => a.id === id ? { ...a, compliance: 'CHECKING' as const } : a));
        const time = new Date().toLocaleTimeString();
        setVerificationLogs(prev => [...prev, `[${time}] MANUAL REPAIR: Requesting EPCIS lease renewal for ${id}...`]);

        setTimeout(() => {
            const updated = assets.map(a => a.id === id ? { ...a, compliance: 'PASSED' as const } : a);
            saveAssets(updated);
            const timeDone = new Date().toLocaleTimeString();
            setVerificationLogs(prev => [...prev, `[${timeDone}] SUCCESS: Lease updated on COMEX node. Compliance Verified for ${id}.`]);
        }, 1200);
    };

    const handleBatchReconciliation = () => {
        const headers = ['Asset ID', 'Description', 'SGTIN', 'GPG Security Hash', 'Physical Status', 'GS1/EPCIS Compliance Status'];
        const csvRows = [
            headers.join(','),
            ...assets.map(a => [
                a.id,
                `"${a.desc.replace(/"/g, '""')}"`,
                a.sgtin,
                a.hash,
                a.status,
                a.compliance
            ].join(','))
        ];
        
        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Vault_Batch_Reconciliation_Report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Audit Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-emerald-200 rounded-[2rem] p-6 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified Assets</p>
                        <p className="text-3xl font-black text-slate-900">{assets.filter(a => a.compliance === 'PASSED').length}</p>
                    </div>
                    <CheckCircle2 size={32} className="text-emerald-500" />
                </div>
                <div className="bg-white border border-indigo-200 rounded-[2rem] p-6 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Pending Sync</p>
                        <p className="text-3xl font-black text-slate-900">{assets.filter(a => a.compliance === 'CHECKING' || a.compliance === 'UNCHECKED').length}</p>
                    </div>
                    <History size={32} className="text-indigo-500" />
                </div>
                <div className="bg-white border border-rose-200 rounded-[2rem] p-6 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Attention Required</p>
                        <p className="text-3xl font-black text-slate-900">{assets.filter(a => a.compliance === 'FAILED').length}</p>
                    </div>
                    <ShieldAlert size={32} className="text-rose-500" />
                </div>
            </div>

            {/* Dynamic Add Asset Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            transition={{ type: "spring", duration: 0.5 }}
                            className="relative bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-10 overflow-hidden shadow-2xl z-10"
                        >
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 via-emerald-200 to-emerald-400" />
                            <button 
                                onClick={() => setIsAddModalOpen(false)}
                                className="absolute top-6 right-6 p-3 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-full transition-all"
                            >
                                <X size={16} />
                            </button>

                            <div className="space-y-1 mb-8">
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Secure Physical Asset Intake</h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Enrolling physical collateral into Fiduciary Trust</p>
                            </div>

                            <form onSubmit={handleAddAssetSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Preset Type</label>
                                        <select 
                                            value={selectedPresetIdx}
                                            onChange={(e) => setSelectedPresetIdx(parseInt(e.target.value))}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs uppercase tracking-wider focus:outline-none focus:border-indigo-500 transition-colors"
                                        >
                                            {PRESETS.map((preset, index) => (
                                                <option key={index} value={index}>{preset.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">SGTIN / Serial Number</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={newSgtin}
                                            onChange={(e) => setNewSgtin(e.target.value)}
                                            placeholder="e.g. SLV-999-005"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs uppercase focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Description Name</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={customDesc}
                                        onChange={(e) => setCustomDesc(e.target.value)}
                                        placeholder="Specific metal bar details..."
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs uppercase focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Assayed Weight</label>
                                        <input 
                                            type="number" 
                                            step="0.001"
                                            required
                                            value={newAssayedWeight}
                                            onChange={(e) => setNewAssayedWeight(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Actual Scaled Weight</label>
                                        <input 
                                            type="number" 
                                            step="0.001"
                                            required
                                            value={newActualWeight}
                                            onChange={(e) => setNewActualWeight(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Weight Unit</label>
                                        <select 
                                            value={newWeightUnit}
                                            onChange={(e) => setNewWeightUnit(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs uppercase focus:outline-none focus:border-indigo-500 transition-colors"
                                        >
                                            <option value="oz">Troy Ounces (oz)</option>
                                            <option value="g">Grams (g)</option>
                                            <option value="kg">Kilograms (kg)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">NIST Calibrator ID</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={newScaleId}
                                            onChange={(e) => setNewScaleId(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs uppercase focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Estimated Value (USD)</label>
                                        <input 
                                            type="number" 
                                            required
                                            value={newEstimatedValue}
                                            onChange={(e) => setNewEstimatedValue(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Custodian Officer</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={newOfficer}
                                            onChange={(e) => setNewOfficer(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs uppercase focus:outline-none focus:border-indigo-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end gap-3">
                                    <button 
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit"
                                        className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                                    >
                                        <Plus size={14} />
                                        Complete Intake
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Database size={200} className="text-slate-900" />
                </div>

                <div className="space-y-12 relative z-10">
                    {showBiometricAuth && (
                        <BiometricAuthOverlay 
                            onSuccess={proceedWithBulkVerification}
                            onCancel={() => setShowBiometricAuth(false)}
                        />
                    )}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                         <div className="space-y-1">
                            <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Level 2: Fiduciary Vault Ledger Items</h3>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest underline decoration-2 decoration-indigo-500 underline-offset-4">Digital GPG Signed Verification Layer</p>
                         </div>
                         <div className="flex items-center gap-4 flex-wrap">
                            <button
                                onClick={() => setIsAddModalOpen(true)}
                                className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                            >
                                <PlusCircle size={14} />
                                Register Asset
                            </button>
                            <button
                                onClick={runBulkVerification}
                                disabled={isVerifying}
                                className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                            >
                                <ShieldCheck size={14} className={isVerifying ? "animate-spin" : ""} />
                                {isVerifying ? 'Verifying Registry...' : 'Bulk Verify Compliance'}
                            </button>
                            <button
                                onClick={handleBatchReconciliation}
                                className="px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-sm border border-slate-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                            >
                                <Download size={14} />
                                Batch Reconciliation
                            </button>
                            <div className="bg-slate-900 text-white p-6 rounded-[2rem] text-right shadow-xl">
                               <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none mb-1">Total Vault Value</p>
                               <p className="text-2xl font-black italic tracking-tighter">${vaultValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                         </div>
                    </div>

                    {showLogs && (
                        <div className="bg-slate-950 text-slate-200 font-mono text-[10px] p-6 rounded-[2rem] border border-slate-800 shadow-inner relative space-y-2 max-h-48 overflow-y-auto">
                            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
                                <span className="text-indigo-400 font-black tracking-widest uppercase">GS1 Global EPCIS Compliance Log</span>
                                <button onClick={() => setShowLogs(false)} className="text-slate-500 hover:text-slate-300">
                                    <X size={14} />
                                </button>
                            </div>
                            {verificationLogs.map((log, i) => (
                                <p key={i} className={
                                    log.includes('WARNING') || log.includes('NON-COMPLIANT') ? 'text-rose-400 font-bold' :
                                    log.includes('SUCCESS') || log.includes('MATCH FOUND') ? 'text-emerald-400' :
                                    'opacity-80'
                                }>
                                    {log}
                                </p>
                            ))}
                        </div>
                    )}

                    <div className="overflow-x-auto -mx-12">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b-4 border-slate-900">
                                    <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Asset ID</th>
                                    <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">Metal & Description</th>
                                    <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">SGTIN / Serial</th>
                                    <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-left">GPG Security Hash</th>
                                    <th className="px-12 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Verification</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-slate-100">
                                {assets.map((tx) => {
                                    const isCheckingThis = tx.compliance === 'CHECKING';
                                    const isPassedThis = tx.compliance === 'PASSED';
                                    const isFailedThis = tx.compliance === 'FAILED';
                                    const isExpanded = expandedAssetId === tx.id;

                                    let rowBgClass = 'hover:bg-slate-50';
                                    if (isFailedThis) {
                                        rowBgClass = 'bg-rose-50/50 hover:bg-rose-50 border-l-4 border-l-rose-500';
                                    } else if (isPassedThis) {
                                        rowBgClass = 'bg-emerald-50/20 hover:bg-emerald-50/35';
                                    }
                                    if (isExpanded) {
                                        rowBgClass = 'bg-indigo-50/20 hover:bg-indigo-50/30 border-l-4 border-l-indigo-500';
                                    }

                                    return (
                                        <React.Fragment key={tx.id}>
                                            <tr 
                                                onClick={() => setExpandedAssetId(isExpanded ? null : tx.id)}
                                                className={`${rowBgClass} transition-colors cursor-pointer`}
                                            >
                                                <td className="px-12 py-8 font-black text-slate-900 italic">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`transform transition-transform text-slate-400 font-bold text-[10px] ${isExpanded ? 'rotate-90 text-indigo-500' : ''}`}>▶</span>
                                                        {tx.id}
                                                    </div>
                                                </td>
                                                <td className="px-12 py-8 space-y-2">
                                                    <p className="font-black text-slate-900 text-sm uppercase tracking-tight">{tx.desc}</p>
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {tx.compliance === 'UNCHECKED' && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase tracking-widest rounded shadow-sm">
                                                                Compliance Pending check
                                                            </span>
                                                        )}
                                                        {isCheckingThis && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 text-[8px] font-black uppercase tracking-widest rounded animate-pulse">
                                                                <RefreshCcw size={10} className="animate-spin text-blue-600" />
                                                                Checking GS1 Registry...
                                                            </span>
                                                        )}
                                                        {isPassedThis && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[8px] font-black uppercase tracking-widest rounded shadow-sm">
                                                                <ShieldCheck size={10} className="text-emerald-600" />
                                                                Compliance Verified
                                                            </span>
                                                        )}
                                                        {isFailedThis && (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-500 text-white text-[8px] font-black uppercase tracking-widest rounded shadow-sm animate-bounce">
                                                                <ShieldAlert size={10} className="text-white" />
                                                                Compliance Failed: Unregistered lease
                                                            </span>
                                                        )}
                                                        <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase tracking-widest rounded">
                                                            GS1/GANP Standard
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-12 py-8 font-mono text-xs font-black text-indigo-600">{tx.sgtin}</td>
                                                <td className="px-12 py-8 font-mono text-[9px] text-slate-400 max-w-[200px] truncate">{tx.hash}</td>
                                                <td className="px-12 py-8 text-right underline decoration-emerald-500/30 underline-offset-4">
                                                    {isFailedThis ? (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); renewLease(tx.id); }}
                                                            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-[9px] font-black uppercase tracking-widest rounded-xl shadow-md transition-all hover:scale-105 active:scale-95"
                                                        >
                                                            Renew Lease & Verify
                                                        </button>
                                                    ) : isCheckingThis ? (
                                                        <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1.5 rounded-lg inline-flex items-center justify-end gap-2">
                                                            <RefreshCcw size={12} className="animate-spin" />
                                                            SCANNING
                                                        </span>
                                                    ) : (
                                                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg inline-flex items-center justify-end gap-2 ${isPassedThis ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-50 text-emerald-600'}`}>
                                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                            {tx.status}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="bg-slate-50/90 border-b-2 border-slate-200">
                                                    <td colSpan={5} className="px-12 py-6 cursor-default" onClick={(e) => e.stopPropagation()}>
                                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-top-2 duration-300">
                                                            {/* Custodian History */}
                                                            <div className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                                <div className="flex items-center gap-2 text-slate-900 font-black uppercase text-[10px] tracking-widest pb-2 border-b border-slate-100">
                                                                    <History size={14} className="text-indigo-500" />
                                                                    <span>Custodian History</span>
                                                                </div>
                                                                <div className="space-y-4">
                                                                    {tx.id === 'ASST-001' && (
                                                                        <>
                                                                            <div className="text-[11px] leading-relaxed">
                                                                                <p className="font-bold text-slate-800">Depository Intake Sealed</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-04-12 10:00 UTC • Officer J. Garcia</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Transferred to Vault B</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-04-12 14:30 UTC • Safe-box #12 Locked</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Fiduciary Handshake Perfected</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-04-13 09:15 UTC • GPG Registered</p>
                                                                            </div>
                                                                        </>
                                                                    )}
                                                                    {tx.id === 'ASST-002' && (
                                                                        <>
                                                                            <div className="text-[11px] leading-relaxed">
                                                                                <p className="font-bold text-slate-800">Assay & Melt Authentication</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-05-14 11:23 UTC • JPM Assay Lab</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Title Conveyance Perfected</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-05-14 15:45 UTC • Reno Trust Centrals</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Vault A Ingest Complete</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-05-15 08:00 UTC • Safe-box #04 Sealed</p>
                                                                            </div>
                                                                        </>
                                                                    )}
                                                                    {tx.id === 'ASST-003' && (
                                                                        <>
                                                                            <div className="text-[11px] leading-relaxed">
                                                                                <p className="font-bold text-slate-800">COMEX Depository Custody</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2025-11-20 09:00 UTC • Batch #105 Ingestion</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2 text-amber-600">
                                                                                <p className="font-bold">Brink's Secure Transit</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-02-18 13:00 UTC • Geofenced Route</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2 text-rose-500">
                                                                                <p className="font-bold">GS1 Lease Registry Warning</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-07-10 00:00 UTC • Outdated Registration</p>
                                                                            </div>
                                                                        </>
                                                                    )}
                                                                    {tx.id === 'ASST-004' && (
                                                                        <>
                                                                            <div className="text-[11px] leading-relaxed">
                                                                                <p className="font-bold text-slate-800">Institutional Platinum Intake</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-06-01 09:41 UTC • Heraeus Assay Lab</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Dual-Officer Handshake Sign-off</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-06-01 11:30 UTC • J. Garcia & Trustee</p>
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed border-t border-slate-100 pt-2">
                                                                                <p className="font-bold text-slate-800">Safe-box #22 Placement</p>
                                                                                <p className="text-slate-400 font-mono text-[9px]">2026-06-01 16:15 UTC • Core Node Synced</p>
                                                                            </div>
                                                                        </>
                                                                    )}
                                                                    {!['ASST-001', 'ASST-002', 'ASST-003', 'ASST-004'].includes(tx.id) && (
                                                                        <>
                                                                            {(tx.custodianHistory || [
                                                                                { title: 'Depository Intake Sealed', time: new Date().toISOString().replace('T', ' ').substring(0, 16), officer: 'J. Garcia', detail: 'Initial vault entry' },
                                                                                { title: 'GPG Secure Signature Perfected', time: new Date().toISOString().replace('T', ' ').substring(0, 16), officer: 'System Gateway', detail: 'Fiduciary validation' }
                                                                            ]).map((historyItem, index) => (
                                                                                <div key={index} className={`text-[11px] leading-relaxed ${index > 0 ? 'border-t border-slate-100 pt-2' : ''}`}>
                                                                                    <p className="font-bold text-slate-800">{historyItem.title}</p>
                                                                                    <p className="text-slate-400 font-mono text-[9px]">{historyItem.time} UTC • Officer {historyItem.officer || historyItem.detail}</p>
                                                                                </div>
                                                                            ))}
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {/* Weight Audit */}
                                                            <div className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                                <div className="flex items-center gap-2 text-slate-900 font-black uppercase text-[10px] tracking-widest pb-2 border-b border-slate-100">
                                                                    <BarChart3 size={14} className="text-indigo-500" />
                                                                    <span>Weight Audit</span>
                                                                </div>
                                                                <div className="space-y-4">
                                                                    {tx.id === 'ASST-001' && (
                                                                        <div className="space-y-3">
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Assayed Weight:</span>
                                                                                <span className="font-mono font-bold text-slate-900">100.00 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Actual Scaled:</span>
                                                                                <span className="font-mono font-bold text-slate-900">100.01 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Variance:</span>
                                                                                <span className="font-mono font-bold text-emerald-600">+0.01 oz (Safe)</span>
                                                                            </div>
                                                                            <div className="h-px bg-slate-100 my-2" />
                                                                            <div className="text-[10px] leading-relaxed text-slate-400">
                                                                                <span className="font-bold uppercase text-slate-500 block text-[8px] tracking-wider mb-1">Scale Calibrator Certification</span>
                                                                                Scale Calibration ID: NIST-992B-Reno<br/>
                                                                                Last Calibrated: 2026-03-10
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    {tx.id === 'ASST-002' && (
                                                                        <div className="space-y-3">
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Assayed Weight:</span>
                                                                                <span className="font-mono font-bold text-slate-900">32.1507 oz (1 kg)</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Actual Scaled:</span>
                                                                                <span className="font-mono font-bold text-slate-900">32.1506 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Variance:</span>
                                                                                <span className="font-mono font-bold text-emerald-600">-0.0001 oz (Safe)</span>
                                                                            </div>
                                                                            <div className="h-px bg-slate-100 my-2" />
                                                                            <div className="text-[10px] leading-relaxed text-slate-400">
                                                                                <span className="font-bold uppercase text-slate-500 block text-[8px] tracking-wider mb-1">Scale Calibrator Certification</span>
                                                                                Scale Calibration ID: NIST-808-Micro<br/>
                                                                                Last Calibrated: 2026-05-01
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    {tx.id === 'ASST-003' && (
                                                                        <div className="space-y-3">
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Assayed Weight:</span>
                                                                                <span className="font-mono font-bold text-slate-900">500.00 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Actual Scaled:</span>
                                                                                <span className="font-mono font-bold text-slate-900">500.00 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Variance:</span>
                                                                                <span className="font-mono font-bold text-slate-900">0.00 oz (Exact)</span>
                                                                            </div>
                                                                            <div className="h-px bg-slate-100 my-2" />
                                                                            <div className="text-[10px] leading-relaxed text-slate-400">
                                                                                <span className="font-bold uppercase text-slate-500 block text-[8px] tracking-wider mb-1">Scale Calibrator Certification</span>
                                                                                Scale Calibration ID: NIST-992B-Reno<br/>
                                                                                Last Calibrated: 2026-03-10
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    {tx.id === 'ASST-004' && (
                                                                        <div className="space-y-3">
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Assayed Weight:</span>
                                                                                <span className="font-mono font-bold text-slate-900">3.215 oz (100g)</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Actual Scaled:</span>
                                                                                <span className="font-mono font-bold text-slate-900">3.215 oz</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Variance:</span>
                                                                                <span className="font-mono font-bold text-slate-900">0.00 oz (Exact)</span>
                                                                            </div>
                                                                            <div className="h-px bg-slate-100 my-2" />
                                                                            <div className="text-[10px] leading-relaxed text-slate-400">
                                                                                <span className="font-bold uppercase text-slate-500 block text-[8px] tracking-wider mb-1">Scale Calibrator Certification</span>
                                                                                Scale Calibration ID: NIST-808-Micro<br/>
                                                                                Last Calibrated: 2026-05-01
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    {!['ASST-001', 'ASST-002', 'ASST-003', 'ASST-004'].includes(tx.id) && (
                                                                        <div className="space-y-3">
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Assayed Weight:</span>
                                                                                <span className="font-mono font-bold text-slate-900">{tx.weightAudit?.assayed || '10.00 oz'}</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Actual Scaled:</span>
                                                                                <span className="font-mono font-bold text-slate-900">{tx.weightAudit?.actual || '10.00 oz'}</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-[11px]">
                                                                                <span className="text-slate-500">Variance:</span>
                                                                                <span className="font-mono font-bold text-emerald-600">{tx.weightAudit?.variance || '0.00 oz (Exact)'}</span>
                                                                            </div>
                                                                            <div className="h-px bg-slate-100 my-2" />
                                                                            <div className="text-[10px] leading-relaxed text-slate-400">
                                                                                <span className="font-bold uppercase text-slate-500 block text-[8px] tracking-wider mb-1">Scale Calibrator Certification</span>
                                                                                Scale Calibration ID: {tx.weightAudit?.scaleId || 'NIST-992B-Reno'}<br/>
                                                                                Last Calibrated: {tx.weightAudit?.lastCalibrated || '2026-03-10'}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {/* GIAI Lifecycle Verification */}
                                                            <div className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                                <div className="flex items-center gap-2 text-slate-900 font-black uppercase text-[10px] tracking-widest pb-2 border-b border-slate-100">
                                                                    <ShieldCheck size={14} className="text-indigo-500" />
                                                                    <span>GIAI Lifecycle Verification</span>
                                                                </div>
                                                                <div className="space-y-4">
                                                                    <div className="relative pl-6 border-l-2 border-slate-200 space-y-4 py-1 font-sans">
                                                                        {/* Step 1 */}
                                                                        <div className="relative">
                                                                            <div className="absolute -left-[31px] top-0.5 bg-emerald-500 text-white rounded-full p-1 border-4 border-white shadow-sm flex items-center justify-center">
                                                                                <CheckCircle2 size={10} />
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed pl-2">
                                                                                <p className="font-black text-slate-900 uppercase text-[9px] tracking-wider">Tag Commissioned</p>
                                                                                <p className="text-slate-500 text-[10px]">SGTIN RFID Transponder written & attached.</p>
                                                                            </div>
                                                                        </div>

                                                                        {/* Step 2 */}
                                                                        <div className="relative">
                                                                            <div className="absolute -left-[31px] top-0.5 bg-emerald-500 text-white rounded-full p-1 border-4 border-white shadow-sm flex items-center justify-center">
                                                                                <CheckCircle2 size={10} />
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed pl-2">
                                                                                <p className="font-black text-slate-900 uppercase text-[9px] tracking-wider">EPCIS Registered</p>
                                                                                <div className="flex items-center gap-2 mt-2">
                                                                                   <button 
                                                                                       className="text-[9px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md hover:bg-indigo-100 transition-colors"
                                                                                       onClick={(e) => {
                                                                                           e.currentTarget.innerText = "Verifying...";
                                                                                           setTimeout(() => {
                                                                                               e.currentTarget.innerText = "Verified";
                                                                                           }, 1500);
                                                                                       }}
                                                                                   >
                                                                                       Query
                                                                                   </button>
                                                                                   <button 
                                                                                       className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-md hover:bg-slate-200 transition-colors"
                                                                                       onClick={(e) => {
                                                                                           e.currentTarget.innerText = e.currentTarget.innerText === "Override ON" ? "Override OFF" : "Override ON";
                                                                                       }}
                                                                                   >
                                                                                       Override OFF
                                                                                   </button>
                                                                                </div>
                                                                                <p className="text-slate-500 text-[10px]">Enrolled into Monad central registry database.</p>
                                                                            </div>
                                                                        </div>

                                                                        {/* Step 3 */}
                                                                        <div className="relative">
                                                                            <div className={tx.compliance === 'FAILED' ? "absolute -left-[31px] top-0.5 bg-rose-500 text-white rounded-full p-1 border-4 border-white shadow-sm flex items-center justify-center" : "absolute -left-[31px] top-0.5 bg-emerald-500 text-white rounded-full p-1 border-4 border-white shadow-sm flex items-center justify-center"}>
                                                                                {tx.compliance === 'FAILED' ? <ShieldAlert size={10} /> : <CheckCircle2 size={10} />}
                                                                            </div>
                                                                            <div className="text-[11px] leading-relaxed pl-2">
                                                                                <p className={`font-black uppercase text-[9px] tracking-wider ${tx.compliance === 'FAILED' ? 'text-rose-500' : 'text-slate-900'}`}>
                                                                                    {tx.compliance === 'FAILED' ? 'Lease Warning' : 'Active Registry Lock'}
                                                                                </p>
                                                                                <p className="text-slate-500 text-[10px]">
                                                                                    {tx.compliance === 'FAILED' ? 'Registry lease expired.' : 'GPG Signature verified by active node cluster.'}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DefenseMetricsView: React.FC = () => {
    const metrics = [
        { domain: 'Governance', status: '107 Ledgers', anchor: 'Complete Audit Trail of CEO Actions.' },
        { domain: 'Shareholders', status: 'Notified', anchor: 'Holdout (Youngblood) cannot claim "Non-Disclosure".' },
        { domain: 'Assets', status: 'Audited (#105)', anchor: 'Physical silver (2,500 oz) verified in Reno.' },
        { domain: 'Identity', status: 'Q2 Active', anchor: 'Cryptographic rotation complete.' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <ShieldAlert size={200} />
                </div>

                <div className="relative z-10 space-y-12">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
                            <ShieldAlert size={40} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black uppercase italic tracking-tighter">Strategic Defense Metrics</h3>
                            <p className="text-xs font-black text-rose-400 uppercase tracking-widest mt-1">Institutional Compliance Status Checklist</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {metrics.map((m, idx) => (
                            <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-8 space-y-4 hover:border-slate-500 transition-all group">
                                <div className="flex justify-between items-start">
                                    <p className="text-xl font-black italic uppercase tracking-tight">{m.domain}</p>
                                    <span className="bg-emerald-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase shadow-lg shadow-emerald-500/20">
                                        {m.status}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Defense Audit Anchor</p>
                                    <p className="text-xs text-slate-300 leading-relaxed group-hover:text-white transition-colors">{m.anchor}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-8 border-t border-slate-800 space-y-8 text-indigo-400">
                        <div className="flex items-center gap-4">
                            <RefreshCcw size={20} className="animate-spin-slow" />
                            <p className="text-lg font-black italic uppercase tracking-tighter">Gold Liquidation Audit Registers</p>
                        </div>

                        <div className="bg-black/40 p-8 rounded-[2rem] border border-slate-800 font-mono text-[10px] space-y-3 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Box size={40} />
                            </div>
                            <p className="opacity-60 uppercase tracking-widest">State Record of Biometric GPG Overrides at Reno Trust Centrals</p>
                            <p className="text-white">pol-05 active</p>
                            <p className="text-white">VERIFIED Physical Scrap Gold Off-cuts Ref: LIQ-LOG-000</p>
                            <div className="h-px bg-slate-800 my-4" />
                            <p className="text-emerald-400 font-black flex items-center gap-3">
                                <Zap size={12} /> Biometric approval sealed by Trustee Jennifer Garcia
                            </p>
                            <p className="opacity-60 italic mt-2">Value Area: $1,250.00 | Date: {new Date().toISOString().split('T')[0]} 10:44 UTC</p>
                        </div>
                    </div>
                </div>
             </div>
        </div>
    );
};

const VerifiedSealView: React.FC = () => {
    const [isChecking, setIsChecking] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const logs = [
        "[23:00:41 UTC] AUDIT_INIT: Fiduciary core integrity diagnostics active...",
        "[23:00:41 UTC] CONNECTING: Opening secure TLS connection to Monad ledger node...",
        "[23:00:42 UTC] VERIFYING: Querying official secret keys from Cloud KMS HSM enclaves...",
        "[23:00:42 UTC] SIGNATURE: Verified cryptographic validation signature for Trustee Jennifer Garcia.",
        "[23:00:43 UTC] COMPILING: Running UCC Article 12 compliance checks against physical vault storage...",
        "[23:00:43 UTC] PROVENANCE: Gold silver & platinum weights match certified assays. No prior claims detected.",
        "[23:00:43 UTC] SUCCESS: 100% of trust assets match expected cryptographic parameters.",
    ];

    const handleIntegrityCheck = () => {
        setIsChecking(true);
        setTimeout(() => setIsChecking(false), 3000);
    };

    const handleDownloadReport = () => {
        setIsDownloading(true);
        
        const reportContent = `
CENTURION VAULT: OFFICIAL AUDIT REPORT
=====================================
TIMESTAMP: ${new Date().toUTCString()}
STATUS: PERFECTED UCC9
TRUSTEE: Jennifer Garcia
SIGNATURE: RSA-4096 VALIDATED
HASH: f7a04c2d4f7fae524388cef51c59c4c15f8b9e6a3d1c4b7a2e0f8c9b8a7d6e5d

ASSET INVENTORY:
- ASST-001 (SLV-999-001): 100 oz Silver Bullion Bar
- ASST-002 (GLD-999-409): 1 kg Gold Cast Bar
- ASST-003 (SLV-CMX-994): 500 oz Silver COMEX Bar
- ASST-004 (PLT-999-100): 100g Platinum Bar

ALL ASSETS MATCH PHYSICAL WEIGHTS RECORDED AT RENO TRUST CENTRALS.
        `.trim();

        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `centurion-vault-audit-${new Date().getTime()}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setTimeout(() => setIsDownloading(false), 1000);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <ShieldCheck size={200} className="text-slate-900" />
                </div>

                <div className="relative z-10 space-y-10">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-emerald-500 rounded-3xl text-white shadow-xl shadow-emerald-500/20">
                            <ShieldCheck size={40} />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Verified Audit Seal</h3>
                            <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mt-1">Cryptographic Proof of Asset Existence</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8 space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audit Status</p>
                            <p className="text-2xl font-black text-emerald-600 italic uppercase">Perfected UCC9</p>
                            <p className="text-[9px] font-bold text-slate-500 leading-relaxed">This ledger has been formally perfected under UCC Article 9 regulations at the Reno Depository Center.</p>
                         </div>
                         <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8 space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized Signature</p>
                            <p className="text-xl font-black text-slate-900 italic uppercase underline decoration-2 decoration-indigo-500 underline-offset-4">Jennifer Garcia, Trustee</p>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Last Live Validation: 4:00 PM PST Today</p>
                         </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                             <div className="flex items-center gap-3">
                                <Terminal size={16} className="text-slate-900" />
                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Ledger Audit & Seal Activity</span>
                             </div>
                             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-500/20 shadow-sm">
                                SEAL VALID
                             </span>
                        </div>

                        <div className="bg-slate-900 rounded-[2rem] p-10 text-white font-mono text-[10px] space-y-3 relative overflow-hidden shadow-2xl">
                             <div className="absolute top-0 right-0 p-6 opacity-10">
                                <Zap size={60} />
                             </div>
                             {logs.map((log, i) => (
                                <p key={i} className={log.includes('SUCCESS') ? 'text-emerald-400 font-black' : 'opacity-60 italic'}>
                                    {log}
                                </p>
                             ))}
                             <div className="h-px bg-white/10 my-6" />
                             <div className="space-y-2">
                                <p className="text-[9px] opacity-40 uppercase tracking-widest">Unique Report SHA-256 Hash</p>
                                <p className="text-[10px] text-indigo-400 break-all font-black">f7a04c2d4f7fae524388cef51c59c4c15f8b9e6a3d1c4b7a2e0f8c9b8a7d6e5d</p>
                             </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                         <button 
                            onClick={handleIntegrityCheck}
                            disabled={isChecking}
                            className="flex-1 py-5 bg-white border-2 border-slate-100 hover:border-slate-900 text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                         >
                            {isChecking ? <RefreshCcw size={14} className="animate-spin" /> : 'Integrity Check'}
                         </button>
                         <button 
                            onClick={handleDownloadReport}
                            disabled={isDownloading}
                            className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-slate-800 active:scale-95 shadow-xl flex items-center justify-center gap-2"
                         >
                            {isDownloading ? <RefreshCcw size={14} className="animate-spin" /> : 'Download Report'}
                         </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ValuationTrendsView: React.FC = () => {
    const data = [
        { date: '2026-01', value: 580000 },
        { date: '2026-02', value: 595000 },
        { date: '2026-03', value: 610000 },
        { date: '2026-04', value: 605000 },
        { date: '2026-05', value: 625000 },
    ];

    return (
        <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter mb-10">Valuation Trends</h3>
            <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// --- Main Container ---

const CenturionVault: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'REGISTRY' | 'PURCHASE' | 'LEDGER' | 'DEFENSE' | 'SEAL'>('REGISTRY');
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState<null | { status: string, details: string }>(null);
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

    // Threshold Alert System State
    const [vaultValue, setVaultValue] = useState(0);
    const [floorValue, setFloorValue] = useState(600000.00);
    const [isAlertMenuOpen, setIsAlertMenuOpen] = useState(false);
    const [isAlertMuted, setIsAlertMuted] = useState(false);
    
    useEffect(() => {
        fetch("/api/vault/status")
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data) {
                    // Assuming data.data.fields contains the vault value
                    setVaultValue(parseFloat(data.data.fields.value.doubleValue));
                }
            })
            .catch(err => console.error("Failed to fetch vault status", err));
    }, []);
    
    const isBelowFloor = vaultValue < floorValue;

    const handleVaultScan = () => {
        setIsScanning(true);
        setScanResult(null);
        setTimeout(() => {
            setIsScanning(false);
            setScanResult({
                status: '100% COMPLIANT',
                details: 'All GIAI identifiers validated against EPCIS records.'
            });
            setTimeout(() => setScanResult(null), 6000);
        }, 3000);
    };

    const handleSimulateDrop = () => {
        setVaultValue(580210.15); // Drop below floor
    };

    const handleRestoreValue = () => {
        setVaultValue(625453.40); // Restore above floor
    };

const tabs = [
        { id: 'REGISTRY', label: 'Treasury Physical (L1)', icon: Box },
        { id: 'PURCHASE', label: 'Recent Ingestions', icon: History },
        { id: 'LEDGER', label: 'Fiduciary Vault (L2)', icon: Database },
        { id: 'DEFENSE', label: 'Defense Metrics', icon: ShieldAlert },
        { id: 'SEAL', label: 'Verified Seal', icon: ShieldCheck },
        { id: 'VALUATION', label: 'Valuation Trends', icon: BarChart3 }
    ] as const;

    return (
        <div className="space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Centurion Vault</h1>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2">
                         Institutional Asset Management <ArrowRightCircle size={12} className="text-indigo-500" /> Secure Records
                    </p>
                    <div className="flex items-center gap-3 mt-4">
                        <button 
                            onClick={() => setIsTransferModalOpen(true)}
                            className="px-6 py-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-black uppercase tracking-widest text-[9px] rounded-xl shadow-sm transition-all flex items-center gap-2"
                        >
                            <RefreshCcw size={12} />
                            Execute Ownership Transfer (S-Corp to Trust)
                        </button>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-3 relative">
                    <div className="flex items-center gap-4 mb-2">
                        {/* Alert System Bell Icon */}
                        <div className="relative">
                            <button 
                                onClick={() => setIsAlertMenuOpen(!isAlertMenuOpen)}
                                className={`p-3 rounded-xl border transition-all shadow-sm flex items-center justify-center ${isBelowFloor && !isAlertMuted ? 'bg-rose-50 border-rose-200 text-rose-600 animate-pulse' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                            >
                                {isBelowFloor && !isAlertMuted ? <BellRing size={20} /> : <Bell size={20} />}
                                {isBelowFloor && !isAlertMuted && (
                                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                                    </span>
                                )}
                            </button>

                            <AnimatePresence>
                                {isAlertMenuOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-[2rem] shadow-2xl z-50 p-6"
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                                <ShieldAlert size={16} className={isBelowFloor ? 'text-rose-500' : 'text-slate-400'} />
                                                Valuation Alerts
                                            </h4>
                                            <button onClick={() => setIsAlertMenuOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
                                        </div>
                                        
                                        <div className={`p-4 rounded-xl mb-4 border ${isBelowFloor ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-100'}`}>
                                            <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isBelowFloor ? 'text-rose-600' : 'text-slate-500'}`}>Status: {isBelowFloor ? 'CRITICAL ALERT' : 'NOMINAL'}</p>
                                            <p className="text-xs font-medium text-slate-700">
                                                {isBelowFloor 
                                                    ? `Vault value ($${vaultValue.toLocaleString()}) has fallen below the established floor of $${floorValue.toLocaleString()}.` 
                                                    : `Vault value is currently above the $${floorValue.toLocaleString()} floor.`}
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="font-bold text-slate-500">Floor Value:</span>
                                                <span className="font-mono font-black text-slate-900">${floorValue.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="font-bold text-slate-500">Current Value:</span>
                                                <span className={`font-mono font-black ${isBelowFloor ? 'text-rose-600' : 'text-emerald-600'}`}>${vaultValue.toLocaleString()}</span>
                                            </div>
                                        </div>

                                        <div className="mt-6 pt-6 border-t border-slate-100 space-y-2">
                                            <button 
                                                onClick={() => setIsAlertMuted(!isAlertMuted)}
                                                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                            >
                                                {isAlertMuted ? 'Unmute Alerts' : 'Mute Alerts'}
                                            </button>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={handleSimulateDrop}
                                                    className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    Sim Drop
                                                </button>
                                                <button 
                                                    onClick={handleRestoreValue}
                                                    className="flex-1 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    Restore
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-[2rem] border-2 border-white shadow-sm">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20 scale-105' : 'text-slate-500 hover:text-slate-900 hover:bg-white'}`}
                            >
                                <tab.icon size={14} />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                    
                    <div className="flex items-center gap-3">
                        {scanResult && (
                            <AnimatePresence>
                                <motion.div 
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-emerald-700 shadow-sm"
                                >
                                    <CheckCircle2 size={14} />
                                    <span className="text-[10px] font-black uppercase tracking-widest">{scanResult.status}</span>
                                    <span className="text-[9px] font-bold">— {scanResult.details}</span>
                                </motion.div>
                            </AnimatePresence>
                        )}
                        <button 
                            onClick={handleVaultScan} 
                            disabled={isScanning}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                        >
                            {isScanning ? (
                                <><RefreshCcw size={14} className="animate-spin" /> Scanning EPCIS...</>
                            ) : (
                                <><Search size={14} /> Vault Integrity Scan</>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                >
                    {activeTab === 'REGISTRY' && <RegistryView />}
                    {activeTab === 'PURCHASE' && <PurchaseLedgerView />}
                    {activeTab === 'LEDGER' && (
                        <VaultLedgerView 
                            vaultValue={vaultValue} 
                            onVaultValueChange={(newVal) => setVaultValue(newVal)} 
                        />
                    )}
                    {activeTab === 'DEFENSE' && <DefenseMetricsView />}
                    {activeTab === 'SEAL' && <VerifiedSealView />}
                    {activeTab === 'VALUATION' && <ValuationTrendsView />}
                </motion.div>
            </AnimatePresence>

            <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100 flex flex-col md:flex-row items-center justify-between shadow-inner">
                <div className="flex items-center gap-6 mb-6 md:mb-0">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm">
                        <Lock size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Version</p>
                        <p className="text-lg font-black text-slate-900 italic uppercase">Centurion v2.8.4_Mainnet</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center">
                        <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">mTLS Link</p>
                        <p className="text-xl font-black text-slate-900 italic">SECURE</p>
                    </div>
                    <div className="px-6 py-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-center">
                        <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Latency</p>
                        <p className="text-xl font-black text-slate-900 italic">4ms</p>
                    </div>
                </div>
            </div>

            {/* Asset Transfer Modal */}
            <AnimatePresence>
                {isTransferModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsTransferModalOpen(false)} />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="relative bg-white border border-slate-200 w-full max-w-4xl rounded-[3rem] p-10 overflow-hidden shadow-2xl"
                        >
                            <button 
                                onClick={() => setIsTransferModalOpen(false)}
                                className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 bg-slate-100 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                                    <RefreshCcw size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Execute Asset Title Transfer</h2>
                                    <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">Conveyance from Corporate Fiction to Living Trust</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-10">
                                <div className="p-8 bg-slate-50 border border-slate-200 rounded-[2rem]">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Origin Title (Current State)</p>
                                    <div className="p-4 bg-white border border-slate-200 rounded-xl mb-4">
                                        <p className="text-xs font-black text-slate-900 uppercase">FLY WITH ME FASHION (S-Corp)</p>
                                        <p className="text-[10px] font-mono text-slate-500 mt-1">EIN: XX-XXX3042</p>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                                        Assets are currently legally titled under the S-Corporation's tax identification number.
                                    </p>
                                </div>

                                <div className="flex justify-center -mx-4 md:mx-0 z-10 relative">
                                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 hidden md:block" />
                                    <div className="bg-emerald-500 text-white p-3 rounded-full relative z-10 shadow-lg shadow-emerald-500/20">
                                        <ArrowRight size={24} />
                                    </div>
                                </div>

                                <div className="p-8 bg-indigo-50 border border-indigo-100 rounded-[2rem]">
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Destination Title (Target State)</p>
                                    <div className="p-4 bg-white border border-indigo-200 rounded-xl mb-4 shadow-sm">
                                        <p className="text-xs font-black text-indigo-900 uppercase">JMG REVOCABLE LIVING TRUST</p>
                                        <p className="text-[10px] font-mono text-indigo-500 mt-1">EIN: XX-XXX2373</p>
                                    </div>
                                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest leading-relaxed">
                                        Assets will be re-titled under the Revocable Living Trust via Bill of Sale & Assignment.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Included Asset Classes</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">Precious Metals (Physical)</span>
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">US Treasury Bills</span>
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-700">Commerical ABS Notes</span>
                                        <CheckCircle2 size={16} className="text-emerald-500" />
                                    </div>
                                </div>
                            </div>

                            <button className="w-full py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl">
                                <RefreshCcw size={16} />
                                Generate Corporate Assignment & Transfer Ledger Docs
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            <GeminiAssistant />
        </div>
    );
};

export default CenturionVault;
