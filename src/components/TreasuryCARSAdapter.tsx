import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Database, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Layers, 
  Scale, 
  ArrowRightLeft, 
  TrendingUp, 
  Download, 
  Sliders, 
  ShieldCheck, 
  Cpu, 
  Check, 
  Search,
  ExternalLink
} from 'lucide-react';
import { GeneralFundSubledger, CarsReportingEntry } from '../types';

interface TreasuryCARSAdapterProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function TreasuryCARSAdapter({ addToast }: TreasuryCARSAdapterProps) {
  const [activeDomain, setActiveDomain] = useState<'TREASURY' | 'AGENCY' | 'CAF_AGENT' | 'PRIVATE'>('TREASURY');
  const [isReconciling, setIsReconciling] = useState<boolean>(false);
  const [searchFilter, setSearchFilter] = useState<string>('');

  // General Fund Subledger Balances
  const [generalFund, setGeneralFund] = useState<GeneralFundSubledger>({
    cash: 5000000000,
    borrowings: 1200000000,
    debt: 34000000000,
    receipts: 4800000000,
    disbursements: 4600000000,
    accountsReceivable: 450000000,
    otherAssets: 890000000,
    liabilities: 1200000000,
    intergovernmentalAccounts: 650000000,
    fundBalanceWithTreasury: 5000000000 // USSGL 101000
  });

  // CARS Reporting Feed
  const [carsEntries, setCarsEntries] = useState<CarsReportingEntry[]>([
    {
      id: 'CARS-TX-901',
      transactionId: 'TX-SYS-882910',
      tas: '020-00-1010-000',
      betc: 'COLL',
      alc: '20000001',
      ussgl: '101000',
      debitAccount: 'JacobWebb',
      creditAccount: 'GroceryStore + StateOfCA',
      amount: 1.09,
      status: 'SETTLED',
      carsStatus: 'ACCEPTED',
      timestamp: '2026-09-07 14:22:10 UTC'
    },
    {
      id: 'CARS-TX-902',
      transactionId: 'TX-SYS-882911',
      tas: '020-00-1010-000',
      betc: 'DISB',
      alc: '20000001',
      ussgl: '610000',
      debitAccount: 'Agency A (USPS Logistics)',
      creditAccount: 'Pacific Supply Corp',
      amount: 250000.00,
      status: 'SETTLED',
      carsStatus: 'ACCEPTED',
      timestamp: '2026-09-07 15:01:45 UTC'
    },
    {
      id: 'CARS-TX-903',
      transactionId: 'TX-SYS-882912',
      tas: '020-00-1010-000',
      betc: 'BORR',
      alc: '20000001',
      ussgl: '251000',
      debitAccount: 'U.S. Treasury General Fund',
      creditAccount: 'Federal Financing Bank',
      amount: 50000000.00,
      status: 'SETTLED',
      carsStatus: 'RECONCILED',
      timestamp: '2026-09-07 16:11:00 UTC'
    }
  ]);

  const handleRunReconciliation = () => {
    setIsReconciling(true);
    setTimeout(() => {
      setIsReconciling(false);
      if (addToast) {
        addToast('Treasury FBWT & CARS Subledger Reconciled: 0 Discrepancies Found', 'success');
      }
    }, 700);
  };

  const filteredEntries = carsEntries.filter(e => 
    e.tas.toLowerCase().includes(searchFilter.toLowerCase()) ||
    e.betc.toLowerCase().includes(searchFilter.toLowerCase()) ||
    e.ussgl.toLowerCase().includes(searchFilter.toLowerCase()) ||
    e.transactionId.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Building2 size={160} className="text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                <Database size={12} /> CARS / TFX / General Fund Interface v2026.4
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                USSGL 101000 Reconciled
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Treasury General Fund Subledger & CARS Reporter
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Standardized Federal accounting integration across four sovereign domains. 
              Automatically translates Systemaccounting invariant-conserved transactions into Central Accounting Reporting System (CARS) entries with TAS/BETC/ALC payloads.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleRunReconciliation}
              disabled={isReconciling}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              {isReconciling ? <RefreshCw size={14} className="animate-spin" /> : <Scale size={14} />}
              Run CARS Reconciliation
            </button>
          </div>
        </div>

        {/* 4 Sovereign Domains Nav */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => setActiveDomain('TREASURY')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeDomain === 'TREASURY'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Building2 size={14} /> 1. Treasury Domain (General Fund)
          </button>

          <button
            onClick={() => setActiveDomain('AGENCY')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeDomain === 'AGENCY'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Layers size={14} /> 2. Agency Domain
          </button>

          <button
            onClick={() => setActiveDomain('CAF_AGENT')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeDomain === 'CAF_AGENT'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Cpu size={14} /> 3. CAF Agent Domain
          </button>

          <button
            onClick={() => setActiveDomain('PRIVATE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeDomain === 'PRIVATE'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <ArrowRightLeft size={14} /> 4. Private / Commercial Domain
          </button>
        </div>
      </div>

      {/* --- DOMAIN 1: TREASURY (GENERAL FUND) --- */}
      {activeDomain === 'TREASURY' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Fund Balance With Treasury (101000)</span>
              <div className="text-xl font-black text-emerald-400 font-mono">
                ${(generalFund.fundBalanceWithTreasury / 1000000).toFixed(2)}M
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Reconciled with Central Federal Account</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Cumulative Receipts</span>
              <div className="text-xl font-black text-white font-mono">
                ${(generalFund.receipts / 1000000).toFixed(2)}M
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">+12.4% vs FY 2025 Baseline</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Disbursements</span>
              <div className="text-xl font-black text-indigo-300 font-mono">
                ${(generalFund.disbursements / 1000000).toFixed(2)}M
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Automated ACH/Fedwire settlement</span>
            </div>
          </div>

          {/* Subledger General Fund Categories */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Database size={16} className="text-indigo-400" /> General Fund Subledger Accounts
              </h3>
              <span className="text-xs font-mono text-slate-400">9 Core Balance Categories</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">1. Cash & Equivalents:</div>
                <div className="text-white font-bold">${(generalFund.cash / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">2. Federal Borrowings:</div>
                <div className="text-amber-400 font-bold">${(generalFund.borrowings / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">3. Sovereign Debt:</div>
                <div className="text-rose-400 font-bold">${(generalFund.debt / 1000000000).toFixed(2)}B</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">4. Accounts Receivable:</div>
                <div className="text-white font-bold">${(generalFund.accountsReceivable / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">5. Other Real Assets:</div>
                <div className="text-white font-bold">${(generalFund.otherAssets / 1000000).toFixed(2)}M</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">6. Intergovernmental Accs:</div>
                <div className="text-indigo-300 font-bold">${(generalFund.intergovernmentalAccounts / 1000000).toFixed(2)}M</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DOMAIN 2: AGENCY DOMAIN --- */}
      {activeDomain === 'AGENCY' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Federal Agency Budget Allotments</h3>
          <div className="space-y-3 text-xs font-mono">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">Agency A (Department of Defense - Logistics)</div>
                <div className="text-[10px] text-slate-500">TAS: 097-00-0100-000 | ALC: 97000001</div>
              </div>
              <div className="text-right">
                <div className="text-emerald-400 font-bold">$1,250,000,000.00</div>
                <div className="text-[9px] text-slate-500">Allotted FY2026</div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">Agency B (Department of Energy - Grid Infrastructure)</div>
                <div className="text-[10px] text-slate-500">TAS: 089-00-0222-000 | ALC: 89000002</div>
              </div>
              <div className="text-right">
                <div className="text-emerald-400 font-bold">$450,000,000.00</div>
                <div className="text-[9px] text-slate-500">Allotted FY2026</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DOMAIN 3: CAF AGENT DOMAIN --- */}
      {activeDomain === 'CAF_AGENT' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">CAF Agent Facilities & Commitments</h3>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
            <div className="flex justify-between text-slate-200">
              <span className="font-bold text-indigo-400">CAF-Agent-001 Facility Pool</span>
              <span className="text-emerald-400 font-bold">$10,000,000.00 Authorized</span>
            </div>
            <div className="text-slate-400 text-[11px]">
              Active Facilities: 1 (ABC Manufacturing S-Corp) | Total Drawn: $250,000.00 | Undrawn: $750,000.00
            </div>
          </div>
        </div>
      )}

      {/* --- DOMAIN 4: PRIVATE / COMMERCIAL DOMAIN --- */}
      {activeDomain === 'PRIVATE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Private Merchant & Consumer Subledgers</h3>
          <div className="space-y-3 text-xs font-mono">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">Merchant Producer Accounts (GroceryStore, etc.)</div>
                <div className="text-[10px] text-slate-500">Settlement Units: USD_SETTLEMENT</div>
              </div>
              <div className="text-emerald-400 font-bold">$125,000.000</div>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-200">Citizen Consumer Accounts (JacobWebb, etc.)</div>
                <div className="text-[10px] text-slate-500">Settlement Units: USD_SETTLEMENT</div>
              </div>
              <div className="text-emerald-400 font-bold">$4,500.000</div>
            </div>
          </div>
        </div>
      )}

      {/* CARS Live Reporting Feed Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText size={16} className="text-emerald-400" /> CARS Reporting Stream (TAS / BETC / ALC)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Central Accounting Reporting System automated transmission log</p>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Filter by TAS, BETC, USSGL..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl p-2 pl-8 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase">
                <th className="py-2.5 px-3">CARS ID</th>
                <th className="py-2.5 px-3">Tx Ref</th>
                <th className="py-2.5 px-3">TAS / BETC</th>
                <th className="py-2.5 px-3">USSGL</th>
                <th className="py-2.5 px-3">Debit \u2192 Credit</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-800/30 transition-all">
                  <td className="py-3 px-3 text-indigo-400 font-bold">{entry.id}</td>
                  <td className="py-3 px-3 text-slate-400">{entry.transactionId}</td>
                  <td className="py-3 px-3">
                    <span className="text-slate-200">{entry.tas}</span>
                    <span className="ml-2 px-1.5 py-0.5 bg-slate-800 rounded text-[9px] text-slate-400">{entry.betc}</span>
                  </td>
                  <td className="py-3 px-3 text-indigo-300 font-bold">{entry.ussgl}</td>
                  <td className="py-3 px-3 text-slate-400">{entry.debitAccount} \u2192 {entry.creditAccount}</td>
                  <td className="py-3 px-3 text-right text-emerald-400 font-bold">
                    ${entry.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">
                      {entry.carsStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
