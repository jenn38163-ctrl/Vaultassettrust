import React, { useState, useEffect } from 'react';
import { upiService } from '../services/UPIService';
import { motion, AnimatePresence } from 'motion/react';
import { StepUpAuthOverlay } from './StepUpAuthOverlay';
import { PaymentAssistant } from './PaymentAssistant';
import { GooglePayButton } from './GooglePayButton';
import { PaymentInvoiceGenerator } from './PaymentInvoiceGenerator';
import {
  Zap, Shield, DollarSign, RefreshCw, FileText, Settings, ArrowRight, CheckCircle2,
  AlertTriangle, Users, GitBranch, Layers, Share2, Play, Check, Server, Copy, HelpCircle, Briefcase, Plus, TrendingUp, Cpu
} from 'lucide-react';

interface PaymentRoute {
  id: string;
  name: string;
  type: 'RTP' | 'FedNow' | 'ACH' | 'Fedwire';
  speed: string;
  cost: string;
  availability: string;
  reliability: number; // percentage
}

interface PaymentTransaction {
  id: string;
  recipient: string;
  amount: number;
  selectedRail: string;
  status: 'PENDING_APPROVAL' | 'PROCESSING' | 'SETTLED' | 'FAILED_FALLBACK_TRIGGERED' | 'SETTLED_FALLBACK';
  fallbackRail?: string;
  isoData: {
    remittanceInfo: string;
    creditorAgent: string;
    debtorAgent: string;
    purposeCode: string;
  };
}

interface VirtualAccount {
  id: string;
  label: string;
  accountNumber: string;
  routingNumber: string;
  balance: number;
  currency: string;
  associatedEntity: string;
}

export default function PaymentGalaxy() {
  const [activeSubTab, setActiveSubTab] = useState<'routing' | 'iso20022' | 'playground' | 'config' | 'virtual_accounts' | 'upi_autopay' | 'invoicing'>('invoicing');

  const [upiMandates, setUpiMandates] = useState(() => upiService.getMandates());
  const [upiTransactions, setUpiTransactions] = useState(() => upiService.getTransactions());
  const [reconciliationLogs, setReconciliationLogs] = useState<{ id: string; timestamp: string; mandateId: string; amount: number; message: string }[]>(() => {
    const stored = localStorage.getItem('payment_galaxy_reconciliation_logs');
    return stored ? JSON.parse(stored) : [
      { id: 'REC-9011', timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), mandateId: 'MANDATE-01', amount: 150.00, message: 'Automated match: Ledger entry TX-PAYTM-9021 settled via Federal Cash Reserves' },
      { id: 'REC-8890', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), mandateId: 'MANDATE-02', amount: 450.00, message: 'Automated match: Ledger entry TX-PAYTM-8812 settled via JPM Coin Tokenized Deposit' }
    ];
  });

  // Keep state synced with UPIService updates
  useEffect(() => {
    const handleSync = () => {
      const currentTransactions = upiService.getTransactions();
      setUpiMandates(upiService.getMandates());
      setUpiTransactions(currentTransactions);
      
      // Auto-reconcile new transactions to trigger reconciliation logs
      setReconciliationLogs(prev => {
        let updated = [...prev];
        let changed = false;
        currentTransactions.forEach(tx => {
          const recId = `REC-${tx.id.replace('TX-PAYTM-', '')}`;
          const alreadyLogged = updated.some(log => log.id === recId || log.message.includes(tx.id));
          if (!alreadyLogged && tx.status === 'SUCCESS' && tx.amount > 0) {
            updated.unshift({
              id: recId,
              timestamp: tx.timestamp,
              mandateId: tx.mandateId || 'MANUAL-PAYTM',
              amount: tx.amount,
              message: `Automated match: Ledger entry ${tx.id} settled via ${tx.assetId || 'USD_FED'} with settlement ID ${tx.settlementId}`
            });
            changed = true;
          }
        });
        if (changed) {
          localStorage.setItem('payment_galaxy_reconciliation_logs', JSON.stringify(updated.slice(0, 100)));
        }
        return updated;
      });
    };
    handleSync();
    return upiService.subscribe(handleSync);
  }, []);
  
  // Google Pay Demo State
  const [gpayAmount, setGpayAmount] = useState('25.00');
  const [gpayButtonColor, setGpayButtonColor] = useState<'default' | 'black' | 'white'>('default');
  const [gpayButtonType, setGpayButtonType] = useState<'buy' | 'plain' | 'donate' | 'checkout'>('buy');
  const [gpayResponse, setGpayResponse] = useState<any>(null);
  const [gpayError, setGpayError] = useState<any>(null);
  
  // 1. Intelligent Routing State
  const [optimizationMode, setOptimizationMode] = useState<'speed' | 'cost' | 'availability'>('speed');
  const [paymentAmount, setPaymentAmount] = useState('12500');
  const [paymentRecipient, setPaymentRecipient] = useState('Acme Logistics Corp');
  const [remittanceText, setRemittanceText] = useState('Q2 Freight & Supply Chain Settlement - INV-9092');
  const [isSimulatingRouting, setIsSimulatingRouting] = useState(false);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);
  const [routingResult, setRoutingResult] = useState<{
    primaryRail: string;
    fallbackRail: string;
    executionTime: string;
    fee: number;
    settlementStatus: string;
  } | null>(null);

  // Available Rails
  const rails: PaymentRoute[] = [
    { id: '1', name: 'FedNow Instant', type: 'FedNow', speed: '< 2 seconds', cost: '$0.04', availability: '24/7/365', reliability: 99.8 },
    { id: '2', name: 'RTP (Real-Time Payments)', type: 'RTP', speed: '< 3 seconds', cost: '$0.045', availability: '24/7/365', reliability: 99.7 },
    { id: '3', name: 'Same-Day ACH', type: 'ACH', speed: '4-8 hours', cost: '$0.15', availability: 'Business Hours', reliability: 99.9 },
    { id: '4', name: 'Fedwire Funds Service', type: 'Fedwire', speed: '15-30 mins', cost: '$12.50', availability: 'Fed Hours (8:30-18:30)', reliability: 99.95 },
  ];

  // 2. Transactions & ISO 20022 State
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // 3. Virtual Accounts State
  const [virtualAccounts, setVirtualAccounts] = useState<VirtualAccount[]>([
    {
      id: 'VA-001',
      label: 'Acme Sub-Ledger VA',
      accountNumber: 'VA-88291039',
      routingNumber: '021000021',
      balance: 1450000,
      currency: 'USD',
      associatedEntity: 'Acme West Logistics'
    },
    {
      id: 'VA-002',
      label: 'Samsung Wallet Linked (Cash App)',
      accountNumber: 'VA-33419022',
      routingNumber: '021000021',
      balance: 1450.00,
      currency: 'USD',
      associatedEntity: 'Personal Retail Wallet'
    },
    {
      id: 'VA-003',
      label: 'Northeast Sub-Ledger VA',
      accountNumber: 'VA-33419022',
      routingNumber: '021000021',
      balance: 890000,
      currency: 'USD',
      associatedEntity: 'Northeast Distributors'
    }
  ]);
  const [newVaLabel, setNewVaLabel] = useState('');
  const [newVaEntity, setNewVaEntity] = useState('');

  // 4. Config & White-Label State
  const [brandingColor, setBrandingColor] = useState('#0f172a'); // default charcoal
  const [minDualSignaturesAmount, setMinDualSignaturesAmount] = useState('10000');
  const [enableAutoFallback, setEnableAutoFallback] = useState(true);
  const [autoConcentrationThreshold, setAutoConcentrationThreshold] = useState('500000');

  // Trigger Routing simulation
  const handleSimulateRouting = () => {
    if (!paymentAmount || isNaN(Number(paymentAmount))) return;
    setIsSimulatingRouting(true);
    setSimulationLog([]);
    setRoutingResult(null);

    const amountNum = Number(paymentAmount);
    let log: string[] = [];
    
    setTimeout(() => {
      log.push(`[SYSTEM] Initializing routing engine for payment of $${amountNum.toLocaleString()}...`);
      setSimulationLog([...log]);
    }, 200);

    setTimeout(() => {
      log.push(`[DECISION] Evaluating rails based on optimization constraint: "${optimizationMode.toUpperCase()}"`);
      if (optimizationMode === 'speed') {
        log.push(`[EVAL] Speed priority. Preferring instant settlement rails (FedNow / RTP).`);
      } else if (optimizationMode === 'cost') {
        log.push(`[EVAL] Cost priority. Same-Day ACH or FedNow preferred.`);
      } else {
        log.push(`[EVAL] Availability priority. Checking active hours.`);
      }
      setSimulationLog([...log]);
    }, 800);

    setTimeout(() => {
      // Logic for selecting rails
      let primary = 'FedNow';
      let fallback = 'RTP';
      let executionTime = 'Instant (< 2s)';
      let fee = 0.04;

      if (optimizationMode === 'cost') {
        if (amountNum > 100000) {
          primary = 'ACH';
          fallback = 'Fedwire';
          executionTime = 'Same-Day';
          fee = 0.15;
        } else {
          primary = 'FedNow';
          fallback = 'ACH';
          executionTime = 'Instant';
          fee = 0.04;
        }
      } else if (optimizationMode === 'availability') {
        primary = 'RTP';
        fallback = 'FedNow';
        executionTime = 'Instant';
        fee = 0.045;
      }

      log.push(`[PRIMARY SELECTION] Assigned primary route to ${primary.toUpperCase()}`);
      log.push(`[FALLBACK REGISTRY] Configured automatic fallback failover to ${fallback.toUpperCase()}`);
      log.push(`[INTEGRATION] Synthesizing ISO 20022 compliant pain.001.001.08 XML container...`);
      setSimulationLog([...log]);

      // Set Result
      setRoutingResult({
        primaryRail: primary,
        fallbackRail: fallback,
        executionTime,
        fee,
        settlementStatus: 'SETTLED'
      });

      // Add to list of transactions
      const newTx: PaymentTransaction = {
        id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        recipient: paymentRecipient || 'Unknown Recipient',
        amount: amountNum,
        selectedRail: primary,
        status: 'SETTLED',
        isoData: {
          remittanceInfo: remittanceText || 'N/A',
          creditorAgent: `${primary.toUpperCase()} Clearing Gateway`,
          debtorAgent: 'Payment Galaxy Core Hub',
          purposeCode: 'GDDS'
        }
      };

      setTransactions(prev => [newTx, ...prev]);
      setIsSimulatingRouting(false);
    }, 2000);
  };

  const handleCreateVirtualAccount = () => {
    if (!newVaLabel || !newVaEntity) return;
    const newVa: VirtualAccount = {
      id: `VA-${Math.floor(100 + Math.random() * 900)}`,
      label: newVaLabel,
      accountNumber: `VA-${Math.floor(10000000 + Math.random() * 90000000)}`,
      routingNumber: '021000021',
      balance: 0,
      currency: 'USD',
      associatedEntity: newVaEntity
    };
    setVirtualAccounts([...virtualAccounts, newVa]);
    setNewVaLabel('');
    setNewVaEntity('');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Zap size={24} />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Payment Galaxy™</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            End-to-End Instant Payments Engine & Intelligent Routing System (FedNow / RTP / ISO 20022 / Virtual Accounts)
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubTab('invoicing')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'invoicing'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Invoices & Requests
          </button>
          <button
            onClick={() => setActiveSubTab('routing')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'routing'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Intelligent Routing
          </button>
          <button
            onClick={() => setActiveSubTab('iso20022')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'iso20022'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            ISO 20022 Explorer
          </button>
          <button
            onClick={() => setActiveSubTab('virtual_accounts')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'virtual_accounts'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Virtual Accounts
          </button>
          <button
            onClick={() => setActiveSubTab('playground')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'playground'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            API Playground
          </button>
          <button
            onClick={() => setActiveSubTab('config')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'config'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Configuration
          </button>
          <button
            onClick={() => setActiveSubTab('upi_autopay')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeSubTab === 'upi_autopay'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            UPI AutoPay Manager
          </button>
        </div>
      </div>

      {/* Main Content Areas */}
      <AnimatePresence mode="wait">
        {/* SUBTAB: INVOICING & REQUESTS */}
        {activeSubTab === 'invoicing' && (
          <motion.div
            key="invoicing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <PaymentInvoiceGenerator />
          </motion.div>
        )}

        {/* SUBTAB: INTELLIGENT ROUTING */}
        {activeSubTab === 'routing' && (
          <motion.div
            key="routing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Input Config Panel */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Settings size={18} className="text-indigo-400" />
                Initiate Guided Payment
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter payment parameters. The smart engine automatically maps limits, costs, and availability to routes.
              </p>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={paymentRecipient}
                  onChange={(e) => setPaymentRecipient(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Amazon Web Services"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-sm font-medium">$</span>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="e.g. 15000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Remittance / ISO Narrative
                </label>
                <input
                  type="text"
                  value={remittanceText}
                  onChange={(e) => setRemittanceText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. INV-9022 Service Fees"
                />
              </div>

              {/* Optimization Metric Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Optimization Mandate
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setOptimizationMode('speed')}
                    className={`p-2.5 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                      optimizationMode === 'speed'
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <Zap size={16} />
                    <span className="text-[10px] font-bold uppercase">Speed</span>
                  </button>
                  <button
                    onClick={() => setOptimizationMode('cost')}
                    className={`p-2.5 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                      optimizationMode === 'cost'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <DollarSign size={16} />
                    <span className="text-[10px] font-bold uppercase">Min Cost</span>
                  </button>
                  <button
                    onClick={() => setOptimizationMode('availability')}
                    className={`p-2.5 rounded-lg border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                      optimizationMode === 'availability'
                        ? 'border-indigo-400 bg-indigo-500/10 text-indigo-400'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <RefreshCw size={16} />
                    <span className="text-[10px] font-bold uppercase">Availability</span>
                  </button>
                </div>
              </div>

              <StepUpAuthOverlay
                actionLabel="Routing Payment"
                trigger={
                  <button
                    disabled={isSimulatingRouting}
                    className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium py-3 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {isSimulatingRouting ? (
                      <>
                        <RefreshCw className="animate-spin" size={16} />
                        Synthesizing Route...
                      </>
                    ) : (
                      <>
                        <GitBranch size={16} />
                        Analyze & Route Payment
                      </>
                    )}
                  </button>
                }
                onSuccess={handleSimulateRouting}
                onFailure={() => console.log('Auth failed')}
              />

            </div>

            {/* Smart Rail Matrix */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Layers size={18} className="text-emerald-400" />
                Dynamic Routing Stack
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Comparison index of integrated national rails. Green indicates optimal status for your chosen mode.
              </p>

              <div className="space-y-3">
                {rails.map((rail) => {
                  const isOptimal =
                    (optimizationMode === 'speed' && (rail.type === 'FedNow' || rail.type === 'RTP')) ||
                    (optimizationMode === 'cost' && (rail.type === 'ACH' || rail.type === 'FedNow')) ||
                    (optimizationMode === 'availability' && rail.availability === '24/7/365');

                  return (
                    <div
                      key={rail.id}
                      className={`p-3.5 rounded-lg border transition-all ${
                        isOptimal
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-slate-800 bg-slate-900/60'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isOptimal ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                            }`}
                          />
                          <span className="text-sm font-semibold text-slate-200">{rail.name}</span>
                        </div>
                        {isOptimal && (
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider font-bold">
                            Optimal Fallback Match
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        <div>
                          <p className="text-slate-500 font-mono text-[9px] uppercase">Speed</p>
                          <p className="font-semibold text-slate-300">{rail.speed}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 font-mono text-[9px] uppercase">Cost</p>
                          <p className="font-semibold text-slate-300">{rail.cost}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 font-mono text-[9px] uppercase">Uptime</p>
                          <p className="font-semibold text-slate-300">{rail.availability}</p>
                        </div>
                        <div>
                          <p className="text-slate-500 font-mono text-[9px] uppercase">SLA</p>
                          <p className="font-semibold text-slate-300">{rail.reliability}%</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simulation Logger & Fallback Map */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Cpu size={18} className="text-indigo-400" />
                Live Fallback Engine
              </h2>

              <div className="border border-slate-800 bg-slate-950 rounded-lg p-3 min-h-[140px] flex flex-col justify-between">
                <div className="space-y-1 font-mono text-[11px] text-indigo-300 max-h-[130px] overflow-y-auto">
                  {simulationLog.length === 0 ? (
                    <span className="text-slate-500">Awaiting routing path calculation...</span>
                  ) : (
                    simulationLog.map((logItem, index) => (
                      <div key={index} className="leading-relaxed">
                        {logItem}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {routingResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-indigo-500/20 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    Routing Decision Complete
                  </div>

                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-slate-400">Primary Channel Assigned:</span>
                    <span className="font-bold text-emerald-400 font-mono">{routingResult.primaryRail}</span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Failover Fallback Gateway:</span>
                    <span className="font-bold text-amber-400 font-mono">{routingResult.fallbackRail}</span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Estimated Cost per Settlement:</span>
                    <span className="font-bold text-white font-mono">${routingResult.fee.toFixed(3)}</span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Settlement Status:</span>
                    <span className="text-emerald-400 font-bold uppercase text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-1 rounded">
                      {routingResult.settlementStatus}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* SUBTAB: ISO 20022 EXPLORER */}
        {activeSubTab === 'iso20022' && (
          <motion.div
            key="iso20022"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Rich Data Feed */}
            <div className="lg:col-span-5 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <FileText size={18} className="text-indigo-400" />
                ISO 20022 Ledger Stream
              </h2>
              <p className="text-xs text-slate-400">
                Each payment routed through Payment Galaxy embeds structured remittance, tax, and counterparty data schemas (pain.001.001.08 structure).
              </p>

              <div className="space-y-3 max-h-[380px] overflow-y-auto">
                {transactions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No payments executed in this session yet. Run a routed payment in the Intelligent Routing tab!
                  </div>
                ) : (
                  transactions.map((tx) => (
                    <div
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                        selectedTx?.id === tx.id
                          ? 'border-indigo-500 bg-indigo-500/5'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-200">{tx.recipient}</p>
                          <span className="text-[10px] font-mono text-indigo-400">{tx.id}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-100 font-mono">
                          ${tx.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                        <span>Rail: {tx.selectedRail}</span>
                        <span className="text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 size={12} /> Rich Remittance
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* XML Payload View */}
            <div className="lg:col-span-7 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <Server size={18} className="text-indigo-400" />
                    Structured pain.001 XML Container
                  </h2>
                  {selectedTx && (
                    <button
                      onClick={() =>
                        copyToClipboard(`
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.08">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${selectedTx.id}</MsgId>
      <CreDtTm>2026-06-29T23:15:00Z</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <InitgPty>
        <Nm>${selectedTx.isoData.debtorAgent}</Nm>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <DbtrAgent>
        <FinInstnId><BICFI>PAYGUS33XXX</BICFI></FinInstnId>
      </DbtrAgent>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>${selectedTx.id}-E2E</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="USD">${selectedTx.amount}</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>${selectedTx.recipient}</Nm>
        </Cdtr>
        <RmtInf>
          <Ustrd>${selectedTx.isoData.remittanceInfo}</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>
                        `)
                      }
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 transition-all"
                    >
                      {copiedText ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copiedText ? 'Copied' : 'Copy pain.001 XML'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  Fully unified counterparty maps complying with global standards.
                </p>

                {selectedTx ? (
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-emerald-300 overflow-x-auto max-h-[300px]">
                    <pre className="whitespace-pre">{`<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.08">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${selectedTx.id}</MsgId>
      <CreDtTm>2026-06-29T23:15:00Z</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <InitgPty>
        <Nm>${selectedTx.isoData.debtorAgent}</Nm>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtMtd>TRF</PmtMtd>
      <DbtrAgent>
        <FinInstnId>
          <BICFI>PAYGUS33XXX</BICFI>
        </FinInstnId>
      </DbtrAgent>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>${selectedTx.id}-E2E</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="USD">${selectedTx.amount}</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>${selectedTx.recipient}</Nm>
        </Cdtr>
        <RmtInf>
          <Ustrd>${selectedTx.isoData.remittanceInfo}</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`}</pre>
                  </div>
                ) : (
                  <div className="text-center py-24 text-slate-500 text-sm border border-dashed border-slate-800 rounded-lg">
                    Select a transaction from the ledger to load dynamic ISO 20022 XML container
                  </div>
                )}
              </div>

              {selectedTx && (
                <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 font-mono uppercase text-[10px]">Debtor Init Party</span>
                    <p className="text-white font-medium">{selectedTx.isoData.debtorAgent}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 font-mono uppercase text-[10px]">Remittance Tag / Info</span>
                    <p className="text-white font-medium">{selectedTx.isoData.remittanceInfo}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* SUBTAB: VIRTUAL ACCOUNTS */}
        {activeSubTab === 'virtual_accounts' && (
          <motion.div
            key="virtual_accounts"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Virtual Account List */}
            <div className="lg:col-span-2 bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Briefcase size={18} className="text-indigo-400" />
                Ledger Virtual Accounts
              </h2>
              <p className="text-xs text-slate-400">
                Dynamically route payments directly to partitioned Virtual Accounts without physical opening costs. Perfect for real-time nested accounting.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {virtualAccounts.map((va) => (
                  <div
                    key={va.id}
                    className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 transition-all space-y-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-sm text-white">{va.label}</h3>
                        <p className="text-[10px] text-slate-400">{va.associatedEntity}</p>
                      </div>
                      <span className="text-[10px] bg-slate-800 text-indigo-400 border border-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">
                        {va.id}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Account Reference</p>
                      <p className="text-xs font-mono text-slate-200">{va.accountNumber}</p>
                    </div>

                    <div className="flex justify-between items-end pt-2 border-t border-slate-800/80">
                      <div>
                        <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Available Balance</p>
                        <p className="text-lg font-bold text-white font-mono">
                          ${va.balance.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{va.currency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* VA Creator Form */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <Plus size={18} className="text-indigo-400" />
                  Generate Virtual Account
                </h2>
                <p className="text-xs text-slate-400 mb-4">
                  Create partitions instantly mapped to sub-ledgers.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Sub-Ledger Label
                    </label>
                    <input
                      type="text"
                      value={newVaLabel}
                      onChange={(e) => setNewVaLabel(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. EU Operations Pool"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Associated Corporate Entity
                    </label>
                    <input
                      type="text"
                      value={newVaEntity}
                      onChange={(e) => setNewVaEntity(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. Acme Holdings S.a.r.l."
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleCreateVirtualAccount}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-all"
              >
                Instantiate Virtual Account
              </button>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: API PLAYGROUND */}
        {activeSubTab === 'playground' && (
          <motion.div
            key="playground"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Interactive Request Builder */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Share2 size={18} className="text-indigo-400" />
                API Request Builder
              </h2>
              <p className="text-xs text-slate-400">
                Simulate triggering immediate cardless checkout settlement from standard client accounts.
              </p>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300">
                <p className="text-slate-500 mb-1">// HTTP POST Request to Payment Galaxy Gateway</p>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-indigo-600 text-white px-2 py-0.5 rounded text-[10px] font-bold">POST</span>
                  <span className="text-white">https://api.paymentgalaxy.com/v1/settlements</span>
                </div>
                <pre className="text-slate-200 whitespace-pre">
{`{
  "routing_mandate": "${optimizationMode}",
  "payment": {
    "amount": ${paymentAmount || '0'},
    "currency": "USD",
    "remittance_narrative": "${remittanceText || 'N/A'}"
  },
  "destination": {
    "recipient": "${paymentRecipient || 'N/A'}",
    "bic_address": "GALXUS33XX"
  },
  "instant_settlement": true,
  "bypass_interchange": true
}`}
                </pre>
              </div>

              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-3 text-xs text-slate-300 flex items-start gap-2.5">
                <Shield size={16} className="text-indigo-400 mt-0.5" />
                <div>
                  <span className="font-bold text-white">0% Interchange Guaranteed</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Utilizing direct FedNow and RTP rails completely bypasses Visa/Mastercard processing enclaves, optimizing margins on every transaction.
                  </p>
                </div>
              </div>
            </div>

            {/* Google Pay™ Sandbox Panel */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <span className="text-emerald-400 font-bold">G</span>
                <span>Google Pay™ Client</span>
              </h2>
              <p className="text-xs text-slate-400">
                Test the official SDK interface. Customize button appearance (Themes, Types) and authorize sample sandbox payment requests.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                    Checkout Amount (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-500 font-mono text-xs">$</span>
                    <input
                      type="text"
                      value={gpayAmount}
                      onChange={(e) => {
                        setGpayAmount(e.target.value);
                        setGpayResponse(null);
                        setGpayError(null);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-6 pr-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
                      placeholder="e.g. 25.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Button Color
                    </label>
                    <select
                      value={gpayButtonColor}
                      onChange={(e: any) => setGpayButtonColor(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none font-mono"
                    >
                      <option value="default">Default</option>
                      <option value="black">Black</option>
                      <option value="white">White</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-400 mb-1">
                      Button Label
                    </label>
                    <select
                      value={gpayButtonType}
                      onChange={(e: any) => setGpayButtonType(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none font-mono"
                    >
                      <option value="buy">Buy</option>
                      <option value="checkout">Checkout</option>
                      <option value="plain">Plain</option>
                      <option value="donate">Donate</option>
                    </select>
                  </div>
                </div>

                <div className="py-1">
                  <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-2 text-center">
                    Google Pay Button Render Area:
                  </span>
                  <GooglePayButton
                    totalPrice={gpayAmount || "1.00"}
                    buttonColor={gpayButtonColor}
                    buttonType={gpayButtonType}
                    onPaymentData={(paymentData) => {
                      setGpayResponse(paymentData);
                      setGpayError(null);
                    }}
                    onPaymentError={(error) => {
                      setGpayError(error);
                      setGpayResponse(null);
                    }}
                  />
                </div>

                {gpayResponse && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg space-y-1">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block">
                      ✓ Authorization Acquired
                    </span>
                    <p className="text-[10px] text-slate-300 font-mono break-all leading-tight">
                      Token: <span className="text-emerald-300 font-semibold">{gpayResponse.paymentMethodData?.tokenizationData?.token || "TEST_GATEWAY_TOKEN"}</span>
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono">
                      Card Details: {gpayResponse.paymentMethodData?.description || "Visa *1111"}
                    </p>
                  </div>
                )}

                {gpayError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg space-y-1">
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-wider block">
                      ✕ Auth Event Cancelled / Error
                    </span>
                    <p className="text-[9px] text-slate-400 font-mono leading-tight">
                      {gpayError.message || (typeof gpayError === 'object' ? (gpayError.statusMessage || 'Google Pay Error Details (circular payload)') : String(gpayError)) || "Event dropped or dismissed."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* API Docs & Responses */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <FileText size={18} className="text-indigo-400" />
                JSON API Reference
              </h2>

              <div className="space-y-4">
                <div className="border border-slate-800 rounded-lg p-3.5 space-y-2 bg-slate-900/40">
                  <span className="text-xs font-bold text-slate-300 uppercase">Schema: instant_settlement_response</span>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Triggered instantaneously upon active clearing matching of incoming customer bank deposits. No-code logic automatically handles state verification.
                  </p>
                  <div className="bg-slate-950 rounded p-2.5 font-mono text-[11px] text-indigo-300">
                    <pre>{`{
  "status": "SETTLED",
  "clearing_timestamp": "2026-06-29T23:15:02Z",
  "interchange_saved": "$375.00",
  "routing_used": "FEDNOW_FAST_PATH"
}`}</pre>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: CONFIG */}
        {activeSubTab === 'config' && (
          <motion.div
            key="config"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Routing Logic Config */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-5">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Settings size={18} className="text-indigo-400" />
                Configure Routing Logic & Fallbacks
              </h2>
              <p className="text-xs text-slate-400">
                Tune automatic thresholds and failover structures for your white-labeled application flows.
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-semibold text-white">Enable Automated Failover Route</span>
                    <span className="text-[11px] text-slate-400">If instant rails time out, automatically route to Same-Day ACH</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableAutoFallback}
                    onChange={(e) => setEnableAutoFallback(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-800 rounded bg-slate-900 focus:ring-indigo-500 focus:ring-offset-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Multi-Signature Signatory Threshold (USD)
                  </label>
                  <input
                    type="number"
                    value={minDualSignaturesAmount}
                    onChange={(e) => setMinDualSignaturesAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="e.g. 10000"
                  />
                  <p className="text-[10px] text-indigo-400 mt-1">
                    Payments above this amount will auto-transition to PENDING_APPROVAL requiring active dual cryptographic signatures.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Automated Working Capital Concentration Threshold (USD)
                  </label>
                  <input
                    type="number"
                    value={autoConcentrationThreshold}
                    onChange={(e) => setAutoConcentrationThreshold(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Trigger automated cash sweeps into master vault if sub-ledger pools exceed this amount.
                  </p>
                </div>
              </div>
            </div>

            {/* White-Label Settings */}
            <div className="bg-slate-950/55 border border-slate-800 rounded-xl p-5 space-y-5">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <Layers size={18} className="text-emerald-400" />
                Custom White-Label Styling
              </h2>
              <p className="text-xs text-slate-400">
                Brand the instant checkout flow with your corporate visual style.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Primary Branding Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={brandingColor}
                      onChange={(e) => setBrandingColor(e.target.value)}
                      className="w-10 h-10 border border-slate-800 bg-transparent rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={brandingColor}
                      onChange={(e) => setBrandingColor(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-sm font-mono uppercase"
                    />
                  </div>
                </div>

                <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/40">
                  <p className="text-xs font-bold text-slate-300 uppercase mb-3">Live Checkout Preview</p>
                  <div className="border border-slate-800 bg-slate-950 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                      <span className="text-xs font-bold text-white">Secure Bank Payment</span>
                      <span className="text-[10px] bg-slate-800 text-indigo-400 px-1.5 py-0.5 rounded font-bold">Payment Galaxy</span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400">Transfer from Bank Account</p>
                      <p className="text-xs text-slate-300">Routing Number: ****0021</p>
                    </div>
                    <button
                      style={{ backgroundColor: brandingColor }}
                      className="w-full text-white text-xs py-2 rounded-md font-bold hover:brightness-110 transition-all shadow"
                    >
                      Authorize Instant Pay
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === 'upi_autopay' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left/Middle Column: Mandate Tracker & Management */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    UPI AutoPay Recurring Mandate Core
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Track the lifecycle of recurring UPI mandates on the Paytm channel. Change statuses, authorize custom service links, and inspect linked assets.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Wallet Balance</span>
                    <span className="text-2xl font-black text-white italic font-mono block mt-1">${upiService.getBalance().toFixed(2)}</span>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Active Mandates</span>
                    <span className="text-2xl font-black text-cyan-400 italic font-mono block mt-1">
                      {upiMandates.filter(m => m.status === 'ACTIVE').length} / {upiMandates.length}
                    </span>
                  </div>
                  <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Channel Sync</span>
                    <span className="text-lg font-black text-emerald-400 uppercase block mt-1.5 flex items-center gap-1.5 font-sans">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE HTTPS
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Mandates</h3>
                  {upiMandates.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                      <p className="text-xs text-slate-500 italic font-mono">No mandates active or authorized on this channel.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {upiMandates.map((mandate) => (
                        <div key={mandate.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-black text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded">
                                {mandate.id}
                              </span>
                              <span className="text-sm font-black text-white">{mandate.serviceName}</span>
                              <span className="text-[9px] text-slate-400 font-mono italic">({mandate.category})</span>
                            </div>
                            <div className="text-[10px] text-slate-400 space-x-3 flex items-center font-mono">
                              <span>Frequency: <strong className="text-slate-300 font-bold">{mandate.frequency}</strong></span>
                              <span>•</span>
                              <span>VPA: <strong className="text-cyan-400">{mandate.vpa}</strong></span>
                              <span>•</span>
                              <span>Next Debit: <strong className="text-slate-300">{mandate.nextDebit}</strong></span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <span className="text-sm font-black text-white italic font-mono block">${mandate.amount.toFixed(2)}</span>
                              <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded font-mono block mt-1 text-center ${
                                mandate.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'
                              }`}>
                                {mandate.status}
                              </span>
                            </div>

                            <div className="flex gap-1.5">
                              <button
                                onClick={async () => {
                                  const nextStatus = mandate.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                                  await upiService.updateMandateStatus(mandate.id, nextStatus);
                                }}
                                className="px-2 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded text-[9px] font-bold uppercase transition-colors text-slate-300 cursor-pointer"
                              >
                                {mandate.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                              </button>
                              <button
                                onClick={async () => {
                                  if (mandate.status !== 'ACTIVE') {
                                    alert('Cannot execute paused mandates.');
                                    return;
                                  }
                                  const ok = await upiService.executeMandate(mandate.id);
                                  if (ok) {
                                    alert(`Mandate ${mandate.id} executed successfully and settled with automated ledger logs!`);
                                  } else {
                                    alert('Failed to execute mandate. Ensure you have sufficient balance.');
                                  }
                                }}
                                className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-[9px] font-bold uppercase transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <Play size={10} />
                                Run Now
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Automated Reconciliation Logs */}
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Server className="text-emerald-400" size={16} />
                    Automated Reconciliation Logs
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                    System sub-ledgers automatically match settled transactions in the UPI ledger to appropriate bank accounts and generate cryptographic reconciliation proofs.
                  </p>
                </div>

                <div className="flex justify-between items-center bg-slate-950/60 border border-slate-850 p-3 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Auto-Reconciler Status</span>
                  <span className="text-[9px] px-2 py-0.5 bg-emerald-500/15 text-emerald-400 rounded-full font-black animate-pulse uppercase">Active</span>
                </div>

                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {reconciliationLogs.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-[10px] text-slate-500 italic font-mono">No reconciliation logs recorded yet.</p>
                    </div>
                  ) : (
                    reconciliationLogs.map((log) => (
                      <div key={log.id} className="bg-slate-950/80 border border-slate-850 rounded-xl p-3 space-y-1.5 hover:border-slate-800 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-black text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                            {log.id}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 leading-relaxed font-mono">{log.message}</p>
                        <div className="flex justify-between items-center pt-1 border-t border-slate-900 text-[8px] font-mono text-slate-500 uppercase font-bold">
                          <span>Mandate: {log.mandateId}</span>
                          <span className="text-slate-400 font-black">${log.amount.toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  onClick={() => {
                    setReconciliationLogs([
                      { id: 'REC-9011', timestamp: new Date(Date.now() - 3600000 * 48).toISOString(), mandateId: 'MANDATE-01', amount: 150.00, message: 'Automated match: Ledger entry TX-PAYTM-9021 settled via Federal Cash Reserves' },
                      { id: 'REC-8890', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), mandateId: 'MANDATE-02', amount: 450.00, message: 'Automated match: Ledger entry TX-PAYTM-8812 settled via JPM Coin Tokenized Deposit' }
                    ]);
                    localStorage.removeItem('payment_galaxy_reconciliation_logs');
                    alert('Reconciliation logs cleared and aligned to baseline.');
                  }}
                  className="w-full py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-[9px] font-black uppercase text-slate-400 hover:text-white transition-all cursor-pointer font-sans"
                >
                  Clear Reconciliation Cache
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <PaymentAssistant />
    </div>
  );
}
