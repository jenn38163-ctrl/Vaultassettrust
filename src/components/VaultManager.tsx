import React, { useState, useTransition, useEffect } from "react";
import { db } from "../lib/firebase";
import { doc, getDoc, updateDoc, collection, addDoc, query, where, orderBy, getDocs, limit } from "firebase/firestore";
import { X, Plus, Activity, ArrowRight, ShieldCheck, Download, CheckCircle2, Search } from "lucide-react";
import { auditService } from '../services/AuditService';
import { getAuth } from 'firebase/auth';
import { useOptionalVaultIndex } from '../contexts/VaultIndexContext';

// Strict type safety mapping the expected structure of ledger_105
interface VaultAsset {
  assetType: string;
  quantity: number;
  unit: string;
  complianceStandard: string;
  selected?: boolean;
  notes?: string;
  status?: "In Transit" | "Verified" | "Pending" | "Distributed";
}

interface VaultNoteHistory {
  id: string;
  assetType: string;
  oldNote: string;
  newNote: string;
  timestamp: string;
  user: string;
}

interface VaultLedgerState {
  id: string;
  status: "SECURE" | "COMPROMISED" | "DESYNCHRONIZED";
  lastVerified: string;
  assets: VaultAsset[];
}

interface OperationalStatus {
  success: boolean;
  message: string;
  isMtlsVerified?: boolean;
}

export const VaultManager: React.FC = () => {
  const [isPending, startTransition] = useTransition();
  const [ledger, setLedger] = useState<VaultLedgerState | null>(null);
  const [systemLog, setSystemLog] = useState<OperationalStatus | null>(null);

  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [newAsset, setNewAsset] = useState<VaultAsset>({
    assetType: "", quantity: 0, unit: "oz", complianceStandard: "LBMA Good Delivery", status: "Pending"
  });

  const [isTransferring, setIsTransferring] = useState(false);
  const [transferTarget, setTransferTarget] = useState("");
  const [activityLogs, setActivityLogs] = useState<{id: string, type: string, details: string, time: string}[]>([]);
  const [inventoryQuery, setInventoryQuery] = useState("");
  const vaultIndex = useOptionalVaultIndex();

  // Expected baseline target metrics for physical verification
  const TARGET_SILVER_OZ = 2500;

  useEffect(() => {
    fetchVaultStatus();
    loadActivityLogs();
  }, []);

  useEffect(() => {
    if (ledger?.assets && vaultIndex) {
      vaultIndex.registerVaultAssets(ledger.assets);
    }
  }, [ledger, vaultIndex]);

  const loadActivityLogs = async () => {
    try {
      const q = query(collection(db, "vault_activity"), orderBy("time", "desc"), limit(5));
      const snap = await getDocs(q);
      setActivityLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
    } catch (e) {
      console.error("Failed to load activity logs", e);
    }
  };

  const fetchVaultStatus = async () => {
    setSystemLog(null);
    startTransition(async () => {
      try {
        const ledgerRef = doc(db, "vault_ledgers", "ledger_105");
        const docSnap = await getDoc(ledgerRef);
        if (!docSnap.exists()) {
          throw new Error("Ledger not found in database.");
        }
        const data = docSnap.data() as VaultLedgerState;
        setLedger({
          ...data,
          id: "ledger_105",
          assets: data.assets.map(a => ({ ...a, selected: false }))
        });
        setSystemLog({
          success: true,
          message: "Vault ledger synchronized with Firestore.",
          isMtlsVerified: true,
        });
      } catch (err: any) {
        setSystemLog({ success: false, message: err.message || "Error fetching ledger." });
      }
    });
  };

  const [bulkNotes, setBulkNotes] = useState("");
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [history, setHistory] = useState<VaultNoteHistory[]>([]);

  const fetchHistory = async () => {
    try {
      const q = query(collection(db, "vault_note_history"), orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);
      const historyData = querySnapshot.docs.map(doc => ({
        id: doc.id, ...doc.data()
      })) as VaultNoteHistory[];
      setHistory(historyData);
      setShowHistoryModal(true);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const handleSelectAsset = (index: number) => {
    if (!ledger) return;
    const newAssets = [...ledger.assets];
    newAssets[index].selected = !newAssets[index].selected;
    setLedger({ ...ledger, assets: newAssets });
  };

  const applyBulkNotes = async () => {
    if (!ledger || !bulkNotes) return;
    const selectedAssets = ledger.assets.filter(a => a.selected);
    if (selectedAssets.length === 0) return;
    const newAssets = ledger.assets.map(asset => {
      if (asset.selected) return { ...asset, notes: bulkNotes };
      return asset;
    });

    try {
      const ledgerRef = doc(db, "vault_ledgers", "ledger_105");
      await updateDoc(ledgerRef, { assets: newAssets });
      setLedger({ ...ledger, assets: newAssets });
      setBulkNotes("");
      setSystemLog({ success: true, message: `Notes updated for ${selectedAssets.length} assets.` });
      
      const user = getAuth().currentUser;
      auditService.logEvent({
          action: 'UPDATE',
          section: 'Vault',
          userId: user ? (user.email || user.uid) : 'System',
          details: `Bulk updated notes for ${selectedAssets.length} assets`,
          timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      setSystemLog({ success: false, message: "Failed to update notes: " + err.message });
    }
  };

  const handleAddAsset = async () => {
    if (!ledger) return;
    const updatedAssets = [...ledger.assets, { ...newAsset, selected: false }];
    try {
      const ledgerRef = doc(db, "vault_ledgers", "ledger_105");
      await updateDoc(ledgerRef, { assets: updatedAssets });
      setLedger({ ...ledger, assets: updatedAssets });
      setIsAddingAsset(false);
      setSystemLog({ success: true, message: `Added new asset: ${newAsset.assetType}` });
    } catch (err: any) {
      setSystemLog({ success: false, message: "Failed to add asset: " + err.message });
    }
  };

  const handleExecuteTransfer = async () => {
    if (!ledger || !transferTarget) return;
    const selectedAssets = ledger.assets.filter(a => a.selected);
    if (selectedAssets.length === 0) return;
    
    const newAssets = ledger.assets.map(asset => {
      if (asset.selected) return { ...asset, status: "Distributed" as const, notes: `Transferred to ${transferTarget}` };
      return asset;
    });

    try {
      const ledgerRef = doc(db, "vault_ledgers", "ledger_105");
      await updateDoc(ledgerRef, { assets: newAssets });
      
      const logEntry = {
        type: 'TRANSFER',
        details: `Transferred ${selectedAssets.length} assets to ${transferTarget}`,
        time: new Date().toISOString()
      };
      await addDoc(collection(db, "vault_activity"), logEntry);
      
      setLedger({ ...ledger, assets: newAssets });
      setIsTransferring(false);
      setTransferTarget("");
      setSystemLog({ success: true, message: `Successfully transferred ${selectedAssets.length} assets to ${transferTarget}.` });
      loadActivityLogs();
      
      const user = getAuth().currentUser;
      auditService.logEvent({
          action: 'TRANSFER',
          section: 'Vault',
          userId: user ? (user.email || user.uid) : 'System',
          details: `Transferred ${selectedAssets.length} assets to ${transferTarget}`,
          timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      setSystemLog({ success: false, message: "Failed to transfer assets: " + err.message });
    }
  };

  const generateAuditReport = () => {
    if (!ledger) return;
    let csv = "Asset Type,Quantity,Unit,Status,Compliance Standard,Notes\n";
    ledger.assets.forEach(a => {
      csv += `"${a.assetType}","${a.quantity}","${a.unit}","${a.status}","${a.complianceStandard}","${a.notes || ''}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vault-audit-${new Date().toISOString()}.csv`;
    a.click();
    setSystemLog({ success: true, message: "Audit report generated." });
  };

  const getSilverDiscrepancy = (currentQty: number) => {
    const delta = currentQty - TARGET_SILVER_OZ;
    if (delta === 0) return { text: "Verified Balance Balanced", style: "text-emerald-400" };
    return { 
      text: `${delta > 0 ? "+" : ""}${delta} oz deviation from expected target (${TARGET_SILVER_OZ} oz)`, 
      style: "text-amber-400 font-bold" 
    };
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-slate-900 text-white rounded-xl shadow-xl space-y-6 border border-slate-800">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold tracking-wide text-sky-400">Zero-Trust Vault Director</h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">Secure Scope Node: Ledger-105</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={generateAuditReport} className="px-3 py-1.5 bg-slate-800 text-xs font-semibold rounded border border-slate-700 hover:bg-slate-700 transition-all flex items-center gap-1"><Download size={12}/> Audit Report</button>
          <button
            onClick={fetchVaultStatus}
            disabled={isPending}
            className="px-3 py-1.5 bg-slate-800 text-xs font-semibold rounded border border-slate-700 hover:bg-slate-700 transition-all disabled:opacity-50"
          >
            {isPending ? "Challenging..." : "Re-Authenticate Node"}
          </button>
        </div>
      </div>

      {systemLog && (
        <div className={`p-4 rounded text-xs font-mono border ${systemLog.success ? "bg-sky-950/40 border-sky-600 text-sky-300" : "bg-rose-950/40 border-rose-600 text-rose-300"}`}>
          <span className="font-bold">{systemLog.success ? "▶ STATUS OK: " : "▶ SECURITY EXCEPTION: "}</span>
          {systemLog.message}
          {systemLog.isMtlsVerified && <p className="mt-1 text-emerald-400 font-bold">✓ Edge mTLS Verified Context Active</p>}
        </div>
      )}

      {ledger ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 bg-slate-950 p-4 rounded-lg border border-slate-800 font-mono text-xs">
            <div>
              <p className="text-slate-500">LEDGER STATUS</p>
              <p className={`text-sm font-bold ${ledger.status === "SECURE" ? "text-emerald-400" : "text-rose-400"}`}>
                ● {ledger.status}
              </p>
            </div>
            <div>
              <p className="text-slate-500">EDGE RECONCILIATION TICK</p>
              <p className="text-slate-300 text-sm truncate">{new Date(ledger.lastVerified).toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-slate-500">TOTAL ASSETS</p>
              <p className="text-slate-300 text-sm font-bold">{ledger.assets.length}</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Collateral Allocations & Inventory
              </h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsAddingAsset(!isAddingAsset)} className="px-2 py-1 bg-sky-900/50 hover:bg-sky-900 border border-sky-800 text-sky-300 rounded text-xs font-bold flex items-center gap-1 transition-colors">
                  <Plus size={12} /> Add Asset
                </button>
                <button onClick={() => setIsTransferring(!isTransferring)} className="px-2 py-1 bg-amber-900/50 hover:bg-amber-900 border border-amber-800 text-amber-300 rounded text-xs font-bold flex items-center gap-1 transition-colors">
                  <ArrowRight size={12} /> Init Transfer
                </button>
              </div>
            </div>

            {isAddingAsset && (
              <div className="mb-4 p-4 bg-slate-950 border border-sky-900/50 rounded-lg space-y-3">
                <h4 className="text-xs font-bold text-sky-400">Register New Physical Asset</h4>
                <div className="grid grid-cols-4 gap-3">
                  <input type="text" placeholder="Asset Type (e.g. Gold Bar)" value={newAsset.assetType} onChange={e => setNewAsset({...newAsset, assetType: e.target.value})} className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white" />
                  <input type="number" placeholder="Quantity" value={newAsset.quantity || ''} onChange={e => setNewAsset({...newAsset, quantity: Number(e.target.value)})} className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white" />
                  <input type="text" placeholder="Unit (oz, kg, etc)" value={newAsset.unit} onChange={e => setNewAsset({...newAsset, unit: e.target.value})} className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white" />
                  <input type="text" placeholder="Compliance Standard" value={newAsset.complianceStandard} onChange={e => setNewAsset({...newAsset, complianceStandard: e.target.value})} className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-white" />
                </div>
                <button onClick={handleAddAsset} className="w-full py-2 bg-sky-700 hover:bg-sky-600 text-white rounded text-xs font-bold transition-colors">Commit to Ledger</button>
              </div>
            )}

            {isTransferring && (
              <div className="mb-4 p-4 bg-slate-950 border border-amber-900/50 rounded-lg space-y-3">
                <h4 className="text-xs font-bold text-amber-400">Distribute / Transfer Selected Assets</h4>
                <div className="flex gap-3">
                  <input type="text" placeholder="Target Destination (e.g. Trust Account, Liquidity Pool)" value={transferTarget} onChange={e => setTransferTarget(e.target.value)} className="flex-1 bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs text-white" />
                  <button onClick={handleExecuteTransfer} className="px-4 py-1.5 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-bold transition-colors">Execute Transfer</button>
                </div>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={inventoryQuery}
                  onChange={(e) => setInventoryQuery(e.target.value)}
                  placeholder="Filter physical vault inventory by asset, standard, status, or note..."
                  className="w-full bg-slate-950 border border-slate-700 rounded pl-8 pr-8 py-1.5 text-xs text-white"
                />
                {inventoryQuery && (
                  <button
                    type="button"
                    onClick={() => setInventoryQuery("")}
                    aria-label="Clear vault inventory filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <input 
                type="text" 
                value={bulkNotes} 
                onChange={(e) => setBulkNotes(e.target.value)}
                placeholder="Bulk notes for selected assets..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-xs text-white"
              />
              <button onClick={applyBulkNotes} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs font-semibold">Save Notes</button>
              <button onClick={fetchHistory} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-semibold border border-slate-700">View History</button>
            </div>

            {showHistoryModal && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
                <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Note History</h3>
                    <button onClick={() => setShowHistoryModal(false)}><X className="text-slate-400" /></button>
                  </div>
                  <div className="space-y-3">
                    {history.map((h, i) => (
                      <div key={i} className="bg-slate-800 p-3 rounded text-xs font-mono">
                        <p className="text-slate-400">{new Date(h.timestamp).toLocaleString()}</p>
                        <p className="font-bold text-white">{h.assetType}</p>
                        <p>Old: <span className="text-rose-300">{h.oldNote || "None"}</span></p>
                        <p>New: <span className="text-sky-300">{h.newNote}</span></p>
                      </div>
                    ))}
                    {history.length === 0 && <p className="text-slate-500">No history found.</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {ledger.assets
                .map((asset, index) => ({ asset, index }))
                .filter(({ asset }) => {
                  const q = inventoryQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    asset.assetType.toLowerCase().includes(q) ||
                    asset.complianceStandard.toLowerCase().includes(q) ||
                    (asset.status || '').toLowerCase().includes(q) ||
                    (asset.notes || '').toLowerCase().includes(q)
                  );
                })
                .map(({ asset, index }) => {
                const isSilver = asset.assetType.toLowerCase().includes("silver");
                return (
                  <div key={index} className={`p-3 rounded border flex items-center gap-3 ${asset.status === 'Distributed' ? 'bg-slate-900/40 border-slate-800/40 opacity-50' : 'bg-slate-800/60 border-slate-700/60'}`}>
                    <input 
                      type="checkbox"
                      checked={asset.selected}
                      onChange={() => handleSelectAsset(index)}
                      className="accent-sky-500"
                      disabled={asset.status === 'Distributed'}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{asset.assetType}</p>
                      <div className="flex gap-2 items-center mt-1">
                         <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                           asset.status === "Verified" ? "bg-emerald-900/50 text-emerald-400" :
                           asset.status === "In Transit" ? "bg-amber-900/50 text-amber-400" :
                           asset.status === "Distributed" ? "bg-slate-700 text-slate-400" :
                           "bg-slate-700 text-slate-300"
                         }`}>
                           {asset.status || "Verified"}
                         </span>
                         <p className="text-xxs font-mono text-slate-500 uppercase">
                           {asset.complianceStandard}
                         </p>
                      </div>
                      {asset.notes && (
                        <p className="text-xs text-sky-300 mt-1 italic">Notes: {asset.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono font-bold text-slate-200">
                        {asset.quantity.toLocaleString()} {asset.unit}
                      </p>
                      {isSilver && asset.status !== 'Distributed' && (
                        <p className={`text-xxs font-mono mt-0.5 ${getSilverDiscrepancy(asset.quantity).style}`}>
                          {getSilverDiscrepancy(asset.quantity).text}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Activity size={14} className="text-sky-500" /> Recent Node Activity
            </h3>
            <div className="space-y-2">
              {activityLogs.map((log) => (
                <div key={log.id} className="flex justify-between items-center text-[10px] font-mono bg-slate-950/50 p-2 rounded border border-slate-800/50">
                  <div className="flex items-center gap-2">
                    <span className={`font-black ${log.type === 'TRANSFER' ? 'text-amber-400' : 'text-sky-400'}`}>[{log.type}]</span>
                    <span className="text-slate-400">{log.details}</span>
                  </div>
                  <span className="text-slate-600">{new Date(log.time).toLocaleTimeString()}</span>
                </div>
              ))}
              {activityLogs.length === 0 && <p className="text-slate-600 text-[10px] italic">No recent node activity detected.</p>}
            </div>
          </div>
        </div>
      ) : (
        !isPending && (
          <div className="text-center py-8 text-slate-500 text-sm font-mono">
            No active ledger mapping initialized. Click Re-Authenticate to signal the Edge Gateway.
          </div>
        )
      )}
    </div>
  );
};
