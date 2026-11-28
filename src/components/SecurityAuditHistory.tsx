import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Shield, 
    Calendar, 
    Download, 
    Trash2, 
    Search, 
    Cpu, 
    Activity, 
    RefreshCcw, 
    CheckCircle2, 
    AlertTriangle, 
    Clock,
    Server,
    Database,
    Lock,
    Unlock,
    Key,
    Link as LinkIcon,
    AlertCircle,
    User,
    Eye,
    ChevronRight,
    Terminal,
    FileText,
    Settings,
    HelpCircle
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, query, orderBy, deleteDoc, doc, addDoc } from 'firebase/firestore';

// --- Types ---
interface AuditReport {
    id: string;
    timestamp: string;
    status: string;
    tcpConnections: number;
    tlsHandshakes: number;
    activeNodes: number;
    ipWhitelist: string[];
    pdfBase64: string;
}

interface Actor {
    user_id: string;
    role: string;
    ip_address: string;
    session_id: string;
}

interface TargetResource {
    type: string;
    resource_id: string;
    fields_accessed: string[];
}

interface ForensicLog {
    event_id: string;
    timestamp: string;
    actor: Actor;
    action: string;
    target_resource: TargetResource;
    disposition: string;
    previous_hash: string;
    cryptographic_signature?: string; // computed SHA-256
    isTamperedLocally?: boolean;      // marker to indicate user altered data
}

interface VaultProfile {
    tokenId: string;
    fullName: string;
    dob: string;
    ssn: string;
    ein: string;
    encryptedName: string;
    maskedSsn: string;
    maskedEin: string;
    encryptedDob: string;
}

// --- SHA-256 Helper ---
async function computeSha256(message: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const SecurityAuditHistory: React.FC = () => {
    // Tab State: 'snapshots' | 'ledger' | 'vault'
    const [activeTab, setActiveTab] = useState<'snapshots' | 'ledger' | 'vault'>('ledger');
    
    // --- State: PDF Snapshots ---
    const [reports, setReports] = useState<AuditReport[]>([]);
    const [loadingReports, setLoadingReports] = useState<boolean>(true);
    const [selectedReport, setSelectedReport] = useState<AuditReport | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

    // --- State: Forensic Ledger ---
    const [ledger, setLedger] = useState<ForensicLog[]>([]);
    const [integrityStatus, setIntegrityStatus] = useState<{
        verified: boolean;
        message: string;
        brokenIndex: number | null;
    }>({ verified: true, message: 'Ledger status: Unscanned', brokenIndex: null });
    const [isScanningLedger, setIsScanningLedger] = useState<boolean>(false);
    
    // --- State: Secure Data Vault ---
    const [vaultProfiles, setVaultProfiles] = useState<VaultProfile[]>([
        {
            tokenId: 'tkn_992a-44bc-91aa',
            fullName: 'Jennifer Marie Garcia',
            dob: '1984-11-22',
            ssn: '***-**-6789',
            ein: '**-***1234',
            encryptedName: 'U2FsdGVkX19j4H9N...7A8F32C',
            maskedSsn: '***-**-6789',
            maskedEin: '**-***1234',
            encryptedDob: 'U2FsdGVkX18m9P2X...BB3281D'
        },
        {
            tokenId: 'tkn_551d-88ff-22ba',
            fullName: 'Edward Sterling Finch',
            dob: '1976-04-15',
            ssn: '***-**-3341',
            ein: '**-***7755',
            encryptedName: 'U2FsdGVkX19x8K1M...88DD22E',
            maskedSsn: '***-**-3341',
            maskedEin: '**-***7755',
            encryptedDob: 'U2FsdGVkX19s4Z9A...FFA991B'
        }
    ]);
    const [newProfileInput, setNewProfileInput] = useState({
        fullName: '',
        dob: '',
        ssn: '',
        ein: ''
    });
    const [decryptedValues, setDecryptedValues] = useState<Record<string, { ssn: string; dob: string; name: string; ein: string }>>({});
    const [vaultEnforceIntegrity, setVaultEnforceIntegrity] = useState<boolean>(true);

    // --- Global Notifications ---
    const [toastMessage, setToastMessage] = useState<string>('');
    const [toastType, setToastType] = useState<'success' | 'error' | 'warning'>('success');

    const showToast = (msg: string, type: 'success' | 'error' | 'warning' = 'success') => {
        setToastMessage(msg);
        setToastType(type);
        setTimeout(() => setToastMessage(''), 4000);
    };

    // --- Initial Seeding & Fetching ---
    useEffect(() => {
        fetchReports();
        seedInitialLedger();
    }, []);

    // --- 1. PDF Reports Ledger Flow ---
    const fetchReports = async (showRefreshIndicator = false) => {
        if (showRefreshIndicator) {
            setIsRefreshing(true);
        } else {
            setLoadingReports(true);
        }
        try {
            const reportsCol = collection(db, 'security_audit_reports');
            const q = query(reportsCol, orderBy('timestamp', 'desc'));
            const querySnapshot = await getDocs(q);
            const fetched: AuditReport[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                fetched.push({
                    id: doc.id,
                    timestamp: data.timestamp || new Date().toISOString(),
                    status: data.status || 'UNKNOWN',
                    tcpConnections: data.tcpConnections || 0,
                    tlsHandshakes: data.tlsHandshakes || 0,
                    activeNodes: data.activeNodes || 0,
                    ipWhitelist: data.ipWhitelist || [],
                    pdfBase64: data.pdfBase64 || '',
                });
            });
            setReports(fetched);
            if (fetched.length > 0 && !selectedReport) {
                setSelectedReport(fetched[0]);
            }
        } catch (error) {
            console.error('Error fetching security audits:', error);
            try {
                handleFirestoreError(error, OperationType.LIST, 'security_audit_reports');
            } catch (err) {
                // Ignore silent errors
            }
        } finally {
            setLoadingReports(false);
            setIsRefreshing(false);
        }
    };

    const handleDownloadReport = (report: AuditReport) => {
        if (!report.pdfBase64) {
            showToast('Error: PDF document base64 content is missing.', 'error');
            return;
        }
        try {
            const link = document.createElement('a');
            link.href = report.pdfBase64;
            link.download = `security-audit-${report.id}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(`Compliance audit PDF ${report.id} successfully retrieved and downloaded.`, 'success');
        } catch (err) {
            console.error('Download failed:', err);
            showToast('Download failed due to browser environment constraint.', 'error');
        }
    };

    const handleDeleteReport = async (reportId: string, event: React.MouseEvent) => {
        event.stopPropagation();
        if (!window.confirm(`Are you sure you want to permanently delete report ${reportId}? This is a registered compliance action.`)) {
            return;
        }
        try {
            await deleteDoc(doc(db, 'security_audit_reports', reportId));
            setReports(prev => prev.filter(r => r.id !== reportId));
            if (selectedReport?.id === reportId) {
                setSelectedReport(reports.find(r => r.id !== reportId) || null);
            }
            showToast(`Report ${reportId} successfully purged from compliance record.`, 'success');
        } catch (error) {
            console.error('Error deleting report:', error);
            showToast('Failed to purge report. Check Firestore security permissions.', 'error');
        }
    };

    const filteredReports = reports.filter(r => {
        const queryVal = searchQuery.toLowerCase();
        return (
            r.id.toLowerCase().includes(queryVal) ||
            r.status.toLowerCase().includes(queryVal) ||
            new Date(r.timestamp).toLocaleString().toLowerCase().includes(queryVal)
        );
    });


    // --- 2. Cryptographic Forensic Ledger Flow ---
    const seedInitialLedger = async () => {
        const initialLogs: ForensicLog[] = [
            {
                event_id: 'evt_9a8234-bc23-11a9',
                timestamp: '2026-07-11T08:15:30Z',
                actor: {
                    user_id: 'usr_881923',
                    role: 'Fiduciary_Trustee',
                    ip_address: '192.0.2.14',
                    session_id: 'sess_99a8b7'
                },
                action: 'ONBOARD_NEW_CORPORATE_PROFILE',
                target_resource: {
                    type: 'Corporate_Trust_Registry',
                    resource_id: 'corp_tkn_992a',
                    fields_accessed: ['Name', 'EIN_Masked', 'DOB_Masked']
                },
                disposition: 'SUCCESS',
                previous_hash: '0000000000000000000000000000000000000000000000000000000000000000'
            },
            {
                event_id: 'evt_77c125-99ff-441d',
                timestamp: '2026-07-11T09:22:12Z',
                actor: {
                    user_id: 'usr_881923',
                    role: 'Fiduciary_Trustee',
                    ip_address: '192.0.2.14',
                    session_id: 'sess_99a8b7'
                },
                action: 'ENCRYPTED_VAULT_KEY_ROTATION',
                target_resource: {
                    type: 'Hardware_Security_Module_Enclave',
                    resource_id: 'hsm_k7_enclave',
                    fields_accessed: ['MasterKeyRef', 'RotationVector']
                },
                disposition: 'SUCCESS',
                previous_hash: '' // to be populated
            },
            {
                event_id: 'evt_33b821-22ee-91cd',
                timestamp: '2026-07-11T10:45:00Z',
                actor: {
                    user_id: 'usr_admin_sentinel',
                    role: 'Compliance_Officer',
                    ip_address: '198.51.100.41',
                    session_id: 'sess_55cc99'
                },
                action: 'REGULATORY_COMPLIANCE_PDF_COMPILE',
                target_resource: {
                    type: 'Audit_Ledger_Export',
                    resource_id: 'docket_pdf_sec',
                    fields_accessed: ['Compliance_History_Logs', 'Network_Topology']
                },
                disposition: 'SUCCESS',
                previous_hash: '' // to be populated
            }
        ];

        // Hydrate previous hashes and compute signatures sequentially
        const hydrated: ForensicLog[] = [];
        let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
        
        for (const log of initialLogs) {
            const currentLog = { ...log, previous_hash: prevHash };
            const payloadStr = getLogPayloadString(currentLog);
            const signature = await computeSha256(payloadStr);
            currentLog.cryptographic_signature = signature;
            hydrated.push(currentLog);
            prevHash = signature;
        }

        setLedger(hydrated);
    };

    const getLogPayloadString = (log: ForensicLog): string => {
        // Build a deterministic string mapping all key values to prevent key sorting mismatches
        return JSON.stringify({
            event_id: log.event_id,
            timestamp: log.timestamp,
            actor: log.actor,
            action: log.action,
            target_resource: log.target_resource,
            disposition: log.disposition,
            previous_hash: log.previous_hash
        });
    };

    const verifyLedgerIntegrity = async (currentLedger = ledger): Promise<boolean> => {
        setIsScanningLedger(true);
        await new Promise(resolve => setTimeout(resolve, 800)); // micro delay for visual scanning effect

        let expectedPrevHash = '0000000000000000000000000000000000000000000000000000000000000000';
        let isBroken = false;
        let brokenIdx: number | null = null;

        for (let i = 0; i < currentLedger.length; i++) {
            const entry = currentLedger[i];
            
            // Check if backward link is broken
            if (entry.previous_hash !== expectedPrevHash) {
                isBroken = true;
                brokenIdx = i;
                break;
            }

            // Compute current signature to verify data hasn't been altered
            const payloadStr = getLogPayloadString(entry);
            const recomputedHash = await computeSha256(payloadStr);

            if (recomputedHash !== entry.cryptographic_signature) {
                isBroken = true;
                brokenIdx = i;
                break;
            }

            expectedPrevHash = entry.cryptographic_signature || '';
        }

        if (isBroken && brokenIdx !== null) {
            setIntegrityStatus({
                verified: false,
                message: `TAMPER DETECTED: Ledger chain broken at entry #${brokenIdx + 1} (${currentLedger[brokenIdx].event_id}). Link or internal state altered!`,
                brokenIndex: brokenIdx
            });
            setIsScanningLedger(false);
            return false;
        } else {
            setIntegrityStatus({
                verified: true,
                message: 'LEDGER INTEGRITY SECURE: Checked all block hashes sequentially. Merkle hash links match perfectly!',
                brokenIndex: null
            });
            setIsScanningLedger(false);
            return true;
        }
    };

    const handleSimulateTampering = async (index: number) => {
        const mutatedLedger = [...ledger];
        const entry = mutatedLedger[index];
        
        // Let's modify actor information or resource access to simulate malicious database manipulation
        const newActor = {
            ...entry.actor,
            role: 'Malicious_Infiltrator',
            user_id: 'usr_hacked_root'
        };

        mutatedLedger[index] = {
            ...entry,
            actor: newActor,
            isTamperedLocally: true
        };

        setLedger(mutatedLedger);
        showToast(`MALICIOUS ACTION: Tampered block data inside node #${index + 1}! Run validation scan to verify.`, 'warning');
        
        // Auto run verification to instantly show visual broken links
        setTimeout(() => verifyLedgerIntegrity(mutatedLedger), 300);
    };

    const handleRepairLedger = async () => {
        const repaired: ForensicLog[] = [];
        let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
        
        for (const log of ledger) {
            const repairedLog = { 
                ...log, 
                previous_hash: prevHash,
                isTamperedLocally: false 
            };
            const payloadStr = getLogPayloadString(repairedLog);
            const signature = await computeSha256(payloadStr);
            repairedLog.cryptographic_signature = signature;
            repaired.push(repairedLog);
            prevHash = signature;
        }

        setLedger(repaired);
        showToast('RESTORATION SUCCESS: Recalculated full hash-chain from genesis node. Chain integrity restored.', 'success');
        setTimeout(() => verifyLedgerIntegrity(repaired), 300);
    };

    const appendToLedger = async (action: string, fieldName: string, targetId: string) => {
        // Construct the new log entry
        const lastEntry = ledger[ledger.length - 1];
        const previousHash = lastEntry ? lastEntry.cryptographic_signature || '' : '0000000000000000000000000000000000000000000000000000000000000000';
        
        const newLog: ForensicLog = {
            event_id: `evt_${Math.random().toString(36).substring(2, 8)}-${Math.random().toString(36).substring(2, 6)}-${Date.now().toString().slice(-4)}`,
            timestamp: new Date().toISOString(),
            actor: {
                user_id: 'usr_998234',
                role: 'Fiduciary_Trustee',
                ip_address: '192.0.2.1',
                session_id: 'sess_abc123'
            },
            action: action,
            target_resource: {
                type: 'Tokenized_Vault_Profile',
                resource_id: targetId,
                fields_accessed: [fieldName]
            },
            disposition: 'SUCCESS',
            previous_hash: previousHash
        };

        const payloadStr = getLogPayloadString(newLog);
        const signature = await computeSha256(payloadStr);
        newLog.cryptographic_signature = signature;

        const updatedLedger = [...ledger, newLog];
        setLedger(updatedLedger);
        
        // Automatically sync to Firebase ledger collection for cross-referencing audit
        try {
            await addDoc(collection(db, 'security_audit_logs'), {
                eventId: newLog.event_id,
                timestamp: newLog.timestamp,
                actorId: newLog.actor.user_id,
                actorRole: newLog.actor.role,
                action: newLog.action,
                resourceId: newLog.target_resource.resource_id,
                fieldAccessed: fieldName,
                previousHash: newLog.previous_hash,
                signature: newLog.cryptographic_signature
            });
        } catch (e) {
            console.warn('Silent non-blocking warning: Cloud logging bypassed.', e);
        }

        // Run sequential verify on the local ledger
        verifyLedgerIntegrity(updatedLedger);
    };


    // --- 3. Zero-Trust Token Vault Flow ---
    const handleAddVaultProfile = () => {
        if (!newProfileInput.fullName || !newProfileInput.dob || !newProfileInput.ssn || !newProfileInput.ein) {
            showToast('Invalid Inputs: All identity parameters are mandatory.', 'error');
            return;
        }

        const randomizedToken = `tkn_${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(16).substring(2, 6)}`;
        
        const newProfile: VaultProfile = {
            tokenId: randomizedToken,
            fullName: newProfileInput.fullName,
            dob: newProfileInput.dob,
            ssn: newProfileInput.ssn,
            ein: newProfileInput.ein,
            encryptedName: `U2FsdGVkX19${Math.random().toString(36).substring(2, 10)}...ENC`,
            maskedSsn: `***-**-${newProfileInput.ssn.slice(-4) || '9999'}`,
            maskedEin: `**-***${newProfileInput.ein.slice(-4) || '8888'}`,
            encryptedDob: `U2FsdGVkX19${Math.random().toString(36).substring(2, 10)}...ENC`
        };

        setVaultProfiles(prev => [...prev, newProfile]);
        
        // Write to audit ledger
        appendToLedger('VAULT_PROFILE_ONBOARD', 'SSN_EIN_Identity_Tokens', randomizedToken);
        
        setNewProfileInput({ fullName: '', dob: '', ssn: '', ein: '' });
        showToast(`ONBOARD SUCCESS: Token ${randomizedToken} allocated. Clear-text values isolated.`, 'success');
    };

    const handleRequestDecryption = async (profile: VaultProfile, field: 'ssn' | 'dob' | 'fullName' | 'ein') => {
        // Zero-Trust Enforcement Check: Verify that the ledger was not tampered with!
        if (vaultEnforceIntegrity) {
            // Check local ledger integrity
            const isChainValid = await verifyLedgerIntegrity(ledger);
            if (!isChainValid) {
                showToast('VAULT RESTRICTION VIOLATION: Secure Transit Service blocked decryption because the Audit Log sink did not verify ledger write.', 'error');
                return;
            }
        }

        // Fetch real values strictly in-memory
        const currentVals = decryptedValues[profile.tokenId] || { ssn: '', dob: '', name: '', ein: '' };
        
        let targetVal = '';
        let loggedField = '';
        
        if (field === 'ssn') {
            targetVal = profile.ssn;
            loggedField = 'SSN_Last4';
            currentVals.ssn = targetVal;
        } else if (field === 'dob') {
            targetVal = profile.dob;
            loggedField = 'DOB_Full';
            currentVals.dob = targetVal;
        } else if (field === 'ein') {
            targetVal = profile.ein;
            loggedField = 'EIN';
            currentVals.ein = targetVal;
        } else {
            targetVal = profile.fullName;
            loggedField = 'Full_Name';
            currentVals.name = targetVal;
        }

        setDecryptedValues(prev => ({
            ...prev,
            [profile.tokenId]: currentVals
        }));

        // AUTOMATIC AUDIT SINK: Append decryptions immediately to ledger
        appendToLedger('DECRYPT_SENSITIVE_FIELD', loggedField, profile.tokenId);
        showToast(`DECRYPTION DETECTED: Decoded ${loggedField} in memory. Audited in ledger.`, 'success');
    };

    const clearDecryptedState = (tokenId: string) => {
        const updated = { ...decryptedValues };
        delete updated[tokenId];
        setDecryptedValues(updated);
        showToast('Cleared sensitive parameters from browser memory buffer.', 'warning');
    };


    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Top Navigation & Brand Header */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden text-white">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Shield size={240} className="text-indigo-400 animate-pulse" />
                </div>
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full font-mono border border-indigo-500/30 flex items-center gap-1.5">
                                <Shield size={10} className="text-indigo-400" />
                                Legal-Grade Forensic Engine
                            </span>
                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full font-mono border border-emerald-500/20">
                                Active SEC Rules
                            </span>
                        </div>
                        <h2 className="text-4xl font-black uppercase tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-slate-200">
                            Forensic Auditing Console
                        </h2>
                        <p className="text-slate-300 text-xs font-medium max-w-2xl leading-relaxed">
                            Securing PII and corporate identifiers (Names, Birthdays, SSNs, EINs) using cryptographic Hash Chaining and decentralized Tokenized Vault routing. Zero-Trust audit triggers guarantee compliance.
                        </p>
                    </div>

                    {/* Console Mode Selector Tabs */}
                    <div className="flex rounded-2xl bg-slate-950/60 p-1.5 border border-slate-800 self-start lg:self-center">
                        <button 
                            onClick={() => { setActiveTab('ledger'); verifyLedgerIntegrity(); }}
                            className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono transition-all flex items-center gap-2 ${activeTab === 'ledger' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            <LinkIcon size={14} />
                            Hash Chain Ledger
                        </button>
                        <button 
                            onClick={() => setActiveTab('vault')}
                            className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono transition-all flex items-center gap-2 ${activeTab === 'vault' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            <Database size={14} />
                            Decoupled Vault
                        </button>
                        <button 
                            onClick={() => setActiveTab('snapshots')}
                            className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider font-mono transition-all flex items-center gap-2 ${activeTab === 'snapshots' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400 hover:text-slate-200'}`}
                        >
                            <FileText size={14} />
                            PDF Snapshots
                        </button>
                    </div>
                </div>
            </div>

            {/* Global Flash Alerts */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className={`fixed bottom-8 right-8 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-black uppercase tracking-wider font-mono border ${
                            toastType === 'success' 
                                ? 'bg-slate-900 text-emerald-400 border-emerald-500/30' 
                                : toastType === 'warning'
                                ? 'bg-slate-900 text-amber-400 border-amber-500/30'
                                : 'bg-rose-950 text-rose-300 border-rose-500/40'
                        }`}
                    >
                        {toastType === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>


            {/* ==================== TAB: IMMUTABLE LEDGER CHAINING ==================== */}
            {activeTab === 'ledger' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    {/* Live Chain Health Header */}
                    <div className={`p-6 rounded-3xl border transition-all ${
                        integrityStatus.verified 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-700' 
                            : 'bg-rose-500/5 border-rose-500/20 text-rose-700'
                    }`}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-2xl shrink-0 ${integrityStatus.verified ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                    {integrityStatus.verified ? <Shield size={24} /> : <AlertTriangle size={24} />}
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-black uppercase tracking-tight font-mono">
                                        Ledger Chain Verification Status
                                    </h4>
                                    <p className="text-xs font-mono break-all opacity-90 leading-relaxed">
                                        {integrityStatus.message}
                                    </p>
                                </div>
                            </div>
                            
                            <div className="flex gap-2 shrink-0">
                                <button 
                                    onClick={() => verifyLedgerIntegrity()}
                                    disabled={isScanningLedger}
                                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl transition-all font-mono text-xs uppercase font-black tracking-wider flex items-center gap-2 border border-slate-800 shadow-md"
                                >
                                    <RefreshCcw size={13} className={isScanningLedger ? 'animate-spin' : ''} />
                                    {isScanningLedger ? 'Scanning...' : 'Verify Ledger Math'}
                                </button>
                                {!integrityStatus.verified && (
                                    <button 
                                        onClick={handleRepairLedger}
                                        className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all font-mono text-xs uppercase font-black tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/20"
                                    >
                                        <RefreshCcw size={13} />
                                        Repair Chaining
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Interactive Ledger Chaining Visualizer */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                        {/* Left Side: Sequence of blocks */}
                        <div className="xl:col-span-8 space-y-4">
                            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Active Ledger Chain Node Grid</h3>
                                    <span className="font-mono text-[10px] text-slate-400 uppercase font-black">
                                        {ledger.length} Block Nodes Chained
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    {ledger.map((log, idx) => {
                                        const isBlockBroken = !integrityStatus.verified && integrityStatus.brokenIndex !== null && idx >= integrityStatus.brokenIndex;
                                        
                                        return (
                                            <div key={log.event_id} className="relative">
                                                {/* Connecting Hash-chain Arrow lines */}
                                                {idx < ledger.length - 1 && (
                                                    <div className="absolute left-7 top-[72px] bottom-[-24px] w-0.5 border-l-2 border-dashed border-slate-300 z-0">
                                                        <div className="absolute bottom-1 left-[-4.5px] w-2 h-2 rounded-full bg-slate-400" />
                                                    </div>
                                                )}

                                                <div className={`p-6 rounded-2xl border transition-all z-10 relative ${
                                                    log.isTamperedLocally 
                                                        ? 'bg-amber-500/5 border-amber-400 shadow-md ring-1 ring-amber-400' 
                                                        : isBlockBroken 
                                                        ? 'bg-rose-500/5 border-rose-300 shadow-sm'
                                                        : 'bg-slate-50 border-slate-100 hover:border-slate-300'
                                                }`}>
                                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                        {/* Node marker info */}
                                                        <div className="flex items-start gap-4">
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-black ${
                                                                log.isTamperedLocally 
                                                                    ? 'bg-amber-100 text-amber-700' 
                                                                    : isBlockBroken 
                                                                    ? 'bg-rose-100 text-rose-700'
                                                                    : 'bg-indigo-50 text-indigo-700'
                                                            }`}>
                                                                {idx + 1}
                                                            </div>
                                                            <div className="space-y-1.5 min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="font-mono text-xs font-black text-slate-900 truncate">
                                                                        {log.event_id}
                                                                    </span>
                                                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest font-mono ${
                                                                        log.action.includes('DECRYPT') 
                                                                            ? 'bg-amber-100 text-amber-800' 
                                                                            : 'bg-indigo-100 text-indigo-800'
                                                                    }`}>
                                                                        {log.action}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                                                                    <span className="flex items-center gap-1">
                                                                        <User size={10} />
                                                                        {log.actor.role}
                                                                    </span>
                                                                    <span className="flex items-center gap-1">
                                                                        <Clock size={10} />
                                                                        {new Date(log.timestamp).toLocaleTimeString()}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Simulation / Tampering triggers */}
                                                        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                                                            <button 
                                                                onClick={() => handleSimulateTampering(idx)}
                                                                disabled={log.isTamperedLocally}
                                                                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-[9px] font-mono font-black uppercase tracking-wider transition-all border border-amber-200"
                                                            >
                                                                Simulate Tampering
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Cryptographic Link Panel */}
                                                    <div className="mt-4 pt-3 border-t border-slate-200/60 grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div>
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5 font-mono">Previous Block Hash Link</span>
                                                            <span className="text-[10px] font-mono font-medium text-slate-500 break-all select-all block bg-slate-100 p-1.5 rounded">
                                                                {log.previous_hash}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5 font-mono">Calculated SHA-256 Signature</span>
                                                            <span className="text-[10px] font-mono font-black text-indigo-600 break-all select-all block bg-slate-100 p-1.5 rounded">
                                                                {log.cryptographic_signature || 'UNASSIGNED'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Details metadata */}
                                                    <div className="mt-3 bg-slate-900/5 p-3 rounded-lg text-[10px] font-mono text-slate-600 space-y-1">
                                                        <div className="flex justify-between">
                                                            <span>Resource Target:</span>
                                                            <span className="font-bold text-slate-700">{log.target_resource.type} ({log.target_resource.resource_id})</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span>Fields Scanned/Audited:</span>
                                                            <span className="font-bold text-indigo-700 font-mono">{log.target_resource.fields_accessed.join(', ')}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Architectural Blueprint reference card */}
                        <div className="xl:col-span-4 space-y-6">
                            <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl text-white space-y-6">
                                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                                    <Terminal size={20} className="text-indigo-400" />
                                    <h3 className="text-md font-black uppercase tracking-tight font-mono">Compliance Rules</h3>
                                </div>

                                <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-2">
                                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono block">Immutability Protocol</span>
                                        <p>
                                            Each record chains the prior entry's SHA-256 block hash. Altering raw database records directly retrospectively immediately breaks downstream validation.
                                        </p>
                                    </div>
                                    
                                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-2">
                                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono block">Access Tracking Mandate</span>
                                        <p>
                                            Traditional logs record updates, but forensic compliance requires auditing SELECT (read) actions of PII keys. Decoding SSNs/EINs automatically sinks log events.
                                        </p>
                                    </div>

                                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-2">
                                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono block">Zero PII Storage Rule</span>
                                        <p>
                                            Plaintext SSNs, EINs, and DOBs must never exist in the transactional ledger. Store deterministic randomized token IDs or AES-256-GCM ciphertexts instead.
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500 uppercase font-black">
                                    <span>Engine: SHA-256 Node Link</span>
                                    <span>Active Status</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}


            {/* ==================== TAB: DECOUPLED DATA VAULT SIMULATOR ==================== */}
            {activeTab === 'vault' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        
                        {/* Form: Allocate New Secure Profile */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl space-y-5">
                                <div className="border-b border-slate-100 pb-4">
                                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest font-mono">Decoupled Security Entry</span>
                                    <h3 className="text-xl font-black text-slate-950 uppercase tracking-tight">Onboard Entity</h3>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider font-mono">Full Name</label>
                                        <input 
                                            type="text"
                                            placeholder="Jennifer Marie Garcia"
                                            value={newProfileInput.fullName}
                                            onChange={e => setNewProfileInput(prev => ({ ...prev, fullName: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider font-mono">Date of Birth</label>
                                        <input 
                                            type="date"
                                            value={newProfileInput.dob}
                                            onChange={e => setNewProfileInput(prev => ({ ...prev, dob: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider font-mono">Social Security (SSN)</label>
                                        <input 
                                            type="text"
                                            placeholder="332-90-5544"
                                            value={newProfileInput.ssn}
                                            onChange={e => setNewProfileInput(prev => ({ ...prev, ssn: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-500 tracking-wider font-mono">Employer ID (EIN)</label>
                                        <input 
                                            type="text"
                                            placeholder="12-3456789"
                                            value={newProfileInput.ein}
                                            onChange={e => setNewProfileInput(prev => ({ ...prev, ein: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <button 
                                    onClick={handleAddVaultProfile}
                                    className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-mono font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-xl hover:scale-[1.01] active:scale-95"
                                >
                                    Tokenize & Onboard Profile
                                </button>
                            </div>

                            {/* Vault Settings / Constraints Indicator */}
                            <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl text-white space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono">Vault Constraints</span>
                                    <Settings size={14} className="text-slate-500" />
                                </div>
                                
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono text-slate-400">Enforce Ledger Integrity</span>
                                    <button 
                                        onClick={() => {
                                            setVaultEnforceIntegrity(prev => !prev);
                                            showToast(`Vault Decryption Integrity check changed to: ${!vaultEnforceIntegrity ? 'ENFORCED' : 'BYPASSED'}`, 'warning');
                                        }}
                                        className={`px-3 py-1 rounded-full text-[9px] font-mono font-black uppercase ${vaultEnforceIntegrity ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}
                                    >
                                        {vaultEnforceIntegrity ? 'ENFORCE' : 'BYPASS'}
                                    </button>
                                </div>
                                <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                                    If enabled, attempting to decrypt sensitive fields calls the secure transit service to perform an immediate sequential hash-validation scan. If any ledger alteration is found, decryption fails instantly.
                                </p>
                            </div>
                        </div>

                        {/* Comparative Visualizer Matrix */}
                        <div className="lg:col-span-8 space-y-6">
                            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-black text-slate-950 uppercase tracking-tight">Active Vault Registers</h3>
                                        <p className="text-xs text-slate-400 font-mono">Comparing primary database records (Tokens Only) with secure runtime decryption</p>
                                    </div>
                                </div>

                                <div className="space-y-6 max-h-[550px] overflow-y-auto pr-1">
                                    {vaultProfiles.map((profile) => {
                                        const decrypted = decryptedValues[profile.tokenId];
                                        
                                        return (
                                            <div key={profile.tokenId} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 space-y-4">
                                                {/* Profile ID and Header */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-100/80 p-3 rounded-xl border border-slate-200/50">
                                                    <div className="flex items-center gap-2">
                                                        <Database size={14} className="text-indigo-600" />
                                                        <span className="font-mono text-xs font-black text-slate-900">{profile.tokenId}</span>
                                                    </div>
                                                    <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">AEAD AES-256 Key Allocated</span>
                                                </div>

                                                {/* Matrix table */}
                                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
                                                    {/* Field 1: Name */}
                                                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl space-y-1 shadow-sm">
                                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block font-mono">Full Name</span>
                                                        <p className="font-bold text-slate-800 text-[10px] leading-relaxed truncate">
                                                            {decrypted?.name ? decrypted.name : '••••••••••••••••'}
                                                        </p>
                                                        <button 
                                                            onClick={() => handleRequestDecryption(profile, 'fullName')}
                                                            className="text-[9px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider block pt-1 flex items-center gap-1 font-mono"
                                                        >
                                                            {decrypted?.name ? <Lock size={10} /> : <Unlock size={10} />}
                                                            {decrypted?.name ? 'Re-lock' : 'Decrypt View'}
                                                        </button>
                                                    </div>

                                                    {/* Field 2: Date of Birth */}
                                                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl space-y-1 shadow-sm">
                                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block font-mono">Date of Birth</span>
                                                        <p className="font-bold text-slate-800 text-[10px] leading-relaxed truncate">
                                                            {decrypted?.dob ? decrypted.dob : '••••-••-••'}
                                                        </p>
                                                        <button 
                                                            onClick={() => handleRequestDecryption(profile, 'dob')}
                                                            className="text-[9px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider block pt-1 flex items-center gap-1 font-mono"
                                                        >
                                                            {decrypted?.dob ? <Lock size={10} /> : <Unlock size={10} />}
                                                            {decrypted?.dob ? 'Re-lock' : 'Decrypt View'}
                                                        </button>
                                                    </div>

                                                    {/* Field 3: Social Security Number */}
                                                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl space-y-1 shadow-sm">
                                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block font-mono">Social Security (SSN)</span>
                                                        <p className="font-bold text-slate-800 text-[10px] leading-relaxed truncate">
                                                            {decrypted?.ssn ? decrypted.ssn : profile.maskedSsn}
                                                        </p>
                                                        <button 
                                                            onClick={() => handleRequestDecryption(profile, 'ssn')}
                                                            className="text-[9px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider block pt-1 flex items-center gap-1 font-mono"
                                                        >
                                                            {decrypted?.ssn ? <Lock size={10} /> : <Unlock size={10} />}
                                                            {decrypted?.ssn ? 'Re-lock' : 'Decrypt View'}
                                                        </button>
                                                    </div>

                                                    {/* Field 4: EIN */}
                                                    <div className="bg-white border border-slate-100 p-3.5 rounded-xl space-y-1 shadow-sm">
                                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block font-mono">Employer ID (EIN)</span>
                                                        <p className="font-bold text-slate-800 text-[10px] leading-relaxed truncate">
                                                            {decrypted?.ein ? decrypted.ein : profile.maskedEin}
                                                        </p>
                                                        <button 
                                                            onClick={() => handleRequestDecryption(profile, 'ein')}
                                                            className="text-[9px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider block pt-1 flex items-center gap-1 font-mono"
                                                        >
                                                            {decrypted?.ein ? <Lock size={10} /> : <Unlock size={10} />}
                                                            {decrypted?.ein ? 'Re-lock' : 'Decrypt View'}
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Clear in-memory buffers */}
                                                {decrypted && (
                                                    <div className="flex justify-end pt-1">
                                                        <button 
                                                            onClick={() => clearDecryptedState(profile.tokenId)}
                                                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[9px] font-mono font-black uppercase tracking-wider rounded-lg transition-all"
                                                        >
                                                            Clear In-Memory Decryption
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}


            {/* ==================== TAB: PDF SNAPSHOTS ==================== */}
            {activeTab === 'snapshots' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    {loadingReports ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-4">
                            <RefreshCcw size={40} className="animate-spin text-indigo-500" />
                            <p className="text-slate-400 font-mono text-xs uppercase font-black tracking-widest">Querying Cloud Snapshots Registry...</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="bg-white border border-slate-200 rounded-[3rem] p-12 text-center space-y-6 shadow-2xl">
                            <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                                <Shield size={36} />
                            </div>
                            <div className="max-w-md mx-auto space-y-2">
                                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">No Audit Snapshot Found</h3>
                                <p className="text-slate-500 text-xs font-medium leading-relaxed">
                                    No historical compliance records are currently indexed in your database. 
                                </p>
                                <p className="text-slate-500 text-xs font-black uppercase tracking-wider text-indigo-600 mt-2">
                                    To generate a report, use the "Generate PDF Audit" button in the Sentinel OS Firewall / Security dashboard.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            {/* Left Column: List of reports */}
                            <div className="lg:col-span-7 space-y-4">
                                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-2xl space-y-4">
                                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                                        <Search size={18} className="text-slate-400" />
                                        <input 
                                            type="text" 
                                            placeholder="Search by ID, status, date..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-xs font-black uppercase tracking-wider text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>

                                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
                                        {filteredReports.map((report) => {
                                            const isSelected = selectedReport?.id === report.id;
                                            const dateObj = new Date(report.timestamp);
                                            
                                            return (
                                                <div 
                                                    key={report.id}
                                                    onClick={() => setSelectedReport(report)}
                                                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${isSelected ? 'bg-indigo-600/5 border-indigo-500 shadow-md' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                                                >
                                                    <div className="space-y-2 min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-mono text-xs font-black text-slate-900 truncate">
                                                                {report.id}
                                                            </span>
                                                            <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${report.status.includes('NOMINAL') ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-rose-50 text-rose-600 border border-rose-200'}`}>
                                                                {report.status.includes('NOMINAL') ? 'NOMINAL' : 'LOCKDOWN'}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono font-medium">
                                                            <span className="flex items-center gap-1">
                                                                <Calendar size={12} />
                                                                {dateObj.toLocaleDateString()}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <Clock size={12} />
                                                                {dateObj.toLocaleTimeString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <button
                                                            onClick={() => handleDownloadReport(report)}
                                                            className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all shadow-sm hover:scale-105"
                                                            title="Download Report PDF"
                                                        >
                                                            <Download size={14} />
                                                        </button>
                                                        <button
                                                            onClick={(e) => handleDeleteReport(report.id, e)}
                                                            className="p-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-xl transition-all shadow-sm hover:scale-105"
                                                            title="Purge Document"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {filteredReports.length === 0 && (
                                            <p className="text-center text-slate-400 font-mono text-[10px] uppercase py-8">No matching records found.</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Detailed visualizer */}
                            <div className="lg:col-span-5">
                                {selectedReport ? (
                                    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl text-white space-y-6 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-6 opacity-5">
                                            <Server size={180} />
                                        </div>

                                        <div className="border-b border-slate-800 pb-5 space-y-2">
                                            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest font-mono">Snapshot Compliance Docket</span>
                                            <h3 className="text-xl font-black uppercase tracking-tight font-mono">{selectedReport.id}</h3>
                                            <p className="text-[10px] font-mono text-slate-500">Recorded: {new Date(selectedReport.timestamp).toLocaleString()}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-2xl">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">TCP CONNECTIONS</span>
                                                <span className="text-sm font-black text-slate-200 font-mono flex items-center gap-1.5">
                                                    <Activity size={12} className="text-indigo-400" />
                                                    {selectedReport.tcpConnections} Established
                                                </span>
                                            </div>
                                            <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-2xl">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">TLS SPEED</span>
                                                <span className="text-sm font-black text-slate-200 font-mono flex items-center gap-1.5">
                                                    <Cpu size={12} className="text-emerald-400" />
                                                    {selectedReport.tlsHandshakes}/sec
                                                </span>
                                            </div>
                                            <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-2xl col-span-2">
                                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">ACTIVE SYSTEM GATEWAYS</span>
                                                <span className="text-sm font-black text-slate-200 font-mono flex items-center gap-1.5">
                                                    <Server size={12} className="text-indigo-400 animate-pulse" />
                                                    {selectedReport.activeNodes} Active Secure Nodes
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">POINT-IN-TIME FIREWALL IP RANGE</h4>
                                            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-thin">
                                                {selectedReport.ipWhitelist && selectedReport.ipWhitelist.length > 0 ? (
                                                    selectedReport.ipWhitelist.map((ip, idx) => (
                                                        <div key={idx} className="flex items-center gap-2 text-[10px] font-mono text-slate-300">
                                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                                                            <span>{ip}</span>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="text-[10px] font-mono text-rose-400 flex items-center gap-2">
                                                        <AlertTriangle size={12} />
                                                        <span>NO WHITELISTED IPS RECORDED</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <button 
                                            onClick={() => handleDownloadReport(selectedReport)}
                                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black uppercase tracking-widest text-xs rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/10 active:scale-95"
                                        >
                                            <Download size={14} />
                                            Re-Download compliance PDF
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] p-12 text-center text-slate-500 text-xs font-mono uppercase tracking-widest">
                                        Select a compliance record to inspect docket details.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SecurityAuditHistory;
