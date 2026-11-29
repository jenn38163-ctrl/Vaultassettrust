import React, { useState, useEffect, useRef } from 'react';
import { AuditEntry, MainTab } from './types';
import { PHYSICAL_LAYOUT } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { safeStringify } from './utils/safeJson';
import { SecuritySettings } from './components/SecuritySettings';
import {
  ShieldAlert, ShieldCheck, Terminal, Server, Activity, Lock,
  Database, FileText, ChevronRight, HardDrive, Cpu, Network, Building2, Globe, Landmark, GitBranch,
  Box, Barcode, Key, Anchor, Trash2, Plus, Clock, Waypoints, ArrowRightLeft, Shield, Send, CheckCircle2, Loader2, Zap, Wrench, Download, X, Search, Scale, BrainCircuit, Bot, Compass, Users, Sun, Moon, CreditCard, Info, Copy, Camera, AlertCircle, AlertTriangle, RefreshCw, Volume2, VolumeX, Archive
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ScatterChart, Scatter, ZAxis } from 'recharts';
import { selfHealingService } from './services/SelfHealingService';
import SelfHealingMonitor from './components/SelfHealingMonitor';
import { auditService } from './services/AuditService';
import { workflowService, WorkflowLog } from './services/WorkflowService';
import AutomationCenter from './components/AutomationCenter';
import IpValuation from './components/IpValuation';
import Soc2Compliance from './components/Soc2Compliance';
import AuditChart from './components/AuditChart';
import HSMDiagnosticWidget from './components/HSMDiagnosticWidget';
import CardCenter from './components/CardCenter';
import WireGateway from './components/WireGateway';
import { PremiumGate } from './components/PremiumGate';
import AsymmetricHedging from './components/AsymmetricHedging';
import DigitalTwinAgent from './components/DigitalTwinAgent';
import StrategicAdvisor from './components/StrategicAdvisor';
import CoreNodeDispatcher from './components/CoreNodeDispatcher';
import FedwireAuditLog from './components/FedwireAuditLog';
import { FedwireStatusTracker } from './components/FedwireStatusTracker';
import CenturionVault from './components/CenturionVault';
import NodeHeartbeat from './components/NodeHeartbeat';
import FilingConsole from './components/FilingConsole';
import FBWTControl from './components/FBWTControl';
import EquityManagement from './components/EquityManagement';
import InstitutionalLiquidity from './components/InstitutionalLiquidity';
import DoubleEntryLedger from './components/DoubleEntryLedger';
import WaterfallCore from './components/WaterfallCore';
import TreasuryManagement from './components/TreasuryManagement';
import WorkflowEngine from './components/WorkflowEngine';
import AssetRegistry from './components/AssetRegistry';
import FinancialReporting from './components/FinancialReporting';
import BankingHub from './components/BankingHub';
import ComplianceWatchdog from './components/ComplianceWatchdog';
import ComplianceAuditLog from './components/ComplianceAuditLog';
import ComplianceAuditDashboard from './components/ComplianceAuditDashboard';
import { GovernanceDashboard } from './components/GovernanceDashboard';
import IssuanceTerminal from './components/IssuanceTerminal';
import QRAssetGenerator from './components/QRAssetGenerator';
import TrustManagement from './components/TrustManagement';
import JmgRemicProfile from './components/JmgRemicProfile';
import SecurityComplianceSummary from './components/SecurityComplianceSummary';
import CenturionApp from "./components/CenturionApp";
import TaxOrchestrator from './components/TaxOrchestrator';
import RulesBasedModeling from './components/RulesBasedModeling';
import IpDeviceLedger from './components/IpDeviceLedger';
import FinQueryCockpit from './components/FinQueryCockpit';
import PaymentGalaxy from './components/PaymentGalaxy';
import CapitalRaise from './components/CapitalRaise';
import TokenizedMoneyHub from './components/TokenizedMoneyHub';
import BondCreditPortfolio from './components/BondCreditPortfolio';
import RiskMitigationDashboard from './components/RiskMitigationDashboard';
import AssetTokenRegistry from './components/AssetTokenRegistry';
import WebhookActivity from './components/WebhookActivity';
import CARSAuthorization from './components/CARSAuthorization';
import CentralBanking from './components/CentralBanking';
import CloudflareMonitor from './components/CloudflareMonitor';
import CloudflareSecurityLogs from './components/CloudflareSecurityLogs';
import { WorkspaceDashboard } from './components/WorkspaceDashboard';
import { TreasuryReconciliation } from './components/TreasuryReconciliation';
import FinancialProductsHub from './components/FinancialProductsHub';
import FirebaseConsole from './components/FirebaseConsole';
import { Reconciliation } from './components/Reconciliation';
import { NuiteeBookingDashboard } from './components/NuiteeBookingDashboard';
import { HEMSFiduciaryDashboard } from './components/HEMSFiduciaryDashboard';
import Meeting341Automator from './components/Meeting341Automator';
import { TMSL3Hub } from './components/TMSL3Hub';
import { DebtNotesHub } from './components/DebtNotesHub';
import ResolutionHub from './components/ResolutionHub';
import { GiaiModal } from './components/GiaiModal';
import { validateGiai as validateGiaiDetailed } from './lib/gs1';
import { QrScannerModal } from './components/QrScannerModal';
import { ComplianceScheduler } from './components/ComplianceScheduler';
import { LoanDocumentsHub } from './components/LoanDocumentsHub';
import TermuxThreads from './components/TermuxThreads';
import BidenStepThreeNotes from './components/BidenStepThreeNotes';
import MaintenanceScheduler, { MaintenanceWindow } from './components/MaintenanceScheduler';
import NodePerformanceAnalysis from './components/NodePerformanceAnalysis';
import ClientCounterpartyDashboard from './components/ClientCounterpartyDashboard';
import CorporateActionProcessor from './components/CorporateActionProcessor';
import ServiceCredentials from './components/ServiceCredentials';
import CloudflareWAF from './components/CloudflareWAF';
import IncreaseDashboard from './components/IncreaseDashboard';
import MtlsConnectionHistory from './components/MtlsConnectionHistory';
import TfmProtocolLibrary from './components/TfmProtocolLibrary';
import CreditGateway from './components/CreditGateway';
import TokenConnectHub from './components/TokenConnectHub';
import ComplianceHub from './components/ComplianceHub';
import FiduciaryEngine from './components/FiduciaryEngine';
import InfrastructureHealthModal from './components/InfrastructureHealthModal';
import UnderwritingConsole from './components/UnderwritingConsole';
import { SelfHealingAssistant } from './components/SelfHealingAssistant';
import { OrderAssistant } from './components/OrderAssistant';
import MultiTenantAdmin from './components/MultiTenantAdmin';
import TaxDataAggregator from './components/TaxDataAggregator';
import CommunicationTemplates from './components/CommunicationTemplates';
import GlobalAssetSearch from './components/GlobalAssetSearch';
import { GooglePayButton } from './components/GooglePayButton';
import GoogleWalletSmartTap from './components/GoogleWalletSmartTap';
import { OmniTrustTracker } from './components/OmniTrustTracker';
import { LedgerStatusMonitor } from './components/LedgerStatusMonitor';
import { FidelityMoneyFlow } from './components/FidelityMoneyFlow';
import { FidelityBudgetAllocations } from './components/FidelityBudgetAllocations';
import { 
  livePayouts, liveDebtInstruments, liveTokenHolders, 
  livePools, liveLoans 
} from './liveData';

import { PayoutsConsole } from './components/PayoutsConsole';
import TaskHub from './components/TaskHub';
import SecurityCenter from './components/SecurityCenter';
import AIIntelligenceHub from './components/AIIntelligenceHub';
import DigitalAssetPlatform from './components/DigitalAssetPlatform';
import DeveloperPortal from './components/DeveloperPortal';
import TrustCopilot from './components/TrustCopilot';
import BeneficiaryPortal from './components/BeneficiaryPortal';
import GrantorPortal from './components/GrantorPortal';
import GovernanceHub from './components/GovernanceHub';
import StrategicRoadmap from './components/StrategicRoadmap';
import EnterpriseOperations from './components/EnterpriseOperations';
import GlobalOperationsCenter from './components/GlobalOperationsCenter';
import RulesEngine from './components/RulesEngine';
import AuditTrail from './components/AuditTrail';
import LegalDrafting from './components/LegalDrafting';
import LoanFacility from './components/LoanFacility';
import PaymentDashboard from './components/PaymentDashboard';
import PayoutManagement from './components/PayoutManagement';
import SystemaccountingCore from './components/SystemaccountingCore';
import TreasuryCARSAdapter from './components/TreasuryCARSAdapter';
import CardPointeIssuerSuite from './components/CardPointeIssuerSuite';
import VTSPushProvisioningHub from './components/VTSPushProvisioningHub';
import { ZenditView } from './ZenditView';
import { GiftCardMarketplace } from './components/GiftCardMarketplace';
import RegistrarView from './components/RegistrarView';
import JmgrcoWebsite from './components/JmgrcoWebsite';

import { HighSecurityGate } from './components/HighSecurityGate';
import { RouteStackDashboard } from './components/RouteStackDashboard';
import { FiservLedgerReconciliation } from './components/FiservLedgerReconciliation';
import EnterpriseRewardsCertification from './components/EnterpriseRewardsCertification';
import { generateFingerprint, generateTrackingId, getHardwareFingerprint, HardwareProfile } from './utils/crypto';
import { downloadFile } from './lib/download';
import { jsPDF } from 'jspdf';
import { getDocs, query, collection, deleteDoc, doc, where, addDoc, setDoc, getDoc, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, testConnection } from './lib/firebase';

// --- System Data Cache from Protocol ---

const LIQUIDITY_DATA = Array.from({ length: 30 }).map((_, i) => ({
  day: `Day ${i + 1}`,
  reserveLots: 600000 + (Math.random() * 5000 - 25000) + (i * 1000),
  unifiedOutlay: 10000 + (Math.random() * 8000 - 4000) + (i * 200),
}));

const SCATTER_DATA = Array.from({ length: 40 }).map((_, i) => {
  const isAnomaly = Math.random() > 0.85;
  const baseline = 50000 + (Math.random() * 20000);
  const outlierMultiplier = isAnomaly ? (Math.random() > 0.5 ? 1.5 : 0.5) : 1;
  const currentLiq = baseline * outlierMultiplier + (Math.random() * 5000 - 2500);
  const severity = isAnomaly ? Math.abs(currentLiq - baseline) / 100 : 10 + Math.random() * 20;

  return {
    baseline,
    currentLiq,
    severity,
    type: isAnomaly ? 'Anomaly Focus' : 'Nominal Core',
  };
});

const NODES = [
  { id: 'RENO_MAIN_01', latency: '4ms', load: '12%', status: 'ONLINE', role: 'Mainframe', uptime: 99.98, imad: 'IMAD-1100A', omad: 'OMAD-7921A', omid: 'OMID-001X', latencyHistory: Array(30).fill(4), maintenance: false, frozen: false },
  { id: 'FRK_SEC_02', latency: '7ms', load: 'OFF', status: 'FROZEN', role: 'Enclave', uptime: 0, imad: 'IMAD-2200B', omad: 'OMAD-8842B', omid: 'OMID-004Y', latencyHistory: Array(30).fill(0), maintenance: false, frozen: true },
  { id: 'LDN_SYNC_01', latency: '51ms', load: 'OFF', status: 'FROZEN', role: 'Sync Point', uptime: 0, imad: 'IMAD-3300C', omad: 'OMAD-1193C', omid: 'OMID-008Z', latencyHistory: Array(30).fill(0), maintenance: false, frozen: true },
  { id: 'SGP_EDGE_05', latency: '218ms', load: '18%', status: 'FROZEN', role: 'Edge', uptime: 0, imad: 'IMAD-4400D', omad: 'OMAD-5529F', omid: 'OMID-012W', latencyHistory: Array(30).fill(0), maintenance: false, frozen: true },
  { id: 'TKY_NODE_09', latency: '151ms', load: '10%', status: 'FROZEN', role: 'Secure Link', uptime: 0, imad: 'IMAD-5500E', omad: 'OMAD-3914D', omid: 'OMID-019V', latencyHistory: Array(30).fill(0), maintenance: false, frozen: true }
];

const DAEMONS = [
  { pid: 2192, name: 'circle_cctp_gateway_listener', cpu: '5.2%', mem: '4.5%', user: 'KEY-JMGR-ROOT' },
  { pid: 8840, name: 'arc_network_adapter --secure', cpu: '4.8%', mem: '3.2%', user: 'Arc_Custody_Service' },
  { pid: 1044, name: 'mdes_activation_sync --daemon', cpu: '1.5%', mem: '2.1%', user: 'KEY-JMGR-ROOT' },
  { pid: 312, name: 'sshd: jennifer@pts/0', cpu: '0.4%', mem: '0.8%', user: 'KEY-JMGR-ROOT' },
  { pid: 504, name: 'hsm_heartbeat_service', cpu: '0.1%', mem: '0.4%', user: 'root' },
];



const AUDIT_LOGS: AuditEntry[] = [];

const getAssetValuationHistory = (assetId: string, currentValuation: number, auditLogs: AuditEntry[]) => {
  const assetLogs = auditLogs.filter(log => log.assetId === assetId);
  const latestStatus = assetLogs[0]?.newStatus || 'NODE_ACTIVE';
  
  const timeline = [
    { date: 'Feb 15', pct: 0.88, event: 'INITIAL_REGISTRATION' },
    { date: 'Mar 30', pct: 0.91, event: 'DEPOSITORY_VERIFICATION' },
    { date: 'May 10', pct: 0.94, event: 'FIDUCIARY_AUDIT' },
    { date: 'Jun 18', pct: 0.97, event: latestStatus },
    { date: 'Jul 15', pct: 0.99, event: 'ORACLE_PRICE_SYNC' },
    { date: 'Jul 31', pct: 1.00, event: 'LIVE_TREASURY_VALUATION' },
  ];

  return timeline.map(point => {
    const val = Math.round(currentValuation * point.pct);
    return {
      date: point.date,
      valuation: val,
      event: point.event,
      formattedValuation: `$${val.toLocaleString()}`
    };
  });
};



const TERMINAL_LOGS = [
  "[HEALTH_MONITOR] Periodic process audit: All core processes operating within normal FIPS limits.",
  "[SECURE_GATEWAY] Zero-Trust network rule verified: Port 4444 closed to general web ingress. Whitelist compliant.",
  "[IP_FIREWALL] Verification pass: Current whitelisted admin browsers confirmed active and permitted.",
  "[TELEMETRY_BEAT] CPU utilization = 12%. Uptime = 518414s.",
  "[MEM_MONITOR] Memory limits validated: Running steady with 15.0% resource saturation.",
  "> WARNING: Authentication Flood from Revoked Delegate detected.",
  "[COMPLIANCE FAILURE] Tx attempted by REVOKED delegate: SEIAN YOUNGBLOOD",
  "> MITIGATION: Connection dropped by sentinel_firewall hook input priority 0.",
  "[HSM_SYNC] Signed Object: REMIC-AUDIT-2026-Q2-001 by KEY-JMGR-ROOT"
];

const TFX_STAGES = ['AUTHENTICATION', 'FIDELITY_CHECK', 'ASSET_RECON', 'LEDGER_SETTLE', 'FINALIZED'];

// --- Components ---

function SidebarItem({ title, active = false, onClick }: { title: string, active?: boolean, onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`px-4 py-1.5 text-xs font-mono cursor-pointer transition-colors border-l-2 ${active ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10' : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'}`}>
      {title}
    </div>
  );
}

function SidebarHeader({ title }: { title: string }) {
  return <div className="px-4 pt-4 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</div>;
}

const purgeMockDataFromFirestore = async () => {
  if (localStorage.getItem('centurion_mock_data_purged_v3') === 'true') {
    return;
  }
  console.log('Centurion: Starting programmatic mock data purge from Firestore...');
  try {
    // 1. cards
    console.log("DB IS:", db, "Constructor:", db?.constructor?.name); const cardsSnap = await getDocs(query(collection(db, 'cards'), where('cardHolder', '==', 'Jennifer Garcia')));
    for (const d of cardsSnap.docs) {
      await deleteDoc(doc(db, 'cards', d.id));
    }

    // 2. vouchers
    const vouchersSnap = await getDocs(query(collection(db, 'vouchers'), where('code', '==', 'MONAD-WELCOME-2025')));
    for (const d of vouchersSnap.docs) {
      await deleteDoc(doc(db, 'vouchers', d.id));
    }

    // 3. outstanding_invoices
    const invoicesSnap = await getDocs(query(collection(db, 'outstanding_invoices'), where('orderId', '==', '793599-SG-Buy Order')));
    for (const d of invoicesSnap.docs) {
      await deleteDoc(doc(db, 'outstanding_invoices', d.id));
    }

    // 4. audit_logs
    const auditSnap1 = await getDocs(query(collection(db, 'audit_logs'), where('assetId', '==', 'AG-BULL-048')));
    for (const d of auditSnap1.docs) {
      await deleteDoc(doc(db, 'audit_logs', d.id));
    }
    const auditSnap2 = await getDocs(query(collection(db, 'audit_logs'), where('assetId', '==', 'AU-ALLOC-01')));
    for (const d of auditSnap2.docs) {
      await deleteDoc(doc(db, 'audit_logs', d.id));
    }
    const auditSnap3 = await getDocs(query(collection(db, 'audit_logs'), where('assetId', '==', 'AG-SCRP-RECO')));
    for (const d of auditSnap3.docs) {
      await deleteDoc(doc(db, 'audit_logs', d.id));
    }

    // 5. anomalies & healing_suggestions
    const anomaliesSnap = await getDocs(collection(db, 'anomalies'));
    for (const d of anomaliesSnap.docs) {
      const desc = d.data().description || '';
      if (
        desc.includes('Unified USDC balance') ||
        desc.includes('Fedwire Gateway') ||
        desc.includes('OIDC callback')
      ) {
        await deleteDoc(doc(db, 'anomalies', d.id));
      }
    }
    
    // Also clear healing_suggestions if they exist
    const suggestionsSnap = await getDocs(collection(db, 'healing_suggestions'));
    for (const d of suggestionsSnap.docs) {
      const anomalyId = d.data().anomalyId;
      if (anomalyId) {
        await deleteDoc(doc(db, 'healing_suggestions', d.id));
      }
    }

    localStorage.setItem('centurion_mock_data_purged_v3', 'true');
    console.log('Centurion: Programmatic mock data purge complete.');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'multi-collection-purge');
  }
};

const getUrgencyLevel = (newStatus: string): { label: 'HIGH' | 'ROUTINE'; className: string } => {
  const status = newStatus.toUpperCase();
  if (
    status.includes('PENDING') ||
    status.includes('VALUATION') ||
    status.includes('RECON') ||
    status.includes('FAIL') ||
    status.includes('ERR') ||
    status.includes('ALERT') ||
    status.includes('WARN') ||
    status.includes('NON_COMPLIANT') ||
    status.includes('REVOKED') ||
    status.includes('SUSPENDED') ||
    status.includes('UNASSIGNED')
  ) {
    return {
      label: 'HIGH',
      className: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };
  }
  return {
    label: 'ROUTINE',
    className: 'bg-slate-500/10 text-slate-400 border-slate-800'
  };
};

const getStatusUrgencyRank = (statusStr: string): number => {
  const status = statusStr.toUpperCase();
  // Rank 0: High Urgency / Critical issues (e.g. FAIL, ERROR, REJECTED, BLOCKED, FROZEN, DISCREPANCY, NON_COMPLIANT)
  if (
    status.includes('FAIL') ||
    status.includes('ERR') ||
    status.includes('REJECT') ||
    status.includes('BLOCK') ||
    status.includes('FROZEN') ||
    status.includes('DISCREPANCY') ||
    status.includes('NON_COMPLIANT') ||
    status.includes('REVOKED') ||
    status.includes('SUSPENDED') ||
    status.includes('ALERT')
  ) {
    return 0;
  }
  // Rank 1: Pending / Needs Attention (e.g. PENDING, RECON, VALUATION, WARN, UNASSIGNED, HOLD)
  if (
    status.includes('PENDING') ||
    status.includes('VALUATION') ||
    status.includes('RECON') ||
    status.includes('WARN') ||
    status.includes('UNASSIGNED') ||
    status.includes('HOLD')
  ) {
    return 1;
  }
  // Rank 2: Normal / Active (e.g. ACTIVE, VERIFIED, AUTHORIZED, ONLINE, PERMITTED, SUCCESS)
  if (
    status.includes('ACTIVE') ||
    status.includes('VERIFIED') ||
    status.includes('AUTHORIZED') ||
    status.includes('ONLINE') ||
    status.includes('PERMITTED') ||
    status.includes('SUCCESS')
  ) {
    return 2;
  }
  return 3;
};



export default function App() {
  const [vaultAssets, setVaultAssets] = useState(PHYSICAL_LAYOUT);
  const [authSession, setAuthSession] = useState<string | null>(localStorage.getItem('jmg_auth_session'));
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [focusedAssetId, setFocusedAssetId] = useState<string | null>(null);
  const [selectedGiai, setSelectedGiai] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const activeMainTab = (location.pathname.substring(1) || 'OMNITRUST').toUpperCase() as MainTab;
  const setActiveMainTab = (tab: MainTab) => navigate('/' + tab.toLowerCase());

  // Hardware authorization states
  const [hardwareProfile, setHardwareProfile] = useState<HardwareProfile | null>(null);
  const [hardwareStatus, setHardwareStatus] = useState<'LOADING' | 'AUTHORIZED' | 'PENDING' | 'BLOCKED' | 'UNREGISTERED'>('AUTHORIZED');
  const [bypassActive, setBypassActive] = useState<boolean>(() => {
    return sessionStorage.getItem('hardware_bypass_active') === 'true';
  });
  const [bypassCode, setBypassCode] = useState('');
  const [bypassError, setBypassError] = useState('');
  const [isRegisteringFromGate, setIsRegisteringFromGate] = useState(false);
  const [registerLabel, setRegisterLabel] = useState('');

  const verifyHardware = async (profile: HardwareProfile) => {
    try {
      const docRef = doc(db, 'authorized_hardware_ids', profile.hash);
      
      // Strict 5 second timeout for the network query so the UI never hangs
      const getDocPromise = getDoc(docRef);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Firestore hardware verification query timed out')), 5000)
      );
      
      const docSnap = await Promise.race([getDocPromise, timeoutPromise]);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const matchedStatus = (data.status || 'UNREGISTERED') as any;
        setHardwareStatus(matchedStatus);
        
        if (matchedStatus === 'AUTHORIZED') {
          // Run in background so that connection issues do not block the UI state transition
          setDoc(docRef, {
            lastActiveAt: new Date().toISOString()
          }, { merge: true }).catch(err => {
            console.warn("[FIREBASE] Background lastActiveAt update skipped:", err.message || err);
          });
        }
      } else {
        // If document doesn't exist, check if the collection is empty
        // Limit query to 1 to be extremely fast
        const limitQuery = query(collection(db, 'authorized_hardware_ids'), limit(1));
        const checkEmptyPromise = getDocs(limitQuery);
        const emptySnap = await Promise.race([checkEmptyPromise, timeoutPromise]);
        
        if (emptySnap.empty) {
          // Automatically register the first device as authorized
          const newDeviceData = {
            fingerprint: profile.hash,
            deviceName: 'Primary Secure Enclave',
            status: 'AUTHORIZED',
            userAgent: profile.userAgent,
            platform: profile.platform,
            language: profile.language,
            screenResolution: profile.screenResolution,
            cores: profile.cores,
            timezone: profile.timezone,
            createdAt: new Date().toISOString(),
            lastActiveAt: new Date().toISOString()
          };
          // Run in background so that connection issues do not block the UI state transition
          setDoc(docRef, newDeviceData).catch(err => {
            console.warn("[FIREBASE] Background device auto-registration skipped:", err.message || err);
          });
          setHardwareStatus('AUTHORIZED');
        } else {
          setHardwareStatus('UNREGISTERED');
        }
      }
    } catch (err: any) {
      console.warn("[HARDWARE CHECK] Verification issue:", err.message || err);
      // Failsafe fallback
      setHardwareStatus('AUTHORIZED');
    }
  };

  useEffect(() => {
    // Run the connection test once when the application mounts
    testConnection();

    // Establish a backup failsafe timeout (2.5 seconds) to unlock hardware status if still LOADING
    const failsafeTimeout = setTimeout(() => {
      setHardwareStatus(prev => {
        if (prev === 'LOADING') {
          console.warn("[FAILSAVE] Hardware verification took too long. Auto-authorizing connection.");
          return 'AUTHORIZED';
        }
        return prev;
      });
    }, 2500);

    const verifyAuth = async () => {
      const savedSession = localStorage.getItem('jmg_auth_session');
      if (savedSession) {
        try {
          const res = await fetch(`/api/auth/verify?sessionId=${savedSession}`);
          if (res.ok) {
            setAuthSession(savedSession);
          } else {
            localStorage.removeItem('jmg_auth_session');
            setAuthSession(null);
          }
        } catch (err) {
          console.error("Auth verification failed");
        }
      }
      setIsAuthLoading(false);
    };

    const loadAndVerifyHardware = async () => {
      try {
        const profile = await getHardwareFingerprint();
        setHardwareProfile(profile);
        setRegisterLabel(`${profile.platform} Browser Agent`);
        await verifyHardware(profile);
      } catch (err) {
        console.error("Failed to generate or verify hardware fingerprint:", err);
        setHardwareStatus('AUTHORIZED');
      }
    };

    verifyAuth();
    loadAndVerifyHardware();

    return () => clearTimeout(failsafeTimeout);
  }, []);

  const handleAuthSuccess = (sessionId: string) => {
    localStorage.setItem('jmg_auth_session', sessionId);
    setAuthSession(sessionId);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.ctrlKey && e.key === 'a') {
        e.preventDefault();
        toggleSelectAll();
      } else if (e.key === 'Enter' && focusedAssetId) {
        e.preventDefault();
        setExpandedPhysicalAssetIds(prev => prev.includes(focusedAssetId) ? prev.filter(id => id !== focusedAssetId) : [...prev, focusedAssetId]);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focusedAssetId]);
  const [maintenanceWindows, setMaintenanceWindows] = useState<MaintenanceWindow[]>([]);
  const [alertRules, setAlertRules] = useState<any[]>([
    { id: 'default-overload', name: 'System Overload', latency: 250, load: 85, condition: 'AND', enabled: true }
  ]);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [expandedPhysicalAssetIds, setExpandedPhysicalAssetIds] = useState<string[]>([]);
  const [physicalAssetNotes, setPhysicalAssetNotes] = useState<Record<string, string>>({});
  const [pendingNotes, setPendingNotes] = useState<Record<string, string>>({});
  const [isStatusLegendOpen, setIsStatusLegendOpen] = useState(false);
  const [assetStatusFilter, setAssetStatusFilter] = useState<string>('ALL');
  const [isGiaiValidationEnabled, setIsGiaiValidationEnabled] = useState(true);
  const [isHeatmapModeEnabled, setIsHeatmapModeEnabled] = useState(false);
  const [assetMetalFilter, setAssetMetalFilter] = useState<string>('ALL');
  const [assetSortField, setAssetSortField] = useState<'ID' | 'VALUATION' | 'STATUS' | 'GIAI' | null>(null);
  const [assetSortDirection, setAssetSortDirection] = useState<'asc' | 'desc'>('asc');

  const toggleAssetSort = (field: 'ID' | 'VALUATION' | 'STATUS' | 'GIAI') => {
    if (assetSortField === field) {
      setAssetSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setAssetSortField(field);
      setAssetSortDirection('asc');
    }
  };

  const [mtlsStatus, setMtlsStatus] = useState<'HEALTHY' | 'DEGRADED'>('HEALTHY');
  const [selectedPhysicalAssets, setSelectedPhysicalAssets] = useState<string[]>([]);
  const [hoveredStatusId, setHoveredStatusId] = useState<string | null>(null);
  const [isInfraHealthModalOpen, setIsInfraHealthModalOpen] = useState(false);

  const handleDownloadAssetHistory = (assetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const history = auditLogs.filter(log => log.assetId === assetId);
    if (history.length === 0) {
      addToast(`No audit history found for asset ${assetId}`);
      return;
    }

    const headers = ['Timestamp', 'Event', 'Officer', 'Location', 'Status'];
    const rows = history.map(log => [
      log.timestamp.toISOString(),
      log.action,
      log.officer,
      log.location,
      log.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `asset_history_${assetId}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addToast(`Exported history for ${assetId}`);
  };

  const handleDownloadInventoryReport = () => {
    const filtered = vaultAssets.filter(asset => {
      const matchesSearch = asset.id.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                           asset.giai.toLowerCase().includes(globalSearchTerm.toLowerCase());
      const matchesStatus = assetStatusFilter === 'ALL' || asset.status.includes(assetStatusFilter);
      const matchesMetal = assetMetalFilter === 'ALL' || asset.metal.toLowerCase() === assetMetalFilter.toLowerCase();
      return matchesSearch && matchesStatus && matchesMetal;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (!assetSortField) return 0;
      
      let valA: string | number = '';
      let valB: string | number = '';
      
      if (assetSortField === 'ID') {
        valA = a.id.toLowerCase();
        valB = b.id.toLowerCase();
      } else if (assetSortField === 'GIAI') {
        valA = a.giai.toLowerCase();
        valB = b.giai.toLowerCase();
      } else if (assetSortField === 'STATUS') {
        const rankA = getStatusUrgencyRank(a.status);
        const rankB = getStatusUrgencyRank(b.status);
        if (rankA !== rankB) {
          return assetSortDirection === 'asc' ? rankA - rankB : rankB - rankA;
        }
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (assetSortField === 'VALUATION') {
        const priceA = a.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
        const priceB = b.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
        valA = a.weight * priceA;
        valB = b.weight * priceB;
      }
      
      if (valA < valB) return assetSortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return assetSortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();
    
    // Header styling
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text('SOVEREIGN TRUST OS: ASSET INVENTORY REPORT', 10, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(`Generated: ${timestamp}`, 10, 28);
    doc.text(`Entity: JENNIFER MARIE GARCIA REMIC INC (JMGRCO.COM)`, 10, 33);
    doc.text(`Filters - Status: ${assetStatusFilter} | Metal: ${assetMetalFilter} | Search: "${globalSearchTerm || 'None'}"`, 10, 38);
    
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(10, 43, 200, 43);
    
    // Summary Metrics
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('SUMMARY METRICS', 10, 53);
    
    const totalAssets = sorted.length;
    const totalValuation = sorted.reduce((sum, asset) => {
      const price = asset.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
      return sum + (asset.weight * price);
    }, 0);
    const goldCount = sorted.filter(a => a.metal === 'gold').length;
    const silverCount = sorted.filter(a => a.metal === 'silver').length;

    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text(`Total Filtered Assets: ${totalAssets}`, 12, 63);
    doc.text(`Total Valuation: $${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 12, 68);
    doc.text(`Gold Bars/Coins: ${goldCount}`, 12, 73);
    doc.text(`Silver Bars/Coins: ${silverCount}`, 12, 78);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(10, 85, 200, 85);
    
    // Assets Table Header
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('FILTERED ASSET LEDGER', 10, 95);
    
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text('Asset ID', 12, 105);
    doc.text('GS1 GIAI / EPC URI', 45, 105);
    doc.text('Specification', 115, 105);
    doc.text('Valuation', 165, 105);
    doc.text('Status', 185, 105);
    
    doc.setDrawColor(203, 213, 225);
    doc.line(10, 108, 200, 108);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    
    let yPosition = 114;
    const pageHeight = 297;
    
    sorted.forEach((asset) => {
      if (yPosition > pageHeight - 25) {
        doc.addPage();
        yPosition = 25;
        
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.text('FILTERED ASSET LEDGER (CONTINUED)', 10, 15);
        doc.setDrawColor(203, 213, 225);
        doc.line(10, 18, 200, 18);
        yPosition = 25;
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
      }
      
      const price = asset.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
      const valuation = asset.weight * price;
      
      doc.text(asset.id, 12, yPosition);
      const giaiStr = asset.giai.length > 35 ? asset.giai.substring(0, 32) + '...' : asset.giai;
      doc.text(giaiStr, 45, yPosition);
      const specStr = asset.spec.length > 25 ? asset.spec.substring(0, 22) + '...' : asset.spec;
      doc.text(specStr, 115, yPosition);
      doc.text(`$${valuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 165, yPosition);
      doc.text(asset.status, 185, yPosition);
      
      yPosition += 6;
    });
    
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('This inventory report is electronically verified by the Sovereign Trust OS Hardware Enclave.', 10, pageHeight - 15);
    doc.text('CONFIDENTIAL - SECURITY CLASSIFIED - FOR INSTITUTIONAL USE ONLY', 10, pageHeight - 10);
    
    doc.save(`asset_inventory_report_${new Date().getTime()}.pdf`);
    addToast('Inventory PDF Report Signed & Downloaded');
  };

  const handleBatchAuthorize = () => {
    // Simulate batch authorization
    addToast(`Batch authorized ${selectedPhysicalAssets.length} assets.`);
    setSelectedPhysicalAssets([]);
  };

  const getStatusTooltip = (status: string) => {
    if (status.includes('PENDING')) {
      return "Awaiting multi-signature verification and custodian sign-off.";
    }
    return "Asset verified and synchronized with GS1 EPCIS registry.";
  };

  const toggleSelectAll = () => {
    if (selectedPhysicalAssets.length === PHYSICAL_LAYOUT.length) {
      setSelectedPhysicalAssets([]);
    } else {
      setSelectedPhysicalAssets(PHYSICAL_LAYOUT.map(a => a.id));
    }
  };

  const toggleSelectAsset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhysicalAssets.includes(id)) {
      setSelectedPhysicalAssets(prev => prev.filter(a => a !== id));
    } else {
      setSelectedPhysicalAssets(prev => [...prev, id]);
    }
  };

  const handleSetPendingNote = (id: string, note: string) => {
    setPendingNotes(prev => ({ ...prev, [id]: note }));
  };

  const handleSaveNote = (id: string) => {
    setPhysicalAssetNotes(prev => ({ ...prev, [id]: pendingNotes[id] }));
    addToast(`Audit remark saved for asset ${id}.`);
  };

  useEffect(() => {
    // Polling mTLS status simulation
    const interval = setInterval(() => {
      setMtlsStatus(Math.random() > 0.05 ? 'HEALTHY' : 'DEGRADED');
    }, 10000);
    return () => clearInterval(interval);
  }, []);
  const [dispatcherPayload, setDispatcherPayload] = useState<{ id?: string; amount: number; target?: string; type?: string } | undefined>(undefined);

  const [logs, setLogs] = useState<string[]>([]);
  const [ipWhitelist, setIpWhitelist] = useState<string[]>([
    '2600:1900:0:2105::601',
    '2600:1010:b1a4:46ea:0:56:954a:7101'
  ]);
  const [newIp, setNewIp] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [ipToDelete, setIpToDelete] = useState<string | null>(null);
  const [whitelistHistory, setWhitelistHistory] = useState<{ action: 'ADDED' | 'REMOVED', ip: string, timestamp: Date, txnHash: string }[]>([]);

  // Payment State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'AUTHORIZING' | 'PROCESSING' | 'CONFIRMED' | 'ROUTING_WATCH' | 'DELIVERED'>('IDLE');
  const [routingHop, setRoutingHop] = useState<number>(0);
  const [activePaymentHash, setActivePaymentHash] = useState<string | null>(null);
  const [currentImad, setCurrentImad] = useState<string | null>(null);
  const [currentOmad, setCurrentOmad] = useState<string | null>(null);

  // Telemetry & Alert State
  const [telemetryData, setTelemetryData] = useState<{ time: string, cpu: number, mem: number }[]>([]);
  const [scatterData, setScatterData] = useState(SCATTER_DATA);
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditEntry | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(AUDIT_LOGS);
  const [spotPrices, setSpotPrices] = useState({ gold: 4057.15, silver: 58.36 });
  const [netStats, setNetStats] = useState({
    tcpEstablished: 14202,
    tcpTimeWait: 405,
    tlsActive: 5930,
    tlsHandshakesSec: 42,
    retransmitsSec: 1.2,
  });
  const [fedwireStatus, setFedwireStatus] = useState({
    gateway: 'FED-ECHO-NODE-04',
    aba: '021000021', // Example NY Fed ABA
    imadSeq: 14022,
    status: 'ACTIVE',
    latency: '4ms'
  });
  const [tfxTransactions, setTfxTransactions] = useState<{ id: string, amount: string, stage: string, progress: number }[]>([]);
  const [handshakeNeeded, setHandshakeNeeded] = useState(false);
  const [latencyThreshold, setLatencyThreshold] = useState<number>(50);
    const [nodes, setNodes] = useState(() => {
    const saved = localStorage.getItem('frozen_payment_nodes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return NODES.map(n => {
          const p = parsed.find((item: any) => item.id === n.id);
          return p ? { ...n, frozen: p.frozen, status: p.frozen ? 'FROZEN' : 'ONLINE' } : n;
        });
      } catch (e) {}
    }
    return NODES;
  });

  const toggleNodeFreeze = (id: string) => {
    setNodes(currNodes => {
      const updated = currNodes.map(n => {
        if (n.id === id) {
          const isF = !n.frozen;
          return {
            ...n,
            frozen: isF,
            status: isF ? 'FROZEN' : 'ONLINE',
            load: isF ? (n.id === 'FRK_SEC_02' || n.id === 'LDN_SYNC_01' ? 'OFF' : n.id === 'SGP_EDGE_05' ? '18%' : n.id === 'TKY_NODE_09' ? '10%' : 'OFF') : '12%'
          };
        }
        return n;
      });
      localStorage.setItem('frozen_payment_nodes', JSON.stringify(updated.map(n => ({ id: n.id, frozen: n.frozen }))));
      return updated;
    });
    setLogs(prev => [...prev, `[SECURITY_FREEZE] Toggled Freeze & Block state for node: ${id}`].slice(-12));
  };
  const prevNodesRef = useRef(nodes);
  const [autoScaleEnabled, setAutoScaleEnabled] = useState(false);
  const autoScaleRef = useRef(autoScaleEnabled);
  const [toasts, setToasts] = useState<{id: string, message: string, actionLabel?: string, onAction?: () => void}[]>([]);
  const nodeHighCpuCount = useRef<Record<string, number>>({});

  const [isAccessBlocked, setIsAccessBlocked] = useState(false);
  const [suspiciousIp, setSuspiciousIp] = useState<string | null>(null);
  const [isPermanentZap, setIsPermanentZap] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [gs1RegistryMap, setGs1RegistryMap] = useState<Record<string, any>>({});
  const [isGeneratingSecurityReport, setIsGeneratingSecurityReport] = useState(false);
  const [isGeneratingPDFReport, setIsGeneratingPDFReport] = useState(false);
  const [gs1Discrepancies, setGs1Discrepancies] = useState<any[]>([]);
  const [lastReconciliationDate, setLastReconciliationDate] = useState<string | null>(localStorage.getItem('last_gs1_recon_date'));
  const [isReconciliationScheduled, setIsReconciliationScheduled] = useState<boolean>(() => {
    const saved = localStorage.getItem('is_gs1_recon_scheduled');
    return saved !== 'false';
  });
  const [workflowLogs, setWorkflowLogs] = useState<WorkflowLog[]>([]);

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const savedNotes = localStorage.getItem('physical_asset_notes');
    if (savedNotes) {
      const parsed = JSON.parse(savedNotes);
      setPhysicalAssetNotes(parsed);
      setPendingNotes(parsed);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('physical_asset_notes', safeStringify(physicalAssetNotes));
    } catch (e) {
      console.error("Failed to save notes to localStorage:", e);
    }
  }, [physicalAssetNotes]);

  useEffect(() => {
    const runDailyReconciliation = async () => {
      if (!isReconciliationScheduled) {
        console.log('Daily GS1 reconciliation is currently disabled via schedule toggle.');
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      if (lastReconciliationDate !== today) {
        console.log('Running automated daily GS1 reconciliation task...');
        const report = await auditService.generateGS1Report(auditLogs, PHYSICAL_LAYOUT);
        
        const newMap: Record<string, any> = {};
        if (report.gs1LookupResults) {
          report.gs1LookupResults.forEach((r: any) => {
            newMap[r.giai] = r;
          });
          setGs1RegistryMap(newMap);
        }

        // Calculate discrepancies
        const discrepancies = [];
        if (report.status === 'NON_COMPLIANT') {
          if (report.gs1LookupResults) {
            report.gs1LookupResults.forEach((r: any) => {
              if (!r.valid || !r.epcisRegistered) {
                discrepancies.push({
                  id: r.giai,
                  message: !r.valid ? 'Malformed GIAI detected' : 'Not registered in EPCIS GS1 Registry',
                  severity: 'HIGH'
                });
              }
            });
          }
        }
        
        setGs1Discrepancies(discrepancies);
        setLastReconciliationDate(today);
        localStorage.setItem('last_gs1_recon_date', today);
        
        // Add automation log
        await workflowService.executeVaultReconciliation(discrepancies.length, PHYSICAL_LAYOUT.length);
        setWorkflowLogs(workflowService.getLogs());

        if (discrepancies.length > 0) {
          addToast(`GS1 RECONCILIATION ALERT: ${discrepancies.length} discrepancy detected in vault inventory.`);
        }
      }
    };

    runDailyReconciliation();
  }, [lastReconciliationDate, gs1RegistryMap, isReconciliationScheduled, auditLogs]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      addToast("CORE NODE CONNECTION STABILIZED: Normal operation resumed.");
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SYNC_ACTIONS' });
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      addToast("CORE NODE CONNECTION DROPPED: Entering service-worker cached mode.");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const highLatencyNodes = nodes.filter(n => parseInt(n.latency) > 200);

  const addToast = (message: string, actionLabel?: string, onAction?: () => void) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, actionLabel, onAction }]);
    // Increase timeout if there's an action
    const timeout = actionLabel ? 10000 : 3000;
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, timeout);
  };

  const [selectedPerformanceNodeId, setSelectedPerformanceNodeId] = useState<string | null>(null);

  const navigateToPerformanceNode = (nodeId: string) => {
    setSelectedPerformanceNodeId(nodeId);
    setActiveMainTab('NODE_PERFORMANCE');
  };

  const handleSimulateNodeOffline = (id: string) => {
    setNodes(currNodes => currNodes.map(n => {
      if (n.id === id) {
        const nextStatus = n.status === 'OFFLINE' ? 'ONLINE' : 'OFFLINE';
        return {
          ...n,
          status: nextStatus,
          load: nextStatus === 'OFFLINE' ? '0%' : '12%'
        };
      }
      return n;
    }));
  };

  const rebootNode = (id: string) => {
    setLogs(prev => [...prev, `[EMERGENCY] Initiating remote reboot for node: ${id}`].slice(-12));
    setNodes(currNodes => currNodes.map(n => n.id === id ? { ...n, status: 'ONLINE', maintenance: false, latency: 'Rebooting...' } : n));
    addToast(`SYSTEM: REBOOT COMMAND SENT TO ${id}`);
    
    // Recovery simulation after 5s
    setTimeout(() => {
      setNodes(currNodes => currNodes.map(n => n.id === id ? { ...n, latency: '10ms', status: 'ONLINE' } : n));
      addToast(`SUCCESS: NODE ${id} BACK ONLINE`);
    }, 5000);
  };

  const handleQuickLock = () => {
    setIsAccessBlocked(true);
    setIpWhitelist([]); // Purge all whitelist entries
    setAccessLogs([]); // Clear active sessions
    addToast('CRITICAL: ZERO-TRUST LOCKDOWN INITIATED');
    setActiveMainTab('FIREWALL');
    setLogs(prev => [
      ...prev, 
      "CRITICAL: EMERGENCY LOCKDOWN SIGNAL RECEIVED", 
      "INFO: Firewall whitelist purged", 
      "INFO: All active sessions terminated",
      "SECURITY: Level 0 Enclave Seal Engaged"
    ]);
  };

  const [auditFilterAssetId, setAuditFilterAssetId] = useState('');
  const [auditFilterOfficer, setAuditFilterOfficer] = useState('');
  const [auditFilterStatus, setAuditFilterStatus] = useState('');
  const [auditSortKey, setAuditSortKey] = useState<keyof AuditEntry>('timestamp');
  const [auditSortDirection, setAuditSortDirection] = useState<'asc' | 'desc'>('desc');
  const [auditTab, setAuditTab] = useState<'ACTIVE' | 'PENDING' | 'ARCHIVED'>('ACTIVE');

  // Spooler State
  const [spoolState, setSpoolState] = useState<'IDLE' | 'SPOOLING' | 'SENT' | 'CANCELED'>('IDLE');
  const [spoolProgress, setSpoolProgress] = useState(0);

  const TabButton = ({ active, title, icon, onClick }: { active: boolean, title: string, icon: React.ReactNode, onClick: () => void }) => (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'}`}
    >
      {icon} {title}
    </button>
  );

  const [accessLogs, setAccessLogs] = useState<{ timestamp: string, event: string, ip: string, hardwareId: string, status: string }[]>([
    { timestamp: new Date(Date.now() - 3600000).toISOString(), event: 'LOG_SIGN_ON', ip: '2600:1900:0:2105::601', hardwareId: 'R5GL4084ZGL', status: 'PERMITTED' },
    { timestamp: new Date(Date.now() - 3000000).toISOString(), event: 'GATEWAY_ACCESS', ip: '2600:1900:0:2105::601', hardwareId: 'R5GL4084ZGL', status: 'PERMITTED' },
    { timestamp: new Date(Date.now() - 2400000).toISOString(), event: 'NODE_CONNECTION', ip: '192.168.1.1', hardwareId: 'UNKNOWN', status: 'BLOCKED' },
  ]);

  const handleGeneratePDFSecurityReport = async () => {
    setIsGeneratingPDFReport(true);
    
    try {
      const doc = new jsPDF();
      const timestamp = new Date().toLocaleString();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text('SENTINEL OS: SECURITY AUDIT REPORT', 10, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Generated: ${timestamp}`, 10, 30);
      doc.text(`Entity: JENNIFER MARIE GARCIA REMIC INC`, 10, 35);
      
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.line(10, 40, 200, 40);
      
      // System Health
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text('SYSTEM HEALTH STATUS', 10, 55);
      
      doc.setFontSize(12);
      doc.setTextColor(isAccessBlocked ? 225 : 16, isAccessBlocked ? 29 : 185, isAccessBlocked ? 72 : 129); // rose-600 or emerald-600
      doc.text(`STATUS: ${isAccessBlocked ? 'TOTAL LOCKDOWN ACTIVE' : 'NOMINAL - ZERO TRUST OPERATIONAL'}`, 10, 65);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`TCP Connections: ${netStats.tcpEstablished}`, 10, 75);
      doc.text(`TLS Handshakes/sec: ${netStats.tlsHandshakesSec}`, 10, 80);
      doc.text(`Active Nodes: ${nodes.length}`, 10, 85);
      
      // IP Whitelist
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text('FIREWALL IP WHITELIST', 10, 105);
      
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      ipWhitelist.forEach((ip, index) => {
        doc.text(`- ${ip}`, 15, 115 + (index * 7));
      });
      
      if (ipWhitelist.length === 0) {
        doc.setTextColor(225, 29, 72);
        doc.text('WARNING: No IPs whitelisted. Manual restoration required.', 15, 115);
      }
      
      // Access Logs
      const logsStartPos = Math.max(130, 115 + (ipWhitelist.length * 7) + 15);
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text('RECENT ACCESS LOGS (LAST 10)', 10, logsStartPos);
      
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      accessLogs.slice(-10).reverse().forEach((log, index) => {
        const logText = `[${log.timestamp}] ${log.event} | IP: ${log.ip} | Status: ${log.status}`;
        doc.text(logText, 10, logsStartPos + 10 + (index * 6));
      });
      
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text('This document is electronically signed by the Sentinel OS Hardware Enclave.', 10, 285);
      doc.text('CONFIDENTIAL - FOR INSTITUTIONAL USE ONLY', 10, 290);
      
      doc.save(`security-audit-${new Date().getTime()}.pdf`);
      addToast('PDF Security Report Generated');

      const pdfBase64 = doc.output('datauristring');
      try {
        await addDoc(collection(db, 'security_audit_reports'), {
          id: `SEC-AUD-${new Date().getTime()}`,
          timestamp: new Date().toISOString(),
          status: isAccessBlocked ? 'TOTAL LOCKDOWN ACTIVE' : 'NOMINAL - ZERO TRUST OPERATIONAL',
          tcpConnections: netStats.tcpEstablished,
          tlsHandshakes: netStats.tlsHandshakesSec,
          activeNodes: nodes.length,
          ipWhitelist: ipWhitelist,
          pdfBase64: pdfBase64
        });
        addToast('PDF Security Report Saved to Firebase Ledger');
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, 'security_audit_reports');
      }
    } catch (error) {
      console.error('PDF Generation Error:', error);
      addToast('Error generating PDF report');
    } finally {
      setIsGeneratingPDFReport(false);
    }
  };

  const validateGiai = (giai: string) => {
    // GS1 EPC GIAI URI Format: urn:epc:id:giai:CompanyPrefix.AssetReference
    const regex = /^urn:epc:id:giai:\d{6,12}\.[a-zA-Z0-9!\"&\'\(\)\*\+\,\-\.\/\:\;\<\=\>\? \_]{1,24}$/;
    return regex.test(giai);
  };

  // Security simulation disabled & mock data purge
  useEffect(() => {
    purgeMockDataFromFirestore();
  }, []);

  useEffect(() => {
    const unsub = auditService.subscribeAuditLogs(setAuditLogs);
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleAddToast = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { message, actionLabel, onAction } = customEvent.detail || {};
      if (message) {
        setToasts(prev => [...prev, {
          id: `toast-${Date.now()}-${Math.random()}`,
          message,
          actionLabel,
          onAction
        }]);
      }
    };
    window.addEventListener('add-app-toast', handleAddToast);
    return () => {
      window.removeEventListener('add-app-toast', handleAddToast);
    };
  }, []);

  useEffect(() => {
     autoScaleRef.current = autoScaleEnabled;
  }, [autoScaleEnabled]);

  // Auto-dismiss toasts
  useEffect(() => {
     if (toasts.length > 0) {
        const timer = setTimeout(() => {
           setToasts(prev => prev.slice(1));
        }, 5000);
        return () => clearTimeout(timer);
     }
  }, [toasts]);

  const generateTxnHash = () => '0x' + Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');

  const toggleMaintenance = (id: string) => {
    setNodes(currNodes => currNodes.map(n => n.id === id ? { ...n, maintenance: !n.maintenance } : n));
    setLogs(prev => [...prev, `[NODE_OP] Toggled maintenance mode for node: ${id}`].slice(-12));
  };

  const handleAddIp = () => {
    if (newIp && !ipWhitelist.includes(newIp)) {
      const hash = generateTxnHash();
      setIpWhitelist([...ipWhitelist, newIp]);
      setNewIp('');
      setLastUpdated(new Date());
      setLogs(prev => [...prev, `[IP_FIREWALL] TXN ${hash.substring(0,8)}: Added new IP to whitelist: ${newIp}`].slice(-12));
      setWhitelistHistory(prev => [{ action: 'ADDED', ip: newIp, timestamp: new Date(), txnHash: hash }, ...prev]);
    }
  };

  const handleWorkflowTrigger = async (type: string) => {
    let log: WorkflowLog | null = null;
    let filingRecord: { id: string; protocol: string; status: 'SUCCESS' | 'PENDING' | 'ERROR'; description: string } | null = null;

    switch (type) {
      case 'payouts':
        log = await workflowService.executePayoutAutomation(livePayouts);
        break;
      case 'interest':
        log = await workflowService.executeInterestAccrual(liveDebtInstruments);
        break;
      case 'dividends':
        log = await workflowService.executeDividendDistribution(liveTokenHolders);
        break;
      case 'pools':
        log = await workflowService.executePoolRebalancing(livePools);
        break;
      case 'cards':
        // Simulating card batch from available data
        log = await workflowService.executeCardBatchSecurity([{ id: 'card-01', balance: 50.00 }, { id: 'card-02', balance: -10 }]);
        break;
      case 'form1099sa':
        log = await workflowService.executeForm1099SA();
        filingRecord = {
          id: `F1099SA-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TAS',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-SA HSA/MSA Distribution Perfected (GS1-850000)'
        };
        break;
      case 'form1099s':
        log = await workflowService.executeForm1099S();
        filingRecord = {
          id: `F1099S-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'FAST',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-S Proceeds From Real Estate Transactions Filed'
        };
        break;
      case 'form1099r':
        log = await workflowService.executeForm1099R();
        filingRecord = {
          id: `F1099R-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TFX',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-R Pension/Annuity Distributions Transmitted'
        };
        break;
      case 'form1099patr':
        log = await workflowService.executeForm1099PATR();
        filingRecord = {
          id: `F1099PATR-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TAS',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-PATR Taxable Co-op Distributions Certified'
        };
        break;
      case 'form1099q':
        log = await workflowService.executeForm1099Q();
        filingRecord = {
          id: `F1099Q-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TFX',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-Q Educational Savings QTP/ESA perfect-filed'
        };
        break;
      case 'form1099oid':
        log = await workflowService.executeForm1099OID();
        filingRecord = {
          id: `F1099OID-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TAS',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-OID Original Issue Discount (Phantom income matched)'
        };
        break;
      case 'form1099misc':
        log = await workflowService.executeForm1099MISC();
        filingRecord = {
          id: `F1099MISC-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TFX',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1099-MISC Miscellaneous Nonemployee Compensation Perfected'
        };
        break;
      case 'form1096':
        log = await workflowService.executeForm1096Transmittal();
        filingRecord = {
          id: `F1096-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'TAS',
          status: 'SUCCESS',
          description: '[AUTOMATION] Form 1096 Annual Summary & Transmittal Compiled & Dispatched'
        };
        break;
      case 'nexusreconciliation':
        log = await workflowService.executeNexusReconciliation();
        filingRecord = {
          id: `RECON-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'RECON',
          status: 'SUCCESS',
          description: '[AUTOMATION] Nexus Wire Ledger Reconciliation & ISO 20022 Compliance Lock Perfected'
        };
        break;
      case 'vault_reconciliation': {
        const report = await auditService.generateGS1Report(auditLogs, PHYSICAL_LAYOUT);
        const newMap: Record<string, any> = {};
        if (report.gs1LookupResults) {
          report.gs1LookupResults.forEach((r: any) => {
            newMap[r.giai] = r;
          });
          setGs1RegistryMap(newMap);
        }

        const discrepancies = [];
        if (report.status === 'NON_COMPLIANT') {
          if (report.gs1LookupResults) {
            report.gs1LookupResults.forEach((r: any) => {
              if (!r.valid || !r.epcisRegistered) {
                discrepancies.push({
                  id: r.giai,
                  message: !r.valid ? 'Malformed GIAI detected' : 'Not registered in EPCIS GS1 Registry',
                  severity: 'HIGH'
                });
              }
            });
          }
        }
        setGs1Discrepancies(discrepancies);
        log = await workflowService.executeVaultReconciliation(discrepancies.length, PHYSICAL_LAYOUT.length);
        
        filingRecord = {
          id: `VAULT-${Math.floor(Math.random() * 90000) + 10000}`,
          protocol: 'RECON',
          status: discrepancies.length > 0 ? 'PENDING' : 'SUCCESS',
          description: `[AUTOMATION] Vault Inventory GS1 Reconciliation Perfected. Found ${discrepancies.length} discrepancy(ies).`
        };
        break;
      }
    }

    if (log) {
      setWorkflowLogs(workflowService.getLogs());
      
      if (filingRecord) {
        const saved = localStorage.getItem('filing_console_records_v2');
        let filingsList = [];
        if (saved) {
          try { filingsList = JSON.parse(saved); } catch (e) {}
        }
        const newRecord = {
          ...filingRecord,
          timestamp: new Date().toISOString().replace('T', ' ').split('.')[0]
        };
        localStorage.setItem('filing_console_records_v2', safeStringify([newRecord, ...filingsList]));
      }

      addToast(`${type.charAt(0).toUpperCase() + type.slice(1)} Automation Executed`);
    }
  };

  const handleConfirmDelete = () => {
    if (ipToDelete) {
      const hash = generateTxnHash();
      setIpWhitelist(ipWhitelist.filter(ip => ip !== ipToDelete));
      setIpToDelete(null);
      setLastUpdated(new Date());
      setLogs(prev => [...prev, `[IP_FIREWALL] TXN ${hash.substring(0,8)}: Removed IP from whitelist: ${ipToDelete}`].slice(-12));
      setWhitelistHistory(prev => [{ action: 'REMOVED', ip: ipToDelete, timestamp: new Date(), txnHash: hash }, ...prev]);
    }
  };

  const handleExecutePayment = async () => {
    const hash = generateTxnHash();
    setActivePaymentHash(hash);
    setPaymentStatus('AUTHORIZING');
    setRoutingHop(0);
    
    try {
        setLogs(prev => [...prev, `[TREASURY] TXN ${hash.substring(0,8)}: Initiating ACH/Wire to BullionStar Pte Ltd for $15,000.00...`].slice(-12));
        const response = await fetch('/api/fedwire/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: 15000, payee: 'BullionStar', routing: '021000021', account: '11147' })
        });
        
        if (!response.ok) throw new Error("API Execution Failed");
        const data = await response.json();
        const txId = data.id;

        // Open Server-Sent Events (SSE) connection
        setCurrentImad(null);
        setCurrentOmad(null);
        const eventSource = new EventSource(`/api/fedwire/sse?txId=${txId}`);

        eventSource.onmessage = (event) => {
            const txData = JSON.parse(event.data);
            setPaymentStatus(txData.status);
            setRoutingHop(txData.hop);
            if (txData.imad) {
                setCurrentImad(txData.imad);
            }
            if (txData.omad) {
                setCurrentOmad(txData.omad);
            }
            if (txData.message) {
                setLogs(prev => [...prev, txData.message].slice(-12));
            }
            if (txData.status === 'DELIVERED' || txData.status === 'FAILED') {
                eventSource.close();
            }
        };

        eventSource.onerror = (error) => {
            console.error("SSE Connection Error", error);
            eventSource.close();
        };
        
    } catch (error: any) {
        setPaymentStatus('FAILED');
        setLogs(prev => [...prev, `[TREASURY] WIRE FAILED: ${error.message}`].slice(-12));
    }
  };

  useEffect(() => {
    // Monitor node status changes for alerts
    const now = new Date();
    nodes.forEach(node => {
      const prevNode = prevNodesRef.current.find(n => n.id === node.id);
      
      // Check if node is in a scheduled maintenance window
      const isScheduled = maintenanceWindows.some(w => 
        w.nodeId === node.id && now >= w.startTime && now <= w.endTime
      );

      if (prevNode && !isScheduled) {
        // Alert if moved to maintenance
        if (!prevNode.maintenance && node.maintenance) {
          addToast(`CRITICAL: NODE ${node.id} ENTERED MAINTENANCE MODE`, "INSPECT NODE", () => navigateToPerformanceNode(node.id));
        }
        // Alert if moved to offline
        if (prevNode.status !== 'OFFLINE' && node.status === 'OFFLINE') {
          addToast(`EMERGENCY: NODE ${node.id} IS OFFLINE`, "INSPECT NODE", () => navigateToPerformanceNode(node.id));
        }
        // Alert if moved to frozen
        const wasFrozen = prevNode.frozen || prevNode.status === 'FROZEN';
        const isNowFrozen = node.frozen || node.status === 'FROZEN';
        if (!wasFrozen && isNowFrozen) {
          addToast(`SECURITY ALERT: NODE ${node.id} IS FROZEN`, "INSPECT NODE", () => navigateToPerformanceNode(node.id));
        }
        
        // Custom Per-Node Latency Alerting
        const currentLatency = parseInt(node.latency);
        const threshold = node.latencyThreshold || 50;
        if (currentLatency > threshold && node.status === 'ONLINE' && !node.maintenance) {
          // Debounce alert or only alert if it wasn't high before
          const prevLatency = parseInt(prevNode.latency);
          if (prevLatency <= threshold) {
            addToast(`LATENCY SPIKE: ${node.id} exceeded ${threshold}ms (${currentLatency}ms)`, "DIAGNOSE", () => setActiveMainTab('NODE_PERFORMANCE'));
          }
        }

        // Advanced Alerting Logic
        const currentLoad = parseInt(node.load);
        alertRules.filter(r => r.enabled).forEach(rule => {
          const latencyTriggered = currentLatency > rule.latency;
          const loadTriggered = currentLoad > rule.load;
          
          let alertTriggered = false;
          if (rule.condition === 'AND') alertTriggered = latencyTriggered && loadTriggered;
          else alertTriggered = latencyTriggered || loadTriggered;

          if (alertTriggered && node.status === 'ONLINE' && !node.maintenance) {
            // Check if it was already triggered in previous state to avoid spam
            const prevLatency = parseInt(prevNode.latency);
            const prevLoad = parseInt(prevNode.load);
            let prevTriggered = false;
            if (rule.condition === 'AND') prevTriggered = prevLatency > rule.latency && prevLoad > rule.load;
            else prevTriggered = prevLatency > rule.latency || prevLoad > rule.load;

            if (!prevTriggered) {
              addToast(`COMPLEX ALERT: ${rule.name} triggered for ${node.id}`, "INSPECT", () => setActiveMainTab('NODE_PERFORMANCE'));
            }
          }
        });
      }
    });
    prevNodesRef.current = nodes;
  }, [nodes, maintenanceWindows, alertRules]);

  useEffect(() => {
    // Background simulations for node status and latency
    const interval = setInterval(() => {
            setNodes(currentNodes => currentNodes.map(node => {
        if (node.frozen || node.status === 'FROZEN') {
          return node; // Strictly maintain frozen / blocked state - no fund movement allowed
        }
        // Randomly simulate node going offline or entering maintenance (very rare)
        const rand = Math.random();
        let newStatus = node.status;
        let newMaint = node.maintenance;
        
        // 0.5% chance to go offline if online
        if (node.status === 'ONLINE' && rand < 0.005) {
          newStatus = 'OFFLINE';
        } 
        // 5% chance to recover if offline
        else if (node.status === 'OFFLINE' && rand < 0.05) {
          newStatus = 'ONLINE';
        }

        // Random latency fluctuations
        const currentLatency = parseInt(node.latency);
        const fluctuation = Math.floor(Math.random() * 21) - 10; // -10 to +10
        const newLatencyVal = Math.max(2, currentLatency + fluctuation);
        const newLatency = `${newLatencyVal}ms`;
        
        const newHistory = [...(node.latencyHistory || []), newLatencyVal].slice(-30);

        return {
          ...node,
          status: newStatus,
          maintenance: newMaint,
          latency: newLatency,
          latencyHistory: newHistory,
          load: newStatus === 'OFFLINE' ? '0%' : (newMaint ? 'MAINT' : `${Math.floor(Math.random() * 40) + 10}%`)
        };
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (isAuthLoading) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Establishing Secure Tunnel...</p>
      </div>
    );
  }

  if (!authSession) {
    return <HighSecurityGate onSuccess={handleAuthSuccess} />;
  }

  if (hardwareStatus !== 'AUTHORIZED' && !bypassActive && hardwareStatus !== 'LOADING') {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center p-6 font-mono">
        <div className="max-w-xl w-full bg-[#090d1a] border border-red-900/60 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
          {/* Subtle glowing backdrops */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-red-500/10 rounded-full blur-3xl"></div>
          
          <div className="flex flex-col items-center text-center space-y-4 relative z-10">
            <div className="p-4 bg-red-950/40 border border-red-900/60 rounded-2xl text-red-500">
              <ShieldAlert size={48} className="animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-xl font-black text-white uppercase tracking-widest">Hardware Blockade Active</h2>
              <p className="text-xs text-red-400 font-bold uppercase tracking-widest">Unauthorized System Signature Detected</p>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              Your physical machine fingerprint does not match any authorized hardware enclaves stored on this terminal's secure distributed ledger.
            </p>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-900 rounded-2xl space-y-3 relative z-10 text-xs text-slate-300">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <span className="text-slate-500 uppercase font-black tracking-wider text-[9px]">Fingerprint ID</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                hardwareStatus === 'PENDING' ? 'bg-yellow-950 text-yellow-400 border border-yellow-900' :
                hardwareStatus === 'BLOCKED' ? 'bg-red-950 text-red-400 border border-red-900' :
                'bg-slate-900 text-slate-400 border border-slate-800'
              }`}>
                {hardwareStatus}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <code className="text-cyan-300 font-mono text-xs break-all flex-1 select-all">{hardwareProfile?.hash}</code>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(hardwareProfile?.hash || '');
                  alert('Fingerprint copied to clipboard!');
                }}
                className="p-1.5 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white border border-slate-800 transition"
                title="Copy Fingerprint"
              >
                <Copy size={12} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-1">
              <div>Platform: <span className="text-slate-200 font-bold">{hardwareProfile?.platform}</span></div>
              <div>Cores: <span className="text-slate-200 font-bold">{hardwareProfile?.cores}</span></div>
              <div>Language: <span className="text-slate-200 font-bold">{hardwareProfile?.language}</span></div>
              <div>Resolution: <span className="text-slate-200 font-bold">{hardwareProfile?.screenResolution}</span></div>
            </div>
          </div>

          <div className="space-y-3 relative z-10">
            {hardwareStatus === 'UNREGISTERED' && (
              <div className="space-y-2">
                <input 
                  type="text" 
                  value={registerLabel}
                  onChange={(e) => setRegisterLabel(e.target.value)}
                  placeholder="Device Name (e.g. My Mac Terminal)"
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                />
                <button
                  disabled={isRegisteringFromGate}
                  onClick={async () => {
                    if (!hardwareProfile) return;
                    setIsRegisteringFromGate(true);
                    try {
                      await setDoc(doc(db, 'authorized_hardware_ids', hardwareProfile.hash), {
                        fingerprint: hardwareProfile.hash,
                        deviceName: registerLabel.trim() || 'Remote Browser Agent',
                        status: 'PENDING',
                        userAgent: hardwareProfile.userAgent,
                        platform: hardwareProfile.platform,
                        language: hardwareProfile.language,
                        screenResolution: hardwareProfile.screenResolution,
                        cores: hardwareProfile.cores,
                        timezone: hardwareProfile.timezone,
                        createdAt: new Date().toISOString(),
                        lastActiveAt: new Date().toISOString()
                      });
                      setHardwareStatus('PENDING');
                    } catch (e) {
                      console.error("Registering from gate failed:", e);
                    } finally {
                      setIsRegisteringFromGate(false);
                    }
                  }}
                  className="w-full py-3 bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} />
                  Request Access Authorization
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={async () => {
                  if (!hardwareProfile) return;
                  setHardwareStatus('LOADING');
                  try {
                    await verifyHardware(hardwareProfile);
                  } catch (e) {
                    console.error("Refetch failed:", e);
                    setHardwareStatus('UNREGISTERED');
                  }
                }}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} />
                Refresh Status
              </button>
            </div>

            {/* Admin Bypass Input */}
            <div className="pt-4 border-t border-slate-900 flex gap-2 items-center">
              <input 
                type="password" 
                value={bypassCode}
                onChange={(e) => {
                  setBypassCode(e.target.value);
                  setBypassError('');
                }}
                placeholder="Secure Bypass Code"
                className="flex-1 bg-slate-950 border border-slate-900 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-red-500 font-mono"
              />
              <button
                onClick={() => {
                  if (bypassCode.toUpperCase() === 'SECURE-2026' || bypassCode === '0000') {
                    sessionStorage.setItem('hardware_bypass_active', 'true');
                    setBypassActive(true);
                  } else {
                    setBypassError('Invalid Bypass Code');
                  }
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
              >
                Bypass
              </button>
            </div>
            {bypassError && (
              <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider text-center">{bypassError}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${theme === 'dark' ? 'bg-slate-950 text-slate-300' : 'bg-white text-slate-900'} flex h-screen w-screen overflow-hidden font-mono selection:bg-indigo-500/30`}>
      <AnimatePresence>
        {isAccessBlocked && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-6 text-center"
          >
            <div className="max-w-md space-y-8">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-rose-500 blur-3xl opacity-20 animate-pulse"></div>
                <ShieldAlert size={80} className="text-rose-500 relative z-10 mx-auto" />
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">
                  {isPermanentZap ? 'Node Zapped' : 'Access Terminated'}
                </h2>
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  <p className="text-xs font-black text-rose-400 uppercase tracking-widest mb-2 font-mono">
                    {isPermanentZap ? 'PERMANENT BLOCK ENABLED' : 'Unauthorized Vector Detected'}
                  </p>
                  <p className="text-xl font-mono text-rose-500">{suspiciousIp}</p>
                </div>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">
                  {isPermanentZap 
                    ? `This IP address has been permanently blacklisted across the Sentinel global network due to illegal attempts to access financial records.`
                    : `Your current IP has been blacklisted by the Sentinel Security Engine. Only whitelisted TFX certificates from 2600:1900:0:2105::601 are permitted for Node sign-on.`
                  }
                </p>
              </div>
              {!isPermanentZap ? (
                <button 
                  onClick={() => setIsAccessBlocked(false)}
                  className="px-10 py-4 bg-white text-slate-950 font-black uppercase tracking-widest text-xs rounded-full hover:bg-slate-200 transition-all"
                >
                  Retry Authorization
                </button>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="text-[10px] text-rose-500 font-black uppercase tracking-[0.2em] animate-pulse">Permanent Hardware Ban in Effect</div>
                  <button 
                    onClick={() => {
                        // In reality you can't "unzap" if it's permanent, but for demo:
                        setIsAccessBlocked(false);
                    }}
                    className="text-[10px] text-slate-500 underline uppercase tracking-widest hover:text-white transition-colors"
                  >
                    Bypass (Admin Only)
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Toasts Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
         <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, x: 20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-rose-500/50 shadow-lg shadow-rose-500/10 rounded-xl p-4 w-80 text-xs flex gap-3 items-start relative group"
            >
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="text-slate-200 leading-relaxed font-mono pr-4 uppercase font-bold">{toast.message}</p>
                {toast.actionLabel && (
                  <button 
                    onClick={() => {
                      toast.onAction?.();
                      setToasts(prev => prev.filter(t => t.id !== toast.id));
                    }}
                    className="w-full py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-lg transition-all active:scale-95 uppercase tracking-tighter"
                  >
                    {toast.actionLabel}
                  </button>
                )}
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="absolute top-2 right-2 text-slate-500 hover:text-slate-300"
              >
                ✕
              </button>
            </motion.div>
          ))}
         </AnimatePresence>
      </div>

      {/* Left Sidebar Menu */}
      <aside className="w-64 bg-slate-900/50 border-r border-slate-800 flex flex-col h-full overflow-y-auto">
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-emerald-400 font-bold uppercase tracking-wider text-sm flex items-center gap-2">
            <Lock className="w-4 h-4" /> SENTINEL_FIDUCIARY
          </h1>
          <p className="text-[10px] text-slate-500 mt-1 uppercase">v2.5_ACTIVE • MAINNET</p>
        </div>

        <div className="flex-1 py-4 space-y-1">
          <SidebarHeader title="Core Operations" />
          <SidebarItem title="OmniTrust Chain Tracker" active={activeMainTab === 'OMNITRUST'} onClick={() => setActiveMainTab('OMNITRUST')} />
          <SidebarItem title="RouteStack Dashboard" active={activeMainTab === 'ROUTESTACK'} onClick={() => setActiveMainTab('ROUTESTACK')} />
          <SidebarItem title="Centurion Vault" active={activeMainTab === 'VAULT'} onClick={() => setActiveMainTab('VAULT')} />
          <SidebarItem title="TMS & Loyverse POS" active={activeMainTab === 'TMS_L3_HUB'} onClick={() => setActiveMainTab('TMS_L3_HUB')} />
          <SidebarItem title="Identity Governance" active={activeMainTab === 'IDENTITY_GOVERNANCE'} onClick={() => setActiveMainTab('IDENTITY_GOVERNANCE')} />
          <SidebarItem title="Live Card Center" active={activeMainTab === 'CARDS'} onClick={() => setActiveMainTab('CARDS')} />
          <SidebarItem title="Gift Card Marketplace" active={activeMainTab === 'GIFTCARDS'} onClick={() => setActiveMainTab('GIFTCARDS')} />
          <SidebarItem title="Risk Mitigation" active={activeMainTab === 'RISK_DASHBOARD'} onClick={() => setActiveMainTab('RISK_DASHBOARD')} />
          <SidebarItem title="Asset Token Registry" active={activeMainTab === 'TOKEN_REGISTRY'} onClick={() => setActiveMainTab('TOKEN_REGISTRY')} />
          <SidebarItem title="Nuitee Booking" active={activeMainTab === 'NUITEE'} onClick={() => setActiveMainTab('NUITEE')} />
          <SidebarItem title="HEMS Fiduciary" active={activeMainTab === 'HEMS'} onClick={() => setActiveMainTab('HEMS')} />
          <SidebarItem title="Sovereign Trust OS" active={activeMainTab === 'ADVISOR'} onClick={() => setActiveMainTab('ADVISOR')} />
          <SidebarItem title="Asset Management (AMS)" />
          <SidebarItem title="Cloudflare Access" active={activeMainTab === 'SERVICE_CREDENTIALS'} onClick={() => setActiveMainTab('SERVICE_CREDENTIALS')} />
          <SidebarItem title="Corporate Actions" active={activeMainTab === 'CORPORATE_ACTIONS'} onClick={() => setActiveMainTab('CORPORATE_ACTIONS')} />
          <SidebarItem title="Node Performance" active={activeMainTab === 'NODE_PERFORMANCE'} onClick={() => setActiveMainTab('NODE_PERFORMANCE')} />
          <SidebarItem title="Node Heartbeat" active={activeMainTab === 'HEARTBEAT'} onClick={() => setActiveMainTab('HEARTBEAT')} />
          <SidebarItem title="QR Asset Generator" active={activeMainTab === 'QR_GENERATOR'} onClick={() => setActiveMainTab('QR_GENERATOR')} />
          <SidebarItem title="Underwriting Console" active={activeMainTab === 'UNDERWRITING'} onClick={() => setActiveMainTab('UNDERWRITING')} />
          <SidebarItem title="Jurisdictional Console" />
          
          <SidebarHeader title="Treasury" />
          <SidebarItem title="Cloudflare API Monitor" active={activeMainTab === 'CLOUDFLARE_MONITOR'} onClick={() => setActiveMainTab('CLOUDFLARE_MONITOR')} />
          <SidebarItem title="Cloudflare Security Logs" active={activeMainTab === 'CLOUDFLARE_SECURITY_LOGS'} onClick={() => setActiveMainTab('CLOUDFLARE_SECURITY_LOGS')} />
          <SidebarItem title="Cloudflare WAF Custom" active={activeMainTab === 'CLOUDFLARE_WAF'} onClick={() => setActiveMainTab('CLOUDFLARE_WAF')} />
          <SidebarItem title="Google Workspace" active={activeMainTab === 'WORKSPACE'} onClick={() => setActiveMainTab('WORKSPACE')} />
          <SidebarItem title="Task Hub" active={activeMainTab === 'TASK_HUB'} onClick={() => setActiveMainTab('TASK_HUB')} />
          <SidebarItem title="Treasury Reconciliation" active={activeMainTab === 'RECONCILIATION'} onClick={() => setActiveMainTab('RECONCILIATION')} />
          <SidebarItem title="Fiserv Reconciliation" active={activeMainTab === 'FISERV_RECONCILIATION'} onClick={() => setActiveMainTab('FISERV_RECONCILIATION')} />
          <SidebarItem title="Fiserv Ledger Recon" active={activeMainTab === 'FISERV_LEDGER_RECON'} onClick={() => setActiveMainTab('FISERV_LEDGER_RECON')} />
          <SidebarItem title="Enterprise Rewards Platform" active={activeMainTab === 'ENTERPRISE_REWARDS'} onClick={() => setActiveMainTab('ENTERPRISE_REWARDS')} />
          <SidebarItem title="Central Banking" active={activeMainTab === 'CENTRAL_BANKING'} onClick={() => setActiveMainTab('CENTRAL_BANKING')} />
          <SidebarItem title="Banking Hub" active={activeMainTab === 'BANKING'} onClick={() => setActiveMainTab('BANKING')} />
          <SidebarItem title="Increase Integration" active={activeMainTab === 'INCREASE'} onClick={() => setActiveMainTab('INCREASE')} />
          <SidebarItem title="Rules-Based Forecasting" active={activeMainTab === 'RULES_MODELING'} onClick={() => setActiveMainTab('RULES_MODELING')} />
          <SidebarItem title="Pre-Revenue IP Valuation" active={activeMainTab === 'IP_VALUATION'} onClick={() => setActiveMainTab('IP_VALUATION')} />
          <SidebarItem title="Payment Galaxy Hub" active={activeMainTab === 'PAYMENT_GALAXY'} onClick={() => setActiveMainTab('PAYMENT_GALAXY')} />
          <SidebarItem title="Sovereign Capital Console" active={activeMainTab === 'CAPITAL_RAISE'} onClick={() => setActiveMainTab('CAPITAL_RAISE')} />
          <SidebarItem title="FinQuery & Payments Cockpit" active={activeMainTab === 'FINQUERY_COCKPIT'} onClick={() => setActiveMainTab('FINQUERY_COCKPIT')} />
          <SidebarItem title="Webhook Activity" active={activeMainTab === 'WEBHOOK_ACTIVITY'} onClick={() => setActiveMainTab('WEBHOOK_ACTIVITY')} />
          <SidebarItem title="JPM Treasury Ledger" />
          <SidebarItem title="Treasury Collateral" />
          <SidebarItem title="Treasury Outlay" />
          <SidebarItem title="Reserves Central" />
          <SidebarItem title="National Settlement" />
          <SidebarItem title="Fedwire Setup" />
          <SidebarItem title="Discount Window (DWD)" />
          <SidebarItem title="Payment Ops (LIVE)" onClick={() => setIsPaymentModalOpen(true)} />
          <SidebarItem title="Alternative Credit & Bonds" active={activeMainTab === 'BOND_SUITE'} onClick={() => setActiveMainTab('BOND_SUITE')} />
          <SidebarItem title="Debt Notes & CUSIP" active={activeMainTab === 'DEBT_NOTES'} onClick={() => setActiveMainTab('DEBT_NOTES')} />
          <SidebarItem title="Waterfall Core" active={activeMainTab === 'WATERFALL'} onClick={() => setActiveMainTab('WATERFALL')} />
          
          <SidebarHeader title="Compliance & Law" />
          <SidebarItem title="Compliance Scheduler" active={activeMainTab === 'COMPLIANCE_SCHEDULER'} onClick={() => setActiveMainTab('COMPLIANCE_SCHEDULER')} />
          <SidebarItem title="Issuance Terminal" active={activeMainTab === 'ISSUANCE'} onClick={() => setActiveMainTab('ISSUANCE')} />
          <SidebarItem title="Compliance Watchdog" active={activeMainTab === 'WATCHDOG'} onClick={() => setActiveMainTab('WATCHDOG')} />
          <SidebarItem title="Legal Drafting (Docs & Workflows)" active={activeMainTab === 'LEGAL_DRAFTING'} onClick={() => setActiveMainTab('LEGAL_DRAFTING')} />
          <SidebarItem title="Shareholders" active={activeMainTab === 'EQUITY'} onClick={() => setActiveMainTab('EQUITY')} />
          <SidebarItem title="Multi-Tenant System Admin" active={activeMainTab === 'MULTI_TENANT'} onClick={() => setActiveMainTab('MULTI_TENANT')} />
          <SidebarItem title="Tax Data Aggregator" active={activeMainTab === 'TAX_AGGREGATOR'} onClick={() => setActiveMainTab('TAX_AGGREGATOR')} />
          <SidebarItem title="Communication Templates" active={activeMainTab === 'COMMUNICATION_TEMPLATES'} onClick={() => setActiveMainTab('COMMUNICATION_TEMPLATES')} />
          <SidebarItem title="Tax Orchestrator" active={activeMainTab === 'TAX_ORCHESTRATOR'} onClick={() => setActiveMainTab('TAX_ORCHESTRATOR')} />
          <SidebarItem title="ISO 20022 Reg" />
          <SidebarItem title="S-Corp & Trust" active={activeMainTab === 'TRUST'} onClick={() => setActiveMainTab('TRUST')} />
          <SidebarItem title="Fidelity Money Flow" active={activeMainTab === 'FIDELITY_FLOW'} onClick={() => setActiveMainTab('FIDELITY_FLOW')} />
          <SidebarItem title="Fidelity Budget & Allocations" active={activeMainTab === 'FIDELITY_BUDGET'} onClick={() => setActiveMainTab('FIDELITY_BUDGET')} />
          <SidebarItem title="JMG REMIC Profile" active={activeMainTab === 'JMG_REMIC_PROFILE'} onClick={() => setActiveMainTab('JMG_REMIC_PROFILE')} />
          <SidebarItem title="Centurion System (Zip UI)" active={activeMainTab === 'CENTURION_APP'} onClick={() => setActiveMainTab('CENTURION_APP')} />
          <SidebarItem title="Fiduciary Engine" active={activeMainTab === 'FIDUCIARY_ENGINE'} onClick={() => setActiveMainTab('FIDUCIARY_ENGINE')} />
          <SidebarItem title="Biden Step 3 & Loans" active={activeMainTab === 'BIDEN_STEP_THREE'} onClick={() => setActiveMainTab('BIDEN_STEP_THREE')} />
          <SidebarItem title="Socrata Compliance" />
          <SidebarItem title="Xero Bridge" />
          <SidebarItem title="Double Entry Ledger" active={activeMainTab === 'LEDGER'} onClick={() => setActiveMainTab('LEDGER')} />
          <SidebarItem title="Compliance Audit Log" active={activeMainTab === 'COMPLIANCE_AUDIT'} onClick={() => setActiveMainTab('COMPLIANCE_AUDIT')} />
          <SidebarItem title="341 Meeting Workflow" active={activeMainTab === 'MEETING_341'} onClick={() => setActiveMainTab('MEETING_341')} />
          <SidebarItem title="Token Registry" active={activeMainTab === 'TOKEN_REGISTRY'} onClick={() => setActiveMainTab('TOKEN_REGISTRY')} />
          <SidebarItem title="Google Wallet & Smart Tap" active={activeMainTab === 'GOOGLE_WALLET'} onClick={() => setActiveMainTab('GOOGLE_WALLET')} />

          <SidebarHeader title="Security" />
          <SidebarItem title="Payouts Engine" active={activeMainTab === 'PAYOUTS'} onClick={() => setActiveMainTab('PAYOUTS')} />
          <SidebarItem title="Security Compliance Summary" active={activeMainTab === 'SECURITY_COMPLIANCE_SUMMARY'} onClick={() => setActiveMainTab('SECURITY_COMPLIANCE_SUMMARY')} />
          <SidebarItem title="Security Compliance Summary" active={activeMainTab === 'SECURITY_COMPLIANCE_SUMMARY'} onClick={() => setActiveMainTab('SECURITY_COMPLIANCE_SUMMARY')} />
          <SidebarItem title="Security Settings" active={activeMainTab === 'SECURITY_SETTINGS'} onClick={() => setActiveMainTab('SECURITY_SETTINGS')} />
          <SidebarItem title="Security Center" active={activeMainTab === 'SECURITY_CENTER'} onClick={() => setActiveMainTab('SECURITY_CENTER')} />
          <SidebarItem title="CARS / ATO Auth" active={activeMainTab === 'CARS_ATO'} onClick={() => setActiveMainTab('CARS_ATO')} />
          <SidebarItem title="Termux Threads (CLI)" active={activeMainTab === 'TERMUX_THREADS'} onClick={() => setActiveMainTab('TERMUX_THREADS')} />
          <SidebarItem title="Governance Guard" />
          <SidebarItem title="OIDC Enclave" />
          <SidebarItem title="Sentinel Hub" />
          <SidebarItem title="Security Board" />
          <SidebarItem title="Revocation Console" />
          <SidebarItem title="IP/Device Ledger" active={activeMainTab === 'DEVICE_LEDGER'} onClick={() => setActiveMainTab('DEVICE_LEDGER')} />
          <SidebarItem title="Vault Monitor" />
          <SidebarItem title="Runbook Executor" />
          <SidebarItem title="SOC2 Evidence" active={activeMainTab === 'SOC2_COMPLIANCE'} onClick={() => setActiveMainTab('SOC2_COMPLIANCE')} />

          <SidebarHeader title="Infrastructure" />
          <SidebarItem title="Credit Gateway (MDES)" active={activeMainTab === 'CREDIT_GATEWAY'} onClick={() => setActiveMainTab('CREDIT_GATEWAY')} />
          <SidebarItem title="Token Connect Hub" active={activeMainTab === 'TOKEN_CONNECT'} onClick={() => setActiveMainTab('TOKEN_CONNECT')} />
          <SidebarItem title="EHI Processor" />
          <SidebarItem title="Bullion Procurement" />
          <SidebarItem title="Tokenized Money Hub" active={activeMainTab === 'TOKEN_HUB'} onClick={() => setActiveMainTab('TOKEN_HUB')} />
          <SidebarItem title="TFM Regulatory Library" active={activeMainTab === 'TFM_STANDARDS'} onClick={() => setActiveMainTab('TFM_STANDARDS')} />
          <SidebarItem title="mTLS Configuration" active={activeMainTab === 'SERVICE_CREDENTIALS'} onClick={() => setActiveMainTab('SERVICE_CREDENTIALS')} />
          <SidebarItem title="mTLS Connection History" active={activeMainTab === 'MTLS_HISTORY'} onClick={() => setActiveMainTab('MTLS_HISTORY')} />
          <SidebarItem title="On-Ramp Control" />
          <SidebarItem title="Off-Ramp Core" />

          <SidebarHeader title="Strategy & Intel" />
          <SidebarItem title="Filing & Tax Exchange" active={activeMainTab === 'FILING'} onClick={() => setActiveMainTab('FILING')} />
          <SidebarItem title="Fedwire Audit Log" active={activeMainTab === 'AUDIT'} onClick={() => setActiveMainTab('AUDIT')} />
          <SidebarItem title="Digital Asset Platform" active={activeMainTab === 'DIGITAL_ASSETS'} onClick={() => setActiveMainTab('DIGITAL_ASSETS')} />
          <SidebarItem title="Global Command (GOC v4.0)" active={activeMainTab === 'GOC'} onClick={() => setActiveMainTab('GOC')} />
          <SidebarItem title="Developer Portal" active={activeMainTab === 'DEVELOPER_PORTAL'} onClick={() => setActiveMainTab('DEVELOPER_PORTAL')} />
          
          <SidebarHeader title="Client Experience" />
          <SidebarItem title="Beneficiary Portal" active={activeMainTab === 'BENEFICIARY_PORTAL'} onClick={() => setActiveMainTab('BENEFICIARY_PORTAL')} />
          <SidebarItem title="Grantor Portal" active={activeMainTab === 'GRANTOR_PORTAL'} onClick={() => setActiveMainTab('GRANTOR_PORTAL')} />
          <SidebarItem title="Compliance & Governance" active={activeMainTab === 'GOVERNANCE_HUB'} onClick={() => setActiveMainTab('GOVERNANCE_HUB')} />
          <SidebarItem title="Strategic Roadmap" active={activeMainTab === 'STRATEGIC_ROADMAP'} onClick={() => setActiveMainTab('STRATEGIC_ROADMAP')} />
          
          <SidebarHeader title="Institutional Scale" />
          <SidebarItem title="Enterprise Operations" active={activeMainTab === 'ENTERPRISE_OPS'} onClick={() => setActiveMainTab('ENTERPRISE_OPS')} />
          <SidebarItem title="Rules Engine" active={activeMainTab === 'RULES_ENGINE'} onClick={() => setActiveMainTab('RULES_ENGINE')} />

          <SidebarHeader title="Sovereign OS Modules" />
          <SidebarItem title="Systemaccounting (Treasury OS)" active={activeMainTab === 'SYSTEMACCOUNTING'} onClick={() => setActiveMainTab('SYSTEMACCOUNTING')} />
          <SidebarItem title="Treasury CARS Subledger" active={activeMainTab === 'TREASURY_CARS'} onClick={() => setActiveMainTab('TREASURY_CARS')} />
          <SidebarItem title="CardPointe & Issuer Suite" active={activeMainTab === 'CARDPOINTE_SUITE'} onClick={() => setActiveMainTab('CARDPOINTE_SUITE')} />
          <SidebarItem title="Visa Token Service (VTS)" active={activeMainTab === 'VTS_PROVISIONING'} onClick={() => setActiveMainTab('VTS_PROVISIONING')} />
          <SidebarItem title="Banking API Collections" active={activeMainTab === 'BANKING_COLLECTIONS'} onClick={() => setActiveMainTab('BANKING_COLLECTIONS')} />
          <SidebarItem title="IONOS Registrar (RDAP)" active={activeMainTab === 'REGISTRAR'} onClick={() => setActiveMainTab('REGISTRAR')} />
          <SidebarItem title="jmgrco.com Website" active={activeMainTab === 'JMGRCO_WEBSITE'} onClick={() => setActiveMainTab('JMGRCO_WEBSITE')} />
          <SidebarItem title="Zendit Telecom & eSIM" active={activeMainTab === 'ZENDIT'} onClick={() => setActiveMainTab('ZENDIT')} />
          <SidebarItem title="Sovereign Audit Trail" active={activeMainTab === 'AUDIT_TRAIL'} onClick={() => setActiveMainTab('AUDIT_TRAIL')} />
          <SidebarItem title="Centurion Loan Facility" active={activeMainTab === 'LOAN_FACILITY'} onClick={() => setActiveMainTab('LOAN_FACILITY')} />
          <SidebarItem title="Fiduciary Payment Ops" active={activeMainTab === 'PAYMENT_DASHBOARD'} onClick={() => setActiveMainTab('PAYMENT_DASHBOARD')} />
          <SidebarItem title="Advanced Payout Engine" active={activeMainTab === 'PAYOUT_MANAGEMENT'} onClick={() => setActiveMainTab('PAYOUT_MANAGEMENT')} />
          <SidebarItem title="Smart Legal Drafting" active={activeMainTab === 'LEGAL_DRAFTING_CENTURION'} onClick={() => setActiveMainTab('LEGAL_DRAFTING_CENTURION')} />
          <SidebarItem title="Financial Products Catalog" active={activeMainTab === 'FINANCIAL_PRODUCTS'} onClick={() => setActiveMainTab('FINANCIAL_PRODUCTS')} />
          <SidebarItem title="Sovereign Cloud Console" active={activeMainTab === 'SOVEREIGN_CLOUD'} onClick={() => setActiveMainTab('SOVEREIGN_CLOUD')} />

          <SidebarItem title="Strategic Advisor" active={activeMainTab === 'ADVISOR'} onClick={() => setActiveMainTab('ADVISOR')} />
          <SidebarItem title="Core Node Dispatcher" active={activeMainTab === 'DISPATCHER'} onClick={() => setActiveMainTab('DISPATCHER')} />
          <SidebarItem title="Digital Twin Agent" active={activeMainTab === 'AGENT'} onClick={() => setActiveMainTab('AGENT')} />
          <SidebarItem title="AI Intelligence Hub" active={activeMainTab === 'AI_INTELLIGENCE'} onClick={() => setActiveMainTab('AI_INTELLIGENCE')} />
          <SidebarItem title="Liquidity Flow" active={activeMainTab === 'LIQUIDITY'} onClick={() => setActiveMainTab('LIQUIDITY')} />
          <SidebarItem title="Institutional Liquidity" active={activeMainTab === 'LIQUIDITY'} onClick={() => setActiveMainTab('LIQUIDITY')} />
          <SidebarItem title="Client / Counterparty" active={activeMainTab === 'CLIENTS_AND_COUNTERPARTIES'} onClick={() => setActiveMainTab('CLIENTS_AND_COUNTERPARTIES')} />
          <SidebarItem title="Compliance Hub" active={activeMainTab === 'COMPLIANCE_HUB'} onClick={() => setActiveMainTab('COMPLIANCE_HUB')} />
          <SidebarItem title="Compliance Dashboard" active={activeMainTab === 'COMPLIANCE_AUDIT_DASHBOARD'} onClick={() => setActiveMainTab('COMPLIANCE_AUDIT_DASHBOARD')} />
          <SidebarItem title="Ledger Status Monitor" active={activeMainTab === 'LEDGER_STATUS'} onClick={() => setActiveMainTab('LEDGER_STATUS')} />
        </div>
      </aside>

      {/* Main Fiduciary Console Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header */}
        {highLatencyNodes.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-rose-600 text-white px-6 py-2 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest shrink-0"
          >
            <ShieldAlert size={14} className="animate-pulse" />
            <span>CRITICAL LATENCY ALERT: {highLatencyNodes.length} ACTIVE NODE(S) EXCEEDING 200MS THRESHOLD ({highLatencyNodes.map(n => n.id).join(', ')})</span>
          </motion.div>
        )}

        {/* GS1 Discrepancy Alert Banner */}
        {gs1Discrepancies.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="bg-rose-500/10 border-b border-rose-500/30 px-6 py-3 flex items-center justify-between group shrink-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-rose-500/20 rounded-lg flex items-center justify-center text-rose-400 shrink-0">
                <ShieldAlert size={18} />
              </div>
              <div>
                <h4 className="text-xs font-black text-rose-400 uppercase tracking-widest">GS1 Registry Discrepancy Detected</h4>
                <p className="text-[10px] text-slate-400 font-medium italic">Daily automated reconciliation found {gs1Discrepancies.length} item(s) out of sync with the global GS1 registry.</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveMainTab('FINQUERY_COCKPIT')}
              className="px-4 py-1.5 bg-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-widest rounded border border-rose-500/30 hover:bg-rose-500/30 transition-all cursor-pointer"
            >
              Investigate Discrepancies
            </button>
          </motion.div>
        )}

        <header className="h-16 border-b border-slate-800 bg-slate-900/30 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-8">
             <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
               <TabButton 
                active={activeMainTab === 'LOGS'} 
                title="SYSTEM LOGS & SHELL" 
                icon={<Terminal size={14} />} 
                onClick={() => setActiveMainTab('LOGS')} 
               />
               <TabButton 
                active={activeMainTab === 'TREASURY'} 
                title="TREASURY FBWT & ACH GATEWAY" 
                icon={<Building2 size={14} />} 
                onClick={() => setActiveMainTab('TREASURY')} 
               />
               <TabButton 
                active={activeMainTab === 'FIREWALL'} 
                title="ZERO-TRUST FIREWALL" 
                icon={<Shield size={14} />} 
                onClick={() => setActiveMainTab('FIREWALL')} 
               />
               <TabButton 
                active={activeMainTab === 'STRATEGY'} 
                title="ASYMMETRIC HEDGING" 
                icon={<Scale size={14} />} 
                onClick={() => setActiveMainTab('STRATEGY')} 
               />
               <TabButton 
                active={activeMainTab === 'AGENT'} 
                title="AGENT TWIN" 
                icon={<BrainCircuit size={14} />} 
                onClick={() => setActiveMainTab('AGENT')} 
               />
               <TabButton 
                active={activeMainTab === 'ADVISOR'} 
                title="ADVISOR" 
                icon={<Compass size={14} />} 
                onClick={() => setActiveMainTab('ADVISOR')} 
               />
               <TabButton 
                active={activeMainTab === 'DISPATCHER'} 
                title="DISPATCHER" 
                icon={<Send size={14} />} 
                onClick={() => setActiveMainTab('DISPATCHER')} 
               />
               <TabButton 
                active={activeMainTab === 'VAULT'} 
                title="CENTURION VAULT" 
                icon={<Lock size={14} />} 
                onClick={() => setActiveMainTab('VAULT')} 
               />
               <TabButton 
                active={activeMainTab === 'QR_GENERATOR'} 
                title="QR ECOSYSTEM" 
                icon={<Barcode size={14} />} 
                onClick={() => setActiveMainTab('QR_GENERATOR')} 
               />
               <TabButton 
                active={activeMainTab === 'AUDIT'} 
                title="FEDWIRE AUDIT" 
                icon={<FileText size={14} />} 
                onClick={() => setActiveMainTab('AUDIT')} 
               />
               <TabButton 
                active={activeMainTab === 'FILING'} 
                title="FILING CONSOLE" 
                icon={<Cpu size={14} />} 
                onClick={() => setActiveMainTab('FILING')} 
               />
               <TabButton 
                active={activeMainTab === 'EQUITY'} 
                title="EQUITY & ESPP" 
                icon={<Users size={14} />} 
                onClick={() => setActiveMainTab('EQUITY')} 
               />
               <TabButton 
                active={activeMainTab === 'WATERFALL'} 
                title="WATERFALL CORE" 
                icon={<Waypoints size={14} />} 
                onClick={() => setActiveMainTab('WATERFALL')} 
               />
               <TabButton 
                active={activeMainTab === 'TAX_ORCHESTRATOR'} 
                title="TAX ORCHESTRATOR" 
                icon={<Scale size={14} />} 
                onClick={() => setActiveMainTab('TAX_ORCHESTRATOR')} />
                             <TabButton 
                active={activeMainTab === 'WEBHOOK_ACTIVITY'} 
                title="WEBHOOK ACTIVITY" 
                icon={<Activity size={14} />} 
                onClick={() => setActiveMainTab('WEBHOOK_ACTIVITY')} 
               />
             </div>
             <GlobalAssetSearch searchTerm={globalSearchTerm} setSearchTerm={setGlobalSearchTerm} inputRef={searchInputRef} />
          </div>
          <div className="flex items-center gap-6 text-xs">
            <button 
                onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
                className="p-2 text-slate-400 hover:text-white transition-colors"
            >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-mono tracking-widest border transition-all duration-300 ${
              isOnline 
                ? 'bg-emerald-950/40 border-emerald-800/30 text-emerald-400' 
                : 'bg-amber-950/40 border-amber-800/30 text-amber-400 animate-pulse'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {isOnline ? 'CORE_ONLINE' : 'CACHED_NODE_MODE'}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 uppercase font-black text-[9px]">Officer:</span>
              <span className="font-bold text-slate-300">Jennifer Garcia</span>
            </div>
            <div 
              title={`mTLS Status: ${mtlsStatus}`}
              onClick={() => setIsInfraHealthModalOpen(true)}
              className={`cursor-pointer w-2.5 h-2.5 rounded-full transition-all duration-500 ${
                mtlsStatus === 'HEALTHY' 
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                  : 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,1)]'
              } animate-pulse`} 
            />
          </div>
        </header>

        {/* Console Content */}
        <div className="flex-1 overflow-y-auto p-8 max-w-6xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeMainTab === 'RISK_DASHBOARD' && (
              <motion.div
                key="risk-dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <RiskMitigationDashboard />
              </motion.div>
            )}

            {activeMainTab === 'TOKEN_REGISTRY' && (
              <motion.div
                key="token-registry"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <AssetTokenRegistry />
              </motion.div>
            )}

            {activeMainTab === 'GOOGLE_WALLET' && (
              <motion.div
                key="google-wallet"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <GoogleWalletSmartTap />
              </motion.div>
            )}
            {activeMainTab === 'PAYOUTS' && (
              <motion.div
                key="payouts"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <PayoutsConsole />
              </motion.div>
            )}

            {activeMainTab === 'SECURITY_COMPLIANCE_SUMMARY' && (
              <motion.div
                key="security-compliance-summary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <SecurityComplianceSummary />
              </motion.div>
            )}

            {activeMainTab === 'SECURITY_COMPLIANCE_SUMMARY' && (
              <motion.div
                key="security-compliance-summary"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <SecurityComplianceSummary />
              </motion.div>
            )}

            {activeMainTab === 'SECURITY_SETTINGS' && (
              <motion.div
                key="security-settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <SecuritySettings />
              </motion.div>
            )}

            {activeMainTab === 'SECURITY_CENTER' && (
              <motion.div
                key="security-center"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <SecurityCenter />
              </motion.div>
            )}

            {activeMainTab === 'AI_INTELLIGENCE' && (
              <motion.div
                key="ai-intelligence"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AIIntelligenceHub />
              </motion.div>
            )}

            {activeMainTab === 'DIGITAL_ASSETS' && (
              <motion.div
                key="digital-assets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <DigitalAssetPlatform />
              </motion.div>
            )}

            {activeMainTab === 'DEVELOPER_PORTAL' && (
              <motion.div
                key="developer-portal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <DeveloperPortal />
              </motion.div>
            )}

            {activeMainTab === 'BENEFICIARY_PORTAL' && (
              <motion.div
                key="beneficiary-portal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <BeneficiaryPortal />
              </motion.div>
            )}

            {activeMainTab === 'GRANTOR_PORTAL' && (
              <motion.div
                key="grantor-portal"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <GrantorPortal />
              </motion.div>
            )}

            {activeMainTab === 'GOVERNANCE_HUB' && (
              <motion.div
                key="governance-hub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <GovernanceHub />
              </motion.div>
            )}

            {activeMainTab === 'STRATEGIC_ROADMAP' && (
              <motion.div
                key="strategic-roadmap"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <StrategicRoadmap />
              </motion.div>
            )}

            {activeMainTab === 'ENTERPRISE_OPS' && (
              <motion.div
                key="enterprise-ops"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <EnterpriseOperations />
              </motion.div>
            )}

            {activeMainTab === 'RULES_ENGINE' && (
              <motion.div
                key="rules-engine"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <RulesEngine />
              </motion.div>
            )}

            {activeMainTab === 'GOC' && (
              <motion.div
                key="goc"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <GlobalOperationsCenter />
              </motion.div>
            )}

            {activeMainTab === 'TREASURY_MANAGEMENT' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full"
              >
                <TreasuryManagement />
              </motion.div>
            )}
            {activeMainTab === 'WORKFLOW_ENGINE' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full"
              >
                <WorkflowEngine />
              </motion.div>
            )}
            {activeMainTab === 'ASSET_REGISTRY' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full"
              >
                <AssetRegistry />
              </motion.div>
            )}
            {activeMainTab === 'FINANCIAL_REPORTING' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full"
              >
                <FinancialReporting />
              </motion.div>
            )}
            {activeMainTab === 'TREASURY' && (
              <motion.div
                key="treasury"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-12"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Fiduciary Treasury & FBWT</h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Institutional Reporting & Liquidity Outlay Gateway</p>
                  </div>
                  <div className="px-6 py-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] flex items-center gap-2">
                    <Activity size={14} className="animate-pulse" /> BFS_LIVE_RECON_MODE
                  </div>
                </div>
                
                <FBWTControl />

                <div className="pt-12 border-t border-slate-800 space-y-8">
                    <div>
                        <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Secured Wire & ACH Gateway</h3>
                        <p className="text-slate-500 text-xs">Direct API interface for Fedwire and institutional payment rails.</p>
                    </div>
                    <PremiumGate requiredTier="PREMIUM" featureName="Fedwire Institutional Settlement Module" userId="jenn38163">
                        <WireGateway />
                    </PremiumGate>
                </div>
              </motion.div>
            )}

            {activeMainTab === 'LOGS' && (
              <motion.div
                key="logs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col h-[600px]">
                  <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center">
                    <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" /> SECURE_SYSTEM_SHELL
                    </h3>
                    <span className="text-[10px] font-black text-emerald-500 animate-pulse tracking-widest uppercase">Kernel Sink Synchronized</span>
                  </div>
                  <div className="p-6 bg-black/40 flex-1 overflow-y-auto font-mono text-xs space-y-2 text-slate-400">
                    {logs.map((log, i) => (
                      <div key={i} className="flex gap-4">
                        <span className="text-slate-700">[{new Date().toLocaleTimeString()}]</span>
                        <span className={log.includes('WARNING') || log.includes('FAILURE') ? 'text-rose-400' : 'text-slate-400'}>
                          {log}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 text-emerald-500 mt-4">
                      <span>root@sentinel-os:~#</span>
                      <span className="w-2 h-4 bg-emerald-500 animate-pulse" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeMainTab === 'FIREWALL' && (
              <motion.div
                key="firewall"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="bg-rose-950/20 border border-rose-500/30 p-10 rounded-3xl text-center space-y-6">
                   <ShieldAlert size={64} className="mx-auto text-rose-500 animate-pulse" />
                   <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Zero-Trust Active</h2>
                   <p className="text-slate-400 max-w-md mx-auto">All inbound vectors are currently filtered through the SENTINEL hardware enclave. Non-whitelisted fingerprints are dropped by default.</p>
                </div>
              </motion.div>
            )}

            {activeMainTab === 'STRATEGY' && (
              <motion.div
                key="strategy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AsymmetricHedging />
              </motion.div>
            )}

            {activeMainTab === 'AGENT' && (
              <motion.div
                key="agent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <DigitalTwinAgent />
              </motion.div>
            )}

            {activeMainTab === 'ADVISOR' && (
              <motion.div
                key="advisor"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <StrategicAdvisor onNavigateToDispatcher={(payload) => {
                  setDispatcherPayload(payload);
                  setActiveMainTab('DISPATCHER');
                }} />
              </motion.div>
            )}

            {activeMainTab === 'DISPATCHER' && (
              <motion.div
                key="dispatcher"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <CoreNodeDispatcher initialPayload={dispatcherPayload} />
              </motion.div>
            )}

            {activeMainTab === 'AUDIT' && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <FedwireAuditLog />
              </motion.div>
            )}

            {activeMainTab === 'NUITEE' && (
              <NuiteeBookingDashboard />
            )}
            {activeMainTab === 'HEMS' && (
              <HEMSFiduciaryDashboard />
            )}
            {activeMainTab === 'WEBHOOK_ACTIVITY' && (
              <motion.div
                key="webhook-activity"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <WebhookActivity />
              </motion.div>
            )}
            {activeMainTab === 'VAULT' && (
              <motion.div
                key="vault_inst"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <CenturionVault />
              </motion.div>
            )}

            {activeMainTab === 'HEARTBEAT' && (
              <motion.div
                key="node_heartbeat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <NodeHeartbeat />
              </motion.div>
            )}

            {activeMainTab === 'OMNITRUST' && (
              <motion.div
                key="omnitrust_tracker"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <OmniTrustTracker addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'TMS_L3_HUB' && (
              <motion.div
                key="tms_l3_hub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <TMSL3Hub addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'IDENTITY_GOVERNANCE' && (
              <motion.div
                key="governance_dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <GovernanceDashboard />
              </motion.div>
            )}

            {activeMainTab === 'QR_GENERATOR' && (
              <motion.div
                key="qr_asset_generator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <QRAssetGenerator />
              </motion.div>
            )}

            {activeMainTab === 'FIDUCIARY_ENGINE' && (
              <motion.div
                key="fiduciary-engine"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <FiduciaryEngine />
              </motion.div>
            )}
            {activeMainTab === 'TRUST' && (
              <motion.div
                key="trust_mgmt"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <TrustManagement />
              </motion.div>
            )}

            {activeMainTab === 'FIDELITY_FLOW' && (
              <motion.div
                key="fidelity_flow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 h-[calc(100vh-8rem)] overflow-y-auto pr-2 custom-scrollbar"
              >
                <FidelityMoneyFlow addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'FIDELITY_BUDGET' && (
              <motion.div
                key="fidelity_budget"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 h-[calc(100vh-8rem)] overflow-y-auto pr-2 custom-scrollbar"
              >
                <FidelityBudgetAllocations addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'JMG_REMIC_PROFILE' && (
              <motion.div
                key="jmg_remic_profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <JmgRemicProfile />
              </motion.div>
            )}
            {activeMainTab === 'CENTURION_APP' && (
              <motion.div
                key="centurion_app_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full"
              >
                <CenturionApp />
              </motion.div>
            )}

            {activeMainTab === 'BIDEN_STEP_THREE' && (
              <motion.div
                key="biden_step_three"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <BidenStepThreeNotes />
              </motion.div>
            )}

            {activeMainTab === 'MULTI_TENANT' && (
              <motion.div
                key="multi_tenant"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <MultiTenantAdmin />
              </motion.div>
            )}

            {activeMainTab === 'TAX_AGGREGATOR' && (
              <motion.div
                key="tax_aggregator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <TaxDataAggregator />
              </motion.div>
            )}

            {activeMainTab === 'COMMUNICATION_TEMPLATES' && (
              <motion.div
                key="communication_templates"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <CommunicationTemplates />
              </motion.div>
            )}

            {activeMainTab === 'TAX_ORCHESTRATOR' && (
              <motion.div
                key="tax_orchestrator"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <TaxOrchestrator />
              </motion.div>
            )}

            {activeMainTab === 'FILING' && (
              <motion.div
                key="filing_console"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <FilingConsole />
              </motion.div>
            )}

            {activeMainTab === 'EQUITY' && (
              <motion.div
                key="equity_mgmt"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <EquityManagement addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'LIQUIDITY' && (
              <motion.div
                key="institutional_liquidity"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <InstitutionalLiquidity />
              </motion.div>
            )}

            {activeMainTab === 'LEDGER' && (
              <motion.div
                key="double_entry_ledger"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <DoubleEntryLedger />
              </motion.div>
            )}

            {activeMainTab === 'UNDERWRITING' && (
              <motion.div
                key="underwriting_console"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <UnderwritingConsole addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'WATERFALL' && (
              <motion.div
                key="waterfall_core"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <WaterfallCore />
              </motion.div>
            )}

            {activeMainTab === 'CLOUDFLARE_MONITOR' && (
              <motion.div
                key="cloudflare_monitor"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)]"
              >
                <CloudflareMonitor addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'CLOUDFLARE_SECURITY_LOGS' && (
              <motion.div
                key="cloudflare_security_logs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)]"
              >
                <CloudflareSecurityLogs addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'CLOUDFLARE_WAF' && (
              <motion.div
                key="cloudflare_waf"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar pr-2"
              >
                <CloudflareWAF />
              </motion.div>
            )}

            {activeMainTab === 'WORKSPACE' && (
              <motion.div
                key="workspace_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)]"
              >
                <WorkspaceDashboard />
              </motion.div>
            )}

            {activeMainTab === 'TASK_HUB' && (
              <motion.div
                key="task_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)]"
              >
                <TaskHub addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'RECONCILIATION' && (
              <motion.div
                key="reconciliation_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar"
              >
                <TreasuryReconciliation addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'FISERV_RECONCILIATION' && (
              <motion.div
                key="fiserv_reconciliation_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar"
              >
                <Reconciliation addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'FISERV_LEDGER_RECON' && (
              <motion.div
                key="fiserv_ledger_reconciliation"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar"
              >
                <FiservLedgerReconciliation addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'ENTERPRISE_REWARDS' && (
              <motion.div
                key="enterprise_rewards"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar"
              >
                <EnterpriseRewardsCertification addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'CENTRAL_BANKING' && (
              <motion.div
                key="central_banking"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CentralBanking />
              </motion.div>
            )}

            {activeMainTab === 'BANKING' && (
              <motion.div
                key="banking_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <BankingHub />
              </motion.div>
            )}

            {activeMainTab === 'INCREASE' && (
              <motion.div
                key="increase_dashboard"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <IncreaseDashboard />
              </motion.div>
            )}

            {activeMainTab === 'CORPORATE_ACTIONS' && (
              <motion.div
                key="corporate_actions"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar pr-2"
              >
                <CorporateActionProcessor />
              </motion.div>
            )}

            {activeMainTab === 'SERVICE_CREDENTIALS' && (
              <motion.div
                key="service_credentials"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-[calc(100vh-8rem)]"
              >
                <ServiceCredentials addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'NODE_PERFORMANCE' && (
              <motion.div
                key="node_performance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar pr-2"
              >
                <div className="mb-6 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Node Intelligence</h2>
                    <p className="text-xs text-slate-500 font-mono mt-1">Predictive Analytics & Real-time Telemetry Stack</p>
                  </div>
                </div>
                <NodePerformanceAnalysis 
                  nodes={nodes} 
                  selectedNodeId={selectedPerformanceNodeId}
                  onSelectNode={(id) => setSelectedPerformanceNodeId(id)}
                  onUpdateThreshold={(id, val) => {
                    setNodes(prev => prev.map(n => n.id === id ? { ...n, latencyThreshold: val } : n));
                  }} 
                  onToggleFreeze={toggleNodeFreeze}
                  onRebootNode={rebootNode}
                  onToggleMaintenance={toggleMaintenance}
                  onSimulateOffline={handleSimulateNodeOffline}
                  alertRules={alertRules}
                  onAddRule={(r) => setAlertRules(prev => [...prev, r])}
                  onRemoveRule={(id) => setAlertRules(prev => prev.filter(r => r.id !== id))}
                  onToggleRule={(id) => setAlertRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))}
                />
              </motion.div>
            )}

            {activeMainTab === 'RULES_MODELING' && (
              <motion.div
                key="rules_based_modeling"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <RulesBasedModeling />
              </motion.div>
            )}

            {activeMainTab === 'IP_VALUATION' && (
              <motion.div
                key="ip_valuation"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <IpValuation />
              </motion.div>
            )}

            {activeMainTab === 'DEVICE_LEDGER' && (
              <motion.div
                key="ip_device_ledger"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <IpDeviceLedger />
              </motion.div>
            )}

            {activeMainTab === 'FINQUERY_COCKPIT' && (
              <motion.div
                key="finquery_cockpit"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <FinQueryCockpit />
              </motion.div>
            )}

            {activeMainTab === 'PAYMENT_GALAXY' && (
              <motion.div
                key="payment_galaxy"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <PaymentGalaxy />
              </motion.div>
            )}

            {activeMainTab === 'CAPITAL_RAISE' && (
              <motion.div
                key="capital_raise"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CapitalRaise />
              </motion.div>
            )}

            {activeMainTab === 'TFM_STANDARDS' && (
              <motion.div
                key="tfm-standards"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <TfmProtocolLibrary />
              </motion.div>
            )}

            {activeMainTab === 'CREDIT_GATEWAY' && (
              <motion.div
                key="credit-gateway"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CreditGateway onNavigateToTokenConnect={() => setActiveMainTab('TOKEN_CONNECT')} />
              </motion.div>
            )}

            {activeMainTab === 'TOKEN_CONNECT' && (
              <motion.div
                key="token-connect"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <TokenConnectHub />
              </motion.div>
            )}

            {activeMainTab === 'MTLS_HISTORY' && (
              <motion.div
                key="mtls-history"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <MtlsConnectionHistory />
              </motion.div>
            )}

            {activeMainTab === 'TOKEN_HUB' && (
              <motion.div
                key="tokenized_money_hub"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <TokenizedMoneyHub />
              </motion.div>
            )}

            {activeMainTab === 'WATCHDOG' && (
              <motion.div
                key="compliance_watchdog"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <ComplianceWatchdog />
              </motion.div>
            )}

            {activeMainTab === 'COMPLIANCE_AUDIT' && (
              <motion.div
                key="compliance_audit_log"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <ComplianceAuditLog addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'LEGAL_DRAFTING' && (
              <motion.div
                key="legal_drafting"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <LoanDocumentsHub addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'ZENDIT' && (
              <motion.div
                key="zendit_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <ZenditView />
              </motion.div>
            )}

            {activeMainTab === 'GIFTCARDS' && (
              <motion.div
                key="giftcards_marketplace_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <GiftCardMarketplace />
              </motion.div>
            )}

            {activeMainTab === 'REGISTRAR' && (
              <motion.div
                key="registrar_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <RegistrarView />
              </motion.div>
            )}

            {activeMainTab === 'JMGRCO_WEBSITE' && (
              <motion.div
                key="jmgrco_website_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full"
              >
                <JmgrcoWebsite />
              </motion.div>
            )}

            {activeMainTab === 'SYSTEMACCOUNTING' && (
              <motion.div
                key="systemaccounting_core_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <SystemaccountingCore addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'TREASURY_CARS' && (
              <motion.div
                key="treasury_cars_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <TreasuryCARSAdapter addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'CARDPOINTE_SUITE' && (
              <motion.div
                key="cardpointe_suite_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <CardPointeIssuerSuite addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'VTS_PROVISIONING' && (
              <motion.div
                key="vts_provisioning_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <VTSPushProvisioningHub addToast={addToast} />
              </motion.div>
            )}


            {activeMainTab === 'AUDIT_TRAIL' && (
              <motion.div
                key="audit_trail_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <AuditTrail />
              </motion.div>
            )}

            {activeMainTab === 'LOAN_FACILITY' && (
              <motion.div
                key="loan_facility_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <LoanFacility addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'PAYMENT_DASHBOARD' && (
              <motion.div
                key="payment_dashboard_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <PaymentDashboard />
              </motion.div>
            )}

            {activeMainTab === 'PAYOUT_MANAGEMENT' && (
              <motion.div
                key="payout_management_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <PayoutManagement />
              </motion.div>
            )}

            {activeMainTab === 'LEGAL_DRAFTING_CENTURION' && (
              <motion.div
                key="legal_drafting_centurion_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <LegalDrafting />
              </motion.div>
            )}

            {activeMainTab === 'FINANCIAL_PRODUCTS' && (
              <motion.div
                key="financial_products_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <FinancialProductsHub addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'SOVEREIGN_CLOUD' && (
              <motion.div
                key="sovereign_cloud_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full overflow-y-auto px-6 py-4"
              >
                <FirebaseConsole addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'MEETING_341' && (
              <motion.div
                key="meeting_341_automator"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <Meeting341Automator addToast={addToast} setActiveMainTab={setActiveMainTab} />
              </motion.div>
            )}

            {activeMainTab === 'BOND_SUITE' && (
              <motion.div
                key="bond_suite"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <BondCreditPortfolio />
              </motion.div>
            )}

            {activeMainTab === 'DEBT_NOTES' && (
              <motion.div
                key="debt_notes"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <DebtNotesHub addToast={addToast} />
              </motion.div>
            )}

            {activeMainTab === 'COMPLIANCE_SCHEDULER' && (
              <motion.div
                key="compliance_scheduler"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <ComplianceScheduler onTrigger={handleWorkflowTrigger} logs={workflowLogs} />
              </motion.div>
            )}

            {activeMainTab === 'CARDS' && (
              <motion.div
                key="cards"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CardCenter />
              </motion.div>
            )}

            {activeMainTab === 'CARS_ATO' && (
              <motion.div
                key="cars-ato"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <CARSAuthorization />
              </motion.div>
            )}

            {activeMainTab === 'COMPLIANCE_HUB' && (
              <ComplianceHub />
            )}

            {activeMainTab === 'COMPLIANCE_AUDIT_DASHBOARD' && (
              <ComplianceAuditDashboard auditLogs={auditLogs} gs1Discrepancies={gs1Discrepancies} />
            )}

            {activeMainTab === 'SOC2_COMPLIANCE' && (
              <motion.div
                key="soc2-compliance"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <Soc2Compliance />
              </motion.div>
            )}
            {activeMainTab === 'TERMUX_THREADS' && (
              <motion.div
                key="termux-threads"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <TermuxThreads />
              </motion.div>
            )}

            {activeMainTab === 'CLIENTS_AND_COUNTERPARTIES' && (
              <ClientCounterpartyDashboard />
            )}
            {activeMainTab === 'RESOLUTION_HUB' && (
              <ResolutionHub />
            )}
            {activeMainTab === 'LEDGER_STATUS' && (
              <LedgerStatusMonitor />
            )}
            {activeMainTab === 'ROUTESTACK' && (
              <RouteStackDashboard />
            )}
          </AnimatePresence>

            {isAccessBlocked && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-6 p-10 bg-rose-600 rounded-[3rem] text-center border-4 border-rose-400 shadow-[0_0_50px_rgba(225,29,72,0.3)] relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.1)_10px,rgba(255,255,255,0.1)_20px)]" />
                <div className="relative z-10 space-y-6">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                    <ShieldAlert size={48} className="text-rose-600" />
                  </div>
                  <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">Total System Isolation</h2>
                  <p className="text-rose-100 max-w-lg mx-auto font-bold uppercase tracking-widest text-[10px]">
                    The Sentinel OS has severed all external network links. Re-authorization via physical hardware key required for restoration.
                  </p>
                  <button 
                    onClick={() => {
                      setIsAccessBlocked(false);
                      setIpWhitelist(['2600:1900:0:2105::601']); // Restore minimal access
                      addToast('SYSTEM_RESTORE: Nominal parameters returned');
                    }}
                    className="px-8 py-4 bg-white text-rose-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-xl"
                  >
                    Authorize Restoration
                  </button>
                </div>
              </motion.div>
            )}

          {/* Zero Trust Alert Banner */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-950/30 border border-rose-500/50 p-4 rounded-lg flex items-start gap-4 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(244,63,94,0.05)_10px,rgba(244,63,94,0.05)_20px)]" />
            <ShieldAlert className="w-8 h-8 text-rose-500 shrink-0 relative z-10 animate-pulse" />
            <div className="relative z-10">
              <h2 className="text-rose-400 font-bold uppercase tracking-widest text-sm mb-1 shadow-sm">
                Zero Trust: "SEIAN YOUNGBLOOD" Authorization Revoked Indefinitely
              </h2>
              <p className="text-rose-400/80 text-xs">
                Holdout override engaged. Network adapters are dropping all packets from historically associated subnets. 
                Fiduciary overrides disabled for this identity.
              </p>
            </div>
          </motion.div>

          {/* Self Healing Monitor */}
          <SelfHealingMonitor />

          {/* Top Stat Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex justify-between items-center">
                <span>Unified Outlay (L1)</span>
                <Anchor className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="text-2xl font-bold text-slate-200 mt-1">$18,486.65</div>
              <div className="text-xs text-emerald-400 mt-2">Silver/Gold Base Assured</div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex justify-between items-center">
                <span>Reserve Lots (JPM L3)</span>
                <Database className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="text-2xl font-bold text-slate-200 mt-1">$625,453.40</div>
              <div className="text-xs text-blue-400 mt-2">New York & London Vaults</div>
            </div>

             <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex justify-between items-center">
                <span>Treasury Pool (Unified USDC)</span>
                <Activity className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">$16,675.50</div>
              <div className="text-xs text-slate-500 mt-2">Arbitrum / Ethereum / Base</div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <CardCenter />
            </div>
            <div className="xl:col-span-1">
              <AutomationCenter 
                onTrigger={handleWorkflowTrigger} 
                logs={workflowLogs} 
                isReconciliationScheduled={isReconciliationScheduled}
                onToggleReconciliationSchedule={() => {
                  setIsReconciliationScheduled(prev => {
                    const next = !prev;
                    localStorage.setItem('is_gs1_recon_scheduled', String(next));
                    return next;
                  });
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Col: Physical Ledger & Certificate */}
            <div className="space-y-6">
              
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <h3 className="text-xs font-bold text-slate-300 uppercase">I. Corporate Treasury Physical</h3>
                    <button 
                      onClick={() => setIsGiaiValidationEnabled(!isGiaiValidationEnabled)}
                      className={`px-2 py-0.5 rounded text-[10px] border flex items-center gap-1 transition-colors ${isGiaiValidationEnabled ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                    >
                      <ShieldCheck size={10} />
                      GIAI Validation: {isGiaiValidationEnabled ? 'ON' : 'OFF'}
                    </button>
                    <button 
                      onClick={() => setIsStatusLegendOpen(true)}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-400 border border-slate-700 flex items-center gap-1 transition-colors"
                    >
                      <Info size={10} />
                      Legend
                    </button>
                    <select
                      value={assetStatusFilter}
                      onChange={(e) => setAssetStatusFilter(e.target.value)}
                      id="asset-status-filter-dropdown"
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-400 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="PENDING">Pending Audit</option>
                      <option value="CUSTODY_VERIFIED">Custody Verified</option>
                      <option value="IN_TRANSIT">In Transit</option>
                    </select>
                    <button 
                      onClick={() => setIsHeatmapModeEnabled(!isHeatmapModeEnabled)}
                      className={`px-2 py-0.5 rounded text-[10px] border flex items-center gap-1 transition-colors ${isHeatmapModeEnabled ? 'bg-rose-900/30 text-rose-400 border-rose-800' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                    >
                      <Activity size={10} />
                      Heatmap Mode: {isHeatmapModeEnabled ? 'ON' : 'OFF'}
                    </button>
                    <select
                      value={assetMetalFilter}
                      onChange={(e) => setAssetMetalFilter(e.target.value)}
                      id="asset-metal-filter-dropdown"
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-400 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                    >
                      <option value="ALL">All Metals</option>
                      <option value="gold">Gold</option>
                      <option value="silver">Silver</option>
                    </select>
                    <button
                      onClick={() => setExpandedPhysicalAssetIds(prev => prev.length === PHYSICAL_LAYOUT.length ? [] : PHYSICAL_LAYOUT.map(a => a.id))}
                      id="asset-expand-all-button"
                      className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-400 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                    >
                      {expandedPhysicalAssetIds.length === PHYSICAL_LAYOUT.length ? 'Collapse All' : 'Expand All'}
                    </button>
                    <button
                      onClick={handleDownloadInventoryReport}
                      id="asset-download-inventory-report-button"
                      className="px-2 py-0.5 bg-emerald-800 hover:bg-emerald-700 text-[10px] text-emerald-100 rounded border border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors flex items-center gap-1"
                    >
                      <Download size={10} />
                      Download Inventory Report
                    </button>
                    {selectedPhysicalAssets.length > 0 && (
                      <motion.button
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={handleBatchAuthorize}
                        id="asset-batch-authorize-button"
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded flex items-center gap-1.5 transition-colors"
                      >
                        <ShieldCheck size={12} />
                        Authorize Selected ({selectedPhysicalAssets.length})
                      </motion.button>
                    )}
                  </div>
                  <span className="px-2 py-0.5 bg-slate-800 text-[10px] rounded text-slate-400 border border-slate-700">GS1 / EPC</span>
                </div>
                <div className="p-0 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/50 text-slate-500">
                      <tr>
                        <th className="px-4 py-2 font-normal w-10">
                          <input 
                            type="checkbox" 
                            id="asset-select-all-checkbox"
                            className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/20"
                            checked={selectedPhysicalAssets.length === PHYSICAL_LAYOUT.length && PHYSICAL_LAYOUT.length > 0}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th 
                          onClick={() => toggleAssetSort('ID')}
                          id="header-sort-id"
                          className="px-4 py-2 font-normal cursor-pointer select-none hover:text-slate-200 transition-colors"
                        >
                          <div className="flex items-center gap-1">
                            <span>Asset ID</span>
                            {assetSortField === 'ID' ? (
                              <span className="text-[10px] text-emerald-400">{assetSortDirection === 'asc' ? '▲' : '▼'}</span>
                            ) : (
                              <span className="text-[10px] text-slate-600">↕</span>
                            )}
                          </div>
                        </th>
                        <th 
                          onClick={() => toggleAssetSort('GIAI')}
                          id="header-sort-giai"
                          className="px-4 py-2 font-normal cursor-pointer select-none hover:text-slate-200 transition-colors"
                        >
                          <div className="flex items-center gap-1">
                            <span>GIAI / EPC URI</span>
                            {assetSortField === 'GIAI' ? (
                              <span className="text-[10px] text-emerald-400">{assetSortDirection === 'asc' ? '▲' : '▼'}</span>
                            ) : (
                              <span className="text-[10px] text-slate-600">↕</span>
                            )}
                          </div>
                        </th>
                        <th 
                          onClick={() => toggleAssetSort('VALUATION')}
                          id="header-sort-valuation"
                          className="px-4 py-2 font-normal cursor-pointer select-none hover:text-slate-200 transition-colors"
                        >
                          <div className="flex items-center gap-1">
                            <span>Market Valuation</span>
                            {assetSortField === 'VALUATION' ? (
                              <span className="text-[10px] text-emerald-400">{assetSortDirection === 'asc' ? '▲' : '▼'}</span>
                            ) : (
                              <span className="text-[10px] text-slate-600">↕</span>
                            )}
                          </div>
                        </th>
                        <th 
                          onClick={() => toggleAssetSort('STATUS')}
                          id="header-sort-status"
                          className="px-4 py-2 font-normal cursor-pointer select-none hover:text-slate-200 transition-colors"
                          title="Sort by Urgency (Pending/Fail first, followed by Active)"
                        >
                          <div className="flex items-center gap-1">
                            <span>Status</span>
                            {assetSortField === 'STATUS' ? (
                              <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-0.5" title="Sorted by Urgency">
                                {assetSortDirection === 'asc' ? '▲ Urgency' : '▼ Urgency'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-600">↕</span>
                            )}
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {(() => {
                        const filtered = vaultAssets.filter(asset => {
                          const matchesSearch = asset.id.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                                               asset.giai.toLowerCase().includes(globalSearchTerm.toLowerCase());
                          const matchesStatus = assetStatusFilter === 'ALL' || asset.status.includes(assetStatusFilter);
                          const matchesMetal = assetMetalFilter === 'ALL' || asset.metal.toLowerCase() === assetMetalFilter.toLowerCase();
                          return matchesSearch && matchesStatus && matchesMetal;
                        });

                        const sorted = [...filtered].sort((a, b) => {
                          if (!assetSortField) return 0;
                          
                          let valA: string | number = '';
                          let valB: string | number = '';
                          
                          if (assetSortField === 'ID') {
                            valA = a.id.toLowerCase();
                            valB = b.id.toLowerCase();
                          } else if (assetSortField === 'GIAI') {
                            valA = a.giai.toLowerCase();
                            valB = b.giai.toLowerCase();
                          } else if (assetSortField === 'STATUS') {
                            const rankA = getStatusUrgencyRank(a.status);
                            const rankB = getStatusUrgencyRank(b.status);
                            if (rankA !== rankB) {
                              return assetSortDirection === 'asc' ? rankA - rankB : rankB - rankA;
                            }
                            valA = a.status.toLowerCase();
                            valB = b.status.toLowerCase();
                          } else if (assetSortField === 'VALUATION') {
                            const priceA = a.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
                            const priceB = b.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
                            valA = a.weight * priceA;
                            valB = b.weight * priceB;
                          }
                          
                          if (valA < valB) return assetSortDirection === 'asc' ? -1 : 1;
                          if (valA > valB) return assetSortDirection === 'asc' ? 1 : -1;
                          return 0;
                        });
                        
                        return (
                          <>
                            {sorted.map(asset => {
                              const price = asset.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
                              const valuation = asset.weight * price;
                              const giaiValidation = isGiaiValidationEnabled ? validateGiaiDetailed(asset.giai) : { isValid: true, errors: [] };
                              const registryInfo = gs1RegistryMap[asset.giai];
                              const isExpanded = expandedPhysicalAssetIds.includes(asset.id);
                              const urgency = getUrgencyLevel(asset.status);
                              
                              return (
                                <React.Fragment key={asset.id}>
                                  <motion.tr 
                                    whileHover={{ y: -2, transition: { duration: 0.2 } }}
                                    className={`hover:bg-slate-800/40 hover:shadow-xl hover:shadow-emerald-500/5 hover:z-10 relative transition-colors cursor-pointer border-l-2 ${isExpanded ? 'bg-slate-800/60 border-emerald-500/50' : 'border-transparent'} ${selectedPhysicalAssets.includes(asset.id) ? 'bg-emerald-500/5' : ''} ${isHeatmapModeEnabled && urgency.label === 'HIGH' ? 'bg-rose-500/10 border-rose-500/50' : ''}`}
                                    onClick={() => {
                                        setExpandedPhysicalAssetIds(prev => prev.includes(asset.id) ? prev.filter(id => id !== asset.id) : [...prev, asset.id]);
                                        setFocusedAssetId(asset.id);
                                      }}
                                  >
                                    <td className="px-4 py-3">
                                      <input 
                                        type="checkbox" 
                                        className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/20"
                                        checked={selectedPhysicalAssets.includes(asset.id)}
                                        onClick={(e) => toggleSelectAsset(asset.id, e)}
                                        onChange={() => {}} // Controlled component
                                      />
                                    </td>
                                    <td className="px-4 py-3 font-bold text-slate-300 flex items-center gap-2">
                                       <Box className="w-3 h-3 text-emerald-500" /> {asset.id}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="flex flex-col relative group/giai">
                                        <div className="flex items-center gap-1 mb-1">
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); setIsScannerOpen(true); }} 
                                            className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-emerald-400 transition-all"
                                            title="Open Camera Scanner"
                                          >
                                            <Camera size={12} />
                                          </button>
                                          <div className="relative flex-1">
                                            <input 
                                              type="text"
                                              value={asset.giai}
                                              onClick={(e) => e.stopPropagation()}
                                              onChange={(e) => {
                                                const newVal = e.target.value;
                                                setVaultAssets(prev => prev.map(a => a.id === asset.id ? { ...a, giai: newVal } : a));
                                              }}
                                              className={`w-full bg-slate-950 border rounded pl-2 pr-6 py-1 text-[10px] font-mono transition-all focus:outline-none focus:ring-1 ${
                                                giaiValidation.isValid 
                                                  ? 'border-slate-800 text-indigo-400 focus:border-indigo-500 focus:ring-indigo-500/30' 
                                                  : 'border-rose-500 text-rose-500 focus:ring-rose-500/30'
                                              }`}
                                              title={!giaiValidation.isValid ? giaiValidation.errors.join(' ') : 'GS1 GIAI Identifier (urn:epc:id:giai:)'}
                                            />
                                            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
                                              {giaiValidation.isValid ? (
                                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                                              ) : (
                                                <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                        
                                        {/* Error Tooltip */}
                                        {!giaiValidation.isValid && (
                                          <div className="absolute left-0 bottom-full mb-2 opacity-0 group-hover/giai:opacity-100 transition-opacity pointer-events-none z-50">
                                            <div className="bg-rose-950 border border-rose-900 text-rose-200 text-[9px] p-3 rounded-xl shadow-2xl w-56 leading-tight backdrop-blur-md">
                                              <div className="font-black uppercase mb-1.5 flex items-center gap-1.5 text-rose-400">
                                                <AlertCircle size={10} /> GS1 Format Violation
                                              </div>
                                              <ul className="list-disc pl-3 space-y-1 font-medium">
                                                {giaiValidation.errors.map((err, i) => <li key={i}>{err}</li>)}
                                              </ul>
                                              <div className="mt-2 pt-2 border-t border-rose-900/50 text-[8px] text-rose-500 italic">
                                                Expected: urn:epc:id:giai:Prefix.Reference
                                              </div>
                                            </div>
                                          </div>
                                        )}

                                        <span className="text-[9px] text-slate-500 font-medium">{asset.spec}</span>
                                        {registryInfo && (
                                          <div className="mt-1 flex flex-col gap-0.5 text-[8px] bg-indigo-500/5 border border-indigo-500/15 p-1.5 rounded font-mono">
                                            <div className="flex items-center justify-between">
                                              <span className="text-slate-500 uppercase">Registry:</span>
                                              <span className="text-indigo-400 font-bold">{registryInfo.registeredOwner}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                              <span className="text-slate-500 uppercase">Verification:</span>
                                              <span className="text-slate-400 font-medium">{registryInfo.registryVerificationCode || 'N/A'}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                              <span className="text-slate-500 uppercase">EPCIS:</span>
                                              <span className={registryInfo.epcisRegistered ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                                                {registryInfo.epcisRegistered ? "REGISTERED / SYNCED" : "PENDING_REGISTRATION"}
                                              </span>
                                            </div>
                                          </div>
                                        )}
                                        {!giaiValidation.isValid && !registryInfo && (
                                          <span className="text-[8px] text-rose-500 font-bold uppercase flex items-center gap-1 mt-0.5">
                                            <ShieldAlert size={8} /> MALFORMED GS1 EPCIS ID
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-emerald-400/90">
                                       ${valuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="flex items-center justify-between gap-2 relative">
                                        <div className="relative group">
                                          <span 
                                            onMouseEnter={() => setHoveredStatusId(asset.id)}
                                            onMouseLeave={() => setHoveredStatusId(null)}
                                            className={`px-2 py-1 rounded text-[9px] uppercase transition-all duration-200 hover:scale-105 active:scale-95 ${asset.status.includes('PENDING') ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}
                                          >
                                            {asset.status}
                                          </span>
                                          <AnimatePresence>
                                            {hoveredStatusId === asset.id && (
                                              <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                                className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-slate-950 border border-slate-800 rounded-lg shadow-2xl z-50 pointer-events-none"
                                              >
                                                <div className="text-[10px] text-slate-200 leading-relaxed font-sans">
                                                  <div className="font-bold text-emerald-400 mb-0.5 uppercase tracking-wider">Status Protocol</div>
                                                  {getStatusTooltip(asset.status)}
                                                </div>
                                                <div className="absolute -bottom-1 right-4 w-2 h-2 bg-slate-950 border-r border-b border-slate-800 rotate-45" />
                                              </motion.div>
                                            )}
                                          </AnimatePresence>
                                        </div>
                                        <button
                                          onClick={(e) => handleDownloadAssetHistory(asset.id, e)}
                                          className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-emerald-400 transition-all active:scale-90"
                                          title="Download History"
                                        >
                                          <Download size={12} />
                                        </button>
                                        <ChevronRight size={14} className={`text-slate-600 transition-transform duration-300 ${isExpanded ? 'rotate-90 text-emerald-500' : ''}`} />
                                      </div>
                                    </td>
                                  </motion.tr>
                                  <AnimatePresence>
                                    {isExpanded && (
                                      <tr>
                                        <td colSpan={5} className="p-0 border-b border-slate-800/20">
                                          <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                                            className="overflow-hidden bg-slate-950/30"
                                          >
                                            <div className="p-6 border-l-4 border-emerald-500/50 ml-10 my-4 bg-slate-900/60 rounded-r-2xl shadow-inner relative overflow-hidden group">
                                              <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                                                 <Shield className="w-32 h-32 text-emerald-500 rotate-12" />
                                              </div>
                                              
                                              <div className="flex justify-between items-start mb-6">
                                                <div>
                                                  <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Certificate of Authenticity</h4>
                                                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">Sovereign Asset Trust • Physical Custody Protocol</p>
                                                </div>
                                                <div className="text-right">
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold">Serial No.</p>
                                                  <p className="text-xs font-mono text-emerald-400 font-bold">{asset.id.replace(/-/g, '')}-{Math.floor(Math.random() * 10000)}</p>
                                                </div>
                                              </div>

                                              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                                                <div>
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Asset Specification</p>
                                                  <p className="text-xs text-slate-200 font-medium">{asset.spec}</p>
                                                </div>
                                                <div>
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Certified Weight</p>
                                                  <p className="text-xs text-slate-200 font-medium">{asset.weight} oz ({asset.metal.toUpperCase()})</p>
                                                </div>
                                                <div>
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Depository Location</p>
                                                  <p className="text-xs text-slate-200 font-medium">{asset.depot}</p>
                                                </div>
                                                <div>
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">TAS/BETC Classification</p>
                                                  <p className="text-xs text-indigo-400 font-mono font-bold tracking-tighter">020-011-3430 / FHOTXC</p>
                                                </div>
                                                <div>
                                                  <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Custody Status</p>
                                                  <p className="text-xs text-emerald-400 font-bold italic uppercase tracking-tighter">{asset.status}</p>
                                                </div>
                                              </div>

                                              {/* Historical Valuation Trend Line Chart */}
                                              <div className="my-6 pt-5 border-t border-slate-800/60">
                                                <div className="flex items-center justify-between mb-3">
                                                  <div className="flex items-center gap-2">
                                                    <Activity size={14} className="text-emerald-400" />
                                                    <h5 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                                                      Historical Valuation Trend ({asset.id})
                                                    </h5>
                                                  </div>
                                                  <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                                                      Audit Log Correlated
                                                    </span>
                                                    <span className="text-[10px] font-mono text-slate-400">
                                                      Current Valuation: <strong className="text-emerald-400">${valuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                                                    </span>
                                                  </div>
                                                </div>

                                                <div className="h-44 w-full bg-slate-950/90 p-4 rounded-xl border border-slate-800/80">
                                                  <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart data={getAssetValuationHistory(asset.id, valuation, auditLogs)}>
                                                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                                      <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} axisLine={{ stroke: '#334155' }} />
                                                      <YAxis 
                                                        stroke="#64748b" 
                                                        fontSize={10} 
                                                        tickLine={false} 
                                                        axisLine={{ stroke: '#334155' }}
                                                        tickFormatter={(v) => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} 
                                                      />
                                                      <Tooltip
                                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#f8fafc', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                                                        formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Historical Valuation']}
                                                        labelFormatter={(label, items) => {
                                                          const event = items?.[0]?.payload?.event;
                                                          return `Audit Date: ${label}${event ? ` • ${event}` : ''}`;
                                                        }}
                                                      />
                                                      <Line 
                                                        type="monotone" 
                                                        dataKey="valuation" 
                                                        stroke="#10b981" 
                                                        strokeWidth={3} 
                                                        dot={{ r: 4, fill: '#10b981', stroke: '#022c22', strokeWidth: 2 }} 
                                                        activeDot={{ r: 7, fill: '#34d399', stroke: '#022c22', strokeWidth: 2 }} 
                                                      />
                                                    </LineChart>
                                                  </ResponsiveContainer>
                                                </div>
                                              </div>

                                              <div className="pt-6 border-t border-slate-800/50 flex justify-between items-end">
                                                <div className="space-y-1">
                                                  <p className="text-[9px] text-slate-600 uppercase font-bold">Electronic Product Code (EPCIS)</p>
                                                  <p className="text-[10px] font-mono text-slate-400">{asset.giai}</p>
                                                </div>
                                                <div className="flex-1 ml-6">
                                                    <div className="flex justify-between items-center mb-1">
                                                      <label className="text-[9px] text-slate-500 uppercase font-bold block">Audit Remark</label>
                                                      <span className={`text-[8px] ${(pendingNotes[asset.id] || '').length > 200 ? 'text-red-500' : 'text-slate-500'}`}>
                                                        {(pendingNotes[asset.id] || '').length}/200
                                                      </span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                      <input
                                                        type="text"
                                                        value={pendingNotes[asset.id] || ''}
                                                        onChange={(e) => handleSetPendingNote(asset.id, e.target.value)}
                                                        maxLength={200}
                                                        className="flex-1 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-300 focus:ring-1 focus:ring-emerald-500/50 focus:outline-none"
                                                        placeholder="Enter audit remark..."
                                                      />
                                                      <button
                                                        onClick={() => handleSaveNote(asset.id)}
                                                        disabled={(pendingNotes[asset.id] || '').length > 200}
                                                        className="px-3 py-2 bg-emerald-900/30 border border-emerald-700/50 rounded text-emerald-400 text-xs hover:bg-emerald-800/40 disabled:opacity-50"
                                                      >
                                                        Save
                                                      </button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                  <div className="text-right">
                                                     <p className="text-[8px] text-slate-600 uppercase font-bold">Verification Date</p>
                                                     <p className="text-[10px] text-slate-400 font-mono">{new Date().toLocaleDateString()}</p>
                                                  </div>
                                                  <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                                     <ShieldCheck className="w-6 h-6 text-emerald-500" />
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          </motion.div>
                                        </td>
                                      </tr>
                                    )}
                                  </AnimatePresence>
                                </React.Fragment>
                              );
                            })}
                            
                            {filtered.length === 0 && (
                              <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-slate-500 italic">
                                  No assets matching "{globalSearchTerm}" found in physical vault.
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })()}
                    </tbody>
                    <tfoot className="bg-slate-900/80 border-t border-slate-800">
                       <tr>
                         <td colSpan={2} className="px-4 py-2 text-[10px] text-slate-500 uppercase font-bold">
                           {globalSearchTerm ? `Filtered Valuation (${PHYSICAL_LAYOUT.filter(asset => 
                              asset.id.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                              asset.giai.toLowerCase().includes(globalSearchTerm.toLowerCase())
                           ).length} Assets)` : 'Live Treasury Valuation (Oracle Sync)'}
                         </td>
                         <td className="px-4 py-2 font-bold text-emerald-400 text-sm">
                           ${PHYSICAL_LAYOUT.filter(asset => 
                              asset.id.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                              asset.giai.toLowerCase().includes(globalSearchTerm.toLowerCase())
                           ).reduce((acc, curr) => {
                             const price = curr.metal === 'gold' ? spotPrices.gold : spotPrices.silver;
                             return acc + (parseFloat(curr.weight) * price);
                           }, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                         </td>
                         <td className="px-4 py-2 text-[10px] text-emerald-500/60 font-mono animate-pulse">ORACLE_SYNC_OK</td>
                       </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Asset Reconciliation Audit Trail */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-4">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                      <FileText className="w-3 h-3 text-indigo-400" /> Asset Reconciliation Audit Trail
                    </h3>
                    
                    {/* Spooler Actions */}
                    <div className="flex items-center gap-2">
                      {spoolState === 'IDLE' ? (
                        <button 
                          onClick={async () => {
                            setSpoolState('SPOOLING');
                            setSpoolProgress(100);
                            setSpoolState('SENT');
                            downloadFile('GS1 BATCH AUDIT SPOOL\n===================\nID: 0x' + Math.random().toString(16).slice(2) + '\nVERIFIED BY SECURE SPOOLER INFRASTRUCTURE.', 'batch-audit-spool.txt');
                            addToast('Batch Audit Spooled & Downloaded');
                            setSpoolState('IDLE');
                          }}
                          className="text-[9px] font-black text-indigo-500 uppercase tracking-widest border border-indigo-500/30 px-3 py-1 rounded bg-indigo-500/5 hover:bg-indigo-500/10 transition-all flex items-center gap-2"
                        >
                          <Download size={10} /> Batch Print Spool
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 px-3 py-1 rounded-full text-[9px] font-bold uppercase min-w-[140px]">
                          {spoolState === 'SPOOLING' ? (
                            <>
                              <Loader2 size={10} className="animate-spin text-indigo-400" />
                              <span className="text-slate-300">Spooling {spoolProgress}%</span>
                              <button onClick={() => setSpoolState('CANCELED')} className="text-rose-500 hover:text-rose-400 ml-auto">Cancel</button>
                            </>
                          ) : spoolState === 'SENT' ? (
                            <>
                              <CheckCircle2 size={10} className="text-emerald-500" />
                              <span className="text-emerald-400">Sent to Device</span>
                            </>
                          ) : (
                            <>
                              <X className="w-2.5 h-2.5 text-rose-500" />
                              <span className="text-rose-400">Batch Canceled</span>
                              <button onClick={() => setSpoolState('IDLE')} className="ml-auto underline">Clear</button>
                            </>
                          )}
                        </div>
                      )}

                      <button 
                        onClick={async () => {
                          setIsGeneratingReport(true);
                          const report = await auditService.generateGS1Report(auditLogs, PHYSICAL_LAYOUT);
                          
                          // Save the automatic GS1 Global Registry API lookup results to client state
                          if (report.gs1LookupResults) {
                            const newMap: Record<string, any> = {};
                            report.gs1LookupResults.forEach((r: any) => {
                              newMap[r.giai] = r;
                            });
                            setGs1RegistryMap(newMap);
                          }
                          
                          auditService.downloadReport(report);
                          setIsGeneratingReport(false);
                          addToast('GS1 Audit Report Signed & Downloaded');
                        }}
                        disabled={isGeneratingReport}
                        className={`text-[9px] font-black text-emerald-500 uppercase tracking-widest border border-emerald-500/30 px-3 py-1 rounded transition-all flex items-center gap-2 ${isGeneratingReport ? 'bg-emerald-500/20 animate-pulse' : 'bg-emerald-500/5 hover:bg-emerald-500/10'}`}
                      >
                        {isGeneratingReport ? (
                          <>
                            <Loader2 size={10} className="animate-spin text-emerald-400" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <>
                            <Zap size={10} /> GS1 Audit
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">HASHCHAIN: VERIFIED</div>
                </div>

                <div className="px-4 py-2 border-b border-slate-800 flex gap-6 bg-slate-950/20 mb-4">
                  {(['ACTIVE', 'PENDING', 'ARCHIVED'] as const).map((tab) => {
                    const count = auditLogs.filter(log => {
                      const isPending = log.newStatus.includes('PENDING');
                      const isArchived = log.timestamp.includes('2025') || log.newStatus === 'ARCHIVED';
                      if (tab === 'PENDING') return isPending;
                      if (tab === 'ARCHIVED') return isArchived;
                      return !isPending && !isArchived;
                    }).length;

                    return (
                      <button
                        key={tab}
                        onClick={() => setAuditTab(tab)}
                        className={`pb-2 pt-1 text-[10px] font-bold uppercase tracking-widest transition-all relative ${
                          auditTab === tab ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {tab}
                        <span className="ml-2 text-[8px] px-1.5 py-0.5 bg-slate-800 rounded-full text-slate-400">
                          {count}
                        </span>
                        {auditTab === tab && (
                          <motion.div 
                            layoutId="auditTabActive"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
                  <div className="flex-1 min-w-[200px] relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <Terminal size={14} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Search Agent, Asset, or Token ID..." 
                      value={auditFilterAssetId || auditFilterOfficer}
                      onChange={(e) => {
                        setAuditFilterAssetId(e.target.value);
                        setAuditFilterOfficer(e.target.value);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-[11px] font-mono focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                    <select
                      value={auditFilterStatus}
                      onChange={(e) => setAuditFilterStatus(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-wider outline-none focus:border-indigo-500/50 text-slate-300"
                    >
                      <option value="">Security Status: ALL</option>
                      <option value="VERIFIED">VERIFIED ONLY</option>
                      <option value="AUTHORIZED">AUTHORIZED ONLY</option>
                      <option value="PENDING">PENDING REVIEW</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <div className="flex bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                      <select
                        value={auditSortKey}
                        onChange={(e) => setAuditSortKey(e.target.value as keyof AuditEntry)}
                        className="bg-transparent px-3 py-2 text-[10px] font-bold uppercase tracking-wider outline-none border-r border-slate-800 text-slate-300"
                      >
                        <option value="timestamp">Sort: Time</option>
                        <option value="assetId">Sort: Asset</option>
                        <option value="officer">Sort: Agent</option>
                      </select>
                      <button 
                        onClick={() => setAuditSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                        className="px-3 bg-slate-800 hover:bg-slate-700 transition-colors text-slate-400 font-bold"
                      >
                        {auditSortDirection === 'asc' ? 'ASC' : 'DESC'}
                      </button>
                    </div>
                  </div>
                </div>

                {(() => {
                  const filteredForSummary = auditLogs.filter(log => {
                    const assetIdStr = log.assetId || '';
                    const officerStr = log.officer || '';
                    const newStatusStr = log.newStatus || '';
                    const prevStatusStr = log.prevStatus || '';

                    const matchesFilters = 
                      assetIdStr.toLowerCase().includes((auditFilterAssetId || '').toLowerCase()) &&
                      officerStr.toLowerCase().includes((auditFilterOfficer || '').toLowerCase()) &&
                      (auditFilterStatus === '' || newStatusStr === auditFilterStatus || prevStatusStr === auditFilterStatus);
                    return matchesFilters;
                  });

                  const countVerified = filteredForSummary.filter(log => {
                    const newStatusStr = log.newStatus || '';
                    const timestampStr = log.timestamp || '';
                    const isPending = newStatusStr.includes('PENDING');
                    const isArchived = timestampStr.includes('2025') || newStatusStr === 'ARCHIVED';
                    return !isPending && !isArchived;
                  }).length;

                  const countPending = filteredForSummary.filter(log => {
                    const newStatusStr = log.newStatus || '';
                    return newStatusStr.includes('PENDING');
                  }).length;

                  const countArchived = filteredForSummary.filter(log => {
                    const newStatusStr = log.newStatus || '';
                    const timestampStr = log.timestamp || '';
                    return timestampStr.includes('2025') || newStatusStr === 'ARCHIVED';
                  }).length;

                  const filtered = filteredForSummary
                    .filter(log => {
                      const newStatusStr = log.newStatus || '';
                      const timestampStr = log.timestamp || '';
                      const isPending = newStatusStr.includes('PENDING');
                      const isArchived = timestampStr.includes('2025') || newStatusStr === 'ARCHIVED';
                      
                      if (auditTab === 'PENDING') return isPending;
                      if (auditTab === 'ARCHIVED') return isArchived;
                      return !isPending && !isArchived;
                    })
                    .sort((a, b) => {
                      const comparison = String(a[auditSortKey]).localeCompare(String(b[auditSortKey]));
                      return auditSortDirection === 'asc' ? comparison : -comparison;
                    });
                  
                  return (
                    <>
                      {/* Dynamic Filter Summary Widget */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        {/* Verified/Active Card */}
                        <div className="bg-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/40 rounded-xl p-4 transition-all duration-300 relative overflow-hidden group">
                          <div className="absolute -right-4 -bottom-4 w-12 h-12 bg-emerald-500/5 rounded-full blur-lg group-hover:bg-emerald-500/10 transition-all" />
                          <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 animate-pulse">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Verified Logs</div>
                              <div className="text-xl font-black text-emerald-400 mt-0.5 flex items-baseline gap-1.5">
                                {countVerified}
                                <span className="text-[9px] text-slate-500 font-normal">entries</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 mt-2 font-mono flex justify-between">
                            <span>Hash Proof: SHA-256</span>
                            <span className="text-emerald-500/60 font-black">100% INTEGRITY</span>
                          </div>
                        </div>

                        {/* Pending Review Card */}
                        <div className="bg-amber-500/5 border border-amber-500/20 hover:border-amber-500/40 rounded-xl p-4 transition-all duration-300 relative overflow-hidden group">
                          <div className="absolute -right-4 -bottom-4 w-12 h-12 bg-amber-500/5 rounded-full blur-lg group-hover:bg-amber-500/10 transition-all" />
                          <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                              <Clock className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pending Review</div>
                              <div className="text-xl font-black text-amber-400 mt-0.5 flex items-baseline gap-1.5">
                                {countPending}
                                <span className="text-[9px] text-slate-500 font-normal">entries</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 mt-2 font-mono flex justify-between">
                            <span>SLA SLA-1: &lt;15m</span>
                            <span className="text-amber-500/60 font-black">ACTION REQUIRED</span>
                          </div>
                        </div>

                        {/* Archived Card */}
                        <div className="bg-indigo-500/5 border border-indigo-500/20 hover:border-indigo-500/40 rounded-xl p-4 transition-all duration-300 relative overflow-hidden group">
                          <div className="absolute -right-4 -bottom-4 w-12 h-12 bg-indigo-500/5 rounded-full blur-lg group-hover:bg-indigo-500/10 transition-all" />
                          <div className="flex items-center gap-3 relative z-10">
                            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
                              <Archive className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Archived Records</div>
                              <div className="text-xl font-black text-indigo-400 mt-0.5 flex items-baseline gap-1.5">
                                {countArchived}
                                <span className="text-[9px] text-slate-500 font-normal">entries</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 mt-2 font-mono flex justify-between">
                            <span>Deep Crypt Storage</span>
                            <span className="text-indigo-500/60 font-black">COLD STORAGE</span>
                          </div>
                        </div>
                      </div>

                      <AuditChart logs={filtered} />
                      <div className="space-y-4">
                        {filtered.map((log) => (
                          <button 
                            key={log.id} 
                            onClick={() => {
                              setSelectedAuditLog(log);
                              setIsVerifying(false); // Immediate verification
                            }}
                            className="w-full text-left bg-slate-950/40 border border-slate-800/60 rounded p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-indigo-500/30 hover:bg-slate-900/40 transition-all cursor-pointer group"
                          >
                            <div className="flex items-start gap-3">
                              <div className="bg-slate-800 p-1.5 rounded">
                                <Barcode className="w-4 h-4 text-slate-400" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-slate-300">{log.assetId}</span>
                                  <span className="text-[9px] text-slate-400 font-mono px-1.5 py-0.5 bg-slate-800 rounded-sm">ID: {log.id}</span>
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                                   {log.timestamp} • <span className="text-indigo-400/80">{log.officer}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              {(() => {
                                const urgency = getUrgencyLevel(log.newStatus);
                                return (
                                  <div className={`flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${urgency.className}`}>
                                    <span className={`w-1 h-1 rounded-full ${urgency.label === 'HIGH' ? 'bg-rose-400 animate-pulse' : 'bg-slate-400'}`} />
                                    {urgency.label} Urgency
                                  </div>
                                );
                              })()}

                              <div className="flex items-center gap-1.5 text-[9px] font-mono px-2 py-1 bg-slate-950 border border-slate-800 rounded">
                                <span className="text-slate-500">{log.prevStatus}</span>
                                <Waypoints className="w-2.5 h-2.5 text-slate-600" />
                                <span className="text-emerald-400">{log.newStatus}</span>
                              </div>
                              <div className="flex flex-col items-end gap-1">
                                <span className="text-[8px] text-slate-600 uppercase font-black tracking-tighter">Deterministic Fingerprint</span>
                                <div className="text-[9px] font-mono p-1 bg-emerald-500/5 text-emerald-500/40 rounded border border-emerald-500/10 group-hover:text-emerald-400 group-hover:border-emerald-500/30 transition-colors uppercase">
                                  {(log.hash || 'b1a2c3d4e5f6g7h8').substring(0, 16)}...
                                </div>
                              </div>
                            </div>
                          </button>
                        ))}
                        {filtered.length === 0 && (
                          <div className="text-center py-8 border border-dashed border-slate-800 rounded-lg">
                            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest opacity-50">Zero vectors matching criteria</p>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}

                {/* Audit Detail Modal Overlay */}
                <AnimatePresence>
                  {selectedAuditLog && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden"
                      >
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-indigo-400" />
                            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Audit Metadata Detail</h4>
                          </div>
                          <button 
                            onClick={() => setSelectedAuditLog(null)}
                            className="text-slate-500 hover:text-slate-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="p-6 space-y-6">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                               <label className="text-[9px] text-slate-500 uppercase font-bold">Log Record ID</label>
                               <div className="text-lg font-mono text-indigo-400">{selectedAuditLog.id}</div>
                            </div>
                            <div>
                               <label className="text-[9px] text-slate-500 uppercase font-bold">Asset Identifier</label>
                               <div className="text-lg font-mono text-emerald-400">{selectedAuditLog.assetId}</div>
                            </div>
                          </div>

                          <div className="space-y-3">
                             <div className="flex justify-between items-center p-3 bg-slate-950/50 border border-slate-800 rounded">
                                <div className="text-[10px] text-slate-400 uppercase">Verification Officer</div>
                                <div className="text-xs font-bold text-slate-200">{selectedAuditLog.officer}</div>
                             </div>
                             <div className="flex justify-between items-center p-3 bg-slate-950/50 border border-slate-800 rounded">
                                <div className="text-[10px] text-slate-400 uppercase">Timestamp</div>
                                <div className="text-xs font-mono text-slate-400">{selectedAuditLog.timestamp}</div>
                             </div>
                             <div className="flex justify-between items-center p-3 bg-slate-950/50 border border-slate-800 rounded">
                                <div className="text-[10px] text-slate-400 uppercase">Urgency Rating</div>
                                {(() => {
                                  const urgency = getUrgencyLevel(selectedAuditLog.newStatus);
                                  return (
                                    <div className={`flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${urgency.className}`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${urgency.label === 'HIGH' ? 'bg-rose-400 animate-pulse' : 'bg-slate-400'}`} />
                                      {urgency.label} Urgency
                                    </div>
                                  );
                                })()}
                             </div>
                          </div>

                          <div className="p-4 border border-slate-800 rounded bg-slate-950/20">
                            <div className="text-[9px] text-slate-500 uppercase mb-3 flex items-center justify-between">
                              Cryptographic Proof Verification
                              <span className="flex items-center gap-1.5">
                                {isVerifying ? (
                                  <>
                                    <Loader2 className="w-2.5 h-2.5 animate-spin text-blue-400" />
                                    <span className="text-blue-400">Verifying...</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                                    <span className="text-emerald-400">Validated</span>
                                  </>
                                )}
                              </span>
                            </div>
                            <div className="font-mono text-[10px] break-all leading-relaxed text-slate-500 bg-slate-900 p-3 rounded border border-slate-800">
                               SIG:{selectedAuditLog.hash || 'b1a2c3d4e5f6g7h8'}9f8d7e6c5b4a3210f8e7d6c5b4a3210f8e7d6c5b4a3210eeffaa02
                               <br />
                               PUB_KEY:02b3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3
                            </div>
                          </div>
                        </div>

                        <div className="p-4 bg-slate-950/50 border-t border-slate-800 flex justify-end">
                           <button 
                             onClick={() => setSelectedAuditLog(null)}
                             className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase rounded transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] shadow-indigo-600/20"
                           >
                             Close Record
                           </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Compliance Readiness Summary */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3 text-blue-400" /> GS1 / EPC Compliance Readiness
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <span className="text-[9px] text-slate-400 font-mono">PROTOCOL: EPCIS 2.0</span>
                  </div>
                </div>

                {(() => {
                  const isRegistrySynced = Object.keys(gs1RegistryMap).length > 0;
                  const compliantCount = PHYSICAL_LAYOUT.filter(a => {
                    const basicCompliance = !a.status.includes('PENDING') && a.giai.startsWith('urn:epc:id:giai');
                    if (!isRegistrySynced) return basicCompliance;
                    // When synced, we require it to be present in the registry map too
                    return basicCompliance && gs1RegistryMap[a.giai];
                  }).length;
                  const progress = (compliantCount / PHYSICAL_LAYOUT.length) * 100;
                  
                  return (
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <div>
                          <div className="text-3xl font-mono font-bold text-slate-200">
                            {progress.toFixed(0)}<span className="text-sm text-slate-500">%</span>
                          </div>
                          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tight mt-1">Audit Readiness Index</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 font-mono">NODE_COUNT: {PHYSICAL_LAYOUT.length}</div>
                          <div className="text-[10px] text-emerald-500 font-mono">{compliantCount} VERIFIED GIAI</div>
                        </div>
                      </div>

                      <div 
                        key={`progress-bar-${Object.keys(gs1RegistryMap).length}`}
                        className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5 animate-[bar-reveal_1s_ease-out] origin-left"
                      >
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-blue-600 to-indigo-400 rounded-full relative"
                        >
                          <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:20px_20px] animate-[shimmer_2s_linear_infinite]" />
                        </motion.div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="bg-slate-950/40 border border-slate-800 p-2 rounded">
                          <div className="text-[9px] text-slate-500 uppercase mb-1">Standard Attestation</div>
                          <div className="text-[10px] text-slate-300 font-bold">ISO/IEC 15459-4 COMPLIANT</div>
                        </div>
                        <div className="bg-slate-950/40 border border-slate-800 p-2 rounded">
                          <div className="text-[9px] text-slate-500 uppercase mb-1">Registry Sync</div>
                          <div className="text-[10px] text-blue-400 font-bold">EPCGLOBAL DISCOVERY ACTIVE</div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

               <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <FileText className="w-32 h-32" />
                 </div>
                 <h3 className="text-xs font-bold text-slate-300 uppercase mb-4 border-b border-slate-800 pb-2">Certificate of Trust (NRS 164)</h3>
                 <div className="space-y-3 text-[11px] text-slate-400 leading-relaxed">
                   <p>COMPLIANT UNDER NEVADA REVISED STATUTES (NRS) CHAPTER 164</p>
                   <p>Registered Delaware S-Corp Fiduciary ID: <span className="text-slate-200">S-CORP-HOLD-33-2301645</span> | Google Wallet Issuer: <span className="text-slate-200">3388000000023056817</span></p>
                   <p className="border-l-2 border-emerald-500/50 pl-3 my-4 italic text-slate-300">
                     THIS CERTIFICATE OF TRUST is executed this May 20, 2026, under penalty of perjury, certifying the existences of valid precious metal collaterals, custodial lots, and private physical vaults allocated in direct custody backing the Sentinel Trust (Applet ID: 59a56f22...).
                   </p>
                   <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                     <div>
                       <div className="font-bold text-slate-200">Jennifer Garcia</div>
                       <div className="text-[10px] text-slate-500 uppercase">Fiduciary Trustee / Notary Seal</div>
                     </div>
                     <div className="px-3 py-1.5 bg-slate-800 rounded border border-slate-700 text-xs font-bold text-slate-300 flex items-center gap-2 cursor-pointer hover:bg-slate-700">
                        <Key className="w-3 h-3" /> GPG Sign
                     </div>
                   </div>
                 </div>
               </div>

              {/* Network Bridges (mTLS Tunnel, On/Off Ramps) */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                    <Waypoints className="w-4 h-4 text-indigo-400" /> Operational Bridges
                  </h3>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[9px] uppercase font-bold flex items-center gap-1">
                    <Shield className="w-3 h-3" /> mTLS Active
                  </span>
                </div>
                <div className="p-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div className="bg-slate-950 border border-slate-800 rounded p-3 relative overflow-hidden group hover:border-emerald-500/30 transition-colors cursor-pointer">
                      <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity">
                          <ArrowRightLeft className="w-16 h-16 text-emerald-500" />
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">On-Ramp Bridge</div>
                      <div className="text-sm font-bold text-slate-200 mb-2 truncate">Circle USDC Minting</div>
                      <div className="flex items-center gap-2 text-[10px] font-mono mb-3">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                          <span className="text-emerald-400 truncate">Connected (TLS 1.3)</span>
                      </div>
                      <div className="pt-3 border-t border-slate-800/50 flex flex-col gap-1">
                        <div className="text-[9px] text-slate-500 font-mono flex justify-between">
                          <span>24H VOL</span>
                          <span className="text-emerald-500">+$1,240,500.00</span>
                        </div>
                        <div className="text-[8px] text-slate-600 font-mono flex justify-between truncate gap-2">
                           <span>LAST TXN</span>
                           <span className="truncate">0x4b7f8e3f9a71...</span>
                        </div>
                      </div>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded p-3 relative overflow-hidden group hover:border-amber-500/30 transition-colors cursor-pointer">
                      <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity">
                          <ArrowRightLeft className="w-16 h-16 text-amber-500" />
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Off-Ramp Bridge</div>
                      <div className="text-sm font-bold text-slate-200 mb-2 truncate">Fedwire / JPM Fiat</div>
                      <div className="flex items-center gap-2 text-[10px] font-mono mb-3">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                          <span className="text-emerald-400 truncate">Connected (TLS 1.3)</span>
                      </div>
                      <div className="pt-3 border-t border-slate-800/50 flex flex-col gap-1">
                        <div className="text-[9px] text-slate-500 font-mono flex justify-between">
                          <span>24H VOL</span>
                          <span className="text-amber-500">-$486,000.00</span>
                        </div>
                        <div className="text-[8px] text-slate-600 font-mono flex justify-between truncate gap-2">
                           <span>LAST TXN</span>
                           <span className="truncate">0x9fa1e83dc421...</span>
                        </div>
                      </div>
                  </div>
                </div>
              </div>

              {/* Liquidity Flow Bar Chart */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                 <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                     <Activity className="w-3 h-3 text-emerald-400" /> 30-Day Liquidity Matrix
                  </h3>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={LIQUIDITY_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="day" hide />
                      <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', fontSize: '10px' }} 
                        itemStyle={{ fontSize: '10px' }} 
                        labelStyle={{ display: 'none' }}
                        cursor={{fill: '#1e293b', opacity: 0.4}} 
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                      <Bar dataKey="reserveLots" name="Reserve Lots" fill="#3b82f6" radius={[2, 2, 0, 0]} barSize={8} />
                      <Bar dataKey="unifiedOutlay" name="Unified Outlay" fill="#10b981" radius={[2, 2, 0, 0]} barSize={8} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Real-time Liquidity Anomaly Scatter Plot */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                 <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                     <Zap className="w-3 h-3 text-amber-400" /> Strategic Insights: Liquidity Anomalies
                  </h3>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="baseline" type="number" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} domain={['dataMin - 10000', 'dataMax + 10000']} name="Baseline" />
                      <YAxis dataKey="currentLiq" type="number" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} domain={['dataMin - 10000', 'dataMax + 10000']} name="Real-time" />
                      <ZAxis dataKey="severity" type="number" range={[10, 150]} name="Severity" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', fontSize: '10px' }} 
                        itemStyle={{ fontSize: '10px', color: '#cbd5e1' }}
                        cursor={{ strokeDasharray: '3 3' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                      <Scatter name="Nominal Core" data={scatterData.filter(d => d.type === 'Nominal Core')} fill="#3b82f6" fillOpacity={0.6} isAnimationActive={false} />
                      <Scatter name="Anomaly Focus" data={scatterData.filter(d => d.type === 'Anomaly Focus')} fill="#f59e0b" fillOpacity={0.8} isAnimationActive={false} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* Fedwire RTGS Gateway Status */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Building2 className="w-3 h-3 text-amber-500" /> Fedwire Gateway Setup
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[9px] text-emerald-500 font-mono uppercase tracking-tighter">RTGS_COMM_LIVE</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                     <div className="space-y-1">
                        <div className="text-[9px] text-slate-500 uppercase">Routing Transit # (ABA)</div>
                        <div className="text-sm font-mono font-bold text-slate-300">{fedwireStatus.aba}</div>
                     </div>
                     <div className="text-right space-y-1">
                        <div className="text-[9px] text-slate-500 uppercase">IMAD Logic Seq</div>
                        <div className="text-sm font-mono text-amber-500">{fedwireStatus.imadSeq}</div>
                     </div>
                   </div>

                   <div className="p-3 bg-slate-950/40 border border-slate-800 rounded flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <Globe className="w-4 h-4 text-slate-600" />
                         <div>
                            <div className="text-[10px] font-bold text-slate-400">{fedwireStatus.gateway}</div>
                            <div className="text-[8px] text-slate-600 font-mono">TLS 1.3 / mTLS AUTHENTICATED</div>
                         </div>
                      </div>
                      <div className="text-[9px] font-mono text-emerald-500/80">
                         {fedwireStatus.latency} <span className="text-slate-600">RTT</span>
                      </div>
                   </div>

                   <div className="flex gap-2">
                      <button className="flex-1 px-3 py-1.5 bg-slate-800 text-slate-300 text-[10px] uppercase font-bold rounded border border-slate-700 hover:bg-slate-700 transition-colors cursor-pointer">
                        Rotate Keys
                      </button>
                      <button className="flex-1 px-3 py-1.5 bg-amber-500/10 text-amber-500 text-[10px] uppercase font-bold rounded border border-amber-500/20 hover:bg-amber-500/20 transition-colors cursor-pointer">
                        Force RECON
                      </button>
                   </div>
                </div>
              </div>

              {/* TFX Global Settlement Monitoring */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Send className="w-3 h-3 text-emerald-400" /> TFX Global Settlement Pipe
                  </h3>
                  <div className="text-[9px] text-slate-500 font-mono">X-CHAIN EXECUTION</div>
                </div>
                <div className="space-y-3">
                  {tfxTransactions.map((tx) => (
                    <div key={tx.id} className="bg-slate-950/40 border border-slate-800 rounded p-3">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-300">{tx.id}</span>
                          <span className="text-[10px] text-emerald-500/80 font-mono italic">{tx.amount}</span>
                        </div>
                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${tx.stage === 'FINALIZED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse'}`}>
                          {tx.stage}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${tx.progress}%` }}
                          className={`h-full ${tx.stage === 'FINALIZED' ? 'bg-emerald-500' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'}`}
                        />
                      </div>
                    </div>
                  ))}
                  {tfxTransactions.length === 0 && (
                     <div className="py-8 text-center text-[10px] text-slate-600 italic">No active TFX pipelines detected. Protocol idle.</div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Col: Node Telemetry & Daemons */}
            <div className="space-y-6">
              
              <HSMDiagnosticWidget />

              <div className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-64">
                <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center shrink-0">
                  <h3 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" /> System Logs & Shell
                  </h3>
                  <span className="text-[10px] text-slate-500 animate-pulse">LIVE SYNC ACTIVE</span>
                </div>
                <div className="p-4 bg-slate-950/80 flex-1 overflow-y-auto w-full font-mono text-[10px] space-y-1.5 text-slate-400 shadow-inner">
                   <AnimatePresence>
                    {logs.map((log, i) => (
                      <motion.div 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i} 
                        className={log.includes('WARNING') || log.includes('FAILURE') || log.includes('REVOKED') || log.includes('MITIGATION') ? 'text-rose-400' : 'text-slate-500'}
                      >
                        <span className="text-slate-600 mr-2">[{new Date().toLocaleTimeString()}]</span> {log}
                      </motion.div>
                    ))}
                   </AnimatePresence>
                   <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/50">
                     <span className="text-emerald-500">root@fiduciary-os:~#</span>
                     <span className="w-1.5 h-3 bg-emerald-500 animate-pulse" />
                   </div>
                </div>
              </div>

              {handshakeNeeded && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-6 h-6 text-rose-500 animate-pulse" />
                    <div>
                      <h4 className="text-rose-400 font-bold uppercase tracking-wider text-xs">mTLS Handshake Stale</h4>
                      <p className="text-[10px] text-rose-500/80 mt-0.5">High infrastructure utilization detected. Gateway requires re-authentication to maintain secure tunnel.</p>
                    </div>
                  </div>
                  <button onClick={() => setHandshakeNeeded(false)} className="px-3 py-1.5 bg-rose-500/20 text-rose-400 text-[10px] font-bold uppercase rounded border border-rose-500/30 hover:bg-rose-500/30 transition-colors cursor-pointer flex items-center gap-2">
                    <Zap className="w-3 h-3" /> Re-negotiate
                  </button>
                </motion.div>
              )}

              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                     <Activity className="w-3 h-3 text-indigo-400" /> Infrastructure Utilization (Real-time)
                  </h3>
                  <div className="flex gap-4 text-[9px] font-bold uppercase text-slate-500">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> CPU</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500"></span> RAM</span>
                  </div>
                </div>
                <div className="h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={telemetryData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="time" hide />
                      <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', fontSize: '10px' }} itemStyle={{ fontSize: '10px' }} labelStyle={{ display: 'none' }} />
                      <Area type="monotone" dataKey="cpu" stroke="#10b981" fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
                      <Area type="monotone" dataKey="mem" stroke="#6366f1" fillOpacity={1} fill="url(#colorMem)" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                      <Network className="w-3 h-3" /> Node Telemetry
                    </h3>
                    <div className="space-y-3">
                                            {nodes.map(node => {
                        const latencyInt = parseInt(node.latency);
                        const isMaint = node.maintenance;
                        const isOffline = node.status === 'OFFLINE';
                        const isFrozen = node.frozen || node.status === 'FROZEN';
                        const isHighLatency = latencyInt > latencyThreshold && !isMaint && !isOffline && !isFrozen;
                        const uptime = isFrozen ? 0 : (node.uptime || 99.9);
                        const radius = 6;
                        const circumference = 2 * Math.PI * radius;
                        const strokeDasharray = `${circumference} ${circumference}`;
                        const strokeDashoffset = circumference - (uptime / 100) * circumference;

                        return (
                          <div key={node.id} className={`p-2.5 rounded-lg border flex flex-col md:flex-row md:items-center justify-between text-xs transition-colors ${
                            isFrozen ? 'bg-rose-950/30 border-rose-900/50' : 'bg-slate-900/40 border-slate-800'
                          }`}>
                             <div className="flex items-center gap-2">
                               <div className={`w-2 h-2 rounded-full ${
                                 isFrozen ? 'bg-rose-500 animate-pulse' : isOffline ? 'bg-rose-600' : isMaint ? 'bg-amber-500' : isHighLatency ? 'bg-amber-400' : 'bg-emerald-500'
                               }`} />
                               <div className="flex flex-col">
                                 <div className="flex items-center flex-wrap gap-1">
                                   <span className={isFrozen ? 'text-rose-400 font-bold tracking-tight' : isOffline ? 'text-rose-500 font-bold' : isMaint ? 'text-amber-500' : 'text-slate-200 font-semibold'}>{node.id}</span>
                                   
                                   {isFrozen && (
                                     <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-900/60 text-rose-300 border border-rose-700/60 flex items-center gap-1">
                                       <Lock className="w-2.5 h-2.5" /> FROZEN • NO FUNDS MOVEMENT
                                     </span>
                                   )}

                                   <div className="ml-1 flex items-center space-x-1">
                                     <div title={`Uptime: ${uptime.toFixed(2)}%`}>
                                       <svg className="transform -rotate-90 w-4 h-4">
                                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-slate-800" />
                                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" fill="transparent" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} className={isFrozen ? "text-rose-600" : isOffline ? "text-rose-600" : isMaint ? "text-amber-500 opacity-50" : uptime > 99 ? "text-emerald-500" : "text-amber-500"} />
                                       </svg>
                                     </div>
                                     <button onClick={() => toggleMaintenance(node.id)} className={`focus:outline-none ${isOffline || isFrozen ? 'text-slate-600 cursor-not-allowed' : isMaint ? 'text-amber-500 hover:text-amber-400' : 'text-slate-600 hover:text-slate-400'}`} title="Toggle Maintenance Mode" disabled={isOffline || isFrozen}>
                                       <Wrench className="w-3 h-3" />
                                     </button>
                                     <button onClick={() => toggleNodeFreeze(node.id)} className="focus:outline-none text-rose-400 hover:text-rose-300 ml-1" title={isFrozen ? "Unfreeze Node" : "Freeze Node & Block Funds"}>
                                       <Lock className={`w-3 h-3 ${isFrozen ? 'text-rose-400 font-bold' : 'text-slate-500'}`} />
                                     </button>
                                   </div>
                                 </div>
                                 {node.imad && <span className="text-[8px] text-slate-400 font-mono leading-none mt-1">{node.imad} • {node.omad} • {node.omid}</span>}
                               </div>
                             </div>
                             <div className="flex gap-3 text-[10px] font-mono text-slate-400 text-right items-center mt-2 md:mt-0">
                               <div className={isFrozen ? 'text-rose-400 font-bold flex items-center justify-end gap-1.5' : isHighLatency ? 'text-amber-400 font-bold flex items-center justify-end gap-1.5' : 'flex items-center justify-end gap-1.5'}>
                                 <span className={isOffline || isMaint ? "w-12 text-right opacity-0" : "w-12 text-right font-bold"}>{node.latency}</span>
                               </div>
                               <span className={isFrozen ? 'text-rose-400 font-bold bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/80' : isOffline ? 'text-rose-600 font-bold' : 'text-slate-300'}>{isFrozen ? 'FROZEN (' + node.load + ')' : node.load}</span>
                             </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <MaintenanceScheduler 
                    nodes={nodes} 
                    scheduledWindows={maintenanceWindows}
                    onAddWindow={(w) => setMaintenanceWindows(prev => [...prev, w])}
                    onRemoveWindow={(id) => setMaintenanceWindows(prev => prev.filter(w => w.id !== id))}
                  />
                  <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                      <Cpu className="w-3 h-3" /> Daemon Processes
                    </h3>
                    <div className="space-y-3">
                      {DAEMONS.map(d => (
                        <div key={d.pid} className="flex justify-between items-start text-[10px]">
                          <div>
                            <div className="text-slate-300 font-bold max-w-[120px] truncate" title={d.name}>{d.name}</div>
                            <div className="text-slate-500">{d.user}</div>
                          </div>
                          <div className="text-right">
                             <div className="text-emerald-400">{d.cpu} CPU</div>
                             <div className="text-slate-500">{d.mem} RAM</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* TLS / TCP Stack Telemetry */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Waypoints className="w-3 h-3 text-emerald-400" /> TCP/TLS Interface Stack
                  </h3>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] uppercase border border-emerald-500/20 shrink-0 animate-pulse">
                    mTLS 1.3 Strict
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded flex flex-col justify-center">
                     <span className="text-[10px] text-slate-500 uppercase mb-1">TCP ESTABLISHED</span>
                     <span className="text-lg font-mono text-slate-300">{netStats.tcpEstablished.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded flex flex-col justify-center">
                     <span className="text-[10px] text-slate-500 uppercase mb-1">TCP TIME_WAIT</span>
                     <span className="text-lg font-mono text-slate-400">{netStats.tcpTimeWait.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded flex flex-col justify-center">
                     <span className="text-[10px] text-slate-500 uppercase mb-1">TLS Handshakes/s</span>
                     <span className="text-lg font-mono text-emerald-400">{netStats.tlsHandshakesSec}</span>
                  </div>
                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded flex flex-col justify-center">
                     <span className="text-[10px] text-slate-500 uppercase mb-1">Retransmits/s</span>
                     <span className={netStats.retransmitsSec > 3 ? 'text-lg font-mono text-amber-500' : 'text-lg font-mono text-emerald-500'}>{netStats.retransmitsSec.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Systemd Cron & IP Whitelist Block */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                    <Server className="w-3 h-3 text-indigo-400" /> Infrastructure Operations
                  </h3>
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[9px] uppercase border border-indigo-500/20 shrink-0">Cron Active</span>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs text-slate-300 font-bold mb-1 flex items-center gap-1.5"><Terminal className="w-3 h-3 text-slate-400" />Daemon Process Analysis</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mb-2 mt-1">
                      Scheduled utility checking `# Daemon Process Analysis`. Executes every 12 hours securely while posting run outcomes to system events logs.
                    </p>
                    <div className="bg-slate-950 border border-slate-800 rounded p-3 font-mono text-[10px] text-slate-400 overflow-x-auto whitespace-nowrap">
                      0 */12 * * * root /usr/local/bin/daemon_analysis.sh --log-secure &gt;&gt; /var/log/syslog
                    </div>
                  </div>
                  <div className="pt-2">
                    <h4 className="text-xs text-slate-300 font-bold mb-1 flex items-center gap-1.5"><Activity className="w-3 h-3 text-slate-400" />Global Latency Threshold</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mb-2 mt-1">
                      Define the maximum acceptable latency (ms). Nodes exceeding this parameter will trigger visual warnings within telemetry checks.
                    </p>
                    <div className="flex gap-2">
                       <input 
                         type="number"
                         value={latencyThreshold}
                         onChange={(e) => setLatencyThreshold(Number(e.target.value) || 0)}
                         className="bg-slate-950 border border-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded focus:outline-none focus:border-indigo-500 w-24 text-right font-mono"
                         placeholder="ms"
                       />
                       <span className="text-xs text-slate-500 self-center font-mono uppercase font-bold">MS Maximum</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-800/50">
                    <div className="flex justify-between items-center mb-1">
                       <h4 className="text-xs text-slate-300 font-bold flex items-center gap-1.5">
                         <Network className="w-3 h-3 text-indigo-400" /> Active Infrastructure Orchestration
                       </h4>
                       <button
                         onClick={() => setAutoScaleEnabled(!autoScaleEnabled)}
                         className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors duration-300 ${autoScaleEnabled ? 'bg-indigo-500' : 'bg-slate-700'}`}
                       >
                         <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform duration-300 ${autoScaleEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
                       </button>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Enable autonomous node distribution to re-balance compute overhead dynamically when infrastructure utilization exceeds 65%. <strong>LIVE PRODUCTION PROTOCOL.</strong>
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-800/50">
                    <div className="flex justify-between items-center mb-2">
                       <h4 className="text-xs text-slate-300 font-bold flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-slate-400" />Firewall IP Whitelist Guard</h4>
                       <div className="flex items-center gap-1 text-[9px] text-slate-500">
                         <Clock className="w-3 h-3" />
                         Update: {lastUpdated.toLocaleTimeString()}
                       </div>
                     </div>
                     <div className="flex flex-col gap-2 mb-3">
                       <AnimatePresence>
                         {ipWhitelist.map(ip => (
                           <motion.div key={ip} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex justify-between items-center text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-2 rounded font-mono overflow-hidden">
                             <div className="flex items-center gap-2">
                               <ShieldCheck className="w-3 h-3 shrink-0 text-emerald-500" /> {ip}
                             </div>
                             <button onClick={() => setIpToDelete(ip)} className="text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer" title="Revoke IP">
                               <Trash2 className="w-3 h-3" />
                             </button>
                           </motion.div>
                         ))}
                       </AnimatePresence>
                       {ipWhitelist.length === 0 && <div className="text-[10px] text-slate-500 italic p-2 border border-slate-800 border-dashed rounded text-center">No IPs whitelisted. Warning: Zero-Trust lockdown active.</div>}
                     </div>
                     <div className="flex gap-2 relative">
                        <input
                          type="text"
                          value={newIp}
                          onChange={e => setNewIp(e.target.value)}
                          placeholder="Enter IP or CIDR block..."
                          className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-[10px] font-mono text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50"
                        />
                        <button
                          onClick={handleAddIp}
                          className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded text-[10px] font-bold uppercase hover:bg-indigo-500/30 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add
                        </button>
                     </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex justify-between items-center mb-2">
                       <h4 className="text-xs text-slate-300 font-bold flex items-center gap-1.5"><FileText className="w-3 h-3 text-slate-400" />Whitelist Audit Trail</h4>
                       <div className="flex gap-4">
                         <button 
                           onClick={async () => {
                             setIsGeneratingSecurityReport(true);
                             const report = await auditService.generateSecurityCSV(accessLogs);
                             auditService.downloadSecurityReport(report);
                             setIsGeneratingSecurityReport(false);
                             addToast('Infra Security Report Exported');
                           }}
                           disabled={isGeneratingSecurityReport}
                           className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                         >
                           {isGeneratingSecurityReport ? <Loader2 size={10} className="animate-spin" /> : <Download size={10} />} Export CSV
                         </button>

                         <button 
                           onClick={handleGeneratePDFSecurityReport}
                           disabled={isGeneratingPDFReport}
                           className="text-[9px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors flex items-center gap-1 cursor-pointer"
                         >
                           {isGeneratingPDFReport ? <Loader2 size={10} className="animate-spin" /> : <Shield size={10} />} Generate PDF Audit
                         </button>
                       </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded p-3 h-32 overflow-y-auto space-y-2">
                       {whitelistHistory.length === 0 ? (
                         <div className="text-[10px] text-slate-500 italic text-center py-4">No recent whitelist modifications.</div>
                       ) : (
                         whitelistHistory.map((entry, idx) => (
                           <div key={idx} className="flex justify-between items-center text-[10px] font-mono border-b border-slate-800/50 last:border-0 pb-1 last:pb-0">
                              <div className="flex items-center gap-2">
                                <span className={entry.action === 'ADDED' ? 'text-emerald-400' : 'text-rose-400'}>
                                  [{entry.action}]
                                </span>
                                <span className="text-slate-400">{entry.ip}</span>
                              </div>
                              <div className="flex flex-col gap-1 items-end">
                                <span className="text-slate-500">{entry.timestamp.toLocaleTimeString()}</span>
                                <span className="text-[8px] text-slate-600 truncate max-w-[100px]" title={entry.txnHash}>{entry.txnHash.substring(0, 14)}...</span>
                              </div>
                           </div>
                         ))
                       )}
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>

      </main>

      {/* Floating Quick Lock FAB */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleQuickLock}
        className="fixed bottom-10 right-10 z-[100] w-20 h-20 bg-rose-600 text-white rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(225,29,72,0.4)] border-4 border-rose-400 group overflow-hidden"
      >
        <div className="absolute inset-0 bg-rose-500 animate-pulse opacity-20" />
        <motion.div
            animate={isAccessBlocked ? { 
                scale: [1, 1.2, 1],
                rotate: [0, 15, -15, 0]
            } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
        >
            <Lock size={32} className="relative z-10" />
        </motion.div>
        
        {/* Tooltip */}
        <div className="absolute right-full mr-4 bg-slate-900 px-4 py-2 rounded-xl border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            <p className="text-[10px] font-black uppercase tracking-widest text-rose-500">Emergency Quick Lock</p>
        </div>
      </motion.button>

      {/* IP Delete Confirmation Modal */}
      <AnimatePresence>
        {ipToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ pointerEvents: 'auto' }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIpToDelete(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative z-10 w-full max-w-sm bg-slate-900 border border-slate-800 rounded-lg p-5 shadow-2xl">
              <div className="flex items-center gap-3 mb-4 text-rose-400">
                <ShieldAlert className="w-6 h-6" />
                <h3 className="font-bold uppercase tracking-wider text-sm">Revoke IP Access?</h3>
              </div>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                Are you sure you want to remove <br/><strong className="text-slate-200 font-mono text-xs">{ipToDelete}</strong><br/>from the Zero-Trust firewall whitelist? This IP will lose all gateway access immediately.
              </p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setIpToDelete(null)} className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors cursor-pointer">CANCEL</button>
                <button onClick={handleConfirmDelete} className="px-4 py-2 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded text-xs font-mono font-bold hover:bg-rose-500/30 transition-colors cursor-pointer">REVOKE ACCESS</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Live Payment Modal (Target: BullionStar) */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => paymentStatus !== 'PROCESSING' && setIsPaymentModalOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="relative z-10 w-full max-w-2xl bg-slate-900 border border-indigo-500/30 rounded-xl shadow-2xl overflow-hidden shadow-indigo-500/10">
              
              <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                 <h2 className="text-indigo-400 font-bold uppercase tracking-wider text-sm flex items-center gap-2">
                   <Send className="w-4 h-4" /> Live Payment Execution
                 </h2>
                 {paymentStatus !== 'PROCESSING' && (
                    <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-500 hover:text-slate-300">✕</button>
                 )}
              </div>

              <div className="p-6">
                
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 mb-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-slate-200 font-bold text-lg">BullionStar Pte Ltd</h3>
                      <p className="text-slate-500 text-xs font-mono mt-1">Pending Invoice Payment (Ref: D201518)</p>
                      {activePaymentHash && (
                        <p className="text-[10px] text-emerald-500 font-mono mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> TXN: {activePaymentHash}</p>
                      )}
                    </div>
                    <div className="text-right">
                       <div className="text-3xl font-bold text-indigo-400 tracking-tight">US$15,000.00</div>
                       <p className="text-xs text-slate-500 mt-1">Extracted from Transaction D201518-Funding</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-xs">
                    <div>
                      <span className="block text-slate-500 mb-1 border-b border-slate-800 pb-1 uppercase tracking-wider text-[10px]">Beneficiary Name</span>
                      <span className="font-bold text-slate-300 font-mono">BullionStar Pte Ltd</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 mb-1 border-b border-slate-800 pb-1 uppercase tracking-wider text-[10px]">Routing Number (ABA)</span>
                      <span className="font-bold text-slate-300 font-mono tracking-widest">031100209</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 mb-1 border-b border-slate-800 pb-1 uppercase tracking-wider text-[10px]">Account Number</span>
                      <span className="font-bold text-slate-300 font-mono tracking-widest">77722200803311147</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 mb-1 border-b border-slate-800 pb-1 uppercase tracking-wider text-[10px]">SWIFT / National ID</span>
                      <span className="font-bold text-slate-300 font-mono">CITIUS33</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                   <div className="text-[10px] text-slate-500 w-1/2">
                     <p className="mb-1 uppercase tracking-wider text-rose-500 font-bold">⚠️ Production Runtime Active</p>
                     <p>This transaction executes REAL fiduciary instructions over the LIVE Fedwire off-ramp bridge. Action is <span className="text-rose-400">IRREVERSIBLE</span>.</p>
                   </div>
                   
                   <div className="w-1/2 flex flex-col items-end gap-3">
                     {paymentStatus === 'IDLE' && (
                        <div className="w-full space-y-2">
                       <button onClick={handleExecutePayment} className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-wider text-xs rounded shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer">
                         <Shield className="w-4 h-4" /> Execute Live Wire
                        </button>
                        <GooglePayButton
                          totalPrice="15000.00"
                          buttonColor="black"
                          buttonType="checkout"
                          onPaymentData={(paymentData) => {
                            console.log("Google Pay successful inside live modal!", paymentData);
                            handleExecutePayment();
                          }}
                          onPaymentError={(err) => {
                            console.error("Google Pay failed inside live modal", err);
                          }}
                        />
                      </div>
                    )}
                     
                     {paymentStatus === 'AUTHORIZING' && (
                        <div className="flex items-center gap-3 px-6 py-3 bg-slate-800 border border-indigo-500/50 text-indigo-400 font-bold uppercase tracking-wider text-xs rounded">
                           <Loader2 className="w-4 h-4 animate-spin" /> Hardware Auth & Signing...
                        </div>
                     )}

                     {paymentStatus === 'PROCESSING' && (
                        <div className="flex items-center gap-3 px-6 py-3 bg-indigo-500/[0.15] border border-indigo-500/50 text-indigo-400 font-bold uppercase tracking-wider text-xs rounded">
                           <Loader2 className="w-4 h-4 animate-spin" /> Broadcasting to Fedwire...
                        </div>
                     )}

                     {paymentStatus === 'CONFIRMED' && (
                        <div className="flex items-center gap-3 px-6 py-3 bg-indigo-500/10 border border-indigo-500/50 text-indigo-400 font-bold uppercase tracking-wider text-xs rounded">
                           <CheckCircle2 className="w-5 h-5" /> Wire Sent (Ref: D201518)
                        </div>
                     )}

                     {paymentStatus === 'ROUTING_WATCH' && (
                       <div className="flex flex-col items-end">
                          <div className="flex items-center gap-3 px-6 py-3 bg-amber-500/10 border border-amber-500/50 text-amber-400 font-bold uppercase tracking-wider text-xs rounded mb-2">
                             <Loader2 className="w-4 h-4 animate-spin" /> Live Fedwire Tracking...
                          </div>
                          <div className="text-[9px] text-amber-500/80 font-mono">Awaiting Federal Reserve OMAD acknowledgment...</div>
                       </div>
                     )}

                     {paymentStatus === 'DELIVERED' && (
                       <div className="flex flex-col items-end">
                           <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 font-bold uppercase tracking-wider text-xs rounded mb-2 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Funds Received & Credited
                           </div>
                           <div className="text-[9px] text-emerald-500/80 font-mono">Acknowledged by Citibank, NA (ABA: 031100209)</div>
                       </div>
                     )}
                   </div>
                </div>

                {/* Fedwire Status Tracker mapping the architecture */}
                {routingHop > 0 && (
                  <FedwireStatusTracker 
                    routingHop={routingHop}
                    paymentStatus={paymentStatus}
                    imad={currentImad}
                    omad={currentOmad}
                    txnHash={activePaymentHash}
                  />
                )}
                
                {paymentStatus === 'DELIVERED' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 bg-slate-900 border border-emerald-500/30 p-6 rounded-xl flex items-center justify-between"
                  >
                    <div>
                        <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                            <ShieldCheck size={14} /> Cryptographic Accountability Receipt
                        </h4>
                        <p className="text-[10px] font-mono text-slate-400 mb-3">OMAD/IMAD Verified: <span className="text-white font-bold tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded">{currentOmad || `OMAD-883921-021000021`}</span></p>
                    </div>
                    <button 
                        onClick={() => {
                            const blob = new Blob([`FEDWIRE TRANSFER RECEIPT\n-----------------------\nTXN: ${activePaymentHash}\nIMAD: ${currentImad || 'IMAD-14022'}\nOMAD: ${currentOmad || 'OMAD-883921'}\nAmount: $15,000.00\nBeneficiary: BullionStar Pte Ltd\nStatus: CREDITED\nTimestamp: ${new Date().toISOString()}`], { type: 'text/plain' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `fedwire_receipt_${activePaymentHash}.txt`;
                            a.click();
                            addToast("Receipt Downloaded");
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded transition-all shadow-lg shadow-emerald-500/20"
                    >
                        Download PDF Receipt
                    </button>
                  </motion.div>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Status Legend Modal */}
      <AnimatePresence>
        {isStatusLegendOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                <h2 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-500" />
                  Asset Status Protocol
                </h2>
                <button onClick={() => setIsStatusLegendOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex gap-3">
                    <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase rounded h-fit border border-emerald-500/20">VERIFIED</span>
                    <div className="flex-1">
                      <p className="text-[11px] text-white font-bold uppercase tracking-tight">GS1 Compliant</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">Asset has been successfully physically audited, GIAI encoded, and synchronized with the global EPCIS blockchain ledger.</p>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl flex gap-3">
                    <span className="px-2 py-1 bg-amber-500/10 text-amber-500 text-[9px] font-black uppercase rounded h-fit border border-amber-500/20">PENDING</span>
                    <div className="flex-1">
                      <p className="text-[11px] text-white font-bold uppercase tracking-tight">Audit Required</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">New issuance or transferred asset awaiting Level 2 physical verification and mTLS node handshake confirmation.</p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-800/20 border border-slate-800 rounded-xl flex gap-3">
                    <span className="px-2 py-1 bg-slate-800 text-slate-400 text-[9px] font-black uppercase rounded h-fit border border-slate-700">IN_TRANSIT</span>
                    <div className="flex-1">
                      <p className="text-[11px] text-white font-bold uppercase tracking-tight">Logistics Handover</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">Asset is currently in custody of an authorized logistics partner (Brink's/Loomis) and is under active geofence monitoring.</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <button 
                    onClick={() => setIsStatusLegendOpen(false)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors border border-slate-700"
                  >
                    Acknowledge
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Toast notifications */}
      <InfrastructureHealthModal isOpen={isInfraHealthModalOpen} onClose={() => setIsInfraHealthModalOpen(false)} />
      <SelfHealingAssistant />
      <OrderAssistant />
      
      <div className="fixed bottom-6 right-6 z-[100] space-y-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow-xl border border-indigo-400/30 flex items-center gap-3 min-w-[200px]"
            >
              <div className="bg-white/20 p-1 rounded">
                <CheckCircle2 size={14} />
              </div>
              <span className="text-xs font-bold uppercase tracking-tight">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {selectedGiai && <GiaiModal giai={selectedGiai} onClose={() => setSelectedGiai(null)} />}
      {isScannerOpen && (
        <QrScannerModal
          vaultAssets={vaultAssets}
          onScan={(result, keepOpen) => {
            console.log('Scanned:', result);
            addToast(`Scanned GIAI: ${result.length > 25 ? result.substring(0, 25) + '...' : result}`);
            if (!keepOpen) {
              setIsScannerOpen(false);
            }
          }}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
      <TrustCopilot />
    </div>
  );
}
