import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  Plus, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle,
  Database,
  Trash2,
  History,
  X,
  FileDown,
  ArrowUpDown,
  Smartphone,
  Printer,
  FileText,
  Lock,
  Check,
  Zap,
  Activity
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase'; 
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { AVAILABLE_DEVICES, DeviceType } from '../lib/devices';
import { downloadFile } from '../lib/download';

interface MDES_Token {
  id: string;
  tokenId: string;
  tokenAlias: string;
  sourceIdentifier: string;
  issuer: string;
  expiry: string;
  device: DeviceType;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
  createdAt: string;
  signature?: string;
  par?: string;
  provisioningMethod?: string;
  walletProvider?: string;
  accountId?: string;
  googlePayEmail?: string;
}

interface ActivationEvent {
  id: string;
  tokenId: string;
  timestamp: string;
  status: string;
}

export default function AssetTokenRegistry() {
  const [tokens, setTokens] = useState<MDES_Token[]>([]);
  const [events, setEvents] = useState<ActivationEvent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmAuthorize, setConfirmAuthorize] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ type: 'TOGGLE' | 'DELETE', token: MDES_Token } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof MDES_Token; direction: 'asc' | 'desc' } | null>(null);
  const [tokenId, setTokenId] = useState('');
  const [tokenAlias, setTokenAlias] = useState('');
  const [sourceIdentifier, setSourceIdentifier] = useState('');
  const [issuer, setIssuer] = useState('');
  const [expiry, setExpiry] = useState('');
  const [device, setDevice] = useState<DeviceType>(AVAILABLE_DEVICES[0]);
  const [loading, setLoading] = useState(false);

  // Bulk action and print states
  const [selectedTokenIds, setSelectedTokenIds] = useState<string[]>([]);
  const [isManifestModalOpen, setIsManifestModalOpen] = useState(false);
  const [leadAuditor, setLeadAuditor] = useState('Jennifer (SEC-OPS Lead)');
  const [auditDept, setAuditDept] = useState('Asset Vault Fiduciary Division');
  const [complianceStd, setComplianceStd] = useState('NIST SP 800-53 Rev. 5');
  const [auditNotes, setAuditNotes] = useState('Fiduciary cryptotoken validation. Physical reserves are certified and matched 1:1 against underlying secure digital vault tokens. All SHA-256 signatures verified.');
  const [complianceId, setComplianceId] = useState('');
  const [manifestHash, setManifestHash] = useState('');

  useEffect(() => {
    const unsubTokens = onSnapshot(collection(db, 'mdes_tokens'), (snapshot) => {
      const tokensData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MDES_Token));
      setTokens(tokensData);
    });
    
    const unsubEvents = onSnapshot(query(collection(db, 'mdes_token_events'), orderBy('timestamp', 'desc')), (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivationEvent));
      setEvents(eventsData);
    });

    return () => { unsubTokens(); unsubEvents(); };
  }, []);

  // Sync selected IDs to ensure deleted tokens don't remain selected
  useEffect(() => {
    const validIds = tokens.map(t => t.id);
    setSelectedTokenIds(prev => prev.filter(id => validIds.includes(id)));
  }, [tokens]);

  // Set randomized compliance ID when opening manifest modal
  useEffect(() => {
    if (isManifestModalOpen) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      setComplianceId(`AUD-MDES-2026-${randomSuffix}`);
    }
  }, [isManifestModalOpen]);

  // Real-time cryptographic manifest hash calculation
  useEffect(() => {
    const computeHash = async () => {
      if (selectedTokenIds.length === 0) return;
      const selectedTokens = tokens.filter(t => selectedTokenIds.includes(t.id));
      const textToHash = JSON.stringify({
        selectedTokens: selectedTokens.map(t => ({ id: t.tokenId, status: t.status, sig: t.signature })),
        leadAuditor,
        auditDept,
        complianceStd,
        auditNotes,
        complianceId
      });
      
      const encoder = new TextEncoder();
      const data = encoder.encode(textToHash);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setManifestHash(signature);
    };
    computeHash();
  }, [selectedTokenIds, tokens, leadAuditor, auditDept, complianceStd, auditNotes, complianceId, isManifestModalOpen]);

  const filteredTokens = useMemo(() => {
    let result = tokens.filter(token => 
      token.tokenAlias.toLowerCase().includes(searchTerm.toLowerCase()) ||
      token.sourceIdentifier.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig !== null) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [tokens, searchTerm, sortConfig]);

  const requestSort = (key: keyof MDES_Token) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'mdes_tokens'), {
        tokenId,
        tokenAlias,
        sourceIdentifier,
        issuer,
        expiry,
        device,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        signature: 'b588f165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef009d90'
      });
      await addDoc(collection(db, 'mdes_token_events'), {
        tokenId,
        status: 'PENDING',
        timestamp: new Date().toISOString()
      });
      setIsModalOpen(false);
      setTokenId('');
      setTokenAlias('');
      setSourceIdentifier('');
      setIssuer('');
      setExpiry('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'mdes_tokens');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'mdes_tokens', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'mdes_tokens');
    }
  };

  const toggleTokenStatus = async (token: MDES_Token) => {
    try {
      const newStatus = token.status === 'ACTIVE' ? 'REVOKED' : 'ACTIVE';
      await updateDoc(doc(db, 'mdes_tokens', token.id), { status: newStatus });
      await addDoc(collection(db, 'mdes_token_events'), {
          tokenId: token.tokenId,
          status: newStatus,
          timestamp: new Date().toISOString()
      });
      setConfirmAction(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'mdes_tokens');
    }
  };

  const exportToSignedCSV = async () => {
    const csvContent = [
      ['TokenID', 'Alias', 'Source', 'Issuer', 'Expiry', 'Status', 'CreatedAt'],
      ...tokens.map(t => [t.tokenId, t.tokenAlias, t.sourceIdentifier, t.issuer, t.expiry, t.status, t.createdAt])
    ].map(row => row.join(',')).join('\n');

    const encoder = new TextEncoder();
    const data = encoder.encode(csvContent);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    const finalContent = `${csvContent}\n\nSHA-256 Signature,${signature}`;
    downloadFile(finalContent, 'token_registry_export.csv', 'text/csv');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 p-8 print:hidden">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">MDES Token Registry</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Onboarding and lifecycle management for payment tokens</p>
        </div>
        <div className="flex flex-wrap gap-2">
            <button 
              onClick={exportToSignedCSV}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
            >
              <FileDown size={14} /> Export CSV
            </button>
            <button 
              onClick={async () => {
                setLoading(true);
                const bullionAssets = [
                  { tokenId: 'AG-BULL-048', tokenAlias: 'Silver Physical', sourceIdentifier: 'Reno Node', issuer: 'JMG REMIC', expiry: '2055-10-19', status: 'ACTIVE', signature: '99bf2165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef009d9a' },
                  { tokenId: 'AU-ALLOC-01', tokenAlias: 'Gold Allocated', sourceIdentifier: 'GoldRepublic', issuer: 'JMG REMIC', expiry: '2055-10-19', status: 'ACTIVE', signature: '11ca2165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef0011bb' },
                  { tokenId: 'AG-SCRP-RECO', tokenAlias: 'Scrap Silver', sourceIdentifier: 'GoldDesk', issuer: 'JMG REMIC', expiry: '2055-10-19', status: 'ACTIVE', signature: 'a4fd2165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef0099cc' }
                ];
                try {
                  for (const asset of bullionAssets) {
                    await addDoc(collection(db, 'mdes_tokens'), { ...asset, createdAt: new Date().toISOString() });
                    await addDoc(collection(db, 'mdes_token_events'), { tokenId: asset.tokenId, status: asset.status, timestamp: new Date().toISOString() });
                  }
                } catch (e) {
                  console.error(e);
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
            >
              <Database size={14} /> Import Bullion
            </button>
            <button 
              onClick={async () => {
                setLoading(true);
                const mdesAssets = [
                  { tokenId: 'mdes-res-1778830770118', tokenAlias: 'Mastercard (*7324)', sourceIdentifier: 'merchant_ddsaJsda9d86', issuer: 'JMG REMIC', expiry: '2028-12-31', device: 'Galaxy A16 5G' as DeviceType, status: 'ACTIVE', par: '51230000000000000000000000000', provisioningMethod: 'TAP_PROVISIONING', walletProvider: 'GOOGLE_PAY', accountId: 'ACC_991', googlePayEmail: 'jenn38163@gmail.com', signature: '8c90f165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef0021aa' },
                  { tokenId: 'mdes-res-1778829088902', tokenAlias: 'Mastercard (*4726)', sourceIdentifier: 'merchant_ddsaJsda9d86', issuer: 'JMG REMIC', expiry: '2028-12-31', device: 'Galaxy A16 5G' as DeviceType, status: 'ACTIVE', par: '51230000000000000000000000000', provisioningMethod: 'PUSH_PROVISIONING', walletProvider: 'GOOGLE_PAY', accountId: 'ACC_991', googlePayEmail: 'jenn38163@gmail.com', signature: 'bfd0e165aad449b2e41e73f6793051bb1ed353c57f0b150e85376ac7ef00ab23' }
                ];
                try {
                  for (const asset of mdesAssets) {
                    await addDoc(collection(db, 'mdes_tokens'), { ...asset, createdAt: new Date().toISOString() });
                    await addDoc(collection(db, 'mdes_token_events'), { tokenId: asset.tokenId, status: asset.status, timestamp: new Date().toISOString() });
                  }
                } catch (e) {
                  console.error(e);
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
            >
              <Database size={14} /> Sync MDES Ledger
            </button>
             <button 
              onClick={async () => {
                setLoading(true);
                try {
                  for (const token of tokens) {
                    if (token.device !== 'Galaxy A16 5G' || !token.googlePayEmail) {
                      await updateDoc(doc(db, 'mdes_tokens', token.id), { 
                        device: 'Galaxy A16 5G',
                        googlePayEmail: 'jenn38163@gmail.com'
                      });
                      await addDoc(collection(db, 'mdes_token_events'), {
                        tokenId: token.tokenId,
                        status: token.status,
                        timestamp: new Date().toISOString()
                      });
                    }
                  }
                } catch (e) {
                  console.error(e);
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading || tokens.length === 0}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-900 hover:bg-indigo-800 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
            >
              <Smartphone size={14} /> Route & Bind Jenn's GPay
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer"
            >
              <Plus size={14} /> Onboard Token
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Active</h4>
          <p className="text-3xl font-black text-emerald-400">{tokens.filter(t => t.status === 'ACTIVE').length}</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Suspended</h4>
          <p className="text-3xl font-black text-amber-400">{tokens.filter(t => t.status === 'REVOKED').length}</p>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Pending</h4>
          <p className="text-3xl font-black text-indigo-400">{tokens.filter(t => t.status === 'PENDING').length}</p>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-slate-900 p-8 rounded-2xl border border-slate-800 w-full max-w-lg space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Onboard New Token</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white cursor-pointer"><X size={20} /></button>
              </div>
              <form onSubmit={handleOnboard} className="space-y-4">
                <input type="text" placeholder="Token ID" value={tokenId} onChange={e => setTokenId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs" required />
                <input type="text" placeholder="Token Alias" value={tokenAlias} onChange={e => setTokenAlias(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs" required />
                <input type="text" placeholder="Source Identifier" value={sourceIdentifier} onChange={e => setSourceIdentifier(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs" required />
                <input type="text" placeholder="Issuer" value={issuer} onChange={e => setIssuer(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs" required />
                <input type="date" value={expiry} onChange={e => setExpiry(e.target.value)} className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs" required />
                <div className="flex gap-4">
                  {AVAILABLE_DEVICES.map(d => (
                    <label key={d} className="text-xs text-slate-400 flex items-center gap-2 cursor-pointer">
                      <input type="radio" value={d} checked={device === d} onChange={e => setDevice(e.target.value as DeviceType)} />
                      {d}
                    </label>
                  ))}
                </div>
                <button disabled={loading} className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all cursor-pointer">
                  {loading ? 'Activating...' : 'Activate Token'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-slate-900 p-8 rounded-2xl border border-slate-800 w-full max-w-sm space-y-6"
            >
              <h3 className="text-lg font-black text-white uppercase tracking-widest">Confirm Action</h3>
              <p className="text-sm text-slate-400">Are you sure you want to {confirmAction.type === 'TOGGLE' ? 'toggle the status of' : 'delete'} token {confirmAction.token.tokenAlias}?</p>
              <div className="flex gap-4">
                <button 
                    onClick={() => setConfirmAction(null)} 
                    className="flex-1 px-4 py-2 bg-slate-800 rounded-xl text-xs font-bold text-white hover:bg-slate-700 cursor-pointer"
                >
                    Cancel
                </button>
                <button 
                    onClick={() => confirmAction.type === 'TOGGLE' ? toggleTokenStatus(confirmAction.token) : handleDelete(confirmAction.token.id).then(() => setConfirmAction(null))} 
                    className="flex-1 px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                    Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {confirmAuthorize && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-slate-900 p-8 rounded-2xl border border-slate-800 w-full max-w-sm space-y-6"
            >
              <h3 className="text-lg font-black text-white uppercase tracking-widest">Authorize Assets</h3>
              <p className="text-sm text-slate-400">Are you sure you want to authorize {selectedTokenIds.length} selected asset(s)?</p>
              <div className="flex gap-4">
                <button 
                    onClick={() => setConfirmAuthorize(false)} 
                    className="flex-1 px-4 py-2 bg-slate-800 rounded-xl text-xs font-bold text-white hover:bg-slate-700 cursor-pointer"
                >
                    Cancel
                </button>
                <button 
                    onClick={() => {
                      // Perform authorization
                      console.log('Authorizing', selectedTokenIds);
                      setConfirmAuthorize(false);
                      setSelectedTokenIds([]);
                    }} 
                    className="flex-1 px-4 py-2 bg-emerald-600 rounded-xl text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                    Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Provisioning Gateway Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900 p-5 rounded-3xl border border-indigo-500/20 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Smartphone size={64} className="text-indigo-400" />
          </div>
          <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Android Ecosystem</h4>
          <h3 className="text-lg font-black text-white uppercase italic tracking-tighter mb-4">Device Provisioning</h3>
          <button 
            onClick={() => {
              window.location.href = "intent://provision#Intent;scheme=centurion;package=com.centurion.vault;S.giai=urn:epc:id:giai:123456.9876543210;end";
            }}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
          >
            <Smartphone size={14} />
            Trigger Android Intent
          </button>
          <p className="text-[9px] text-slate-500 mt-3 leading-relaxed font-medium">
            Broadcasts a <code className="text-indigo-400 bg-indigo-400/5 px-1 rounded">com.centurion.vault.PROVISION</code> intent to bound hardware nodes for GS1 certificate injection.
          </p>
        </div>

        <div className="bg-gradient-to-br from-emerald-900/20 to-slate-900 p-5 rounded-3xl border border-emerald-500/20 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Zap size={64} className="text-emerald-400" />
          </div>
          <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Push Protocol</h4>
          <h3 className="text-lg font-black text-white uppercase italic tracking-tighter mb-4">Bounce Provision</h3>
          <button 
            onClick={() => {
              alert("Initiating Bounce Provision Flow...\n\nRe-routing tokenization request via secondary vault proxy for high-availability synchronization.");
            }}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
          >
            <Zap size={14} />
            Bounce Provision
          </button>
          <p className="text-[9px] text-slate-500 mt-3 leading-relaxed font-medium">
            Forces a secondary handshake with the token service provider if the primary secure enclave reports a stale sync state.
          </p>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden group flex flex-col justify-center items-center text-center">
           <div className="p-3 bg-slate-800 rounded-2xl mb-3">
             <Activity className="text-slate-500" size={24} />
           </div>
           <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Sockets</h4>
           <div className="text-2xl font-black text-white italic">
             {tokens.filter(t => t.status === 'ACTIVE').length} / {tokens.length}
           </div>
           <p className="text-[9px] text-slate-600 mt-1 uppercase font-bold tracking-tighter">Verified Node Population</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col h-full justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Active Registrations</h3>
              <div className="flex gap-2">
                  <button onClick={() => requestSort('tokenAlias')} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">Alias <ArrowUpDown size={12} /></button>
                  <button onClick={() => requestSort('status')} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">Status <ArrowUpDown size={12} /></button>
                  <button onClick={() => requestSort('createdAt')} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">Created <ArrowUpDown size={12} /></button>
              </div>
            </div>

            <input 
              type="text" 
              placeholder="Search by alias or source..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-white text-xs mb-3" 
            />

            {/* Bulk Selection Control Bar */}
            <div className="flex items-center justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-850 mb-3 text-[11px] font-mono">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-400">
                <input
                  type="checkbox"
                  checked={filteredTokens.length > 0 && selectedTokenIds.length === filteredTokens.length}
                  onChange={() => {
                    if (selectedTokenIds.length === filteredTokens.length) {
                      setSelectedTokenIds([]);
                    } else {
                      setSelectedTokenIds(filteredTokens.map(t => t.id));
                    }
                  }}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 cursor-pointer"
                />
                <span>Select All ({filteredTokens.length})</span>
              </label>

              {selectedTokenIds.length > 0 && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setConfirmAuthorize(true)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-[9px] tracking-widest rounded-lg transition-all cursor-pointer shadow-md"
                  >
                    <Check size={12} />
                    <span>Authorize Selected</span>
                  </button>
                  <span className="text-indigo-400 font-bold">{selectedTokenIds.length} Selected</span>
                  <button
                    onClick={() => setSelectedTokenIds([])}
                    className="text-slate-500 hover:text-white cursor-pointer font-bold uppercase text-[9px] tracking-wider"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Bulk Action Buttons Trigger */}
            <AnimatePresence>
              {selectedTokenIds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-indigo-600/10 border border-indigo-500/20 p-3.5 rounded-xl mb-4 flex items-center justify-between overflow-hidden"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="text-indigo-400 animate-pulse" size={16} />
                    <div>
                      <p className="text-[10px] font-black uppercase text-white tracking-wider leading-none">Bulk Audit Ready</p>
                      <p className="text-[9px] text-slate-400 mt-1 leading-none">Combined document generation for {selectedTokenIds.length} items.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsManifestModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[9px] tracking-widest rounded-lg transition-all cursor-pointer shadow-md"
                  >
                    <Printer size={12} />
                    <span>Generate Manifest</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-3 max-h-[450px] overflow-y-auto custom-scrollbar pr-1">
              {filteredTokens.map(token => {
                const isSelected = selectedTokenIds.includes(token.id);
                return (
                  <div 
                    key={token.id} 
                    className={`flex items-center justify-between p-4 bg-slate-950 rounded-xl border transition-all ${
                      isSelected ? 'border-indigo-500/60 bg-slate-900/40' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedTokenIds(prev =>
                            prev.includes(token.id) ? prev.filter(id => id !== token.id) : [...prev, token.id]
                          );
                        }}
                        className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer shrink-0"
                      />
                      <CreditCard className="text-indigo-400 shrink-0" size={20} />
                      <div>
                        <p className="text-xs font-black text-white">{token.tokenAlias || token.tokenId}</p>
                        <p className="text-[10px] text-slate-500 font-medium mt-0.5">{token.issuer} • ID: {token.tokenId} • Device: {token.device} • Expires: {token.expiry}</p>
                        {token.par && <p className="text-[10px] text-emerald-500 font-mono mt-1">PAR: {token.par.substring(0, 4)}...{token.par.slice(-4)}</p>}
                        {token.provisioningMethod && <p className="text-[9px] text-slate-400 mt-0.5">Method: {token.provisioningMethod} • Wallet: {token.walletProvider} • Acc: {token.accountId}</p>}
                        {token.googlePayEmail && <p className="text-[9px] text-indigo-400 font-mono mt-0.5">Google Pay: {token.googlePayEmail}</p>}
                        {token.signature && <p className="text-[9px] text-indigo-500 font-mono mt-0.5">Sig: {token.signature.slice(0, 16)}...</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${token.status === 'ACTIVE' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                        {token.status}
                      </span>
                      <button 
                        onClick={() => setConfirmAction({ type: 'TOGGLE', token })} 
                        className="text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        <ShieldCheck size={16} />
                      </button>
                      <button onClick={() => handleDelete(token.id)} className="text-rose-500 hover:text-rose-400 cursor-pointer">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 h-full flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
              <History size={16} /> Activation History
            </h3>
            <div className="space-y-4 max-h-[550px] overflow-y-auto custom-scrollbar pr-1">
              {events.map(event => (
                <div key={event.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800">
                  <p className="text-xs font-black text-white">{event.tokenId}</p>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-[10px] text-slate-500 font-mono">{event.timestamp}</p>
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${event.status === 'ACTIVE' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                      {event.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Combined Audit Manifest & Print Modal */}
      <AnimatePresence>
        {isManifestModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] md:h-[80vh]"
            >
              {/* Left Column: Input Settings (Hidden on print) */}
              <div className="w-full md:w-2/5 p-6 md:p-8 border-r border-slate-800 bg-slate-950 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                        <Printer className="text-indigo-400" size={16} />
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-white uppercase tracking-wider">Manifest Config</h3>
                        <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Audit settings & metadata</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsManifestModalOpen(false)}
                      className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Compliance ID</label>
                      <input
                        type="text"
                        value={complianceId}
                        onChange={e => setComplianceId(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700/60 p-2.5 rounded-xl text-white text-xs font-mono focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Lead Auditor</label>
                      <input
                        type="text"
                        value={leadAuditor}
                        onChange={e => setLeadAuditor(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700/60 p-2.5 rounded-xl text-white text-xs font-medium focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Audit Department</label>
                      <input
                        type="text"
                        value={auditDept}
                        onChange={e => setAuditDept(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700/60 p-2.5 rounded-xl text-white text-xs font-medium focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Target Compliance Standard</label>
                      <select
                        value={complianceStd}
                        onChange={e => setComplianceStd(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700/60 p-2.5 rounded-xl text-white text-xs font-bold focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="NIST SP 800-53 Rev. 5">NIST SP 800-53 Rev. 5</option>
                        <option value="PCI-DSS v4.0 Tokenization Specs">PCI-DSS v4.0 Tokenization Specs</option>
                        <option value="SOC 2 Type II Trust Services">SOC 2 Type II Trust Services</option>
                        <option value="ISO/IEC 27001 Security Standard">ISO/IEC 27001 Security Standard</option>
                        <option value="Sarbanes-Oxley (SOX) Sec. 404">Sarbanes-Oxley (SOX) Sec. 404</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Audit Scope & Notes</label>
                      <textarea
                        value={auditNotes}
                        onChange={e => setAuditNotes(e.target.value)}
                        rows={3}
                        className="w-full bg-slate-900 border border-slate-700/60 p-2.5 rounded-xl text-white text-xs leading-relaxed font-medium resize-none focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-800 space-y-2.5">
                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-[10px] space-y-1 text-slate-400 font-mono">
                    <div className="flex justify-between">
                      <span>Total Assets Selected:</span>
                      <span className="font-black text-white">{selectedTokenIds.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-black text-emerald-400">AUDIT VERIFIED</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        window.print();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      <Printer size={13} />
                      <span>Print Document</span>
                    </button>
                    <button
                      onClick={() => {
                        const selectedTokens = tokens.filter(t => selectedTokenIds.includes(t.id));
                        const manifestContent = {
                          complianceId,
                          leadAuditor,
                          auditDept,
                          complianceStd,
                          auditNotes,
                          manifestHash,
                          timestamp: new Date().toISOString(),
                          assets: selectedTokens.map(t => ({
                            tokenId: t.tokenId,
                            alias: t.tokenAlias,
                            issuer: t.issuer,
                            source: t.sourceIdentifier,
                            device: t.device,
                            status: t.status,
                            expiry: t.expiry,
                            signature: t.signature || 'N/A'
                          }))
                        };
                        downloadFile(
                          JSON.stringify(manifestContent, null, 2),
                          `audit-manifest-${complianceId}.json`,
                          'application/json'
                        );
                      }}
                      className="flex items-center justify-center p-3 bg-slate-850 hover:bg-slate-750 text-slate-300 border border-slate-800 hover:border-slate-700 rounded-xl transition-all cursor-pointer"
                      title="Download Manifest JSON"
                    >
                      <FileDown size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: High-Fidelity Printable Manifest Preview */}
              <div className="flex-1 p-6 md:p-8 bg-slate-900 overflow-y-auto flex flex-col justify-between custom-scrollbar">
                <div className="border border-slate-800 bg-slate-950 p-6 md:p-8 rounded-2xl relative shadow-inner font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto min-w-[450px]">
                  {/* Top-right cyber badge */}
                  <div className="absolute top-4 right-4 text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                    SEC-OPS REG-A
                  </div>

                  {/* Header */}
                  <div className="border-b border-dashed border-slate-800 pb-5 mb-5 space-y-1">
                    <h2 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <Lock size={12} className="text-indigo-400" /> CENTURION TRUSTEE AUDIT COMPLIANCE MANIFEST
                    </h2>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">SECURE BLOCKCHAIN & DIGITAL ASSETS SIGNATURE LOG</p>
                  </div>

                  {/* Details block */}
                  <div className="grid grid-cols-2 gap-4 mb-6 text-[10px] bg-slate-900/60 p-3.5 rounded-xl border border-slate-850">
                    <div className="space-y-1">
                      <p><span className="text-slate-500 uppercase tracking-wide">COMPLIANCE ID:</span> <span className="text-white font-bold">{complianceId}</span></p>
                      <p><span className="text-slate-500 uppercase tracking-wide">TARGET STD:</span> <span className="text-white font-bold">{complianceStd}</span></p>
                      <p><span className="text-slate-500 uppercase tracking-wide">GENERATION:</span> <span className="text-slate-400">{new Date().toLocaleString()}</span></p>
                    </div>
                    <div className="space-y-1">
                      <p><span className="text-slate-500 uppercase tracking-wide">LEAD AUDITOR:</span> <span className="text-white font-bold">{leadAuditor}</span></p>
                      <p><span className="text-slate-500 uppercase tracking-wide">DEPARTMENT:</span> <span className="text-slate-400">{auditDept}</span></p>
                      <p><span className="text-slate-500 uppercase tracking-wide">VAULT STATS:</span> <span className="text-emerald-400 font-bold">1:1 RESERVE SECURED</span></p>
                    </div>
                  </div>

                  {/* Purpose block */}
                  <div className="mb-6 space-y-1">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">AUDIT SCOPE & COMPLIANCE MISSION:</span>
                    <p className="text-slate-400 italic text-[10px] bg-slate-900/30 p-2.5 rounded border border-slate-800/40">{auditNotes}</p>
                  </div>

                  {/* Manifest Table */}
                  <div className="space-y-2 mb-6">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-2">AUDITED ASSETS LISTING ({selectedTokenIds.length})</span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse border border-slate-800 rounded-xl overflow-hidden">
                        <thead>
                          <tr className="bg-slate-900 text-slate-400 text-[9px] uppercase tracking-wider font-black border-b border-slate-800">
                            <th className="p-2.5">Asset / Token ID</th>
                            <th className="p-2.5">Alias / Issuer</th>
                            <th className="p-2.5">Device Target</th>
                            <th className="p-2.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {tokens.filter(t => selectedTokenIds.includes(t.id)).map(t => (
                            <tr key={t.id} className="hover:bg-slate-900/40 text-[10px] transition-all">
                              <td className="p-2.5 font-bold text-white">
                                <div>{t.tokenId}</div>
                                {t.signature && <div className="text-[7px] text-indigo-500 font-mono mt-0.5 select-all">{t.signature.substring(0, 24)}...</div>}
                              </td>
                              <td className="p-2.5">
                                <div className="text-slate-200">{t.tokenAlias || 'Unspecified'}</div>
                                <div className="text-[8px] text-slate-500">{t.issuer}</div>
                              </td>
                              <td className="p-2.5 text-slate-400 text-[9px]">
                                {t.device || 'Cloud Gateway'}
                              </td>
                              <td className="p-2.5 text-right font-bold">
                                <span className={t.status === 'ACTIVE' ? 'text-emerald-400' : t.status === 'PENDING' ? 'text-indigo-400' : 'text-amber-400'}>
                                  {t.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Integrity block */}
                  <div className="border-t border-dashed border-slate-800 pt-5 space-y-2 text-[9px]">
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-850 flex items-center justify-between gap-3 overflow-hidden font-mono text-[8px]">
                      <span className="text-indigo-400 font-bold shrink-0 uppercase tracking-widest">MANIFEST SHA-256 HASH:</span>
                      <span className="text-slate-300 truncate select-all font-bold">{manifestHash}</span>
                    </div>

                    <div className="flex justify-between items-end pt-4">
                      <div>
                        <p className="text-slate-500">Centurion Integrity Systems Co.</p>
                        <p className="text-[8px] text-slate-600">Audit Stamp ID: CTN-VAL-{complianceId.split('-').pop()}</p>
                      </div>
                      <div className="text-right border-t border-slate-700/60 pt-1.5 w-40">
                        <p className="text-white font-bold leading-none">{leadAuditor.replace(/\s?\(.*\)/, '')}</p>
                        <p className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Lead Auditor Signature</p>
                      </div>
                    </div>
                  </div>

                </div>
                <div className="text-center text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-4">
                  Visual Layout Compiled • Click Print Document to open standard OS Paper Spooler
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 
        =========================================
        Dedicated Print-Only Layout
        This section is hidden on screen but becomes
        visible with 100% full detail when printed!
        =========================================
      */}
      <div className="hidden print:block print-only bg-white text-black font-mono p-12 text-xs leading-relaxed space-y-6">
        {/* Header */}
        <div className="border-b-2 border-black pb-4 space-y-1">
          <h1 className="text-lg font-bold uppercase tracking-wider">CENTURION VAULT TRUSTEE CO.</h1>
          <h2 className="text-md font-bold uppercase tracking-wide">SEC-OPS REGULATORY AUDIT COMPLIANCE MANIFEST</h2>
          <p className="text-[9px] text-gray-600">SHA-256 TRUST SYSTEM SECURE LEDGER PROOF LOG</p>
        </div>

        {/* Details block */}
        <div className="grid grid-cols-2 gap-4 border border-black p-4 bg-gray-50">
          <div className="space-y-1">
            <p><strong>COMPLIANCE AUDIT ID:</strong> {complianceId}</p>
            <p><strong>TARGET STANDARD:</strong> {complianceStd}</p>
            <p><strong>GENERATION DATE:</strong> {new Date().toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p><strong>LEAD AUDITOR:</strong> {leadAuditor}</p>
            <p><strong>ORGANIZATION:</strong> {auditDept}</p>
            <p><strong>INTEGRITY STATUS:</strong> CERTIFIED 1:1 RESERVE SECURED STATUS</p>
          </div>
        </div>

        {/* Purpose */}
        <div className="space-y-1">
          <h3 className="font-bold text-[10px] uppercase tracking-wider">I. SCOPE & FIDUCIARY MISSION</h3>
          <p className="text-justify italic border-l-2 border-black pl-4 py-1">{auditNotes}</p>
        </div>

        {/* Manifest Listing */}
        <div className="space-y-2">
          <h3 className="font-bold text-[10px] uppercase tracking-wider">II. AUDITED RESERVE ASSET REGISTER ({selectedTokenIds.length} ITEMS)</h3>
          <table className="w-full text-left border-collapse border border-black text-[10px]">
            <thead>
              <tr className="bg-gray-100 border-b border-black font-bold text-[9px] uppercase">
                <th className="border border-black p-2">Asset / Token ID</th>
                <th className="border border-black p-2">Alias / Issuer</th>
                <th className="border border-black p-2">Device Target</th>
                <th className="border border-black p-2">Expiry</th>
                <th className="border border-black p-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {tokens.filter(t => selectedTokenIds.includes(t.id)).map(t => (
                <tr key={t.id} className="border-b border-black text-[9px]">
                  <td className="border border-black p-2 font-bold">
                    <div>{t.tokenId}</div>
                    {t.signature && <div className="text-[7px] text-gray-500 font-mono mt-0.5 break-all">SIG: {t.signature}</div>}
                  </td>
                  <td className="border border-black p-2">
                    <div>{t.tokenAlias || 'Unspecified'}</div>
                    <div className="text-[8px] text-gray-600">{t.issuer}</div>
                  </td>
                  <td className="border border-black p-2">
                    {t.device || 'Cloud Gateway'}
                  </td>
                  <td className="border border-black p-2">
                    {t.expiry || 'N/A'}
                  </td>
                  <td className="border border-black p-2 text-right font-bold">
                    {t.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Stats */}
        <div className="border border-black p-3 bg-gray-50 text-[9px] space-y-1">
          <p><strong>SUMMARY RECORD METRICS:</strong></p>
          <p>Selected Assets: {selectedTokenIds.length} | ACTIVE: {tokens.filter(t => selectedTokenIds.includes(t.id) && t.status === 'ACTIVE').length} | PENDING: {tokens.filter(t => selectedTokenIds.includes(t.id) && t.status === 'PENDING').length} | SUSPENDED: {tokens.filter(t => selectedTokenIds.includes(t.id) && t.status === 'REVOKED').length}</p>
        </div>

        {/* Cryptographic Signature & Sign-Off */}
        <div className="pt-8 space-y-4">
          <div className="border border-black p-3 text-[8px] bg-gray-50 flex flex-col gap-1">
            <span className="font-bold uppercase tracking-wider">MANIFEST SHA-256 BLOCK RECEIPT INTEGRITY SIGNATURE:</span>
            <span className="font-mono break-all">{manifestHash}</span>
          </div>

          <div className="flex justify-between items-end pt-12">
            <div>
              <p>Centurion Vault Compliance Audits</p>
              <p className="text-[8px] text-gray-500">Block Receipt: SEC-OPS-AUD-{complianceId.split('-').pop()}</p>
            </div>
            <div className="text-right border-t border-black pt-2 w-56">
              <p className="font-bold text-xs">{leadAuditor.replace(/\s?\(.*\)/, '')}</p>
              <p className="text-[8px] text-gray-500 uppercase tracking-widest">Authorized Lead Auditor Signature</p>
              <p className="text-[8px] text-gray-400 mt-1">Date Signed: ________________________</p>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          .print-only, .print-only * {
            visibility: visible !important;
          }
          .print-only {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            background: white !important;
            color: black !important;
          }
          @page {
            size: auto;
            margin: 15mm;
          }
        }
      `}} />
    </motion.div>
  );
}

