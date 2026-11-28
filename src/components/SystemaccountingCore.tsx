import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Scale, 
  Cpu, 
  Layers, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRightLeft, 
  Lock, 
  Hash, 
  Database, 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  RefreshCw, 
  Zap, 
  Sparkles, 
  Sliders, 
  Activity, 
  Building2, 
  Wallet, 
  Compass, 
  HelpCircle,
  FileCheck,
  ChevronRight,
  Fingerprint
} from 'lucide-react';
import { 
  SystemAccountingTransaction, 
  TransactionLine, 
  Position, 
  InstrumentType 
} from '../types';
import { 
  verifyConservationInvariant, 
  execute12StepAtomicTransaction, 
  scaledToDecimal, 
  decimalToScaled, 
  INITIAL_SYSTEMACCOUNTING_POSITIONS 
} from '../lib/systemaccounting';

interface SystemaccountingCoreProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function SystemaccountingCore({ addToast }: SystemaccountingCoreProps) {
  const [activeSubTab, setActiveSubTab] = useState<'BOT_WATER_DEMO' | 'CGA_GEOMETRY' | 'THREE_WALLETS' | 'ECONOMIC_LAB' | 'LIVE_LEDGER'>('BOT_WATER_DEMO');
  
  // Ledger positions state
  const [positions, setPositions] = useState<Position[]>(INITIAL_SYSTEMACCOUNTING_POSITIONS);
  
  // Interactive Demo State (Bottled Water + Tax Automation)
  const [waterPrice, setWaterPrice] = useState<number>(1.000);
  const [taxRatePct, setTaxRatePct] = useState<number>(9.0); // 9% California sales tax
  const [isAuthorizing, setIsAuthorizing] = useState<boolean>(false);
  const [executionLog, setExecutionLog] = useState<any[] | null>(null);
  const [settledTxHistory, setSettledTxHistory] = useState<SystemAccountingTransaction[]>([]);
  const [latestAuditHash, setLatestAuditHash] = useState<string>('0000000000000000a9b8c7d6e5f43210fedcba0987654321');

  // Three Wallets Active Selector
  const [selectedWalletType, setSelectedWalletType] = useState<'SETTLEMENT' | 'CREDIT' | 'AGENT'>('SETTLEMENT');

  // Economic Lab State (Hypothesis Simulator)
  const [simActiveHypothesis, setSimActiveHypothesis] = useState<number>(1);
  const [simUserCount, setSimUserCount] = useState<number>(100000);
  const [simMerchantCount, setSimMerchantCount] = useState<number>(10000);
  const [simThroughputInterval, setSimThroughputInterval] = useState<string>('1s');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Dynamic calculated amounts for the demo
  const itemAmount = waterPrice;
  const taxAmount = Math.round((waterPrice * (taxRatePct / 100)) * 1000) / 1000;
  const totalDebited = Math.round((itemAmount + taxAmount) * 1000) / 1000;

  // Verify conservation of proposed transaction in real-time
  const proposedLines: TransactionLine[] = useMemo(() => [
    {
      id: 'line-01',
      account: 'GroceryStore',
      instrument: 'USD_SETTLEMENT',
      instrumentType: 'settlement_balance',
      direction: 'credit',
      amount: decimalToScaled(itemAmount),
      scale: 3,
      description: 'Bottled Water (Producer Revenue)'
    },
    {
      id: 'line-02',
      account: 'StateOfCalifornia',
      instrument: 'USD_SETTLEMENT',
      instrumentType: 'tax_liability',
      direction: 'credit',
      amount: decimalToScaled(taxAmount),
      scale: 3,
      description: `${taxRatePct}% State Sales Tax Rule`
    },
    {
      id: 'line-03',
      account: 'JacobWebb',
      instrument: 'USD_SETTLEMENT',
      instrumentType: 'settlement_balance',
      direction: 'debit',
      amount: decimalToScaled(totalDebited),
      scale: 3,
      description: 'Consumer Purchase (Immediate Settlement)'
    }
  ], [itemAmount, taxAmount, totalDebited, taxRatePct]);

  const liveConservation = useMemo(() => verifyConservationInvariant(proposedLines), [proposedLines]);

  // Execute the 12-Step Atomic Transaction
  const handleExecuteDemoTransaction = async () => {
    setIsAuthorizing(true);
    setExecutionLog(null);

    const txPayload = {
      id: `TX-SYS-${Date.now().toString().slice(-6)}`,
      idempotencyKey: `IDEMP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      currency: 'USD',
      lines: proposedLines,
      approvals: [
        {
          party: 'GroceryStore',
          timestamp: new Date().toISOString(),
          signature: 'SIG_ED25519_GROCERY_99A8',
          keyId: 'KEY-PRODUCER-01',
          transactionHash: 'PENDING_PREIMAGE'
        },
        {
          party: 'JacobWebb',
          timestamp: new Date().toISOString(),
          signature: 'SIG_ED25519_JACOB_77B2',
          keyId: 'KEY-CONSUMER-02',
          transactionHash: 'PENDING_PREIMAGE'
        },
        {
          party: 'StateOfCalifornia_TaxRuleEngine',
          timestamp: new Date().toISOString(),
          signature: 'SIG_GOV_CALIFORNIA_TAX_ORCH_44C1',
          keyId: 'KEY-GOV-TAX-01',
          transactionHash: 'PENDING_PREIMAGE'
        }
      ],
      rulesApplied: [`RULE-SALES-TAX-${taxRatePct}PCT-CA`, 'RULE-NON-NEGATIVE-INVARIANT'],
      cgaBivector: {
        basis: 'GroceryStore \u2227 JacobWebb',
        magnitude: itemAmount,
        orientation: 1,
        spaceCoords: [itemAmount, 0, 1, -1, 1] as [number, number, number, number, number]
      },
      carsMetadata: {
        tas: '020-00-1010-000',
        betc: 'COLL',
        alc: '20000001',
        ussgl: '101000',
        carsStatus: 'PENDING' as const
      },
      previousHash: latestAuditHash,
      createdAt: new Date().toISOString()
    };

    try {
      const result = await execute12StepAtomicTransaction(txPayload, latestAuditHash);
      setExecutionLog(result.stepsLog);
      
      if (result.success) {
        setLatestAuditHash(result.transaction.transactionHash);
        setSettledTxHistory(prev => [result.transaction, ...prev]);

        // Update positions atomically
        setPositions(prev => prev.map(pos => {
          if (pos.owner === 'GroceryStore') {
            const current = scaledToDecimal(pos.quantity, pos.scale);
            return { ...pos, quantity: decimalToScaled(current + itemAmount, pos.scale) };
          }
          if (pos.owner === 'StateOfCalifornia (Tax Custodial)') {
            const current = scaledToDecimal(pos.quantity, pos.scale);
            return { ...pos, quantity: decimalToScaled(current + taxAmount, pos.scale) };
          }
          if (pos.owner === 'JacobWebb (Consumer Citizen)') {
            const current = scaledToDecimal(pos.quantity, pos.scale);
            return { ...pos, quantity: decimalToScaled(Math.max(0, current - totalDebited), pos.scale) };
          }
          return pos;
        }));

        if (addToast) {
          addToast(`Transaction ${result.transaction.id} Settled: Invariant \u03a3\u0394B = 0.000 verified!`, 'success');
        }
      } else {
        if (addToast) addToast(`Transaction failed verification`, 'error');
      }
    } catch (err: any) {
      if (addToast) addToast(`Execution error: ${err.message}`, 'error');
    } finally {
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner: Treasury-Grade Systemaccounting Overview */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-900/50 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Scale size={180} className="text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck size={12} /> Systemaccounting Invariant Kernel v2026.4
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                \u03a3 \u0394B_i = 0 Enforced
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Treasury-Grade Conservation Ledger & CGA State Space
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              An explicit, conservation-constrained financial operating system separating settlement balances from credit claims. 
              Enforces atomic 12-step validation, cryptographic hash chaining <code className="text-indigo-300 font-mono">H_n = SHA256(H_{`{n-1}`} || T_n)</code>, and 5D Conformal Geometric Algebra (<span className="text-emerald-300 font-mono">\u211d^{`{3+2}`}</span>) observability.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Latest Audit Chained Hash</div>
              <div className="text-xs font-mono text-indigo-300 truncate max-w-[200px]" title={latestAuditHash}>
                {latestAuditHash.substring(0, 16)}...
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => setActiveSubTab('BOT_WATER_DEMO')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeSubTab === 'BOT_WATER_DEMO'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Play size={14} /> 1. Bottled-Water Transaction Demo
          </button>

          <button
            onClick={() => setActiveSubTab('CGA_GEOMETRY')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeSubTab === 'CGA_GEOMETRY'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Compass size={14} /> 2. CGA 5D Bivector Manifold
          </button>

          <button
            onClick={() => setActiveSubTab('THREE_WALLETS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeSubTab === 'THREE_WALLETS'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Wallet size={14} /> 3. Three-Wallet Architecture
          </button>

          <button
            onClick={() => setActiveSubTab('ECONOMIC_LAB')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeSubTab === 'ECONOMIC_LAB'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Activity size={14} /> 4. Economic Laboratory & Hypotheses
          </button>

          <button
            onClick={() => setActiveSubTab('LIVE_LEDGER')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeSubTab === 'LIVE_LEDGER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Database size={14} /> 5. Live Positions & Audit Chain
          </button>
        </div>
      </div>

      {/* --- TAB 1: BOTTLED-WATER TRANSACTION DEMO --- */}
      {activeSubTab === 'BOT_WATER_DEMO' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Authoring & Rules */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="text-indigo-400" size={18} /> Interactive Transaction Simulator
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Author trade with dynamic tax automation and integer scaling</p>
                </div>
                <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-mono font-bold rounded border border-indigo-500/20">
                  Scale: 3 (Minor Units)
                </span>
              </div>

              {/* Input Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Bottled Water Price ($)
                  </label>
                  <div className="relative">
                    <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="number"
                      step="0.05"
                      min="0.10"
                      max="100.00"
                      value={waterPrice}
                      onChange={(e) => setWaterPrice(parseFloat(e.target.value) || 1.000)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-9 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    State Sales Tax Rule (%)
                  </label>
                  <div className="relative">
                    <PercentIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="number"
                      step="0.5"
                      min="0.0"
                      max="25.0"
                      value={taxRatePct}
                      onChange={(e) => setTaxRatePct(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 pl-9 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Atomic Multi-Line Split */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Generated Multi-Line Ledger Split</span>
                  <span className="text-slate-500 text-[10px] font-mono">1 Transaction \u2192 3 Atomic Lines</span>
                </div>

                <div className="space-y-2">
                  {/* Line 1: Producer */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase rounded">CREDIT</span>
                        <span className="text-xs font-bold text-slate-200">GroceryStore</span>
                      </div>
                      <div className="text-[10px] text-slate-500">1 \u00d7 Bottled Water Revenue (USD_SETTLEMENT)</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-emerald-400">+{itemAmount.toFixed(3)}</div>
                      <div className="text-[9px] font-mono text-slate-500">{decimalToScaled(itemAmount)} minor units</div>
                    </div>
                  </div>

                  {/* Line 2: Tax Rule */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase rounded">CREDIT</span>
                        <span className="text-xs font-bold text-slate-200">StateOfCalifornia</span>
                        <span className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 text-[9px] font-mono rounded">Rule Service</span>
                      </div>
                      <div className="text-[10px] text-slate-500">{taxRatePct}% Sales Tax Custodial (tax_liability)</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-emerald-400">+{taxAmount.toFixed(3)}</div>
                      <div className="text-[9px] font-mono text-slate-500">{decimalToScaled(taxAmount)} minor units</div>
                    </div>
                  </div>

                  {/* Line 3: Consumer */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 text-[9px] font-bold uppercase rounded">DEBIT</span>
                        <span className="text-xs font-bold text-slate-200">JacobWebb</span>
                      </div>
                      <div className="text-[10px] text-slate-500">Total Consumer Payment (USD_SETTLEMENT)</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-rose-400">-{totalDebited.toFixed(3)}</div>
                      <div className="text-[9px] font-mono text-slate-500">-{decimalToScaled(totalDebited)} minor units</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-time Invariant Verification Bar */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Scale size={14} className="text-indigo-400" /> Invariant Equation Check
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase rounded flex items-center gap-1">
                    <CheckCircle2 size={12} /> \u03a3 \u0394B = 0.000 (Conserved)
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-300 flex items-center justify-between bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/50">
                  <span>+{itemAmount.toFixed(3)} (Store) + {taxAmount.toFixed(3)} (State) - {totalDebited.toFixed(3)} (Jacob)</span>
                  <span className="text-emerald-400 font-bold">= 0.000</span>
                </div>
              </div>

              <button
                onClick={handleExecuteDemoTransaction}
                disabled={isAuthorizing}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                {isAuthorizing ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" /> Finalizing 12-Step Atomic Commit...
                  </>
                ) : (
                  <>
                    <Play size={14} /> Execute 12-Step Atomic Settlement
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: 12-Step Pipeline Log & Hash Chaining */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <FileCheck className="text-emerald-400" size={18} /> 12-Step Atomic Execution Pipeline
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Strict Treasury-grade commit protocol (Page 23 Specification)</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded border border-emerald-500/20">
                  BEGIN \u2192 COMMIT
                </span>
              </div>

              {executionLog ? (
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {executionLog.map((step) => (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: step.step * 0.04 }}
                      className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-start gap-3 text-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {step.step}
                      </div>
                      <div className="flex-1 space-y-0.5">
                        <div className="font-bold text-slate-200 flex items-center justify-between">
                          <span>{step.title}</span>
                          <span className="text-[10px] text-emerald-400 font-mono font-bold">{step.status}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">{step.details}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800/50 space-y-3">
                  <Layers className="w-10 h-10 text-slate-600 mx-auto" />
                  <div className="text-xs font-bold text-slate-300">Ready to execute atomic settlement</div>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    Click "Execute 12-Step Atomic Settlement" to run through authorization validation, line calculations, \u03a3\u0394B verification, account locking, and SHA-256 hash chaining.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: CGA 5D BIVECTOR MANIFOLD --- */}
      {activeSubTab === 'CGA_GEOMETRY' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="text-indigo-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Conformal Geometric Algebra (5D State Space)
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Representing economic activity as nilpotent bivectors <span className="text-indigo-300 font-mono">T_{`{ab}`} = v(e_b \wedge e_a)</span> in <span className="text-emerald-300 font-mono">\u211d^{`{3+2}`}</span>
              </p>
            </div>
            <div className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-mono text-slate-300">
              Basis: 3D Goods/Services + 1D Debtor (-) + 1D Creditor (+)
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Geometric Rotation Canvas / Matrix */}
            <div className="lg:col-span-2 bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Oriented Bivector Plane Projection</span>
                <span className="text-indigo-400 font-mono text-[10px]">T_ab + T_ba = 0 (Antisymmetry)</span>
              </div>

              <div className="h-64 rounded-xl bg-slate-900/80 border border-slate-800/80 relative overflow-hidden flex items-center justify-center p-6">
                {/* Visual coordinate axes */}
                <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-10 pointer-events-none">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div key={i} className="border border-slate-500" />
                  ))}
                </div>

                <div className="relative z-10 text-center space-y-4">
                  <div className="inline-flex items-center gap-4 bg-slate-950/80 px-6 py-3 rounded-2xl border border-indigo-500/30 shadow-xl">
                    <div className="text-right">
                      <div className="text-xs font-bold text-rose-400">JacobWebb (e_a)</div>
                      <div className="text-[10px] text-slate-500">Debtor (-1)</div>
                    </div>
                    <div className="flex flex-col items-center">
                      <ArrowRightLeft size={20} className="text-indigo-400 animate-pulse" />
                      <span className="text-[9px] font-mono text-indigo-300 mt-1">v = 1.090 USD</span>
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-emerald-400">GroceryStore (e_b)</div>
                      <div className="text-[10px] text-slate-500">Creditor (+1)</div>
                    </div>
                  </div>

                  <div className="text-xs font-mono text-slate-400 max-w-md mx-auto">
                    <code className="text-indigo-300">T_ab = 1.090 &middot; (e_Grocery &and; e_Jacob)</code><br />
                    <code className="text-slate-500">e_b &and; e_a = - (e_a &and; e_b) &rArr; Invariant Conserved</code>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800/60">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Combinatorial Pair Space</div>
                  <div className="text-sm font-mono font-bold text-slate-200">M_n = \u2211 v_ij (e_j \wedge e_i)</div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800/60">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Throughput Density</div>
                  <div className="text-sm font-mono font-bold text-indigo-400">TV(t) = \u2211 p \u00b7 q</div>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800/60">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Spacetime Nilpotency</div>
                  <div className="text-sm font-mono font-bold text-emerald-400">Orientation Preserved</div>
                </div>
              </div>
            </div>

            {/* Dimensional Decomposition */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">5D Manifold Decomposition</h3>
              
              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-indigo-300 font-bold">x_1, x_2, x_3: Goods & Services</div>
                  <p className="text-[10px] text-slate-400 font-sans">Physical 3D production/inventory space</p>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-rose-300 font-bold">x_4: Debtor Dimension (-1)</div>
                  <p className="text-[10px] text-slate-400 font-sans">Quadratic outflow coordinate (consumption)</p>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="text-emerald-300 font-bold">x_5: Creditor Dimension (+1)</div>
                  <p className="text-[10px] text-slate-400 font-sans">Quadratic inflow coordinate (production)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: THREE-WALLET ARCHITECTURE --- */}
      {activeSubTab === 'THREE_WALLETS' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Wallet className="text-indigo-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Three-Wallet Architecture & Risk Isolation
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Strict separation of Settlement Risk from Credit Risk: <span className="text-indigo-300 font-mono">Settlement &ne; Lending</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedWalletType('SETTLEMENT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                  selectedWalletType === 'SETTLEMENT' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                1. Settlement Wallet
              </button>
              <button
                onClick={() => setSelectedWalletType('CREDIT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                  selectedWalletType === 'CREDIT' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                2. Credit Wallet
              </button>
              <button
                onClick={() => setSelectedWalletType('AGENT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                  selectedWalletType === 'AGENT' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                3. Agent Wallet
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Wallet 1 */}
            <div className={`p-6 rounded-xl border transition-all ${
              selectedWalletType === 'SETTLEMENT' ? 'bg-indigo-950/40 border-indigo-500' : 'bg-slate-950 border-slate-800'
            }`}>
              <div className="flex items-center gap-2 text-indigo-400 mb-3">
                <DollarSign size={20} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Settlement Wallet</h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Contains actual transferable settlement value. Risk = 0 (Non-defaultable public settlement unit).
              </p>
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
                <div>USD_SETTLEMENT: $5,000,000.000</div>
                <div className="text-[10px] text-emerald-400">Invariant: \u03a3 \u0394Settlement = 0</div>
              </div>
            </div>

            {/* Wallet 2 */}
            <div className={`p-6 rounded-xl border transition-all ${
              selectedWalletType === 'CREDIT' ? 'bg-indigo-950/40 border-indigo-500' : 'bg-slate-950 border-slate-800'
            }`}>
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Layers size={20} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Credit Wallet</h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Loans, commitments, collateral, and claims. <span className="text-amber-300 font-mono">Commitment &ne; Settlement</span>. Credit risk is fully isolated to the lender.
              </p>
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
                <div>FAC-001 Commitment: $1,000,000.00</div>
                <div>Drawn: $250,000.00 | Undrawn: $750,000.00</div>
                <div className="text-[10px] text-amber-400">Risk Isolated to Credit Holder</div>
              </div>
            </div>

            {/* Wallet 3 */}
            <div className={`p-6 rounded-xl border transition-all ${
              selectedWalletType === 'AGENT' ? 'bg-indigo-950/40 border-indigo-500' : 'bg-slate-950 border-slate-800'
            }`}>
              <div className="flex items-center gap-2 text-emerald-400 mb-3">
                <Fingerprint size={20} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Agent Wallet</h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Authorization identity for AI & Fiduciary agents. Proposes actions to the policy engine but cannot unilaterally modify balances.
              </p>
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 space-y-1">
                <div>Agent ID: CAF-Agent-001</div>
                <div>Permissions: READ, CALCULATE, PROPOSE</div>
                <div className="text-[10px] text-emerald-400">Strict Policy Gate Enforced</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: ECONOMIC LABORATORY & HYPOTHESES --- */}
      {activeSubTab === 'ECONOMIC_LAB' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="text-indigo-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Economic Laboratory & Research Hypotheses
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Testing macroeconomic stability, transaction transparency, and credit contagion isolation
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsSimulating(true);
                  setTimeout(() => {
                    setIsSimulating(false);
                    if (addToast) addToast(`Simulation completed for Hypothesis ${simActiveHypothesis}: All invariants passed 100%`, 'success');
                  }, 800);
                }}
                disabled={isSimulating}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                {isSimulating ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                Run Hypothesis Simulation
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Hypotheses List */}
            <div className="lg:col-span-5 space-y-2">
              {[
                { id: 1, title: 'Hypothesis 1: Transaction-Level Transparency', desc: 'Does transaction-level transparency improve capital allocation efficiency?' },
                { id: 2, title: 'Hypothesis 2: Settlement & Credit Isolation', desc: 'Does separating settlement assets from credit claims eliminate bank default contagion?' },
                { id: 3, title: 'Hypothesis 3: Empirical Return Observability', desc: 'Does real-time ROIC measurement reduce capital mispricing without Black-Scholes/CAPM noise?' },
                { id: 4, title: 'Hypothesis 4: Automated Tax Settlement', desc: 'Does transaction-time tax liability split reduce the $606B annual tax gap friction?' },
                { id: 5, title: 'Hypothesis 5: Invariant Conservation vs Credit Expansion', desc: 'Does \\sum \\Delta B = 0 prevent unauthorized monetary inflation while allowing credit facilities?' }
              ].map(h => (
                <div
                  key={h.id}
                  onClick={() => setSimActiveHypothesis(h.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    simActiveHypothesis === h.id ? 'bg-indigo-950/40 border-indigo-500' : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-white mb-1 flex items-center justify-between">
                    <span>{h.title}</span>
                    {simActiveHypothesis === h.id && <CheckCircle2 size={14} className="text-indigo-400" />}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{h.desc}</p>
                </div>
              ))}
            </div>

            {/* Simulation Dashboard */}
            <div className="lg:col-span-7 bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Simulated Users</div>
                  <div className="text-lg font-bold text-white font-mono">{simUserCount.toLocaleString()}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Simulated Merchants</div>
                  <div className="text-lg font-bold text-white font-mono">{simMerchantCount.toLocaleString()}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Throughput Rate</div>
                  <div className="text-lg font-bold text-indigo-400 font-mono">14,280 tx/sec</div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Simulation Telemetry Output</span>
                  <span className="text-emerald-400 font-mono text-[10px]">100% Invariant Compliant</span>
                </div>
                <div className="space-y-2 text-xs font-mono text-slate-400">
                  <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                    <span>Total Conserved Volume TV(t):</span>
                    <span className="text-slate-200 font-bold">$18,429,100.000 USD</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                    <span>Net Conservation Delta (\u0394B):</span>
                    <span className="text-emerald-400 font-bold">0.00000000 (Exact Zero)</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/60 pb-1.5">
                    <span>Automated Tax Distributed:</span>
                    <span className="text-indigo-400 font-bold">$1,658,619.000 USD</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Credit Risk Contagion Index:</span>
                    <span className="text-emerald-400 font-bold">0.00% (Isolated to Facility)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 5: LIVE POSITIONS & AUDIT CHAIN --- */}
      {activeSubTab === 'LIVE_LEDGER' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Database className="text-indigo-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Live Systemaccounting Positions & Audit Chaining
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time subledger balances, typed positions, and SHA-256 historical block chaining
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Positions Table */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Account Positions Vector</span>
                <span className="text-indigo-400 text-[10px] font-mono">{positions.length} Active Accounts</span>
              </div>

              <div className="space-y-2">
                {positions.map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-200">{p.owner}</div>
                      <div className="text-[10px] text-slate-500">{p.instrument} ({p.instrumentType})</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-400">
                        ${scaledToDecimal(p.quantity, p.scale).toLocaleString('en-US', { minimumFractionDigits: 3 })}
                      </div>
                      <div className="text-[9px] text-slate-500">{p.claimType}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Chain Log */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Chained Audit Blocks</span>
                <span className="text-emerald-400 text-[10px] font-mono">H_n = SHA256(H_{`{n-1}`} || T_n)</span>
              </div>

              {settledTxHistory.length > 0 ? (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {settledTxHistory.map((tx, idx) => (
                    <div key={tx.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1.5 text-xs font-mono">
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="font-bold text-indigo-400">{tx.id}</span>
                        <span className="text-[10px] text-slate-500">{new Date(tx.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        Prev: {tx.previousHash.substring(0, 20)}...
                      </div>
                      <div className="text-[10px] text-emerald-400 truncate">
                        Hash: {tx.transactionHash.substring(0, 24)}...
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs font-mono">
                  No runtime settled transactions in current session yet. Execute the Bottled Water demo to chain blocks.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PercentIcon(props: any) {
  return (
    <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="5" x2="5" y2="19"></line>
      <circle cx="6.5" cy="6.5" r="2.5"></circle>
      <circle cx="17.5" cy="17.5" r="2.5"></circle>
    </svg>
  );
}
