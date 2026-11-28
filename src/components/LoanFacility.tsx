import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Layers, 
  ShieldCheck, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Scale, 
  ArrowRight, 
  Lock, 
  RefreshCw, 
  Play, 
  PieChart, 
  Activity, 
  FileText, 
  Cpu, 
  Briefcase, 
  Coins, 
  Ban, 
  Sparkles,
  Zap,
  Sliders,
  Award
} from 'lucide-react';
import { FacilityLoan, FacilityCollateral, SCorpOperatingPerformance } from '../types';
import { calculateFacilityMetrics, INITIAL_FACILITY_LOANS } from '../lib/systemaccounting';

interface LoanFacilityProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function LoanFacility({ addToast }: LoanFacilityProps) {
  const [facilities, setFacilities] = useState<FacilityLoan[]>(INITIAL_FACILITY_LOANS);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('FAC-000001');

  // Interactive Draw & Repayment State
  const [drawAmountInput, setDrawAmountInput] = useState<number>(50000);
  const [repayPrincipalInput, setRepayPrincipalInput] = useState<number>(20000);
  const [repayInterestInput, setRepayInterestInput] = useState<number>(1500);
  const [repayFeeInput, setRepayFeeInput] = useState<number>(100);

  // S-Corp Operating Metrics Form
  const [sCorpPerf, setSCorpPerf] = useState<SCorpOperatingPerformance>({
    companyName: 'ABC Manufacturing S-Corp',
    revenue: 5000000,
    expenses: 4250000,
    operatingProfit: 750000,
    operatingMargin: 0.15,
    cashFlow: 600000,
    existingDebt: 1000000,
    debtService: 200000,
    facilityRequested: 2000000,
    publishedAt: new Date().toISOString()
  });

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DRAW_REPAY' | 'COLLATERAL_LTV' | 'DEFAULT_ISOLATION'>('OVERVIEW');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const activeFacility = useMemo(() => {
    return facilities.find(f => f.facilityId === selectedFacilityId) || facilities[0];
  }, [facilities, selectedFacilityId]);

  // Derived metrics based on current facility and S-Corp performance
  const metrics = useMemo(() => {
    return calculateFacilityMetrics({
      commitment: activeFacility.commitment,
      drawn: activeFacility.drawn,
      collateral: activeFacility.collateral,
      performance: sCorpPerf
    });
  }, [activeFacility, sCorpPerf]);

  // Handle Draw Request
  const handleExecuteDraw = () => {
    if (drawAmountInput <= 0) return;
    if (drawAmountInput > activeFacility.undrawn) {
      if (addToast) addToast(`Draw exceeds undrawn commitment ($${activeFacility.undrawn.toLocaleString()})`, 'error');
      return;
    }

    if (metrics.controlStatus === 'DRAWS_BLOCKED') {
      if (addToast) addToast(`Draw blocked: Current LTV (${(metrics.currentLtv * 100).toFixed(1)}%) exceeds maximum limit 80%`, 'error');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setFacilities(prev => prev.map(f => {
        if (f.facilityId === activeFacility.facilityId) {
          const newDrawn = f.drawn + drawAmountInput;
          const newUndrawn = Math.max(0, f.commitment - newDrawn);
          return {
            ...f,
            drawn: newDrawn,
            undrawn: newUndrawn
          };
        }
        return f;
      }));

      if (addToast) {
        addToast(`Draw of $${drawAmountInput.toLocaleString()} approved by CAF Policy Engine and settled atomically!`, 'success');
      }
    }, 600);
  };

  // Handle Repayment Execution (Principal, Interest, Servicing Fee)
  const handleExecuteRepayment = () => {
    const totalPayment = repayPrincipalInput + repayInterestInput + repayFeeInput;
    if (totalPayment <= 0) return;

    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setFacilities(prev => prev.map(f => {
        if (f.facilityId === activeFacility.facilityId) {
          const newDrawn = Math.max(0, f.drawn - repayPrincipalInput);
          const newUndrawn = Math.min(f.commitment, f.commitment - newDrawn);
          return {
            ...f,
            drawn: newDrawn,
            undrawn: newUndrawn
          };
        }
        return f;
      }));

      if (addToast) {
        addToast(`Repayment of $${totalPayment.toLocaleString()} ($${repayPrincipalInput} Principal, $${repayInterestInput} Interest, $${repayFeeInput} Fee) distributed!`, 'success');
      }
    }, 600);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-indigo-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Building2 size={160} className="text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                <Briefcase size={12} /> CAF Agent Credit Engine v2026.4
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                Commitment \u2260 Settlement (Risk Isolated)
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Capital Allocation Facility (CAF) & Credit Marketplace
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Managing first-class facility loans, automated multi-line drawdowns, empirical risk calculations (<span className="text-indigo-300 font-mono">DSCR, LTV, ROIC, Debt/EBITDA</span>), and default-risk isolation. 
              Credit authorizations are strictly separated from settlement balance creation.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Facility ID</div>
              <div className="text-xs font-mono font-bold text-indigo-300">{activeFacility.facilityId}</div>
            </div>
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Control Status</div>
              <div className={`text-xs font-mono font-bold ${
                metrics.controlStatus === 'NORMAL' ? 'text-emerald-400' :
                metrics.controlStatus === 'WARNING' ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {metrics.controlStatus}
              </div>
            </div>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'OVERVIEW'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Briefcase size={14} /> 1. Facility Overview & Metrics
          </button>

          <button
            onClick={() => setActiveTab('DRAW_REPAY')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'DRAW_REPAY'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <ArrowRight size={14} /> 2. Drawdowns & Multi-Line Repayment
          </button>

          <button
            onClick={() => setActiveTab('COLLATERAL_LTV')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'COLLATERAL_LTV'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <ShieldCheck size={14} /> 3. Collateral Haircut & LTV Gate
          </button>

          <button
            onClick={() => setActiveTab('DEFAULT_ISOLATION')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'DEFAULT_ISOLATION'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Ban size={14} /> 4. Default Isolation & Recovery
          </button>
        </div>
      </div>

      {/* --- TAB 1: FACILITY OVERVIEW & EMPIRICAL METRICS --- */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Total Commitment</span>
              <div className="text-xl font-black text-white font-mono">
                ${activeFacility.commitment.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <span className="text-[10px] text-indigo-400 font-mono">Promise to lend (Not settled cash)</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Drawn Balance</span>
              <div className="text-xl font-black text-amber-400 font-mono">
                ${activeFacility.drawn.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Utilization: {(metrics.facilityUtilization * 100).toFixed(1)}%
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Undrawn Available</span>
              <div className="text-xl font-black text-emerald-400 font-mono">
                ${activeFacility.undrawn.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Available for draw request</span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Empirical Rate (ROIC Benchmark)</span>
              <div className="text-xl font-black text-indigo-300 font-mono">
                {(activeFacility.rate.value * 100).toFixed(2)}%
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Transparent market pricing</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Facility Structure & Participants */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Briefcase size={16} className="text-indigo-400" /> Facility Ownership & Syndication
                </h3>
                <span className="text-xs font-mono text-emerald-400 font-bold">STATUS: {activeFacility.status}</span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-xs font-mono border-b border-slate-800/60 pb-2">
                  <span className="text-slate-400">Borrower:</span>
                  <span className="text-slate-200 font-bold">{activeFacility.borrower}</span>
                </div>
                <div className="flex justify-between text-xs font-mono border-b border-slate-800/60 pb-2">
                  <span className="text-slate-400">CAF Agent (Risk Router):</span>
                  <span className="text-indigo-400 font-bold">{activeFacility.agent}</span>
                </div>
                <div className="flex justify-between text-xs font-mono border-b border-slate-800/60 pb-2">
                  <span className="text-slate-400">Maturity Date:</span>
                  <span className="text-slate-200 font-bold">{activeFacility.maturity}</span>
                </div>
              </div>

              {/* Syndication Breakdown */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Lender Syndicate Allocations</div>
                <div className="space-y-2">
                  {activeFacility.lenders.map((lender, i) => (
                    <div key={i} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs font-mono">
                      <div>
                        <div className="font-bold text-slate-200">{lender.lenderId}</div>
                        <div className="text-[10px] text-slate-500">Share: {(lender.sharePct * 100).toFixed(0)}%</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-400">${lender.commitmentAmount.toLocaleString()}</div>
                        <div className="text-[9px] text-slate-500">Committed Tranche</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Empirical Risk Calculations */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity size={16} className="text-indigo-400" /> Empirical Credit Metrics
                </h3>
                <span className="text-[10px] text-slate-500 font-mono">Live Accounting Signals</span>
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Debt Service Coverage (DSCR):</span>
                    <span className="font-bold text-emerald-400">{metrics.currentDscr.toFixed(2)}x</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    DSCR = CashFlow / DebtService (Min Covenant: {activeFacility.covenants.minDscr}x)
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Current LTV Ratio:</span>
                    <span className={`font-bold ${metrics.currentLtv < 0.60 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {(metrics.currentLtv * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    LTV = LoanBalance / EligibleCollateral (Max Covenant: {(activeFacility.covenants.maxLtv * 100).toFixed(0)}%)
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Debt / EBITDA Ratio:</span>
                    <span className="font-bold text-indigo-300">{metrics.debtToEbitda.toFixed(2)}x</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Leverage gauge (Max Limit: {activeFacility.covenants.maxDebtToEbitda}x)
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Return on Capital (ROIC):</span>
                    <span className="font-bold text-indigo-400">{(metrics.returnOnCapital * 100).toFixed(1)}%</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    ROIC = RealizedProfit / CapitalDeployed
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: DRAWDOWNS & MULTI-LINE REPAYMENT --- */}
      {activeTab === 'DRAW_REPAY' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Drawdown Request Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <ArrowRight size={16} className="text-emerald-400" /> Facility Drawdown Execution
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Transform undrawn commitment into settled balance</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Draw Amount ($)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="1000"
                  max={activeFacility.undrawn}
                  value={drawAmountInput}
                  onChange={(e) => setDrawAmountInput(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-slate-400 font-bold uppercase text-[10px]">Atomic Balance Movement:</div>
                <div className="flex justify-between text-emerald-400">
                  <span>Borrower Settlement (ABC Mfg):</span>
                  <span>+${drawAmountInput.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-rose-400">
                  <span>Lender Syndicate Settlement:</span>
                  <span>-${drawAmountInput.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300 border-t border-slate-800 pt-1.5">
                  <span>Loan Principal Claim Created:</span>
                  <span>+${drawAmountInput.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={handleExecuteDraw}
                disabled={isProcessing || drawAmountInput <= 0}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                Authorize & Settle Draw
              </button>
            </div>
          </div>

          {/* Multi-Line Repayment Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Coins size={16} className="text-indigo-400" /> Automated Multi-Line Repayment
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Atomic split across Principal, Interest, and CAF Servicing Fee</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Principal ($)</label>
                  <input
                    type="number"
                    value={repayPrincipalInput}
                    onChange={(e) => setRepayPrincipalInput(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Interest ($)</label>
                  <input
                    type="number"
                    value={repayInterestInput}
                    onChange={(e) => setRepayInterestInput(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Agent Fee ($)</label>
                  <input
                    type="number"
                    value={repayFeeInput}
                    onChange={(e) => setRepayFeeInput(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-slate-400 font-bold uppercase text-[10px]">Atomic 3-Line Distribution:</div>
                <div className="flex justify-between text-slate-300">
                  <span>ABC Mfg (Total Debit):</span>
                  <span className="text-rose-400">-${(repayPrincipalInput + repayInterestInput + repayFeeInput).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Lender Syndicate (Principal + Interest):</span>
                  <span>+${(repayPrincipalInput + repayInterestInput).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-indigo-400">
                  <span>CAF Agent (Servicing Fee):</span>
                  <span>+${repayFeeInput.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-1 text-[10px] text-slate-500">
                  <span>Invariant Status:</span>
                  <span className="text-emerald-400 font-bold">\u03a3 \u0394B = 0.000 Conserved</span>
                </div>
              </div>

              <button
                onClick={handleExecuteRepayment}
                disabled={isProcessing}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
              >
                {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                Execute Atomic Multi-Line Repayment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: COLLATERAL HAIRCUT & LTV GATE --- */}
      {activeTab === 'COLLATERAL_LTV' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-indigo-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Collateral Valuation & Automated LTV Gating
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Haircut calculation: <span className="text-indigo-300 font-mono">EligibleCollateral = AppraisedValue &times; (1 - Haircut)</span>
              </p>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase">Total Eligible Collateral</div>
              <div className="text-base font-bold text-emerald-400 font-mono">
                ${metrics.eligibleCollateral.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Collateral Table */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Pledged Collateral Assets</div>
              <div className="space-y-3">
                {activeFacility.collateral.map((col) => (
                  <div key={col.collateralId} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-200">
                      <span className="font-bold">{col.asset}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">
                        {col.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">Appraised Value</span>
                        ${col.appraisedValue.toLocaleString()}
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase">Haircut</span>
                        {(col.haircut * 100).toFixed(0)}%
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 block uppercase">Eligible Value</span>
                        <span className="text-emerald-400 font-bold">${col.eligibleValue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* LTV Automated Policy Gate */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Tiered LTV Policy Thresholds</h3>
              <div className="space-y-2.5 text-xs font-mono">
                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  metrics.currentLtv < 0.60 ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>LTV &lt; 60%: Normal Operation</span>
                  <span className="font-bold">UNRESTRICTED</span>
                </div>

                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  metrics.currentLtv >= 0.60 && metrics.currentLtv < 0.70 ? 'bg-amber-950/30 border-amber-500/40 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>60% &le; LTV &lt; 70%: Warning Threshold</span>
                  <span className="font-bold">CAUTION</span>
                </div>

                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  metrics.currentLtv >= 0.70 && metrics.currentLtv <= 0.80 ? 'bg-amber-950/40 border-amber-500 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>70% &le; LTV &le; 80%: Restricted Draws</span>
                  <span className="font-bold">APPROVAL REQ</span>
                </div>

                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  metrics.currentLtv > 0.80 ? 'bg-rose-950/40 border-rose-500 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span>LTV &gt; 80%: Draw Blocked</span>
                  <span className="font-bold">BLOCKED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: DEFAULT ISOLATION & RECOVERY --- */}
      {activeTab === 'DEFAULT_ISOLATION' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <Ban className="text-rose-400" size={20} />
                <h2 className="text-lg font-bold text-white uppercase tracking-wider">
                  Default-Risk Isolation Workflow
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Enforcing <span className="text-rose-300 font-mono">Credit Loss &rarr; Credit Holder</span> without socializing liability to settlement balances
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-rose-400 uppercase tracking-wider">1. Impairment Trigger</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                If borrower defaults on debt service covenants, only the Loan Instrument transitions into DEFAULT state.
              </p>
              <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-[11px] font-mono text-slate-300">
                LoanClaim: $250,000 \u2192 IMPAIRED
              </div>
            </div>

            <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">2. Collateral Recovery</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                CAF Agent liquidates or forecloses on perfected collateral assets ($1,850,000 eligible value) to satisfy claims in priority order.
              </p>
              <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-[11px] font-mono text-slate-300">
                Collateral Recovery Priority: 1 \u2192 2
              </div>
            </div>

            <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">3. Settlement Isolation</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Crucially, unrelated citizens and business settlement accounts remain 100% intact. Contagion is mathematically impossible.
              </p>
              <div className="p-2.5 bg-slate-900 rounded border border-slate-800 text-[11px] font-mono text-emerald-400">
                \u03a3 \u0394Settlement = 0.000 (Zero Contagion)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
