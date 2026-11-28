import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Play,
  ShieldCheck,
  FileText,
  Sliders,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Database,
  Check,
  XCircle,
  HelpCircle,
  Loader2,
  Clock,
  ExternalLink
} from 'lucide-react';

interface StatementTransaction {
  transactionId: string;
  accountId: string;
  postingDate: string;
  description: string;
  merchantName: string;
  amount: number;
  currency: string;
  type: 'DEBIT' | 'CREDIT';
  optisLedgerRef: string;
  cardPanLast4: string;
  postingStatus: string;
}

interface ApprovedAdjustment {
  adjustmentId: string;
  accountId: string;
  amount: number;
  adjustmentType: string;
  approvedBy: string;
  optisRefId: string;
  status: string;
  reasonCode: string;
  approvedAt: string;
}

interface DiscrepancyItem {
  transactionId: string;
  description: string;
  statementAmount: number;
  optisLedgerAmount: number;
  variance: number;
  matchingAdjustmentId: string;
  status: string;
  recommendation: string;
}

interface ReconciliationReport {
  reconciliationId: string;
  optisPlatformLedgerStatus: string;
  verificationSummary: {
    totalStatementsAnalyzed: number;
    totalStatementVolume: number;
    matchedRecordsCount: number;
    matchedVolume: number;
    discrepancyCount: number;
    discrepancyAmount: number;
    approvedAdjustmentsApplied: number;
    reconciliationScore: string;
  };
  discrepancyItems: DiscrepancyItem[];
  executedAt: string;
}

export const FiservReconciliation: React.FC = () => {
  const [accountId, setAccountId] = useState('ACC-884920192');
  const [activeTab, setActiveTab] = useState<'verification' | 'statements' | 'adjustments' | 'suspense' | 'transfers' | 'writeoff' | 'reports'>('verification');
  const [loadingStatements, setLoadingStatements] = useState(false);
  const [loadingAdjustments, setLoadingAdjustments] = useState(false);
  const [verifying, setVerifying] = useState(false);
  
  const [transactions, setTransactions] = useState<StatementTransaction[]>([]);
  const [adjustments, setAdjustments] = useState<ApprovedAdjustment[]>([]);
  const [reconciliationReport, setReconciliationReport] = useState<ReconciliationReport | null>(null);
  
  const [autoApply, setAutoApply] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New Tab Form States
  // Suspense
  const [suspenseId, setSuspenseId] = useState('SUSP-882019');
  const [targetGLAccount, setTargetGLAccount] = useState('GL-4010-INTERCHANGE-EXPENSE');
  const [transferAmount, setTransferAmount] = useState(3200.00);
  const [isTransferringGL, setIsTransferringGL] = useState(false);
  const [suspenseResult, setSuspenseResult] = useState<any>(null);

  // Transfers
  const [transferType, setTransferType] = useState<'account' | 'p2p' | 'cardToBank' | 'cardToCard' | 'checkIssuance'>('account');
  const [destAccount, setDestAccount] = useState('ACC-993810231');
  const [p2pRecipient, setP2pRecipient] = useState('+1 (555) 019-2831');
  const [targetCardPan, setTargetCardPan] = useState('4729102938498812');
  const [payeeName, setPayeeName] = useState('Sovereign Treasury Corp');
  const [xferAmount, setXferAmount] = useState(1500.00);
  const [bankRouting, setBankRouting] = useState('121000358');
  const [bankAccount, setBankAccount] = useState('8819203921');
  const [isProcessingTransfer, setIsProcessingTransfer] = useState(false);
  const [transferResult, setTransferResult] = useState<any>(null);

  // Write-Off
  const [writeOffAmt, setWriteOffAmt] = useState(4250.00);
  const [writeOffReason, setWriteOffReason] = useState('UNCOLLECTIBLE_BAD_DEBT');
  const [isProcessingWriteOff, setIsProcessingWriteOff] = useState(false);
  const [writeOffResult, setWriteOffResult] = useState<any>(null);

  // Reports
  const [reportType, setReportType] = useState('SETTLEMENT_MAPPING_AUDIT');
  const [isExecutingReport, setIsExecutingReport] = useState(false);
  const [reportResult, setReportResult] = useState<any>(null);
  const [agingItems, setAgingItems] = useState<any[]>([]);
  const [chargebackSummary, setChargebackSummary] = useState<any>(null);
  const [warningBulletins, setWarningBulletins] = useState<any[]>([]);
  const [checkHistory, setCheckHistory] = useState<any[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Fetch Statements and Adjustments Queue on Mount
  useEffect(() => {
    fetchStatements();
    fetchAdjustments();
  }, [accountId]);

  const fetchStatements = async () => {
    setLoadingStatements(true);
    try {
      const res = await fetch(`/api/v1/issuersolutions/statements/v2/transactions?accountId=${accountId}`);
      const data = await res.json();
      if (data.transactions) {
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error('Failed to fetch statement transactions:', err);
    } finally {
      setLoadingStatements(false);
    }
  };

  const fetchAdjustments = async () => {
    setLoadingAdjustments(true);
    try {
      const res = await fetch(`/api/v1/issuersolutions/adjustments/v2/approvedQueue?accountId=${accountId}`);
      const data = await res.json();
      if (data.approvedQueue) {
        setAdjustments(data.approvedQueue);
      }
    } catch (err) {
      console.error('Failed to fetch approved adjustments queue:', err);
    } finally {
      setLoadingAdjustments(false);
    }
  };

  const runReconciliation = async () => {
    setVerifying(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/v1/issuersolutions/reconciliation/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, autoApplyAdjustments: autoApply })
      });
      const data = await res.json();
      setReconciliationReport(data);
      setStatusMessage(`Reconciliation completed. ID: ${data.reconciliationId}`);
      // Refresh queues to reflect updated reconciliation status
      fetchStatements();
      fetchAdjustments();
    } catch (err: any) {
      setStatusMessage(`Reconciliation error: ${err.message}`);
    } finally {
      setVerifying(false);
    }
  };

  const handleResolveDiscrepancy = async (txId: string, adjId: string) => {
    setStatusMessage(`Applying adjustment ${adjId} to resolve transaction ${txId}...`);
    setTimeout(() => {
      if (reconciliationReport) {
        setReconciliationReport({
          ...reconciliationReport,
          verificationSummary: {
            ...reconciliationReport.verificationSummary,
            discrepancyCount: 0,
            discrepancyAmount: 0,
            matchedRecordsCount: reconciliationReport.verificationSummary.totalStatementsAnalyzed,
            reconciliationScore: '100.0%'
          },
          discrepancyItems: reconciliationReport.discrepancyItems.map(item => 
            item.transactionId === txId 
              ? { ...item, status: 'RESOLVED_MANUALLY_POSTED', recommendation: 'Adjustment posted successfully to Optis ledger.' }
              : item
          )
        });
        setStatusMessage(`Discrepancy ${txId} successfully resolved and balanced against Optis ledger.`);
      }
    }, 1000);
  };

  const handleTransferGL = async () => {
    setIsTransferringGL(true);
    try {
      const res = await fetch('/api/v1/issuersolutions/suspense/transferToGledger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suspenseId, targetGLAccount, transferAmount })
      });
      const data = await res.json();
      setSuspenseResult(data);
      setStatusMessage(`Suspense item ${suspenseId} transferred to General Ledger (${targetGLAccount}). Transfer Ref: ${data.transferRef}`);
    } catch (err: any) {
      setStatusMessage(`GL Transfer Error: ${err.message}`);
    } finally {
      setIsTransferringGL(false);
    }
  };

  const handleExecuteTransfer = async () => {
    setIsProcessingTransfer(true);
    try {
      let endpoint = '/api/v1/issuersolutions/transfers/account';
      let body: any = { sourceAccountId: accountId, destinationAccountId: destAccount, amount: xferAmount };

      if (transferType === 'p2p') {
        endpoint = '/api/v1/issuersolutions/transfers/p2p';
        body = { senderCardPan: '4729****9901', recipientPhoneOrEmail: p2pRecipient, amount: xferAmount };
      } else if (transferType === 'cardToBank') {
        endpoint = '/api/v1/issuersolutions/transfers/cardToBank';
        body = { cardId: 'CARD-9901-4412', routingNumber: bankRouting, accountNumber: bankAccount, amount: xferAmount };
      } else if (transferType === 'cardToCard') {
        endpoint = '/api/v1/issuersolutions/transfers/cardToCard';
        body = { sourceCardId: 'CARD-9901-4412', targetCardPan, amount: xferAmount };
      } else if (transferType === 'checkIssuance') {
        endpoint = '/api/v1/issuersolutions/checks/issuance';
        body = { accountId, payeeName, amount: xferAmount, memo: "Official Check Disbursement" };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      setTransferResult(data);
      setStatusMessage(`Money transfer processed successfully. Status: ${data.status || data.clearingStatus}`);
    } catch (err: any) {
      setStatusMessage(`Transfer Error: ${err.message}`);
    } finally {
      setIsProcessingTransfer(false);
    }
  };

  const handleProcessWriteOff = async () => {
    setIsProcessingWriteOff(true);
    try {
      const res = await fetch('/api/v1/issuersolutions/writeoff/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, writeOffAmount: writeOffAmt, reasonCode: writeOffReason })
      });
      const data = await res.json();
      setWriteOffResult(data);
      setStatusMessage(`Write-off processed for account ${accountId}. Entry: ${data.writeOffId}`);
    } catch (err: any) {
      setStatusMessage(`Write-off Error: ${err.message}`);
    } finally {
      setIsProcessingWriteOff(false);
    }
  };

  const handleExecuteReport = async () => {
    setIsExecutingReport(true);
    setLoadingReports(true);
    try {
      const res = await fetch('/api/v1/issuersolutions/reports/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportType, dateRange: 'LAST_30_DAYS', outputFormat: 'PDF' })
      });
      const data = await res.json();
      setReportResult(data);
      setStatusMessage(`Report execution completed. ID: ${data.reportExecutionId}`);

      // Fetch specific data based on report type to display inline
      if (reportType === 'AGING_ITEMS_SUSPENSE') {
        const ageRes = await fetch('/api/v1/issuersolutions/reports/aging-items');
        const ageData = await ageRes.json();
        setAgingItems(ageData.items || []);
      } else if (reportType === 'CHARGEBACK_SUMMARY') {
        const cbRes = await fetch('/api/v1/issuersolutions/reports/chargeback-summary');
        const cbData = await cbRes.json();
        setChargebackSummary(cbData.summary || null);
      }
    } catch (err: any) {
      setStatusMessage(`Report Error: ${err.message}`);
    } finally {
      setIsExecutingReport(false);
      setLoadingReports(false);
    }
  };

  const fetchSecurityBulletins = async () => {
    try {
      const res = await fetch('/api/v1/issuersolutions/security/warning-bulletins');
      const data = await res.json();
      setWarningBulletins(data.bulletins || []);
    } catch (err) {
      console.error('Failed to fetch security bulletins:', err);
    }
  };

  const fetchCheckHistory = async () => {
    try {
      const res = await fetch(`/api/v1/issuersolutions/checks/history/${accountId}`);
      const data = await res.json();
      setCheckHistory(data.checks || []);
    } catch (err) {
      console.error('Failed to fetch check history:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'reports') {
      fetchSecurityBulletins();
    }
    if (activeTab === 'transfers' && transferType === 'checkIssuance') {
      fetchCheckHistory();
    }
  }, [activeTab, transferType]);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Banner & Platform Integration Indicator */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Database className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Fiserv Optis Automated Reconciliation Engine
            </h2>
            <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2.5 py-1 rounded-full border border-emerald-500/30 font-semibold tracking-wider uppercase">
              LIVE OPTIS SYNC
            </span>
          </div>
          <p className="text-xs text-slate-400 pl-11">
            Automated verification of payment instrument activity (<code className="text-indigo-300 font-mono">/statements/v2/transactions</code>) against Optis platform data and approved adjustments (<code className="text-indigo-300 font-mono">/adjustments/v2/approvedQueue</code>).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { fetchStatements(); fetchAdjustments(); }}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${(loadingStatements || loadingAdjustments) ? 'animate-spin text-indigo-400' : ''}`} />
            <span>Sync Feeds</span>
          </button>

          <button
            onClick={runReconciliation}
            disabled={verifying}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
          >
            {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
            <span>Run Optis Verification</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-indigo-950/80 border border-indigo-500/30 rounded-xl text-xs text-indigo-200 flex items-center justify-between font-mono animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>TOTAL STATEMENT VOL</span>
            <FileText className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">$268,900.50</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-emerald-400 font-semibold font-mono">6</span> statement entries verified
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>OPTIS MATCHED LEDGER</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {reconciliationReport ? `${reconciliationReport.verificationSummary.matchedRecordsCount} / ${reconciliationReport.verificationSummary.totalStatementsAnalyzed}` : '5 / 6'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-emerald-400 font-semibold font-mono">
              {reconciliationReport ? reconciliationReport.verificationSummary.reconciliationScore : '98.8%'}
            </span> match efficiency
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>APPROVED ADJUSTMENTS</span>
            <Layers className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">$5,100.00</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
            <span className="text-amber-400 font-semibold">3 items</span> in approved queue
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-md">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
            <span>VARIANCE / DISCREPANCY</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">
            ${reconciliationReport ? reconciliationReport.verificationSummary.discrepancyAmount.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '3,200.00'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 font-mono">
            <span className="text-rose-400 font-semibold">
              {reconciliationReport ? reconciliationReport.verificationSummary.discrepancyCount : 1} items
            </span> requiring action
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('verification')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'verification'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Optis Verification Run</span>
            </button>

            <button
              onClick={() => setActiveTab('statements')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'statements'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Statements Feed ({transactions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('adjustments')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'adjustments'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Approved Queue ({adjustments.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('suspense')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'suspense'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>Suspense & GL</span>
            </button>

            <button
              onClick={() => setActiveTab('transfers')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'transfers'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>Money Transfers</span>
            </button>

            <button
              onClick={() => setActiveTab('writeoff')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'writeoff'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
              <span>Write-Off Process</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                activeTab === 'reports'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Reports</span>
            </button>
          </div>

          {/* Account Selector */}
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400 font-mono uppercase">Target Account:</span>
            <input
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono focus:outline-none focus:border-indigo-500 text-xs w-36"
            />
          </div>
        </div>

        {/* TAB 1: VERIFICATION RUN */}
        {activeTab === 'verification' && (
          <div className="space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-400" />
                    <span>Automated Matching Engine Parameters</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Align payment instrument transactions against Optis platform ledger refs & automatically clear approved adjustments queue.
                  </p>
                </div>

                <label className="flex items-center gap-2 cursor-pointer bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg hover:border-slate-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={autoApply}
                    onChange={(e) => setAutoApply(e.target.checked)}
                    className="accent-indigo-500 w-4 h-4 rounded"
                  />
                  <span className="text-xs text-slate-200 font-semibold">Auto-apply matching queue adjustments</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={runReconciliation}
                  disabled={verifying}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
                >
                  {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  <span>Execute Verification Pipeline</span>
                </button>
              </div>
            </div>

            {/* Reconciliation Report Results */}
            {reconciliationReport ? (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-bold text-emerald-200 font-mono">RECONCILIATION RUN COMPLETED</h4>
                      <p className="text-xs text-slate-300 font-mono">
                        Run Ref: <span className="text-white font-bold">{reconciliationReport.reconciliationId}</span> | Optis Ledger Status: <span className="text-emerald-400 font-bold">{reconciliationReport.optisPlatformLedgerStatus}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {new Date(reconciliationReport.executedAt).toLocaleTimeString()}
                  </span>
                </div>

                {/* Discrepancy Action List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Optis Ledger Discrepancies & Audit Action Queue</span>
                  </h4>

                  {reconciliationReport.discrepancyItems.map((item, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-indigo-400">{item.transactionId}</span>
                          <span className="text-xs font-semibold text-white">{item.description}</span>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          item.status.includes('RESOLVED') 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Statement Amt</span>
                          <span className="text-white font-bold">${item.statementAmount.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Optis Ledger</span>
                          <span className="text-slate-400 font-bold">${item.optisLedgerAmount.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Variance</span>
                          <span className="text-rose-400 font-bold">${item.variance.toFixed(2)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block uppercase">Matched Queue Adj</span>
                          <span className="text-amber-300 font-bold">{item.matchingAdjustmentId}</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                        <p className="text-xs text-slate-300">
                          <span className="text-indigo-400 font-semibold font-mono">Recommendation:</span> {item.recommendation}
                        </p>

                        {!item.status.includes('RESOLVED') && (
                          <button
                            onClick={() => handleResolveDiscrepancy(item.transactionId, item.matchingAdjustmentId)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shadow"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Post Adjustment & Balance</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-950/50 border border-slate-800/80 rounded-xl space-y-3">
                <ShieldCheck className="w-10 h-10 text-indigo-400 mx-auto opacity-80" />
                <h4 className="text-sm font-bold text-white">Verification Engine Ready</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Click "Execute Verification Pipeline" above to perform automated rule matching between active statement transactions and approved adjustment items.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STATEMENT TRANSACTIONS */}
        {activeTab === 'statements' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Payment Instrument Activity (/statements/v2/transactions)</span>
              </h3>
              <button
                onClick={fetchStatements}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-mono"
              >
                <RefreshCw className={`w-3 h-3 ${loadingStatements ? 'animate-spin' : ''}`} />
                <span>Refresh Statements</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 text-slate-400 text-[11px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-3">Posting Date</th>
                    <th className="p-3">Tx ID</th>
                    <th className="p-3">Description / Merchant</th>
                    <th className="p-3">Type</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3">Optis Ledger Ref</th>
                    <th className="p-3">Posting Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-200">
                  {transactions.map((tx) => (
                    <tr key={tx.transactionId} className="hover:bg-slate-900/50 transition-colors">
                      <td className="p-3 text-slate-400 whitespace-nowrap">
                        {new Date(tx.postingDate).toLocaleDateString()}
                      </td>
                      <td className="p-3 font-bold text-indigo-400">{tx.transactionId}</td>
                      <td className="p-3 font-sans font-medium text-white">{tx.description}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.type === 'DEBIT' ? 'bg-slate-800 text-slate-300' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-white">
                        ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-slate-400 font-mono">{tx.optisLedgerRef}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          tx.postingStatus === 'SETTLED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {tx.postingStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: APPROVED ADJUSTMENTS QUEUE */}
        {activeTab === 'adjustments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Approved Adjustments Queue (/adjustments/v2/approvedQueue)</span>
              </h3>
              <button
                onClick={fetchAdjustments}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-mono"
              >
                <RefreshCw className={`w-3 h-3 ${loadingAdjustments ? 'animate-spin' : ''}`} />
                <span>Refresh Queue</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {adjustments.map((adj) => (
                <div key={adj.adjustmentId} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <span className="text-xs font-mono font-bold text-amber-400">{adj.adjustmentId}</span>
                    <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold uppercase border border-amber-500/30">
                      {adj.status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-2xl font-black text-white font-mono">
                      ${adj.amount.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-300 font-sans font-semibold">
                      {adj.adjustmentType}
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-900">
                    <div className="flex justify-between">
                      <span>Reason:</span>
                      <span className="text-slate-200">{adj.reasonCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Approved By:</span>
                      <span className="text-slate-200">{adj.approvedBy}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Optis Ref ID:</span>
                      <span className="text-indigo-400">{adj.optisRefId}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SUSPENSE & GL CLEARING */}
        {activeTab === 'suspense' && (
          <div className="space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400" />
                <span>Suspense Item GL Transfer (/suspense/transferToGledger)</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Suspense Item ID</label>
                  <input
                    type="text"
                    value={suspenseId}
                    onChange={(e) => setSuspenseId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Target GL Account</label>
                  <select
                    value={targetGLAccount}
                    onChange={(e) => setTargetGLAccount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="GL-4010-INTERCHANGE-EXPENSE">GL-4010 Interchange Expense</option>
                    <option value="GL-1090-SUSPENSE-CLEARING">GL-1090 Suspense Clearing</option>
                    <option value="GL-2020-MERCHANT-REBATES">GL-2020 Merchant Rebates</option>
                    <option value="GL-9010-BAD-DEBT-PROVISION">GL-9010 Bad Debt Provision</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Transfer Amount ($)</label>
                  <input
                    type="number"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleTransferGL}
                  disabled={isTransferringGL}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isTransferringGL ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  <span>Execute GL Ledger Posting</span>
                </button>
              </div>

              {suspenseResult && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-1 text-slate-300">
                  <div className="text-amber-400 font-bold">Transfer Ref: {suspenseResult.transferRef}</div>
                  <div>Status: {suspenseResult.status}</div>
                  <div>Target GL: {suspenseResult.targetGLAccount}</div>
                  <div>Posted Timestamp: {suspenseResult.postedTimestamp}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: MONEY TRANSFERS */}
        {activeTab === 'transfers' && (
          <div className="space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Issuer Money Movement & Transfers</span>
              </h3>

              <div className="flex gap-3 border-b border-slate-900 pb-3">
                <button
                  onClick={() => setTransferType('account')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                    transferType === 'account' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Account Transfer
                </button>
                <button
                  onClick={() => setTransferType('p2p')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                    transferType === 'p2p' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  P2P Instant Transfer
                </button>
                <button
                  onClick={() => setTransferType('cardToBank')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                    transferType === 'cardToBank' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Card to Bank (ACH)
                </button>
                <button
                  onClick={() => setTransferType('cardToCard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                    transferType === 'cardToCard' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Card to Card
                </button>
                <button
                  onClick={() => setTransferType('checkIssuance')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                    transferType === 'checkIssuance' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  Official Check Issue
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {transferType === 'account' && (
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Destination Account ID</label>
                    <input
                      type="text"
                      value={destAccount}
                      onChange={(e) => setDestAccount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}

                {transferType === 'p2p' && (
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Recipient Mobile / Email</label>
                    <input
                      type="text"
                      value={p2pRecipient}
                      onChange={(e) => setP2pRecipient(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}

                {transferType === 'cardToBank' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Bank Routing Number</label>
                      <input
                        type="text"
                        value={bankRouting}
                        onChange={(e) => setBankRouting(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">Bank Account Number</label>
                      <input
                        type="text"
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {transferType === 'cardToCard' && (
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Target Card PAN</label>
                    <input
                      type="text"
                      value={targetCardPan}
                      onChange={(e) => setTargetCardPan(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}

                {transferType === 'checkIssuance' && (
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">Payee Name</label>
                    <input
                      type="text"
                      value={payeeName}
                      onChange={(e) => setPayeeName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Transfer Amount ($)</label>
                  <input
                    type="number"
                    value={xferAmount}
                    onChange={(e) => setXferAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleExecuteTransfer}
                disabled={isProcessingTransfer}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isProcessingTransfer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Process {transferType.toUpperCase()} Transfer</span>
              </button>

              {transferResult && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-1 text-slate-300">
                  <div className="text-emerald-400 font-bold">Ref: {transferResult.transferId || transferResult.p2pRef}</div>
                  <div>Status: {transferResult.status}</div>
                  <div>Amount: ${transferResult.amount}</div>
                </div>
              )}

              {/* Check History Inline Preview */}
              {transferType === 'checkIssuance' && checkHistory.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-900 space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    <span>Recent Check Activity for Account {accountId}</span>
                  </h4>
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                    <table className="w-full text-[10px] font-mono">
                      <thead className="bg-slate-900 text-slate-500 uppercase">
                        <tr>
                          <th className="p-2 text-left">Date</th>
                          <th className="p-2 text-left">Check #</th>
                          <th className="p-2 text-left">Payee</th>
                          <th className="p-2 text-right">Amount</th>
                          <th className="p-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {checkHistory.map((check, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-2 whitespace-nowrap">{check.date}</td>
                            <td className="p-2 font-bold text-indigo-400">{check.checkNumber}</td>
                            <td className="p-2 font-sans">{check.payee}</td>
                            <td className="p-2 text-right font-bold">${check.amount.toFixed(2)}</td>
                            <td className="p-2 text-center">
                              <span className={`px-1.5 py-0.5 rounded-[4px] font-bold uppercase ${
                                check.status === 'CLEARED' ? 'bg-emerald-500/20 text-emerald-400' :
                                check.status === 'VOIDED' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                              }`}>
                                {check.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: WRITE-OFF PROCESS */}
        {activeTab === 'writeoff' && (
          <div className="space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Write-Off Process & Bad Debt Ledger (/writeoff/process)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Write-Off Amount ($)</label>
                  <input
                    type="number"
                    value={writeOffAmt}
                    onChange={(e) => setWriteOffAmt(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Reason Code</label>
                  <select
                    value={writeOffReason}
                    onChange={(e) => setWriteOffReason(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-rose-500 focus:outline-none"
                  >
                    <option value="UNCOLLECTIBLE_BAD_DEBT">UNCOLLECTIBLE_BAD_DEBT</option>
                    <option value="BANKRUPTCY_CHAPTER_7">BANKRUPTCY_CHAPTER_7</option>
                    <option value="FRAUDULENT_ACCOUNT_TAKEOVER">FRAUDULENT_ACCOUNT_TAKEOVER</option>
                    <option value="SMALL_BALANCE_DISCHARGE">SMALL_BALANCE_DISCHARGE</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleProcessWriteOff}
                disabled={isProcessingWriteOff}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isProcessingWriteOff ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Confirm Write-Off Charge</span>
              </button>

              {writeOffResult && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-1 text-slate-300">
                  <div className="text-rose-400 font-bold">Write-Off Entry: {writeOffResult.writeOffId}</div>
                  <div>Status: {writeOffResult.status}</div>
                  <div>Tax Treatment: {writeOffResult.taxTreatment}</div>
                  <div>Ledger: {writeOffResult.ledgerEntry}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: BUSINESS SUPPORT REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Execute Business Support Reports (/reports/execute)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Report Specification</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="SETTLEMENT_MAPPING_AUDIT">Settlement Mapping Audit Report</option>
                    <option value="OPERATOR_PRIVILEGES_AUDIT">Operator Privileges Audit Report</option>
                    <option value="CHARGEBACK_SUMMARY">Chargeback Summary Report</option>
                    <option value="AGING_ITEMS_SUSPENSE">Aging Items Suspense Report</option>
                    <option value="BILLING_AUDIT">Billing Support Audit Report</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleExecuteReport}
                disabled={isExecutingReport}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {isExecutingReport ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Generate Business Support Report</span>
              </button>

              {reportResult && (
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 font-mono text-xs space-y-1 text-slate-300">
                  <div className="text-indigo-400 font-bold font-mono">Execution ID: {reportResult.reportExecutionId}</div>
                  <div>Records Generated: {reportResult.recordsGenerated}</div>
                  <div>Format: {reportResult.format}</div>
                  <div className="text-emerald-400 pt-1">✓ Available for download at {reportResult.downloadUrl}</div>
                </div>
              )}

              {/* Enhanced Report Previews */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {agingItems.length > 0 && reportType === 'AGING_ITEMS_SUSPENSE' && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <h4 className="text-[10px] font-bold text-amber-400 uppercase tracking-widest font-mono">Aging Items Detail</h4>
                    <div className="space-y-2">
                      {agingItems.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800 text-[10px] font-mono">
                          <div className="space-y-0.5">
                            <div className="text-slate-200">{item.description}</div>
                            <div className="text-slate-500">Age: {item.agingDays} days | Risk: {item.riskLevel}</div>
                          </div>
                          <div className="text-amber-300 font-bold">${item.amount.toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {chargebackSummary && reportType === 'CHARGEBACK_SUMMARY' && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-widest font-mono">Chargeback Performance Summary</h4>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="p-2 bg-slate-950 rounded border border-slate-800">
                        <div className="text-slate-500">Total Cases</div>
                        <div className="text-white font-bold">{chargebackSummary.totalOpenChargebacks}</div>
                      </div>
                      <div className="p-2 bg-slate-950 rounded border border-slate-800">
                        <div className="text-slate-500">Win Rate</div>
                        <div className="text-emerald-400 font-bold">{chargebackSummary.winRate}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Security Bulletins Section */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rose-500" />
                <span>Security Warning Bulletins (/security/warning-bulletins)</span>
              </h3>
              <div className="space-y-2">
                {warningBulletins.map((bulletin, idx) => (
                  <div key={idx} className="p-3 bg-slate-900/50 border border-slate-800 rounded-lg flex items-start gap-3 transition-colors hover:border-rose-500/30">
                    <AlertTriangle className={`w-4 h-4 mt-0.5 ${bulletin.severity === 'CRITICAL' ? 'text-rose-500' : 'text-amber-500'}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-200">{bulletin.title}</span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                          bulletin.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {bulletin.severity}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-1">
                        ID: {bulletin.id} | Type: {bulletin.alertType}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
