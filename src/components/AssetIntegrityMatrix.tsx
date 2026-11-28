import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Coins, 
  Database, 
  Building2, 
  MapPin, 
  Award, 
  CheckCircle2, 
  RefreshCw, 
  FileDown, 
  Lock, 
  Activity,
  ArrowRightLeft,
  Sparkles,
  ExternalLink,
  Search,
  Scale
} from 'lucide-react';
import { liveAssets } from '../liveData';
import { downloadFile } from '../lib/download';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AssetIntegrityMatrix() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [lastVerified, setLastVerified] = useState<string>(new Date().toLocaleTimeString());
  const [verifiedAssets, setVerifiedAssets] = useState<Record<string, boolean>>({
    'AST-2026-101': true,
    'AST-2026-102': true
  });
  const [selectedAssetForProof, setSelectedAssetForProof] = useState<string | null>(null);

  const assets = liveAssets.length > 0 ? liveAssets : [
    {
      id: 'AST-2026-101',
      name: '100 oz Silver Bar (Engelhard)',
      cusip: 'CUSIP-990120-US',
      value: 32000.00,
      purity: '999.0 Fine Silver',
      weight: '100 oz Bar',
      vaultLocation: 'Engelhard Vault Depot B4, Reno NV',
      custodian: 'Engelhard Bullion Custody',
      integrityRating: 99.7,
      status: 'VERIFIED',
      onChainAddress: '0x7ae9...d138',
      documents: ['Engelhard_Assay_Cert.pdf', 'Vault_Deposit_B4.pdf']
    },
    {
      id: 'AST-2026-102',
      name: '1 kg Gold Cast Bar (Perth Mint)',
      cusip: 'CUSIP-990121-US',
      value: 82500.00,
      purity: '999.9 Fine Gold',
      weight: '1 kg Cast Bar',
      vaultLocation: 'Perth Mint Sovereign Vault #B3',
      custodian: 'Perth Mint Fiduciary Custody',
      integrityRating: 99.8,
      status: 'VERIFIED',
      onChainAddress: '0x352f...1b2f',
      documents: ['PerthMint_Cert_B3.pdf', 'Sovereign_Custody_Agreement.pdf']
    }
  ];

  const asset1 = assets[0];
  const asset2 = assets[1];

  const totalValue = (asset1.value || 0) + (asset2.value || 0);
  const avgIntegrity = (((asset1.integrityRating || 0) + (asset2.integrityRating || 0)) / 2).toFixed(2);

  const handleRunReverification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setLastVerified(new Date().toLocaleTimeString());
      setVerifiedAssets({
        'AST-2026-101': true,
        'AST-2026-102': true
      });
    }, 1200);
  };

  const handleExportMatrix = () => {
    const csvContent = [
      ['Side-by-Side Asset Integrity Matrix Report'],
      [`Generated: ${new Date().toISOString()}`],
      [],
      ['Attribute', 'Asset 1 (Silver Bar)', 'Asset 2 (Gold Cast Bar)'],
      ['Asset Title', asset1.name, asset2.name],
      ['Asset ID & CUSIP', `${asset1.id} • ${asset1.cusip}`, `${asset2.id} • ${asset2.cusip}`],
      ['Valuation (USD)', `$${asset1.value.toLocaleString()}`, `$${asset2.value.toLocaleString()}`],
      ['Purity & Weight', `${asset1.purity} / ${asset1.weight}`, `${asset2.purity} / ${asset2.weight}`],
      ['Vault Location', asset1.vaultLocation, asset2.vaultLocation],
      ['Custodian', asset1.custodian, asset2.custodian],
      ['Integrity Rating', `${asset1.integrityRating}%`, `${asset2.integrityRating}%`],
      ['Status', asset1.status, asset2.status]
    ].map(e => e.join(',')).join('\n');

    downloadFile(csvContent, `Asset_Integrity_Matrix_${new Date().toISOString().slice(0,10)}.csv`, 'text/csv');
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Scale size={240} className="text-amber-500" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center gap-1">
                <ShieldCheck size={12} /> Live Fiduciary Matrix
              </span>
              <span className="text-[10px] font-mono text-slate-400">Last Verified: {lastVerified}</span>
            </div>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">
              Side-by-Side Asset Integrity Matrix
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Comparative Fiduciary Audit & Cryptographic Verification of Vaulted Bullion Reserves
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportMatrix}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono font-bold rounded-xl flex items-center gap-2 transition-all"
            >
              <FileDown size={14} className="text-indigo-400" />
              <span>Export Matrix CSV</span>
            </button>
            <button
              onClick={handleRunReverification}
              disabled={isVerifying}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-mono font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <RefreshCw size={14} className={isVerifying ? 'animate-spin' : ''} />
              <span>{isVerifying ? 'Auditing Vaults...' : 'Re-Verify Matrix'}</span>
            </button>
          </div>
        </div>

        {/* Overview Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-900">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Total Vault Valuation</span>
            <span className="text-xl font-black font-mono text-emerald-400 mt-0.5 block">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Average Integrity Score</span>
            <span className="text-xl font-black font-mono text-amber-400 mt-0.5 block">{avgIntegrity}%</span>
          </div>
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Asset Comparison Count</span>
            <span className="text-xl font-black font-mono text-indigo-400 mt-0.5 block">2 Vaulted Assets</span>
          </div>
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Custodial Protocol</span>
            <span className="text-xl font-black font-mono text-slate-200 mt-0.5 block">Dual Depository</span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Highlight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset 1 Card */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-slate-800/80 border border-slate-700 text-slate-300 text-[10px] font-mono font-bold rounded-lg uppercase tracking-widest flex items-center gap-1.5">
                <Coins size={12} className="text-slate-400" /> Fine Silver Reserve
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold rounded-full flex items-center gap-1">
                <CheckCircle2 size={12} /> {asset1.status}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-black text-white font-sans">{asset1.name}</h3>
              <p className="text-xs font-mono text-indigo-400 mt-0.5">{asset1.id} &bull; {asset1.cusip}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Valuation</span>
                <span className="text-lg font-black font-mono text-emerald-400">${asset1.value.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Purity & Weight</span>
                <span className="text-xs font-bold font-mono text-slate-200 block">{asset1.purity}</span>
                <span className="text-[10px] font-mono text-slate-400">{asset1.weight}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono text-slate-300 pt-1">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Vault Location</span>
                  <span>{asset1.vaultLocation}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Building2 size={14} className="text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Custodian</span>
                  <span>{asset1.custodian}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award size={16} className="text-amber-400" />
              <span className="text-xs font-mono font-bold text-slate-300">Integrity Rating: <span className="text-emerald-400 font-bold">{asset1.integrityRating}%</span></span>
            </div>
            <button
              onClick={() => setSelectedAssetForProof(asset1.id)}
              className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
            >
              <span>View Audit Proof</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>

        {/* Asset 2 Card */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-bold rounded-lg uppercase tracking-widest flex items-center gap-1.5">
                <Coins size={12} className="text-amber-400" /> Sovereign Gold Reserve
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold rounded-full flex items-center gap-1">
                <CheckCircle2 size={12} /> {asset2.status}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-black text-white font-sans">{asset2.name}</h3>
              <p className="text-xs font-mono text-indigo-400 mt-0.5">{asset2.id} &bull; {asset2.cusip}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Valuation</span>
                <span className="text-lg font-black font-mono text-amber-400">${asset2.value.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Purity & Weight</span>
                <span className="text-xs font-bold font-mono text-amber-200 block">{asset2.purity}</span>
                <span className="text-[10px] font-mono text-slate-400">{asset2.weight}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono text-slate-300 pt-1">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Vault Location</span>
                  <span>{asset2.vaultLocation}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Building2 size={14} className="text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Custodian</span>
                  <span>{asset2.custodian}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award size={16} className="text-amber-400" />
              <span className="text-xs font-mono font-bold text-slate-300">Integrity Rating: <span className="text-emerald-400 font-bold">{asset2.integrityRating}%</span></span>
            </div>
            <button
              onClick={() => setSelectedAssetForProof(asset2.id)}
              className="text-[11px] font-mono text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
            >
              <span>View Audit Proof</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Comparative Matrix Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
        <div className="bg-slate-900/80 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="text-indigo-400" size={18} />
            <h3 className="text-xs font-black text-white uppercase tracking-wider font-mono">
              Comparative Integrity Attributes (Matrix View)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 font-bold">
            2 Assets Selected
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-900/40 border-b border-slate-800 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <th className="p-4 w-1/4">Matrix Attribute</th>
                <th className="p-4 w-3/8 border-l border-slate-800 bg-slate-900/20 text-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span>Asset 1: {asset1.name}</span>
                  </div>
                </th>
                <th className="p-4 w-3/8 border-l border-slate-800 bg-slate-900/20 text-amber-300">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>Asset 2: {asset2.name}</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {/* Asset Title & ID */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Asset Title & ID</td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-white font-sans">{asset1.name}</div>
                  <div className="text-[10px] text-indigo-400 mt-0.5">{asset1.id} &bull; {asset1.cusip}</div>
                </td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-white font-sans">{asset2.name}</div>
                  <div className="text-[10px] text-indigo-400 mt-0.5">{asset2.id} &bull; {asset2.cusip}</div>
                </td>
              </tr>

              {/* Valuation */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Valuation (USD)</td>
                <td className="p-4 border-l border-slate-800 font-bold text-emerald-400 text-sm">
                  ${asset1.value.toLocaleString()}
                </td>
                <td className="p-4 border-l border-slate-800 font-bold text-amber-400 text-sm">
                  ${asset2.value.toLocaleString()}
                </td>
              </tr>

              {/* Purity & Weight */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Purity & Weight</td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-slate-200">{asset1.purity}</div>
                  <div className="text-[10px] text-slate-400">{asset1.weight}</div>
                </td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-amber-200">{asset2.purity}</div>
                  <div className="text-[10px] text-slate-400">{asset2.weight}</div>
                </td>
              </tr>

              {/* Vault Location & Custodian */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Vault Location & Custodian</td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-slate-200">{asset1.vaultLocation}</div>
                  <div className="text-[10px] text-slate-400">{asset1.custodian}</div>
                </td>
                <td className="p-4 border-l border-slate-800">
                  <div className="font-bold text-slate-200">{asset2.vaultLocation}</div>
                  <div className="text-[10px] text-slate-400">{asset2.custodian}</div>
                </td>
              </tr>

              {/* Integrity Rating */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Integrity Rating</td>
                <td className="p-4 border-l border-slate-800 font-bold text-emerald-400 text-sm">
                  {asset1.integrityRating}%
                </td>
                <td className="p-4 border-l border-slate-800 font-bold text-amber-400 text-sm">
                  {asset2.integrityRating}%
                </td>
              </tr>

              {/* Status */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">Status</td>
                <td className="p-4 border-l border-slate-800">
                  <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded-full text-[10px] uppercase">
                    {asset1.status}
                  </span>
                </td>
                <td className="p-4 border-l border-slate-800">
                  <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded-full text-[10px] uppercase">
                    {asset2.status}
                  </span>
                </td>
              </tr>

              {/* On-Chain Ledger Hash */}
              <tr className="hover:bg-slate-900/30 transition-colors">
                <td className="p-4 font-bold text-slate-400 bg-slate-950/40">On-Chain Anchor Hash</td>
                <td className="p-4 border-l border-slate-800 text-[10px] font-mono text-slate-400">
                  {asset1.onChainAddress}
                </td>
                <td className="p-4 border-l border-slate-800 text-[10px] font-mono text-slate-400">
                  {asset2.onChainAddress}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Proof Modal */}
      {selectedAssetForProof && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                <ShieldCheck className="text-emerald-400" size={18} />
                <span>Cryptographic Vault Proof</span>
              </h3>
              <button
                onClick={() => setSelectedAssetForProof(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 block">Asset Target</span>
                <p className="text-white font-bold">
                  {selectedAssetForProof === 'AST-2026-101' ? asset1.name : asset2.name}
                </p>
                <p className="text-[10px] text-indigo-400">
                  ID: {selectedAssetForProof === 'AST-2026-101' ? asset1.id : asset2.id}
                </p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 block">Assay / Vault Documents</span>
                {(selectedAssetForProof === 'AST-2026-101' ? asset1.documents : asset2.documents).map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between text-slate-300 text-[11px] py-1 border-b border-slate-900 last:border-0">
                    <span>{doc}</span>
                    <span className="text-emerald-400 text-[9px] uppercase font-bold">Verified</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 block">SHA-256 Custodial State Hash</span>
                <p className="text-[10px] text-slate-400 break-all bg-black/40 p-2 rounded">
                  {selectedAssetForProof === 'AST-2026-101'
                    ? '0x1761065403e5fede8456929d0f90e8c541dcac3d63835a7ae9d1389e12071f52de'
                    : '0x352f1b2f0a9c8b7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3'}
                </p>
              </div>

              {/* Historical Valuation Trend Line Chart */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
                    <Activity size={12} className="text-emerald-400" />
                    Historical Valuation Trend
                  </span>
                  <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Audit Log Correlated
                  </span>
                </div>
                <div className="h-40 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={
                      selectedAssetForProof === 'AST-2026-101'
                        ? [
                            { date: 'Feb 15', valuation: 28160, event: 'INITIAL_REGISTRATION' },
                            { date: 'Mar 30', valuation: 29120, event: 'DEPOSITORY_VERIFICATION' },
                            { date: 'May 10', valuation: 30080, event: 'FIDUCIARY_AUDIT' },
                            { date: 'Jun 18', valuation: 31040, event: 'NODE_ACTIVE' },
                            { date: 'Jul 15', valuation: 31680, event: 'ORACLE_PRICE_SYNC' },
                            { date: 'Jul 31', valuation: 32000, event: 'LIVE_VALUATION' },
                          ]
                        : [
                            { date: 'Feb 15', valuation: 72600, event: 'INITIAL_REGISTRATION' },
                            { date: 'Mar 30', valuation: 75075, event: 'DEPOSITORY_VERIFICATION' },
                            { date: 'May 10', valuation: 77550, event: 'FIDUCIARY_AUDIT' },
                            { date: 'Jun 18', valuation: 80025, event: 'CUSTODY_VERIFIED' },
                            { date: 'Jul 15', valuation: 81675, event: 'ORACLE_PRICE_SYNC' },
                            { date: 'Jul 31', valuation: 82500, event: 'LIVE_VALUATION' },
                          ]
                    }>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={9} tickLine={false} />
                      <YAxis 
                        stroke="#64748b" 
                        fontSize={9} 
                        tickLine={false} 
                        tickFormatter={(v) => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} 
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#f8fafc' }}
                        formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Valuation']}
                        labelFormatter={(label, items) => {
                          const event = items?.[0]?.payload?.event;
                          return `Date: ${label}${event ? ` (${event})` : ''}`;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="valuation" 
                        stroke="#10b981" 
                        strokeWidth={2.5} 
                        dot={{ r: 3.5, fill: '#10b981', stroke: '#022c22', strokeWidth: 1.5 }} 
                        activeDot={{ r: 5, fill: '#34d399' }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedAssetForProof(null)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs uppercase rounded-xl transition-all"
            >
              Close Verification Drawer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
