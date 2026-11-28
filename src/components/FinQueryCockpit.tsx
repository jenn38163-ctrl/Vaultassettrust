import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  DollarSign, Calendar, RefreshCw, FileText, Upload, Plus, CheckCircle, 
  AlertTriangle, ArrowRight, ShieldAlert, FileSpreadsheet, Eye, Trash2, 
  Settings, Layers, Send, Network, ShieldCheck, Play, ArrowDownRight, 
  Sliders, UserCheck, Inbox, AlertOctagon, HelpCircle, Download, Database, 
  MapPin, Check, X, Search, Filter, Info, Server, Sparkles, Code, ShoppingCart, Package, MapPin as MapPinIcon, User as UserIcon,
  SmartphoneNfc
} from 'lucide-react';
import { Order } from '../types';
import { orderService } from '../services/OrderService';
import { auditService } from '../services/AuditService';
import { GS1ComplianceDashboard } from './GS1ComplianceDashboard';
import { GS1AuditLogTracker } from './GS1AuditLogTracker';
import { WalletProvisioningHub } from './WalletProvisioningHub';
import { PHYSICAL_LAYOUT } from '../constants';

// Interfaces
interface SourceDocument {
  id: string;
  name: string;
  type: string;
  vendor: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: 'PROCESSED' | 'PENDING' | 'FLAGGED';
  extractedTerms: {
    amortizationMonths: number;
    monthlyAmortization: number;
    obligations: string;
  };
}

interface AmortizationSchedule {
  id: string;
  documentId: string;
  vendor: string;
  description: string;
  totalAmount: number;
  startDate: string;
  endDate: string;
  totalMonths: number;
  monthlyExpense: number;
  accruedToDate: number;
  prepaidToDate: number;
  remainingBalance: number;
  status: 'ACTIVE' | 'FULLY_AMORTIZED' | 'CATCH_UP_REQD';
  monthlyBreakdown: {
    month: string;
    amortization: number;
    proRated: boolean;
    journalStatus: 'DRAFT' | 'POSTED' | 'CATCH_UP';
  }[];
}

interface APPayment {
  id: string;
  vendor: string;
  invoiceId: string;
  paymentDate: string;
  amount: number;
  method: string;
  status: 'SETTLED' | 'PENDING' | 'QUARANTINED' | 'FLAGGED';
  reconciliationStatus: 'RECONCILED' | 'VARIANCE_DETECTED' | 'MISSING_INVOICE' | 'UNMATCHED';
  varianceAmount?: number;
  reconciliationAction?: string;
}

interface PaymentBatchItem {
  id: string;
  recipient: string;
  amount: number;
  bankChannel: 'FEDWIRE' | 'ACH' | 'SWIFT';
  location: string;
  status: 'INITIATED' | 'SIGNATORY_PENDING' | 'SENT_TO_BANK' | 'SETTLED' | 'QUARANTINED';
  riskScore: number;
  flagReason?: string;
}

export default function FinQueryCockpit() {
  const [activeSubTab, setActiveSubTab] = useState<'AMORTIZATION' | 'RECONCILIATION' | 'PAYMENT_COCKPIT' | 'OFS' | 'FRAUD_RULES' | 'ORDERS' | 'GS1_AUDIT' | 'WALLET_PROVISIONING'>('AMORTIZATION');
  
  // Search and Filter States
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [documentSearch, setDocumentSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // 1. Source Documents & AI Inbox State
  const [sourceDocs, setSourceDocs] = useState<SourceDocument[]>([]);

  // 2. Amortization Schedules State
  const [schedules, setSchedules] = useState<AmortizationSchedule[]>([]);

  // 3. AP Payments & Auto Reconciliation State
  const [payments, setPayments] = useState<APPayment[]>([]);

  // 4. Payments Cockpit & Live Feed
  const [batches, setBatches] = useState<PaymentBatchItem[]>([]);

  // 5. Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [gs1RegistryMap, setGs1RegistryMap] = useState<Record<string, any>>({});
  const [isAuditing, setIsAuditing] = useState(false);
  const [currentAssets, setCurrentAssets] = useState(PHYSICAL_LAYOUT);
  const [selectedAssetForWallet, setSelectedAssetForWallet] = useState<any>(null);
  const [notifications, setNotifications] = useState<{ id: string; message: string }[]>([]);

  // Background Observer: Monitor PHYSICAL_LAYOUT for GIAI format validity
  useEffect(() => {
    const observerInterval = setInterval(() => {
      const now = Date.now();
      const savedDetections = localStorage.getItem('giai_invalid_timestamps');
      const invalidDetectionMap: Record<string, number> = savedDetections ? JSON.parse(savedDetections) : {};
      let hasUpdates = false;
      let assetListChanged = false;
      const updatedAssets = [...currentAssets];

      updatedAssets.forEach((asset, idx) => {
        const isGiaiValid = asset.giai && asset.giai.startsWith('urn:epc:id:giai:');
        
        if (!isGiaiValid) {
          if (!invalidDetectionMap[asset.id]) {
            // First time detecting invalid format
            invalidDetectionMap[asset.id] = now;
            hasUpdates = true;
          } else {
            // Check if 24 hours have passed (86400000 ms)
            // For testing/preview, if we want it to be faster we could reduce this, 
            // but we'll stick to the 24h requirement in code.
            const firstDetected = invalidDetectionMap[asset.id];
            const twentyFourHours = 24 * 60 * 60 * 1000;
            
            if (now - firstDetected >= twentyFourHours && asset.status !== 'NON_COMPLIANT') {
              updatedAssets[idx] = { ...asset, status: 'NON_COMPLIANT' };
              assetListChanged = true;
              
              // Trigger Toast
              const toastId = `toast-${asset.id}-${now}`;
              setNotifications(prev => [...prev, { 
                id: toastId, 
                message: `GS1 ALERT: Asset ${asset.id} GIAI format invalid for > 24h. Force marked as NON_COMPLIANT.` 
              }]);
              
              // Auto-remove toast after 8s
              setTimeout(() => {
                setNotifications(prev => prev.filter(n => n.id !== toastId));
              }, 8000);
            }
          }
        } else if (invalidDetectionMap[asset.id]) {
          // It was invalid but now it's valid (corrected)
          delete invalidDetectionMap[asset.id];
          hasUpdates = true;
        }
      });

      if (hasUpdates) {
        localStorage.setItem('giai_invalid_timestamps', JSON.stringify(invalidDetectionMap));
      }
      if (assetListChanged) {
        setCurrentAssets(updatedAssets);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(observerInterval);
  }, [currentAssets]);

  const runGs1Audit = async () => {
    setIsAuditing(true);
    try {
      const report = await auditService.generateGS1Report([], currentAssets);
      if (report.gs1LookupResults) {
        const newMap: Record<string, any> = {};
        report.gs1LookupResults.forEach((r: any) => {
          newMap[r.giai] = r.epcisRegistered;
        });
        setGs1RegistryMap(newMap);
      }
    } catch (err) {
      console.error("Audit failed", err);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleQuickFixAll = async () => {
    setIsAuditing(true);
    try {
      const { fixedAssets } = await auditService.remediateGiais(currentAssets);
      setCurrentAssets(fixedAssets);
      // After fixing, we automatically re-run the audit to update the readiness score and map
      const report = await auditService.generateGS1Report([], fixedAssets);
      if (report.gs1LookupResults) {
        const newMap: Record<string, any> = {};
        report.gs1LookupResults.forEach((r: any) => {
          newMap[r.giai] = r.epcisRegistered;
        });
        setGs1RegistryMap(newMap);
      }
    } catch (err) {
      console.error("Quick fix failed", err);
    } finally {
      setIsAuditing(false);
    }
  };

  useEffect(() => {
    const unsub = orderService.subscribeOrders(setOrders);
    return () => unsub();
  }, []);

  // Account Signatories Status
  const [signatories, setSignatories] = useState([
    { name: "Jennifer Garcia", role: "Fiduciary Trustee", approved: true, timestamp: "2026-06-29 22:30" },
    { name: "Jennifer Garcia", role: "Lead Treasury Strategist", approved: false, timestamp: "" },
    { name: "Sentinel Multi-Sig Guard", role: "AI Ledger Orchestrator", approved: true, timestamp: "2026-06-29 22:31" }
  ]);

  // Open Formats Studio (OFS) Translator States
  const [ofsRules, setOfsRules] = useState([
    { id: "RULE-1", formatFrom: "JSON/FinQuery", formatTo: "Fedwire Tagged (1502)", active: true, mappingCount: 14 },
    { id: "RULE-2", formatFrom: "CSV/Ledger", formatTo: "NACHA ACH File (Format 94)", active: true, mappingCount: 22 },
    { id: "RULE-3", formatFrom: "ISO 20022 XML", formatTo: "SWIFT MT103 (Cross-Border)", active: false, mappingCount: 31 }
  ]);

  // Fraud customizable rules
  const [fraudRules, setFraudRules] = useState([
    { id: "FR-01", name: "High Risk Location Check", description: "Flag and quarantine any cross-border wire exceeding $100,000 to flagged jurisdictions", active: true },
    { id: "FR-02", name: "Out-of-Schedule Variances", description: "Flag AP payments that differ from baseline straight-line schedules by more than 15%", active: true },
    { id: "FR-03", name: "Multi-Sig Signatory Divergence", description: "Force quarantining of batch payments with unverified OIDC hardware tokens", active: true }
  ]);

  // Modal / Interaction states
  const [isUploading, setIsUploading] = useState(false);
  const [showScheduleCreator, setShowScheduleCreator] = useState(false);
  const [journalLogs, setJournalLogs] = useState<string[]>([]);

  // Create Custom Schedule Form State
  const [newVendor, setNewVendor] = useState('Google Cloud Platform');
  const [newDesc, setNewDesc] = useState('GCP BigQuery Data Storage Contract');
  const [newAmount, setNewAmount] = useState(60000);
  const [newStart, setNewStart] = useState('2026-07-01');
  const [newEnd, setNewEnd] = useState('2026-12-31');

  // Triggering AI term extraction simulation
  const handleFileUploadSim = () => {
    setIsUploading(true);
    setTimeout(() => {
      // Create extracted doc
      const newDoc: SourceDocument = {
        id: `DOC-2026-00${sourceDocs.length + 1}`,
        name: "Google_Cloud_Contract_Addendum.pdf",
        type: "Contract (SOW)",
        vendor: "Google Cloud Platform",
        amount: 60000,
        startDate: "2026-07-01",
        endDate: "2026-12-31",
        status: "PROCESSED",
        extractedTerms: {
          amortizationMonths: 6,
          monthlyAmortization: 10000,
          obligations: "GCP BigQuery and storage nodes. Pro-rated for 184 days service period."
        }
      };

      setSourceDocs(prev => [newDoc, ...prev]);

      // Automatically construct and append a straight-line amortization schedule
      const newSched: AmortizationSchedule = {
        id: `SCHED-100${schedules.length + 1}`,
        documentId: newDoc.id,
        vendor: newDoc.vendor,
        description: "Google Cloud Compute & Data Storage",
        totalAmount: 60000,
        startDate: newDoc.startDate,
        endDate: newDoc.endDate,
        totalMonths: 6,
        monthlyExpense: 10000,
        accruedToDate: 0,
        prepaidToDate: 60000,
        remainingBalance: 60000,
        status: "ACTIVE",
        monthlyBreakdown: [
          { month: "Jul 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
          { month: "Aug 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
          { month: "Sep 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
          { month: "Oct 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
          { month: "Nov 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
          { month: "Dec 2026", amortization: 10000, proRated: false, journalStatus: "DRAFT" },
        ]
      };

      setSchedules(prev => [newSched, ...prev]);

      // Add a potential AP payment representing the missing invoice
      const newPmt: APPayment = {
        id: "PMT-9004",
        vendor: "Google Cloud Platform",
        invoiceId: "UNMATCHED_REVENUE_LINE",
        paymentDate: "2026-07-05",
        amount: 0,
        method: "Fedwire",
        status: "FLAGGED",
        reconciliationStatus: "MISSING_INVOICE",
        varianceAmount: -10000,
        reconciliationAction: "Deploy Proactive Accrual"
      };

      setPayments(prev => [newPmt, ...prev]);

      setJournalLogs(prev => [
        `2026-06-29 22:42 - [AI EXTRACTOR] Successfully parsed 'Google_Cloud_Contract_Addendum.pdf'. Extracted total value of $60,000 for 6 months. Created Schedule SCHED-1004.`,
        ...prev
      ]);

      setIsUploading(false);
    }, 1500);
  };

  // Submit hand-crafted schedule creator
  const triggerScheduleCreate = () => {
    const monthsDiff = 6; // simplified
    const monthlyAmt = Math.round(newAmount / monthsDiff);
    
    const customDoc: SourceDocument = {
      id: `DOC-EXT-${Math.floor(100 + Math.random() * 900)}`,
      name: `${newVendor.replace(/\s+/g, '_')}_Agreemt.pdf`,
      type: "Custom Contract",
      vendor: newVendor,
      amount: newAmount,
      startDate: newStart,
      endDate: newEnd,
      status: "PROCESSED",
      extractedTerms: {
        amortizationMonths: monthsDiff,
        monthlyAmortization: monthlyAmt,
        obligations: newDesc
      }
    };

    const customSched: AmortizationSchedule = {
      id: `SCHED-${Math.floor(2000 + Math.random() * 8000)}`,
      documentId: customDoc.id,
      vendor: newVendor,
      description: newDesc,
      totalAmount: newAmount,
      startDate: newStart,
      endDate: newEnd,
      totalMonths: monthsDiff,
      monthlyExpense: monthlyAmt,
      accruedToDate: 0,
      prepaidToDate: newAmount,
      remainingBalance: newAmount,
      status: "ACTIVE",
      monthlyBreakdown: [
        { month: "Month 1", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
        { month: "Month 2", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
        { month: "Month 3", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
        { month: "Month 4", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
        { month: "Month 5", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
        { month: "Month 6", amortization: monthlyAmt, proRated: false, journalStatus: "DRAFT" },
      ]
    };

    setSourceDocs(p => [customDoc, ...p]);
    setSchedules(p => [customSched, ...p]);
    
    // Add missing invoice check for custom sched
    setPayments(p => [
      {
        id: `PMT-${Math.floor(9100 + Math.random() * 800)}`,
        vendor: newVendor,
        invoiceId: "PENDING_BILLING",
        paymentDate: newStart,
        amount: 0,
        method: "ACH",
        status: "PENDING",
        reconciliationStatus: "MISSING_INVOICE",
        varianceAmount: -monthlyAmt,
        reconciliationAction: "Deploy Proactive Accrual"
      },
      ...p
    ]);

    setJournalLogs(prev => [
      `2026-06-29 22:42 - [USER CONTROL] Manually initialized amortization schedule ${customSched.id} for ${newVendor}. Total: $${newAmount}.`,
      ...prev
    ]);

    setShowScheduleCreator(false);
  };

  // Push to General Ledger via custom SFTP integration
  const [isPushingSFTP, setIsPushingSFTP] = useState(false);
  const handlePushSFTP = () => {
    setIsPushingSFTP(true);
    setTimeout(() => {
      // Toggle all DRAFT to POSTED
      setSchedules(prev => prev.map(sch => ({
        ...sch,
        monthlyBreakdown: sch.monthlyBreakdown.map(mb => {
          if (mb.month.includes("Jul 2026") || mb.month.includes("Month 1")) {
            return { ...mb, journalStatus: "POSTED" };
          }
          return mb;
        })
      })));

      setJournalLogs(prev => [
        `2026-06-29 22:43 - [SFTP BRIDGE] Successfully pushed 3 schedule-backed journal entries directly to general ledger cluster (Target: sftp://ledger-prod.fiduciary.local/import/closing_journal_entries.xml). 100% trace handshake completed.`,
        ...prev
      ]);
      setIsPushingSFTP(false);
      alert("Successfully exported schedule-backed journals via SFTP bridge with 100% cryptographically-linked traceability hashes.");
    }, 1500);
  };

  // Signatory approval toggle
  const toggleSignatory = (name: string) => {
    setSignatories(prev => prev.map(sig => {
      if (sig.name === name) {
        return {
          ...sig,
          approved: !sig.approved,
          timestamp: !sig.approved ? "2026-06-29 22:42" : ""
        };
      }
      return sig;
    }));
  };

  // True-up actions trigger
  const resolveVariance = (paymentId: string) => {
    setPayments(prev => prev.map(p => {
      if (p.id === paymentId) {
        return {
          ...p,
          reconciliationStatus: "RECONCILED",
          reconciliationAction: undefined
        };
      }
      return p;
    }));

    setJournalLogs(prev => [
      `2026-06-29 22:43 - [RECONCILER] Booked true-up adjusting journal entry for ${paymentId}. Adjusted amortization baseline to match transaction billing data.`,
      ...prev
    ]);
  };

  // Filtered lists
  const filteredSchedules = useMemo(() => {
    return schedules.filter(s => 
      s.vendor.toLowerCase().includes(scheduleSearch.toLowerCase()) ||
      s.description.toLowerCase().includes(scheduleSearch.toLowerCase()) ||
      s.id.toLowerCase().includes(scheduleSearch.toLowerCase())
    );
  }, [schedules, scheduleSearch]);

  const filteredPayments = useMemo(() => {
    return payments.filter(p => 
      p.vendor.toLowerCase().includes(paymentSearch.toLowerCase()) ||
      p.invoiceId.toLowerCase().includes(paymentSearch.toLowerCase()) ||
      p.reconciliationStatus.toLowerCase().includes(paymentSearch.toLowerCase())
    );
  }, [payments, paymentSearch]);

  const totalMonthlyAmortizationSum = useMemo(() => {
    return schedules.reduce((sum, s) => sum + s.monthlyExpense, 0);
  }, [schedules]);

  return (
    <div className="space-y-8" id="finquery-and-payments-cockpit">
      {/* Dynamic Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <span className="text-[10px] font-black uppercase text-indigo-400 tracking-widest flex items-center gap-1.5">
            <Sparkles size={12} className="text-indigo-400" />
            FinQuery Core & Intelligent Payment Lifecycle
          </span>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mt-1">
            Amortization & Payments Cockpit
          </h2>
          <p className="text-slate-400 text-xs mt-1 max-w-3xl">
            Intelligent straight-line amortization scheduling, pro-rated month-end closing accural calculations, auto payment matching, Open Formats Studio (OFS) adaptation, and multi-sig signatory control blocks.
          </p>
        </div>

        {/* Global Key Stats */}
        <div className="flex flex-wrap gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block">June Active Amortization</span>
            <span className="text-lg font-black text-emerald-400 italic">${totalMonthlyAmortizationSum.toLocaleString()}/mo</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block">Open Variances</span>
            <span className="text-lg font-black text-rose-400 italic">
              {payments.filter(p => p.reconciliationStatus !== 'RECONCILED').length} Detected
            </span>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2.5">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block">AI Source Docs Ledger</span>
            <span className="text-lg font-black text-indigo-400 italic">{sourceDocs.length} Active</span>
          </div>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex bg-slate-900/40 p-1.5 rounded-2xl border border-white/5 overflow-x-auto gap-2">
        <button 
          onClick={() => setActiveSubTab('AMORTIZATION')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'AMORTIZATION' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Layers size={13} />
          FinQuery Amortization Schedules
        </button>

        <button 
          onClick={() => setActiveSubTab('RECONCILIATION')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'RECONCILIATION' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <RefreshCw size={13} className={payments.some(p => p.reconciliationStatus !== 'RECONCILED') ? "animate-spin text-amber-400" : ""} />
          Auto Payment Reconciliation
        </button>

        <button 
          onClick={() => setActiveSubTab('PAYMENT_COCKPIT')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'PAYMENT_COCKPIT' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Network size={13} />
          Payments Cockpit (1M Volume Batch)
        </button>

        <button 
          onClick={() => setActiveSubTab('OFS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'OFS' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Code size={13} />
          Open Formats Studio (OFS)
        </button>

        <button 
          onClick={() => setActiveSubTab('FRAUD_RULES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'FRAUD_RULES' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <ShieldAlert size={13} />
          Fraud Rules & Quarantine
        </button>

        <button 
          onClick={() => setActiveSubTab('ORDERS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'ORDERS' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <ShoppingCart size={13} />
          Orders API Ledger
        </button>

        <button 
          onClick={() => setActiveSubTab('GS1_AUDIT')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'GS1_AUDIT' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <ShieldCheck size={13} />
          GS1 Audit Dashboard
        </button>

        <button 
          onClick={() => setActiveSubTab('WALLET_PROVISIONING')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap ${
            activeSubTab === 'WALLET_PROVISIONING' 
              ? 'bg-indigo-600 text-white shadow-lg' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <SmartphoneNfc size={13} />
          Wallet Provisioning
        </button>
      </div>

      {/* Main workspace container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Content Panel (Grid Span 8) */}
        <div className="lg:col-span-8 space-y-6">
          
          <AnimatePresence mode="wait">
            
            {/* SUB-TAB 1: AMORTIZATION SCHEDULES */}
            {activeSubTab === 'AMORTIZATION' && (
              <motion.div 
                key="amortization-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* AI Inbox & Term Extraction SOW Drag-n-Drop area */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                    <Inbox size={140} className="text-indigo-400" />
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-start justify-between gap-6">
                    <div className="space-y-1.5">
                      <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        AI-Enabled Document Processing Inbox
                      </span>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Drag and Drop SOWs, Contracts or Invoices</h3>
                      <p className="text-slate-400 text-[11px] max-w-xl">
                        Forward legal agreements directly. Our Gemini-backed engine instantly parses payment obligations, straight-line periods, and establishes audit-linked schedules without any manual entry.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={handleFileUploadSim}
                        disabled={isUploading}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10"
                      >
                        <Upload size={12} className={isUploading ? "animate-bounce" : ""} />
                        {isUploading ? "Extracting Terms..." : "Upload SOW Document"}
                      </button>

                      <button 
                        onClick={() => setShowScheduleCreator(true)}
                        className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/10 transition-colors flex items-center gap-1.5"
                      >
                        <Plus size={12} />
                        Manual Schedule
                      </button>
                    </div>
                  </div>

                  {/* AI Extracted documents ledger */}
                  <div className="mt-6 border-t border-white/5 pt-5 space-y-3">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 block">AI Extracted Source Document Ledger</span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {sourceDocs.map(doc => (
                        <div key={doc.id} className="bg-slate-950 p-4 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all space-y-2 relative">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono font-bold text-slate-500">{doc.id}</span>
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {doc.status}
                            </span>
                          </div>
                          
                          <div className="flex items-start gap-1.5">
                            <FileText size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-[11px] font-bold text-white truncate max-w-[150px]" title={doc.name}>
                                {doc.name}
                              </p>
                              <p className="text-[9px] text-slate-400 italic mt-0.5">{doc.vendor}</p>
                            </div>
                          </div>

                          <div className="border-t border-white/5 pt-2 mt-2 flex justify-between items-center text-[10px]">
                            <span className="text-slate-400">Amortization Base:</span>
                            <span className="text-white font-bold">${doc.amount.toLocaleString()}</span>
                          </div>

                          <div className="bg-slate-900/60 p-2 rounded-lg text-[9px] text-slate-400 leading-relaxed border border-white/5">
                            <span className="font-bold text-indigo-400 block mb-0.5">Parsed obligations:</span>
                            {doc.extractedTerms.obligations}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Schedules List block */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <FileSpreadsheet size={14} className="text-emerald-400" />
                        Straight-Line Expense & Amortization Schedules
                      </h3>
                      <p className="text-[10px] text-slate-500">Includes pro-rated partial months, prepaid balances, and automated catch-up booking blocks.</p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                        <Search size={12} />
                      </span>
                      <input 
                        type="text" 
                        placeholder="Search active schedules..."
                        value={scheduleSearch}
                        onChange={(e) => setScheduleSearch(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Schedules Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[9px] font-black uppercase text-slate-500 tracking-wider">
                          <th className="py-3 px-4">Schedule / ID</th>
                          <th className="py-3 px-4">Vendor & SOW Description</th>
                          <th className="py-3 px-4">Period & Length</th>
                          <th className="py-3 px-4">Amortization Base</th>
                          <th className="py-3 px-4">Prepaid / Accrued Balance</th>
                          <th className="py-3 px-4 text-right">Amortization/mo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {filteredSchedules.map(sched => (
                          <tr key={sched.id} className="hover:bg-white/5 transition-colors group">
                            <td className="py-4 px-4 font-mono font-bold text-slate-300">
                              <span className="block text-white group-hover:text-indigo-400 transition-colors">{sched.id}</span>
                              <span className="text-[9px] text-slate-500">Source: {sched.documentId}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-bold text-white block">{sched.vendor}</span>
                              <span className="text-[10px] text-slate-400 italic">{sched.description}</span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-1">
                                <Calendar size={11} className="text-slate-500" />
                                <span className="font-bold text-slate-300">{sched.startDate} to {sched.endDate}</span>
                              </div>
                              <span className="text-[9px] text-slate-500 block mt-0.5">{sched.totalMonths} month term (straight-line)</span>
                            </td>
                            <td className="py-4 px-4 font-mono font-bold text-slate-200">
                              ${sched.totalAmount.toLocaleString()}
                            </td>
                            <td className="py-4 px-4 space-y-1">
                              <div className="flex justify-between text-[10px]">
                                <span className="text-slate-400">Prepaid:</span>
                                <span className="font-mono font-bold text-indigo-400">${sched.prepaidToDate.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-[10px]">
                                <span className="text-slate-400">Amortized:</span>
                                <span className="font-mono font-bold text-emerald-400">${sched.accruedToDate.toLocaleString()}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right font-mono font-bold text-white">
                              ${sched.monthlyExpense.toLocaleString()}/mo
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </div>

              </motion.div>
            )}

            {/* SUB-TAB 2: AUTO PAYMENT RECONCILIATION */}
            {activeSubTab === 'RECONCILIATION' && (
              <motion.div 
                key="reconciliation-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Variance and missing invoice panel */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left card: auto-reconciler alert */}
                  <div className="bg-slate-900 border border-rose-500/20 rounded-[2.5rem] p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl">
                        <AlertTriangle size={20} />
                      </div>
                      <div>
                        <span className="text-[8px] font-black uppercase text-rose-500 tracking-widest block">Automated AP Surveillance</span>
                        <h3 className="text-sm font-black text-white uppercase tracking-wider">Variance & Gap Alerts</h3>
                      </div>
                    </div>
                    
                    <p className="text-slate-400 text-xs leading-relaxed">
                      FinQuery automatically reconciles outward AP bank payments against scheduled contract guidelines. The engine has highlighted several discrepancies requiring immediate attention, true-up journal bookings, or proactive missing accrual allocations.
                    </p>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-white/5 space-y-3">
                      <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Audit Trail Traceability</span>
                      <div className="flex items-start gap-2 text-[10px] text-slate-400">
                        <CheckCircle size={12} className="text-emerald-400 shrink-0 mt-0.5" />
                        <p>100% of generated journal adjustments are cryptographically back-linked to original legal agreements or PDF source invoices for seamless auditor validation.</p>
                      </div>
                    </div>
                  </div>

                  {/* Right card: SFTP Integration & Journal Generation */}
                  <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                          <Server size={20} />
                        </div>
                        <div>
                          <span className="text-[8px] font-black uppercase text-indigo-400 tracking-widest block">Enterprise SFTP Link</span>
                          <h3 className="text-sm font-black text-white uppercase tracking-wider">Push to General Ledger</h3>
                        </div>
                      </div>

                      <p className="text-slate-400 text-xs leading-relaxed">
                        Securely dispatch schedule-backed journal entries and roll-forward closing worksheets directly to your host ledger system (Xero, SAP, NetSuite, Oracle) via encrypted SFTP bridge.
                      </p>
                    </div>

                    <button 
                      onClick={handlePushSFTP}
                      disabled={isPushingSFTP}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 mt-4"
                    >
                      <Send size={12} className={isPushingSFTP ? "animate-ping" : ""} />
                      {isPushingSFTP ? "Pushing via SFTP Tunnel..." : "Push Journal Entries to GL (One-Click)"}
                    </button>
                  </div>

                </div>

                {/* Reconciliation ledger table */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <RefreshCw size={14} className="text-indigo-400" />
                        AP Reconciliation Dashboard
                      </h3>
                      <p className="text-[10px] text-slate-500">Instantly flags payment variances, triggers catch-up adjustments, or books accruals on late invoices.</p>
                    </div>

                    <div className="relative w-60">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                        <Filter size={12} />
                      </span>
                      <input 
                        type="text" 
                        placeholder="Filter by reconciliation status..."
                        value={paymentSearch}
                        onChange={(e) => setPaymentSearch(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[9px] font-black uppercase text-slate-500 tracking-wider">
                          <th className="py-3 px-4">Payment ID / Date</th>
                          <th className="py-3 px-4">Vendor & Invoice</th>
                          <th className="py-3 px-4">Expected (Amort.)</th>
                          <th className="py-3 px-4">Actual Amount</th>
                          <th className="py-3 px-4">Variance Detected</th>
                          <th className="py-3 px-4">Reconciliation Status</th>
                          <th className="py-3 px-4 text-right">Action Block</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {filteredPayments.map(p => {
                          // Expected calculated based on corresponding schedule
                          const sched = schedules.find(s => s.vendor.includes(p.vendor));
                          const expected = sched ? sched.monthlyExpense : 0;
                          
                          return (
                            <tr key={p.id} className="hover:bg-white/5 transition-colors">
                              <td className="py-4 px-4 font-mono font-bold text-slate-300">
                                <span className="block text-white">{p.id}</span>
                                <span className="text-[9px] text-slate-500">{p.paymentDate} • {p.method}</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-bold text-white block">{p.vendor}</span>
                                <span className="text-[10px] text-indigo-400 font-mono font-bold">{p.invoiceId}</span>
                              </td>
                              <td className="py-4 px-4 font-mono font-bold text-slate-400">
                                ${expected.toLocaleString()}
                              </td>
                              <td className="py-4 px-4 font-mono font-bold text-slate-200">
                                ${p.amount.toLocaleString()}
                              </td>
                              <td className={`py-4 px-4 font-mono font-bold ${
                                p.varianceAmount && p.varianceAmount > 0 ? 'text-amber-400' :
                                p.varianceAmount && p.varianceAmount < 0 ? 'text-rose-400' : 'text-emerald-400'
                              }`}>
                                {p.varianceAmount ? `${p.varianceAmount > 0 ? '+' : ''}$${p.varianceAmount.toLocaleString()}` : '—'}
                              </td>
                              <td className="py-4 px-4">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                  p.reconciliationStatus === 'RECONCILED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                  p.reconciliationStatus === 'VARIANCE_DETECTED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                  'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                }`}>
                                  {p.reconciliationStatus.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-right">
                                {p.reconciliationAction ? (
                                  <button 
                                    onClick={() => resolveVariance(p.id)}
                                    className="px-3 py-1 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                                  >
                                    {p.reconciliationAction}
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-end gap-1">
                                    <CheckCircle size={10} /> Clean Reconciliation
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                </div>

              </motion.div>
            )}

            {/* SUB-TAB 3: PAYMENTS COCKPIT */}
            {activeSubTab === 'PAYMENT_COCKPIT' && (
              <motion.div 
                key="payment-cockpit-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Batch metrics cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-2">
                    <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Batch Processing Volume</span>
                    <h4 className="text-xl font-black text-white italic">Up to 1,000,000 Wires</h4>
                    <p className="text-[10px] text-slate-400">High performance straight-through routing capable of distributing massive scale corporate outlay payouts securely.</p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-2">
                    <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Signatory Quorum Handshake</span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                      <span className="text-sm font-bold text-white uppercase tracking-wider">Multi-Sig M of N Pending</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Fiduciary safeguards require 2 of 3 cryptographically bound physical signatories to confirm outbound wires.</p>
                  </div>

                  <div className="bg-slate-900 border border-rose-500/10 rounded-[2.5rem] p-6 space-y-2">
                    <span className="text-[8px] font-black uppercase text-rose-500 tracking-widest block">Active Threat Quarantine</span>
                    <h4 className="text-xl font-black text-rose-400 italic">1 Flagged Outflow</h4>
                    <p className="text-[10px] text-slate-400">Our Fraud Detection AI quarantined a suspicious transaction matching country blacklists.</p>
                  </div>

                </div>

                {/* Interactive list of active payment batch items */}
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Network size={14} className="text-indigo-400" />
                        Real-time Payment Lifecycle Monitor
                      </h3>
                      <p className="text-[10px] text-slate-500">Live feed tracking multi-sig handshakes, bank transmissions, and risk assertions.</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setBatches(prev => prev.map(b => {
                            if (b.status === 'SIGNATORY_PENDING') {
                              return { ...b, status: 'SENT_TO_BANK' };
                            }
                            return b;
                          }));
                          setJournalLogs(prev => [
                            `2026-06-29 22:44 - [SIGNATORY] Approved pending wire batch utilizing active trustee cryptographic assertion.`,
                            ...prev
                          ]);
                          alert("Batch multi-sig authorization validated. Pushing wires to bank network.");
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors"
                      >
                        Authorize Pending Quorum
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[9px] font-black uppercase text-slate-500 tracking-wider">
                          <th className="py-3 px-4">Transaction hash</th>
                          <th className="py-3 px-4">Recipient</th>
                          <th className="py-3 px-4">Value</th>
                          <th className="py-3 px-4">Channel / Destination</th>
                          <th className="py-3 px-4">Risk Index</th>
                          <th className="py-3 px-4">Lifecycle Status</th>
                          <th className="py-3 px-4 text-right">Intervene / Halt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {batches.map(b => (
                          <tr key={b.id} className="hover:bg-white/5 transition-colors">
                            <td className="py-4 px-4 font-mono font-bold text-indigo-400">
                              {b.id}
                            </td>
                            <td className="py-4 px-4 font-bold text-white">
                              {b.recipient}
                            </td>
                            <td className="py-4 px-4 font-mono font-bold text-slate-200">
                              ${b.amount.toLocaleString()}
                            </td>
                            <td className="py-4 px-4 font-medium text-slate-400">
                              <span className="block text-white text-[10px] font-bold">{b.bankChannel}</span>
                              <span className="text-[9px] text-slate-500 flex items-center gap-1">
                                <MapPin size={9} /> {b.location}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-1.5">
                                <div className="w-12 bg-slate-950 rounded-full h-1.5 overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${
                                      b.riskScore > 80 ? 'bg-rose-500' :
                                      b.riskScore > 30 ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`} 
                                    style={{ width: `${b.riskScore}%` }} 
                                  />
                                </div>
                                <span className={`text-[10px] font-bold ${
                                  b.riskScore > 80 ? 'text-rose-400' :
                                  b.riskScore > 30 ? 'text-amber-400' : 'text-emerald-400'
                                }`}>
                                  {b.riskScore}%
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                b.status === 'SETTLED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                b.status === 'SIGNATORY_PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                b.status === 'SENT_TO_BANK' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                b.status === 'QUARANTINED' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse' :
                                'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                              }`}>
                                {b.status.replace('_', ' ')}
                              </span>
                              {b.flagReason && (
                                <span className="block text-[8px] text-rose-400 mt-1 italic max-w-[150px]" title={b.flagReason}>
                                  Reason: {b.flagReason}
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-right">
                              {b.status !== 'SETTLED' && b.status !== 'QUARANTINED' ? (
                                <button 
                                  onClick={() => {
                                    setBatches(prev => prev.map(item => {
                                      if (item.id === b.id) {
                                        return { ...item, status: 'QUARANTINED', flagReason: 'Explicit Administrator Stop Action' };
                                      }
                                      return item;
                                    }));
                                    setJournalLogs(prev => [
                                      `2026-06-29 22:44 - [SURVEILLANCE] Manually halted payment ${b.id} with immediate effect. Quarantining.`,
                                      ...prev
                                    ]);
                                  }}
                                  className="px-2 py-1 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors"
                                >
                                  Halt payment
                                </button>
                              ) : b.status === 'QUARANTINED' ? (
                                <button 
                                  onClick={() => {
                                    setBatches(prev => prev.map(item => {
                                      if (item.id === b.id) {
                                        return { ...item, status: 'SENT_TO_BANK', flagReason: undefined };
                                      }
                                      return item;
                                    }));
                                    setJournalLogs(prev => [
                                      `2026-06-29 22:44 - [SURVEILLANCE] Cleared quarantine for ${b.id} after manual signature compliance review.`,
                                      ...prev
                                    ]);
                                  }}
                                  className="px-2 py-1 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors"
                                >
                                  Release
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-500 italic">Non-modifiable</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </div>

              </motion.div>
            )}

            {/* SUB-TAB 4: OPEN FORMATS STUDIO (OFS) */}
            {activeSubTab === 'OFS' && (
              <motion.div 
                key="ofs-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
                      <Code size={20} />
                    </div>
                    <div>
                      <span className="text-[8px] font-black uppercase text-indigo-400 tracking-widest block">Open Formats Studio</span>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Automated Format Adaptation and NACHA Support</h3>
                    </div>
                  </div>

                  <p className="text-slate-400 text-xs leading-relaxed max-w-3xl">
                    Configure high-speed translation rules to adapt and map system transactions into localized bank layout scripts. Dynamically generate files matching localized formats for NACHA, SWIFT MT103, and STIG-compliant XML feeds.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {ofsRules.map(rule => (
                      <div key={rule.id} className="bg-slate-950 p-5 rounded-3xl border border-white/5 space-y-3 relative group">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-bold text-slate-500">{rule.id}</span>
                          <button 
                            onClick={() => {
                              setOfsRules(prev => prev.map(r => {
                                if (r.id === rule.id) return { ...r, active: !r.active };
                                return r;
                              }));
                            }}
                            className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                              rule.active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                            }`}
                          >
                            {rule.active ? "Active" : "Disabled"}
                          </button>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">From:</span>
                          <p className="text-xs font-bold text-white font-mono">{rule.formatFrom}</p>
                        </div>

                        <div className="flex items-center text-slate-600 my-1 pl-2">
                          <ArrowRight size={14} className="animate-pulse" />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">To:</span>
                          <p className="text-xs font-bold text-indigo-400 font-mono">{rule.formatTo}</p>
                        </div>

                        <div className="border-t border-white/5 pt-3 mt-2 flex justify-between items-center text-[10px]">
                          <span className="text-slate-400">Fields Mapped:</span>
                          <span className="text-white font-bold font-mono">{rule.mappingCount} fields</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Format test console */}
                  <div className="bg-slate-950 p-5 rounded-3xl border border-white/5 space-y-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Dynamic Layout Adaptor Sandbox</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-500 uppercase block">Input Payload Example (OFS JSON)</label>
                        <pre className="bg-slate-900 p-3 rounded-xl font-mono text-[9px] text-slate-300 border border-white/5 overflow-x-auto h-28 leading-relaxed">
{`{
  "routing_number": "021000021",
  "account_number": "1000293122",
  "amount_cents": 1000000,
  "beneficiary_name": "AMAZON WEB SERVICES",
  "disb_type": "FEDWIRE"
}`}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-500 uppercase block">Translated Bank Layout Output (Fedwire 1502)</label>
                        <pre className="bg-slate-900 p-3 rounded-xl font-mono text-[9px] text-emerald-400 border border-white/5 overflow-x-auto h-28 leading-relaxed">
{`{3:000000}{4:
  {1500:021000021}
  {2000:1000293122}
  {3000:10000.00}
  {4000:AMAZON WEB SERVICES}
  {5000:USD}
}`}
                        </pre>
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* SUB-TAB 5: FRAUD RULES & QUARANTINING */}
            {activeSubTab === 'FRAUD_RULES' && (
              <motion.div 
                key="fraud-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert size={14} className="text-rose-500" />
                        AI Fraud Prevention & Quarantining Rules
                      </h3>
                      <p className="text-[10px] text-slate-500">Fully customizable automated threat blocks targeting suspicious destination accounts or out-of-schedule variances.</p>
                    </div>

                    <button 
                      onClick={() => {
                        const newRule = {
                          id: `FR-0${fraudRules.length + 1}`,
                          name: "High Value ACH Threshold Guard",
                          description: "Flag and quarantine ACH disbursements exceeding $50,000 without prior multi-sig template registration.",
                          active: true
                        };
                        setFraudRules([...fraudRules, newRule]);
                      }}
                      className="px-3 py-1.5 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all"
                    >
                      New Rule Block
                    </button>
                  </div>

                  <div className="space-y-3">
                    {fraudRules.map(rule => (
                      <div key={rule.id} className="bg-slate-950 p-4 rounded-2xl border border-white/5 hover:border-rose-500/20 transition-all flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold text-rose-400">{rule.id}</span>
                            <h4 className="text-xs font-bold text-white">{rule.name}</h4>
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">{rule.description}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button 
                            onClick={() => {
                              setFraudRules(prev => prev.map(r => {
                                if (r.id === rule.id) return { ...r, active: !r.active };
                                return r;
                              }));
                            }}
                            className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors ${
                              rule.active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                            }`}
                          >
                            {rule.active ? "Enabled" : "Disabled"}
                          </button>

                          <button 
                            onClick={() => {
                              setFraudRules(prev => prev.filter(r => r.id !== rule.id));
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </motion.div>
            )}

            {/* SUB-TAB 6: ORDERS API LEDGER */}
            {activeSubTab === 'ORDERS' && (
              <motion.div 
                key="orders-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        <ShoppingCart size={14} className="text-indigo-400" />
                        Live Orders & Transaction Pipeline
                      </h3>
                      <p className="text-[10px] text-slate-500">Real-time feed from JMG REMIC Orders API. Requires "order" permission scope.</p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                        <Search size={12} />
                      </span>
                      <input 
                        type="text" 
                        placeholder="Filter by Order ID or Buyer..."
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {orders.filter(o => o.orderId.includes(orderSearch) || o.buyer.name.toLowerCase().includes(orderSearch.toLowerCase())).map(order => (
                      <div key={order.orderId} className="bg-slate-950 border border-slate-800 rounded-3xl p-5 hover:border-indigo-500/30 transition-all space-y-4 group">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{order.orderId}</span>
                            <h4 className="text-sm font-bold text-white mt-0.5">{order.buyer.name}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                            order.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-[10px] text-slate-400">
                            <UserIcon size={12} className="text-slate-500" />
                            {order.buyer.email}
                          </div>
                          <div className="flex items-start gap-2 text-[10px] text-slate-400">
                            <MapPinIcon size={12} className="text-slate-500 mt-0.5" />
                            <span className="leading-tight">{order.address.city}, {order.address.state} {order.address.country}</span>
                          </div>
                        </div>

                        <div className="bg-slate-900/50 p-3 rounded-2xl border border-white/5 space-y-2">
                          <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Cart Summary</span>
                          {order.cart ? (
                            <div className="space-y-1">
                              {order.cart.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-[10px]">
                                  <span className="text-slate-400">{item.quantity}x {item.name}</span>
                                  <span className="text-white font-mono">${item.price.toLocaleString()}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[10px]">
                              <Package size={10} className="text-indigo-400" />
                              <span className="text-slate-400">{order.product?.name}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-white/5">
                          <div>
                            <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Total Settled</span>
                            <span className="text-sm font-black text-white italic">${order.totalCost.toLocaleString()}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest block">Gateway</span>
                            <span className="text-[10px] font-bold text-indigo-400">{order.gatewayInformation.provider}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {orders.length === 0 && (
                    <div className="py-20 text-center space-y-4">
                      <div className="w-16 h-16 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mx-auto">
                        <ShoppingCart size={24} className="text-slate-700" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase italic">No Orders Detected</h4>
                        <p className="text-xs text-slate-500 mt-1">Initialize Orders API handshake to start syncing transactions.</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* SUB-TAB 7: GS1 AUDIT DASHBOARD */}
            {activeSubTab === 'GS1_AUDIT' && (
              <motion.div 
                key="gs1-audit-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <GS1ComplianceDashboard 
                  gs1RegistryMap={gs1RegistryMap} 
                  onRunAudit={runGs1Audit} 
                  onQuickFixAll={handleQuickFixAll}
                  currentAssets={currentAssets}
                />
                
                <GS1AuditLogTracker 
                  onFix={() => {
                    // When an event is fixed in the log, we refresh the audit state
                    runGs1Audit();
                  }} 
                />
              </motion.div>
            )}

            {/* SUB-TAB 8: WALLET PROVISIONING HUB */}
            {activeSubTab === 'WALLET_PROVISIONING' && (
              <motion.div 
                key="wallet-provisioning-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  <div className="xl:col-span-4 space-y-4">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Select Asset for Push</h3>
                    <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                      {currentAssets.map(asset => (
                        <button
                          key={asset.id}
                          onClick={() => setSelectedAssetForWallet(asset)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all ${
                            selectedAssetForWallet?.id === asset.id 
                              ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/20' 
                              : 'bg-slate-900 border-white/5 text-slate-400 hover:border-white/10'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] font-black uppercase tracking-wider truncate max-w-[120px]">{asset.spec}</span>
                            <span className="text-[8px] font-mono opacity-60">{asset.id}</span>
                          </div>
                          <div className="text-[9px] font-medium opacity-80 truncate">{asset.giai}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="xl:col-span-8">
                    <WalletProvisioningHub selectedAsset={selectedAssetForWallet} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Right Info Column: Synchronized Signatories & Closing Journals (Grid Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Synchronized Account Signatories */}
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-3">
              <UserCheck size={14} className="text-indigo-400" />
              Synchronized Multi-Sig Signatories
            </h3>

            <p className="text-[10px] text-slate-400 leading-relaxed">
              Disbursements from high-volume batch runs or urgent wire requests must acquire signatures from the registered escrow/trustee quorum.
            </p>

            <div className="space-y-3">
              {signatories.map((sig, index) => (
                <div key={index} className="bg-slate-950 p-3 rounded-2xl border border-white/5 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-[11px] font-bold text-white">{sig.name}</h4>
                    <span className="text-[9px] text-slate-500">{sig.role}</span>
                  </div>

                  <button 
                    onClick={() => toggleSignatory(sig.name)}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors flex items-center gap-1 ${
                      sig.approved 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {sig.approved ? <Check size={10} /> : <X size={10} />}
                    {sig.approved ? "Approved" : "Pending"}
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-white/5 text-[10px] text-slate-400 flex items-start gap-2">
              <Info size={14} className="text-indigo-400 shrink-0 mt-0.5" />
              <p>Quorum criteria met (2 of 3 signed). Disbursements are authorized for automated straight-through payment processing.</p>
            </div>
          </div>

          {/* Closing & Accrual Journals Log Terminal */}
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Database size={14} className="text-indigo-400" />
                Closing & Audit Work Logs
              </h3>
              <button 
                onClick={() => setJournalLogs([])}
                className="p-1 hover:bg-white/5 rounded text-slate-500 hover:text-white transition-colors"
                title="Clear Logs"
              >
                <Trash2 size={11} />
              </button>
            </div>

            <div className="bg-black rounded-2xl p-4 h-64 overflow-y-auto font-mono text-[9px] text-slate-300 space-y-2.5 border border-white/10 leading-relaxed">
              {journalLogs.map((log, idx) => (
                <div key={idx} className="border-b border-white/5 pb-2 last:border-none">
                  {log}
                </div>
              ))}

              {journalLogs.length === 0 && (
                <p className="text-slate-600 text-center py-20">Console cleared. Logs will append automatically during schedules and payment reconciliation runs.</p>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Alert Toasts Overlay */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className="bg-rose-600 text-white px-6 py-4 rounded-2xl shadow-2xl border border-rose-500 flex items-center gap-3 pointer-events-auto min-w-[320px]"
            >
              <div className="p-2 bg-white/20 rounded-lg">
                <ShieldAlert size={18} />
              </div>
              <p className="text-[11px] font-black uppercase tracking-tight leading-tight">
                {n.message}
              </p>
              <button 
                onClick={() => setNotifications(prev => prev.filter(nt => nt.id !== n.id))}
                className="ml-auto p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Manual Schedule Creator Modal */}
      <AnimatePresence>
        {showScheduleCreator && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 max-w-lg w-full relative space-y-4"
            >
              <button 
                onClick={() => setShowScheduleCreator(false)}
                className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>

              <div className="border-b border-white/5 pb-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Create Amortization Schedule</h3>
                <p className="text-[10px] text-slate-500">Configure custom straight-line expense allocations with pro-rated parameters.</p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest block mb-1">Contract / Vendor Name</label>
                  <input 
                    type="text"
                    value={newVendor}
                    onChange={(e) => setNewVendor(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest block mb-1">SOW/Agreement Description</label>
                  <input 
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest block mb-1">Agreement Total ($)</label>
                    <input 
                      type="number"
                      value={newAmount}
                      onChange={(e) => setNewAmount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest block mb-1">Service Start Date</label>
                    <input 
                      type="date"
                      value={newStart}
                      onChange={(e) => setNewStart(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest block mb-1">Service End Date</label>
                    <input 
                      type="date"
                      value={newEnd}
                      onChange={(e) => setNewEnd(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/5">
                <button 
                  onClick={() => setShowScheduleCreator(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={triggerScheduleCreate}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
                >
                  Build Schedule
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
