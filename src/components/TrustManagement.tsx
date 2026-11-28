import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building, ShieldCheck, Wallet, Plus, Copy, ArrowDown, ArrowUp, Link, GitBranch, 
  FileText, Users, Award, Landmark, HelpCircle, Activity, Shield, AlertTriangle, 
  Vote, Key, PenTool, CheckSquare, Search, Download, Calendar, ArrowRight, 
  RefreshCw, BarChart2, Coins, Landmark as BankIcon, MapPin, Scale, FileSignature, 
  Check, Play, HelpCircle as HelpIcon, Fingerprint, Lock, Trash2, PieChart as PieChartIcon
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { calculateUndistributedIncome, IncomeEntry, TrustInfo } from '../utils/trustAccounting';
import { sprint4Api } from '../lib/api';

// --- Types & Interfaces ---
interface Trustee {
  id: string;
  name: string;
  role: 'Primary Trustee' | 'Co-Trustee' | 'Successor Trustee' | 'Trust Protector';
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  email: string;
  votingPower: number; // percentage
}

interface Beneficiary {
  id: string;
  name: string;
  share: number; // percentage of distribution pool
  kycStatus: 'VERIFIED' | 'PENDING' | 'EXPIRED';
  totalDistributed: number;
  lastDistribution: string;
}

interface TrustDocument {
  id: string;
  name: string;
  category: 'Trust Deed' | 'Resolution' | 'Tax Filing' | 'Asset Deed' | 'Minutes';
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  sha256Hash: string;
  status: 'VERIFIED' | 'SUPERSEDED' | 'DRAFT';
  history: Array<{ version: string; date: string; changedBy: string; comment: string }>;
}

interface Proposal {
  id: string;
  title: string;
  description: string;
  category: 'Distribution' | 'Asset Purchase' | 'Trustee Action' | 'Tax Directive';
  initiator: string;
  expiresAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  yayVotes: number;
  nayVotes: number;
  totalRequired: number;
  votedTrustees: string[]; // list of trustee names
}

interface FinancialAsset {
  id: string;
  name: string;
  type: 'Bank Account' | 'Brokerage' | 'Real Estate' | 'Precious Metals' | 'Crypto Wallet' | 'Intellectual Property';
  identifier: string; // e.g. Route/Account, Wallet address, GIAI, IP Patent num
  institution: string;
  valueUsd: number;
  dailyChangePct: number;
  status: 'ACTIVE' | 'RECONCILED' | 'VERIFICATION_PENDING';
}

interface LedgerEntry {
  id: string;
  timestamp: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  hash: string;
}

// Helper to get from local storage
const getLocalStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const item = window.localStorage.getItem(key);
    if (!item || item === 'null' || item === 'undefined') return defaultValue;
    const parsed = JSON.parse(item);
    if (parsed === null && defaultValue !== null) return defaultValue;
    return parsed;
  } catch (error) {
    return defaultValue;
  }
};

// Helper to set to local storage
const setLocalStorage = <T,>(key: string, value: T) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('LocalStorage write failed:', error);
  }
};

const DEFAULT_TRUSTEES: Trustee[] = [
  { id: 'TRST-01', name: 'Sovereign Wealth Partners LLC', role: 'Primary Trustee', status: 'ACTIVE', email: 'fiduciary@sovereignwealth.com', votingPower: 40 },
  { id: 'TRST-02', name: 'Hon. Margaret Vance', role: 'Co-Trustee', status: 'ACTIVE', email: 'margaret.vance@vancelaw.org', votingPower: 30 },
  { id: 'TRST-03', name: 'Jonathan Sterling Vance Jr.', role: 'Successor Trustee', status: 'ACTIVE', email: 'sterling@sterlingvance.com', votingPower: 30 },
  { id: 'TRST-04', name: 'Marcus Aurelius Carter', role: 'Trust Protector', status: 'ACTIVE', email: 'marcus@aureliusprotectors.com', votingPower: 0 }
];

const DEFAULT_BENEFICIARIES: Beneficiary[] = [
  { id: 'BEN-01', name: 'Eleanor Vance Sterling Trust', share: 50, kycStatus: 'VERIFIED', totalDistributed: 1450000, lastDistribution: '2026-05-15' },
  { id: 'BEN-02', name: 'Arthur Sterling Educational Endowment', share: 30, kycStatus: 'VERIFIED', totalDistributed: 820000, lastDistribution: '2026-06-01' },
  { id: 'BEN-03', name: 'Vance Wildlife Sanctuary Foundation', share: 20, kycStatus: 'VERIFIED', totalDistributed: 410000, lastDistribution: '2026-06-18' }
];

const DEFAULT_PROPOSALS: Proposal[] = [
  {
    id: 'PROP-2026-09',
    title: 'Discretionary Distribution: Eleanor Vance Medical Reserve',
    description: 'Request for special discretionary allocation of $125,000 for private critical care and rehabilitation therapy in Geneva.',
    category: 'Distribution',
    initiator: 'Hon. Margaret Vance',
    expiresAt: '2026-07-10',
    status: 'PENDING',
    yayVotes: 40,
    nayVotes: 0,
    totalRequired: 70,
    votedTrustees: ['Sovereign Wealth Partners LLC']
  },
  {
    id: 'PROP-2026-08',
    title: 'Bullion Rebalancing: Acquire 250oz Physical Gold Eagle Coins',
    description: 'Allocation of cash reserves to purchase 250 ounces of physical Gold Eagle coins to depot at GoldRepublic Depository.',
    category: 'Asset Purchase',
    initiator: 'Sovereign Wealth Partners LLC',
    expiresAt: '2026-06-30',
    status: 'APPROVED',
    yayVotes: 70,
    nayVotes: 0,
    totalRequired: 70,
    votedTrustees: ['Sovereign Wealth Partners LLC', 'Hon. Margaret Vance']
  }
];

const DEFAULT_DOCUMENTS: TrustDocument[] = [
  {
    id: 'DOC-001',
    name: 'Vance Family Irrevocable Trust Agreement',
    category: 'Trust Deed',
    version: 'v2.4',
    uploadedBy: 'Vance Law Group',
    uploadedAt: '2024-03-12 11:15',
    sha256Hash: 'a57f893bc49ef8d167990b76541f92cd3108ba3802e864758faef7389ab2f901',
    status: 'VERIFIED',
    history: [
      { version: 'v2.4', date: '2024-03-12', changedBy: 'Vance Law Group', comment: 'Amended to update secondary successors' },
      { version: 'v2.0', date: '2021-08-05', changedBy: 'M. Vance', comment: 'Major restatement of trust parameters' },
      { version: 'v1.0', date: '2018-01-10', changedBy: 'Founder', comment: 'Initial establishment' }
    ]
  },
  {
    id: 'DOC-124',
    name: 'Resolution 2026-04: Authorized Monad Blockchain Wallets',
    category: 'Resolution',
    version: 'v1.0',
    uploadedBy: 'Sovereign Wealth Partners LLC',
    uploadedAt: '2026-04-18 09:30',
    sha256Hash: 'ff619890cb549abf680d604b123381aef12a7a40eeef23bd90ea87e416d8d91c',
    status: 'VERIFIED',
    history: [
      { version: 'v1.0', date: '2026-04-18', changedBy: 'Sovereign Wealth Partners LLC', comment: 'Approved Monad multisig wallets' }
    ]
  }
];

const DEFAULT_ASSETS: FinancialAsset[] = [
  { id: 'AST-BANK-01', name: 'Primary Operating Reserve', type: 'Bank Account', identifier: 'ACH Routing: 021000021 / Account: *****9845', institution: 'JPMorgan Chase Trust', valueUsd: 1850000, dailyChangePct: 0.0, status: 'RECONCILED' },
  { id: 'AST-BROK-01', name: 'Vance Equities Portfolio', type: 'Brokerage', identifier: 'Acct No: SL-89945-BC', institution: 'Charles Schwab Institutional', valueUsd: 14250000, dailyChangePct: 1.2, status: 'RECONCILED' },
  { id: 'AST-PROP-01', name: 'Vance Lake Tahoe Estate', type: 'Real Estate', identifier: 'Parcel: 080-450-12 / 120 Shoreline Dr', institution: 'Fidelity Title (Custody)', valueUsd: 8400000, dailyChangePct: 0.0, status: 'ACTIVE' },
  { id: 'AST-GOLD-01', name: 'Physical Gold Eagle Coins (100oz)', type: 'Precious Metals', identifier: 'urn:epc:id:giai:0860000.AU001 (Custodian Verified)', institution: 'GoldRepublic Depository', valueUsd: 236000, dailyChangePct: -0.4, status: 'RECONCILED' },
  { id: 'AST-SLVR-01', name: 'Physical Silver Bullion (1000oz)', type: 'Precious Metals', identifier: 'urn:epc:id:giai:0860000.AG048 (Depot Active)', institution: 'Reno Depot Node 1', valueUsd: 31500, dailyChangePct: 1.8, status: 'RECONCILED' },
  { id: 'AST-CRYP-01', name: 'Monad Network Safe Multisig', type: 'Crypto Wallet', identifier: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e', institution: 'Monad Protocol (On-chain)', valueUsd: 1250000, dailyChangePct: 5.4, status: 'RECONCILED' },
  { id: 'AST-IP-01', name: 'Industrial Scrap Silver Recycling Patent', type: 'Intellectual Property', identifier: 'USPTO Patent Num: 9,845,123', institution: 'US Patent Office', valueUsd: 3500000, dailyChangePct: 0.0, status: 'ACTIVE' }
];

const DEFAULT_LEDGER: LedgerEntry[] = [
  { id: 'LED-891', timestamp: '2026-06-25 18:30', description: 'Monthly Sovereign Trust Advisory Fee', debitAccount: 'Trust Expenses', creditAccount: 'SW Partners Fiduciary Acct', amount: 15000, hash: '3d9e...' },
  { id: 'LED-892', timestamp: '2026-06-26 10:45', description: 'Intellectual Property License Royalty Influx', debitAccount: 'Primary Operating Reserve', creditAccount: 'IP Royalties Income', amount: 84500, hash: 'a12f...' }
];

// --- Components ---
const BeneficiaryDistributionChart: React.FC<{ data: Beneficiary[] }> = ({ data }) => {
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  
  if (!data || data.length === 0) return null;

  const chartData = data.map(b => ({
    name: b.name || 'Unknown',
    value: b.share || 0
  }));

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '10px' }}
            itemStyle={{ color: '#fff' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            formatter={(value) => <span className="text-[10px] text-slate-400 font-mono">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function TrustManagement() {
  // --- Core States ---
  const [activeSubTab, setActiveSubTab] = useState<'GOVERNANCE' | 'ASSETS' | 'WORKFLOWS' | 'DOCUMENTS'>('GOVERNANCE');
  const [backendTrusts, setBackendTrusts] = useState<any[]>([]);

  useEffect(() => {
    fetchTrusts();
  }, []);

  const fetchTrusts = async () => {
    try {
      const data = await sprint4Api.getTrusts();
      setBackendTrusts(data);
    } catch (error) {
      console.error('Failed to fetch trusts:', error);
    }
  };
  
  // Environment Mode State - Defaults to TRUE (Live Mode) for the user
  const [isLiveMode, setIsLiveMode] = useState<boolean>(true);

  // 1. Trustees & Beneficiaries State
  const [trustees, setTrustees] = useState<Trustee[]>(() => {
    const liveDefault: Trustee[] = [
      { id: 'TRST-01', name: 'Jennifer Garcia', role: 'Primary Trustee', status: 'ACTIVE', email: 'jenn38163@gmail.com', votingPower: 100 }
    ];
    return getLocalStorage<Trustee[]>('trust_management_trustees_v1', liveDefault);
  });
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(() => {
    return getLocalStorage<Beneficiary[]>('trust_management_beneficiaries_v1', []);
  });

  // Add trustees & beneficiaries modal state
  const [showAddTrusteeModal, setShowAddTrusteeModal] = useState(false);
  const [newTrusteeName, setNewTrusteeName] = useState('');
  const [newTrusteeRole, setNewTrusteeRole] = useState<Trustee['role']>('Co-Trustee');
  const [newTrusteeEmail, setNewTrusteeEmail] = useState('');
  const [newTrusteeVoting, setNewTrusteeVoting] = useState(20);

  // Beneficiary modal states
  const [showAddBeneficiaryModal, setShowAddBeneficiaryModal] = useState(false);
  const [newBeneName, setNewBeneName] = useState('');
  const [newBeneShare, setNewBeneShare] = useState(30);
  const [newBeneKyc, setNewBeneKyc] = useState<'VERIFIED' | 'PENDING'>('VERIFIED');

  // Asset modal states
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState<FinancialAsset['type']>('Bank Account');
  const [newAssetIdent, setNewAssetIdent] = useState('');
  const [newAssetInst, setNewAssetInst] = useState('');
  const [newAssetVal, setNewAssetVal] = useState(100000);

  // 2. Voting / Proposals State
  const [proposals, setProposals] = useState<Proposal[]>(() => {
    return getLocalStorage<Proposal[]>('trust_management_proposals_v1', []);
  });

  const [showNewProposalModal, setShowNewProposalModal] = useState(false);
  const [newPropTitle, setNewPropTitle] = useState('');
  const [newPropDesc, setNewPropDesc] = useState('');
  const [newPropCat, setNewPropCat] = useState<Proposal['category']>('Distribution');

  // 3. Document Repository State
  const [documents, setDocuments] = useState<TrustDocument[]>(() => {
    return getLocalStorage<TrustDocument[]>('trust_management_documents_v1', []);
  });

  const [selectedDocId, setSelectedDocId] = useState<string>('DOC-001');
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCat, setNewDocCat] = useState<TrustDocument['category']>('Resolution');
  
  // Interactive Signpad state
  const [signatureName, setSignatureName] = useState('');
  const [signatureHash, setSignatureHash] = useState('');
  const [isSigning, setIsSigning] = useState(false);
  const [signatureSuccess, setSignatureSuccess] = useState(false);

  // 4. Asset Registry State
  const [assets, setAssets] = useState<FinancialAsset[]>(() => {
    return getLocalStorage<FinancialAsset[]>('trust_management_assets_v1', []);
  });

  // 5. Payflow Simulator State
  const [simulatedIncome, setSimulatedIncome] = useState<number>(100000);
  const [taxBracketPct, setTaxBracketPct] = useState<number>(37); // Standard Trust Tax bracket max is 37%
  const [operatingBudgetPct, setOperatingBudgetPct] = useState<number>(5);
  const [investmentPct, setInvestmentPct] = useState<number>(40);
  const [beneficiaryPct, setBeneficiaryPct] = useState<number>(18); // calculated balance
  const [reconciliationLog, setReconciliationLog] = useState<LedgerEntry[]>(() => {
    return getLocalStorage<LedgerEntry[]>('trust_management_reconciliation_v1', []);
  });

  // Mandatory Income Payout Calculator State
  const [incomeEntries, setIncomeEntries] = useState<IncomeEntry[]>([
    { amount: 50000, date: '2026-01-15', isAccrued: false, addedToPrincipalByTerms: false },
    { amount: 25000, date: '2026-03-20', isAccrued: true, addedToPrincipalByTerms: false },
    { amount: 15000, date: '2026-05-10', isAccrued: false, addedToPrincipalByTerms: true },
    { amount: 30000, date: '2026-06-05', isAccrued: false, addedToPrincipalByTerms: false },
  ]);
  const [endDate, setEndDate] = useState<string>('2026-06-30');
  const [trustInfo, setTrustInfo] = useState<TrustInfo>({
    isRevocablePortionGreaterThan5Percent: true,
    revocablePortionRatio: 0.1,
  });

  const incomePayoutCalculation = calculateUndistributedIncome(incomeEntries, endDate, trustInfo);

  // Persistence Effects
  useEffect(() => {
    setLocalStorage('trust_management_is_live_mode_v1', isLiveMode);
  }, [isLiveMode]);

  useEffect(() => {
    setLocalStorage('trust_management_trustees_v1', trustees);
  }, [trustees]);

  useEffect(() => {
    setLocalStorage('trust_management_beneficiaries_v1', beneficiaries);
  }, [beneficiaries]);

  useEffect(() => {
    setLocalStorage('trust_management_proposals_v1', proposals);
  }, [proposals]);

  useEffect(() => {
    setLocalStorage('trust_management_documents_v1', documents);
  }, [documents]);

  useEffect(() => {
    setLocalStorage('trust_management_assets_v1', assets);
  }, [assets]);

  useEffect(() => {
    setLocalStorage('trust_management_reconciliation_v1', reconciliationLog);
  }, [reconciliationLog]);

  // Payflow Simulation Results calculation
  const calculatedTaxReserve = Math.round((simulatedIncome * taxBracketPct) / 100);
  const calculatedOperating = Math.round((simulatedIncome * operatingBudgetPct) / 100);
  const calculatedInvestment = Math.round((simulatedIncome * investmentPct) / 100);
  const calculatedDistribution = Math.round(simulatedIncome - calculatedTaxReserve - calculatedOperating - calculatedInvestment);
  const distributionPercentage = Math.round((calculatedDistribution / simulatedIncome) * 100);

  // 6. Interactive Payment Request Pipeline State
  const [payRequestTarget, setPayRequestTarget] = useState(() => {
    const firstBene = getLocalStorage<Beneficiary[]>('trust_management_beneficiaries_v1', [])[0];
    return firstBene ? firstBene.name : '';
  });
  const [payRequestAmount, setPayRequestAmount] = useState<number>(125000);
  const [payRequestType, setPayRequestType] = useState<'ACH' | 'Wire' | 'Check' | 'Crypto Monad' | 'Stablecoin (USDC)'>('Wire');
  const [pipelineStep, setPipelineStep] = useState<number>(0); // 0=idle, 1=risk, 2=trustee, 3=compliance, 4=execution, 5=ledgered
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [pipelineProcessing, setPipelineProcessing] = useState(false);
  const [riskCheckPass, setRiskCheckPass] = useState<boolean | null>(null);
  const [complianceReviewPass, setComplianceReviewPass] = useState<boolean | null>(null);
  const [wireControlRef, setWireControlRef] = useState('');

  // Total Trust net worth
  const totalNetWorth = assets.reduce((sum, item) => sum + item.valueUsd, 0);

  // Trust Health Score Calculation
  const calculateTrustHealth = () => {
    let score = 70; // Baseline
    try {
      if (trustees && trustees.length >= 3) score += 10;
      if (beneficiaries && beneficiaries.every(b => b.kycStatus === 'VERIFIED')) score += 10;
      if (assets && assets.length > 5) score += 5;
      if (documents && documents.some(d => d.category === 'Trust Deed' && d.status === 'VERIFIED')) score += 5;
    } catch (e) {
      console.warn("Health score calculation error", e);
    }
    return Math.min(100, score);
  };
  const healthScore = calculateTrustHealth();

  // --- Handlers ---
  const handleInitializeLiveMode = () => {
    setIsLiveMode(true);
    setTrustees([
      { id: 'TRST-01', name: 'Jennifer Garcia', role: 'Primary Trustee', status: 'ACTIVE', email: 'jenn38163@gmail.com', votingPower: 100 }
    ]);
    setBeneficiaries([]);
    setProposals([]);
    setDocuments([]);
    setAssets([]);
    setReconciliationLog([]);
    setPayRequestTarget('');
    setSignatureName('');
  };

  const handleRestoreDemoData = () => {
    setIsLiveMode(false);
    setTrustees(DEFAULT_TRUSTEES);
    setBeneficiaries(DEFAULT_BENEFICIARIES);
    setProposals(DEFAULT_PROPOSALS);
    setDocuments(DEFAULT_DOCUMENTS);
    setAssets(DEFAULT_ASSETS);
    setReconciliationLog(DEFAULT_LEDGER);
    if (DEFAULT_BENEFICIARIES.length > 0) {
      setPayRequestTarget(DEFAULT_BENEFICIARIES[0].name);
    }
  };

  const handleDeleteTrustee = (id: string) => {
    setTrustees(prev => prev.filter(t => t.id !== id));
  };

  const handleAddBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBeneName) return;
    const item: Beneficiary = {
      id: `BEN-0${beneficiaries.length + 1}`,
      name: newBeneName,
      share: Number(newBeneShare),
      kycStatus: newBeneKyc,
      totalDistributed: 0,
      lastDistribution: 'Never'
    };
    setBeneficiaries([...beneficiaries, item]);
    setShowAddBeneficiaryModal(false);
    setNewBeneName('');
    if (!payRequestTarget) {
      setPayRequestTarget(item.name);
    }
  };

  const handleDeleteBeneficiary = (id: string) => {
    setBeneficiaries(prev => {
      const filtered = prev.filter(b => b.id !== id);
      if (filtered.length > 0) {
        setPayRequestTarget(filtered[0].name);
      } else {
        setPayRequestTarget('');
      }
      return filtered;
    });
  };

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName || !newAssetInst) return;
    const item: FinancialAsset = {
      id: `AST-${newAssetType.slice(0, 4).toUpperCase()}-${assets.length + 1}`,
      name: newAssetName,
      type: newAssetType,
      identifier: newAssetIdent,
      institution: newAssetInst,
      valueUsd: Number(newAssetVal),
      dailyChangePct: 0,
      status: 'RECONCILED'
    };
    setAssets([...assets, item]);
    setShowAddAssetModal(false);
    setNewAssetName('');
    setNewAssetIdent('');
    setNewAssetInst('');
    setNewAssetVal(100000);
  };

  const handleDeleteAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const handleAddTrustee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrusteeName || !newTrusteeEmail) return;
    const item: Trustee = {
      id: `TRST-0${trustees.length + 1}`,
      name: newTrusteeName,
      role: newTrusteeRole,
      status: 'ACTIVE',
      email: newTrusteeEmail,
      votingPower: Number(newTrusteeVoting)
    };
    setTrustees([...trustees, item]);
    setShowAddTrusteeModal(false);
    setNewTrusteeName('');
    setNewTrusteeEmail('');
  };

  const handleAddProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropTitle || !newPropDesc) return;
    const item: Proposal = {
      id: `PROP-2026-0${proposals.length + 10}`,
      title: newPropTitle,
      description: newPropDesc,
      category: newPropCat,
      initiator: 'Sovereign Wealth Partners LLC',
      expiresAt: '2026-07-20',
      status: 'PENDING',
      yayVotes: 40, // automatic yes from initiator
      nayVotes: 0,
      totalRequired: 70,
      votedTrustees: ['Sovereign Wealth Partners LLC']
    };
    setProposals([item, ...proposals]);
    setShowNewProposalModal(false);
    setNewPropTitle('');
    setNewPropDesc('');
  };

  const handleVote = (propId: string, type: 'YAY' | 'NAY', voterName: string) => {
    setProposals(prev => prev.map(p => {
      if (p.id === propId) {
        if (p.votedTrustees.includes(voterName)) return p;
        const voterPower = trustees.find(t => t.name === voterName)?.votingPower || 10;
        const newYay = type === 'YAY' ? p.yayVotes + voterPower : p.yayVotes;
        const newNay = type === 'NAY' ? p.nayVotes + voterPower : p.nayVotes;
        const hasPassed = newYay >= p.totalRequired;
        return {
          ...p,
          yayVotes: newYay,
          nayVotes: newNay,
          status: hasPassed ? 'APPROVED' : p.status,
          votedTrustees: [...p.votedTrustees, voterName]
        };
      }
      return p;
    }));
  };

  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;
    const newDocId = `DOC-${Math.floor(100 + Math.random() * 900)}`;
    const randomHash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newDoc: TrustDocument = {
      id: newDocId,
      name: newDocName,
      category: newDocCat,
      version: 'v1.0',
      uploadedBy: 'Sovereign Wealth Partners LLC',
      uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      sha256Hash: randomHash,
      status: 'VERIFIED',
      history: [{ version: 'v1.0', date: new Date().toISOString().substring(0, 10), changedBy: 'Sovereign Wealth Partners LLC', comment: 'Initial Upload via Secure Portal' }]
    };
    setDocuments([...documents, newDoc]);
    setSelectedDocId(newDocId);
    setShowAddDocModal(false);
    setNewDocName('');
  };

  const handleDigitalSign = () => {
    if (!signatureName) return;
    setIsSigning(true);
    setSignatureSuccess(false);
    setTimeout(() => {
      const generatedHash = 'SIG-SH256-' + Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
      setSignatureHash(generatedHash);
      setIsSigning(false);
      setSignatureSuccess(true);
      
      // Post signature notification to event logs
      const updatedDocs = documents.map(doc => {
        if (doc.id === selectedDocId) {
          return {
            ...doc,
            history: [
              ...doc.history,
              { 
                version: doc.version, 
                date: new Date().toISOString().substring(0, 10), 
                changedBy: signatureName, 
                comment: `Digitally approved & signed. Certificate Hash: ${generatedHash.substring(0,18)}...` 
              }
            ]
          };
        }
        return doc;
      });
      setDocuments(updatedDocs);
    }, 1200);
  };

  // Interactive Payment / Payout request simulation steps
  const runRiskCheck = () => {
    setPipelineProcessing(true);
    setPipelineLogs(prev => [...prev, `[INIT] Initiating Risk Assessment on distribution request to beneficiary: ${payRequestTarget}.`]);
    setPipelineLogs(prev => [...prev, `[AML-SCAN] Cross-referencing against FinCEN Sanction Watchlists & OFAC Specially Designated Nationals (SDN) Database...`]);
    
    setTimeout(() => {
      const passesRisk = Math.random() > 0.1; // 90% pass chance
      setRiskCheckPass(passesRisk);
      if (passesRisk) {
        setPipelineLogs(prev => [...prev, `[AML-PASS] OFAC Screening complete. No matches found for "${payRequestTarget}". Security Clearance level A1.`]);
        setPipelineLogs(prev => [...prev, `[VELOCITY] Velocity check passed. Request amount $${payRequestAmount.toLocaleString()} is within standard quarterly fiduciary boundaries.`]);
        setPipelineStep(2);
      } else {
        setPipelineLogs(prev => [...prev, `[ALERT-FAIL] OFAC screening triggered matching candidate tag "VANCE CO. OFAC-98". Discretionary stop enforced.`]);
      }
      setPipelineProcessing(false);
    }, 1500);
  };

  const runTrusteeApproval = () => {
    setPipelineProcessing(true);
    setPipelineLogs(prev => [...prev, `[APPROVAL-ORCHESTRATOR] Polling Trust Governance Guard for affirmative quorum signatures.`]);
    setPipelineLogs(prev => [...prev, `[VOTE-VERIFY] Trust Deed requires >=70% affirmative voting power for discretionary payouts of this caliber.`]);
    
    setTimeout(() => {
      // simulate affirmative votes
      setPipelineLogs(prev => [...prev, `[TRUSTEE-SIGNED] Signed by SW Partners Fiduciary LLC (40% power).`]);
      setPipelineLogs(prev => [...prev, `[TRUSTEE-SIGNED] Signed by Hon. Margaret Vance (30% power).`]);
      setPipelineLogs(prev => [...prev, `[QUORUM-REACHED] Trust quorum verified at 70% affirmative power. Resolution authorized.`]);
      setPipelineStep(3);
      setPipelineProcessing(false);
    }, 1500);
  };

  const runComplianceReview = () => {
    setPipelineProcessing(true);
    setPipelineLogs(prev => [...prev, `[COMPLIANCE] Analyzing tax reserving constraints & IRS Trust accounting rules (IRC §641-685).`]);
    setPipelineLogs(prev => [...prev, `[COMPLIANCE] Tax withholdings calculation: estimated distributable net income (DNI) holdback at ${(taxBracketPct/2).toFixed(1)}% is $${Math.round((payRequestAmount * (taxBracketPct/2))/100).toLocaleString()}.`]);
    
    setTimeout(() => {
      setComplianceReviewPass(true);
      setPipelineLogs(prev => [...prev, `[COMPLIANCE-PASS] IRS Form 1041 / Schedule K-1 allocation templates auto-generated. Payment compliance certified.`]);
      setPipelineStep(4);
      setPipelineProcessing(false);
    }, 1500);
  };

  const runPaymentExecution = () => {
    setPipelineProcessing(true);
    setPipelineLogs(prev => [...prev, `[RAILS] Directing Fiduciary Outflow to JPMorgan Chase Trust Settlement Gateway...`]);
    setPipelineLogs(prev => [...prev, `[RAILS-CONNECT] Establishing secure mutual TLS (mTLS) handshakes over Fedwire API node...`]);
    
    setTimeout(() => {
      const generatedRef = 'FEDWIRE-TX-' + Math.floor(10000000 + Math.random() * 90000000);
      setWireControlRef(generatedRef);
      setPipelineLogs(prev => [...prev, `[RAILS-EXECUTED] Fedwire transaction committed successfully! Bank Ref ID: ${generatedRef}.`]);
      setPipelineLogs(prev => [...prev, `[OUTFLOW] Fiduciary assets of $${payRequestAmount.toLocaleString()} debited from JPMorgan Operating Account.`]);
      setPipelineStep(5);
      setPipelineProcessing(false);
    }, 2000);
  };

  const finalizeLedgerAndAudit = () => {
    setPipelineProcessing(true);
    setPipelineLogs(prev => [...prev, `[LEDGER-SYNC] Transmitting double-entry accounting journals to sovereign trust general ledger.`]);
    
    setTimeout(() => {
      const newLedgerHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const newLog: LedgerEntry = {
        id: `LED-${Math.floor(900 + Math.random() * 100)}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        description: `Discretionary Distribution to Beneficiary: ${payRequestTarget}`,
        debitAccount: 'Beneficiary Distributions Expense',
        creditAccount: 'Primary Operating Reserve (Chase)',
        amount: payRequestAmount,
        hash: newLedgerHash
      };
      setReconciliationLog([newLog, ...reconciliationLog]);
      
      // Update beneficiary distribution logs
      setBeneficiaries(prev => prev.map(b => {
        if (b.name.includes(payRequestTarget) || (payRequestTarget === 'Eleanor Vance' && b.id === 'BEN-01')) {
          return {
            ...b,
            totalDistributed: b.totalDistributed + payRequestAmount,
            lastDistribution: new Date().toISOString().substring(0, 10)
          };
        }
        return b;
      }));

      // Deduct from Chase bank account in asset registry
      setAssets(prev => prev.map(asset => {
        if (asset.id === 'AST-BANK-01') {
          return { ...asset, valueUsd: asset.valueUsd - payRequestAmount };
        }
        return asset;
      }));

      setPipelineLogs(prev => [...prev, `[SUCCESS] Immutable audit record finalized. Cryptographic receipt hash: ${newLedgerHash}. Payout pipeline complete.`]);
      setPipelineStep(6);
      setPipelineProcessing(false);
    }, 1500);
  };

  const resetPipeline = () => {
    setPipelineStep(0);
    setPipelineLogs([]);
    setRiskCheckPass(null);
    setComplianceReviewPass(null);
    setWireControlRef('');
  };

  // Commit Fiduciary Payflow to ledger
  const commitFiduciaryPayflow = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const flowId = Math.floor(100 + Math.random() * 900);
    
    const entries: LedgerEntry[] = [
      { id: `LED-FL-${flowId}A`, timestamp, description: `Active Inflow Fiduciary Allocation`, debitAccount: 'Primary Operating Reserve', creditAccount: 'Unallocated Trust Inflow', amount: simulatedIncome, hash: '0x3a4b...' },
      { id: `LED-FL-${flowId}B`, timestamp, description: `Reserve Tax Accrual (${taxBracketPct}%)`, debitAccount: 'Tax Reserve Expense', creditAccount: 'IRS Tax Withholding Account', amount: calculatedTaxReserve, hash: '0x94ef...' },
      { id: `LED-FL-${flowId}C`, timestamp, description: `Operating Budget Allocation (${operatingBudgetPct}%)`, debitAccount: 'Trust Operations Expense', creditAccount: 'Fiduciary Operating Reserves', amount: calculatedOperating, hash: '0x88ad...' },
      { id: `LED-FL-${flowId}D`, timestamp, description: `Investment Trust Reserve (${investmentPct}%)`, debitAccount: 'Brokerage Cash Balance', creditAccount: 'Fiduciary Investment Allocation', amount: calculatedInvestment, hash: '0x71fd...' },
      { id: `LED-FL-${flowId}E`, timestamp, description: `Fiduciary Beneficiary Pool Reserve (${distributionPercentage}%)`, debitAccount: 'Distributable Net Income Pool', creditAccount: 'Beneficiary Reserve Pool Account', amount: calculatedDistribution, hash: '0xbc11...' },
    ];

    setReconciliationLog(prev => [...entries, ...prev]);
    
    // Add amount to primary operating bank account
    setAssets(prev => prev.map(asset => {
      if (asset.id === 'AST-BANK-01') {
        return { ...asset, valueUsd: asset.valueUsd + calculatedDistribution };
      }
      if (asset.id === 'AST-BROK-01') {
        return { ...asset, valueUsd: asset.valueUsd + calculatedInvestment };
      }
      return asset;
    }));

    alert(`Fiduciary cash distribution of $${simulatedIncome.toLocaleString()} completed. Net operating balance and brokerage reserves adjusted accordingly!`);
  };

  return (
    <div className="space-y-6 pb-16 bg-slate-950 text-slate-100 p-6 min-h-screen">
      
      {/* 1. Header and Vital Indicators */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
              <Scale size={24} />
            </span>
            <div>
              <h1 className="text-2xl font-black text-white tracking-wider uppercase italic">Sovereign Trust OS</h1>
              <p className="text-xs text-slate-400 font-mono">
                {isLiveMode ? 'Trustee: You (Primary Trustee) | SEC No: Live Sandbox Active' : 'Trustee: Sovereign Wealth Partners LLC | SEC No: F-8994512'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Integrity Score</span>
            <div className="flex items-center gap-2">
              <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    healthScore > 85 ? 'bg-emerald-500' : healthScore > 70 ? 'bg-indigo-500' : 'bg-amber-500'
                  }`} 
                  style={{ width: `${healthScore}%` }} 
                />
              </div>
              <span className={`text-xs font-black font-mono ${
                healthScore > 85 ? 'text-emerald-400' : healthScore > 70 ? 'text-indigo-400' : 'text-amber-400'
              }`}>{healthScore}%</span>
            </div>
          </div>
          
          <div className="h-10 w-[1px] bg-slate-800 hidden lg:block" />

          {/* Vital Quick Numbers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full lg:w-auto">
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
              <p className="text-[10px] text-slate-500 font-mono uppercase">Trust Net Worth</p>
              <p className="text-lg font-bold text-emerald-400">${(totalNetWorth / 1000000).toFixed(2)}M</p>
            </div>
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
              <p className="text-[10px] text-slate-500 font-mono uppercase">Managed Series</p>
              <p className="text-lg font-bold text-white">User Configured</p>
            </div>
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
              <p className="text-[10px] text-slate-500 font-mono uppercase">Tax reserves</p>
              <p className="text-lg font-bold text-amber-500">${calculatedTaxReserve.toLocaleString()}</p>
            </div>
            <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
              <p className="text-[10px] text-slate-500 font-mono uppercase">Jurisdiction</p>
              <p className="text-lg font-bold text-indigo-400">Nevada, US</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sub-Tabs Bar */}
      <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1 max-w-lg">
        <button
          onClick={() => setActiveSubTab('GOVERNANCE')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeSubTab === 'GOVERNANCE' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
        >
          <Users size={14} /> Governance
        </button>
        <button
          onClick={() => setActiveSubTab('ASSETS')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeSubTab === 'ASSETS' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
        >
          <Landmark size={14} /> Asset Register
        </button>
        <button
          onClick={() => setActiveSubTab('WORKFLOWS')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeSubTab === 'WORKFLOWS' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
        >
          <Activity size={14} /> Payflow Engine
        </button>
        <button
          onClick={() => setActiveSubTab('DOCUMENTS')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${activeSubTab === 'DOCUMENTS' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
        >
          <FileText size={14} /> Documents
        </button>
      </div>

      {/* 3. Panel Area rendering based on sub-tab */}
      <AnimatePresence mode="wait">
        
        {/* ==================== SUB-TAB 1: GOVERNANCE ==================== */}
        {activeSubTab === 'GOVERNANCE' && (
          <motion.div
            key="governance_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Trustees & Protectors */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                    <ShieldCheck className="text-indigo-400" size={18} /> Trustee & Successor Governance Board
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Authorized signatories, successors, and trust protectors.</p>
                </div>
                <button 
                  onClick={() => setShowAddTrusteeModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 border border-indigo-500/20"
                >
                  <Plus size={14} /> Add Trustee
                </button>
              </div>

              {/* Trustees Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase">
                      <th className="pb-3 font-semibold">Fiduciary Entity</th>
                      <th className="pb-3 font-semibold">Role</th>
                      <th className="pb-3 font-semibold">Voting Power</th>
                      <th className="pb-3 font-semibold text-center">Status</th>
                      <th className="pb-3 font-semibold text-right">Certificate ID</th>
                      <th className="pb-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {trustees.map(t => (
                      <tr key={t.id} className="hover:bg-slate-800/30">
                        <td className="py-4">
                          <p className="font-bold text-white text-sm">{t.name}</p>
                          <p className="text-[10px] text-slate-500">{t.email}</p>
                        </td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-black ${
                            t.role === 'Primary Trustee' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            t.role === 'Trust Protector' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                            'bg-slate-800 text-slate-300'
                          }`}>
                            {t.role}
                          </span>
                        </td>
                        <td className="py-4 font-bold text-slate-200">
                          {t.votingPower > 0 ? `${t.votingPower}%` : 'Veto / Protective Only'}
                        </td>
                        <td className="py-4 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-[9px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {t.status}
                          </span>
                        </td>
                        <td className="py-4 text-right text-slate-500 font-mono text-[10px]">
                          C-SW-{t.id.slice(-2)}9X88
                        </td>
                        <td className="py-4 text-center">
                          <button
                            disabled={trustees.length <= 1}
                            onClick={() => handleDeleteTrustee(t.id)}
                            className="p-1 px-2 bg-slate-950 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded text-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            title="Remove Trustee"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add Trustee Modal Overlay */}
              {showAddTrusteeModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
                    <h4 className="text-md font-black text-white uppercase tracking-wider italic">Add Fiduciary Trustee or Successor</h4>
                    <form onSubmit={handleAddTrustee} className="space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Entity / Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Sterling Trust Company LLC"
                          value={newTrusteeName} 
                          onChange={e => setNewTrusteeName(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Fiduciary Role</label>
                          <select 
                            value={newTrusteeRole} 
                            onChange={e => setNewTrusteeRole(e.target.value as Trustee['role'])} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          >
                            <option value="Co-Trustee">Co-Trustee</option>
                            <option value="Successor Trustee">Successor Trustee</option>
                            <option value="Trust Protector">Trust Protector</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Voting Power (%)</label>
                          <input 
                            type="number" 
                            required 
                            min="0" 
                            max="100"
                            value={newTrusteeVoting} 
                            onChange={e => setNewTrusteeVoting(Number(e.target.value))} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Fiduciary Email</label>
                        <input 
                          type="email" 
                          required
                          placeholder="legal@sterlingtrust.com"
                          value={newTrusteeEmail} 
                          onChange={e => setNewTrusteeEmail(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="flex gap-2 pt-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowAddTrusteeModal(false)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Submit Entity
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Beneficiary Registry */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                    <Users className="text-indigo-400" size={18} /> Beneficiary Registry
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Designated distribution shares & status.</p>
                </div>
                <button 
                  onClick={() => setShowAddBeneficiaryModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 border border-indigo-500/20"
                >
                  <Plus size={12} /> Add
                </button>
              </div>

              {beneficiaries.length > 0 && (
                <div className="bg-slate-950/50 rounded-xl border border-slate-800/50 p-2">
                  <BeneficiaryDistributionChart data={beneficiaries} />
                </div>
              )}

              <div className="space-y-4">
                {beneficiaries.map(b => (
                  <div key={b.id} className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white text-xs">{b.name}</h4>
                        <p className="text-[10px] text-slate-500 font-mono">ID: {b.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                          b.kycStatus === 'VERIFIED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          KYC: {b.kycStatus}
                        </span>
                        <button
                          onClick={() => handleDeleteBeneficiary(b.id)}
                          className="p-1 bg-slate-900 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded text-rose-400 hover:text-rose-300 transition-all"
                          title="Remove Beneficiary"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Distribution Pool Share</span>
                        <span className="font-bold text-indigo-400">{b.share}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${b.share}%` }} />
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono pt-1 text-slate-500">
                      <span>Total Payouts: <span className="text-slate-300 font-bold">${b.totalDistributed.toLocaleString()}</span></span>
                      <span>Last: {b.lastDistribution}</span>
                    </div>
                  </div>
                ))}
                {beneficiaries.length === 0 && (
                  <div className="p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl">
                    No registered beneficiaries. Click Add to create one.
                  </div>
                )}
              </div>

              {/* Add Beneficiary Modal Overlay */}
              {showAddBeneficiaryModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
                    <h4 className="text-md font-black text-white uppercase tracking-wider italic">Add Fiduciary Beneficiary</h4>
                    <form onSubmit={handleAddBeneficiary} className="space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Beneficiary Legal Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Arthur Sterling Educational Endowment"
                          value={newBeneName} 
                          onChange={e => setNewBeneName(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Distribution Share (%)</label>
                          <input 
                            type="number" 
                            min="1" 
                            max="100"
                            required
                            value={newBeneShare} 
                            onChange={e => setNewBeneShare(Number(e.target.value))} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">KYC Compliance Status</label>
                          <select 
                            value={newBeneKyc} 
                            onChange={e => setNewBeneKyc(e.target.value as any)} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          >
                            <option value="VERIFIED">Verified / Clear</option>
                            <option value="PENDING">Pending / In-review</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowAddBeneficiaryModal(false)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Register Beneficiary
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Voting and Approval Workflows */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-3 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                    <Vote className="text-indigo-400" size={18} /> Trustee Resolution & Approval Workflows
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Draft, vote, and lock legal resolutions securely. Standard consensus model requiring {proposals[0]?.totalRequired}% approval.</p>
                </div>
                <button 
                  onClick={() => setShowNewProposalModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 border border-indigo-500/20"
                >
                  <Plus size={14} /> New Resolution
                </button>
              </div>

              {/* Proposals Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {proposals.map(p => (
                  <div key={p.id} className="p-5 bg-slate-950 border border-slate-800/80 rounded-xl flex flex-col justify-between space-y-4 relative overflow-hidden group">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                          p.category === 'Distribution' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                          {p.category}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded text-[9px] font-black ${
                          p.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                          p.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400' :
                          'bg-indigo-500/10 text-indigo-400 animate-pulse'
                        }`}>
                          {p.status}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-white text-sm hover:text-indigo-400 cursor-pointer">{p.title}</h4>
                        <p className="text-xs text-slate-400 font-mono mt-1.5 leading-relaxed">{p.description}</p>
                      </div>

                      <div className="text-[10px] text-slate-500 font-mono pt-1">
                        <p>Initiated By: <span className="text-slate-300">{p.initiator}</span></p>
                        <p>Expires On: <span className="text-slate-300">{p.expiresAt}</span></p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-900">
                      {/* Voting Progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-mono text-slate-400">
                          <span>Consensus Power (Yay: {p.yayVotes}%)</span>
                          <span>Required: {p.totalRequired}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden flex">
                          <div className="bg-indigo-500 h-2" style={{ width: `${Math.min(100, p.yayVotes)}%` }} />
                          <div className="bg-rose-500 h-2" style={{ width: `${Math.min(100, p.nayVotes)}%` }} />
                        </div>
                      </div>

                      {/* Voter Actions */}
                      {p.status === 'PENDING' && (
                        <div className="flex gap-2">
                          <button 
                            disabled={p.votedTrustees.includes('Hon. Margaret Vance')}
                            onClick={() => handleVote(p.id, 'YAY', 'Hon. Margaret Vance')}
                            className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center justify-center gap-1.5"
                          >
                            <CheckSquare size={12} /> Vote Affirmative
                          </button>
                          <button 
                            disabled={p.votedTrustees.includes('Hon. Margaret Vance')}
                            onClick={() => handleVote(p.id, 'NAY', 'Hon. Margaret Vance')}
                            className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-rose-400 text-[10px] font-black uppercase tracking-widest rounded-lg"
                          >
                            Veto
                          </button>
                        </div>
                      )}

                      {/* List of voted entities */}
                      <div className="text-[9px] text-slate-500 font-mono">
                        Voted Trustees: {p.votedTrustees.join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Resolution Modal */}
              {showNewProposalModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
                    <h4 className="text-md font-black text-white uppercase tracking-wider italic">Draft Fiduciary Resolution</h4>
                    <form onSubmit={handleAddProposal} className="space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Resolution Title</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Discretionary Distribution"
                          value={newPropTitle} 
                          onChange={e => setNewPropTitle(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Description & Parameters</label>
                        <textarea 
                          required
                          rows={3}
                          placeholder="Describe the transaction, beneficiaries, specific legal justifications and cash values involved."
                          value={newPropDesc} 
                          onChange={e => setNewPropDesc(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Category</label>
                        <select 
                          value={newPropCat} 
                          onChange={e => setNewPropCat(e.target.value as Proposal['category'])} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                        >
                          <option value="Distribution">Distribution</option>
                          <option value="Asset Purchase">Asset Purchase</option>
                          <option value="Trustee Action">Trustee Action</option>
                          <option value="Tax Directive">Tax Directive</option>
                        </select>
                      </div>
                      <div className="flex gap-2 pt-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowNewProposalModal(false)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Deploy Resolution
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ==================== SUB-TAB 2: ASSET REGISTER ==================== */}
        {activeSubTab === 'ASSETS' && (
          <motion.div
            key="assets_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Net Worth & Allocation Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Liquidity Reserves</p>
                  <p className="text-2xl font-black text-white italic tracking-tight mt-1">
                    ${assets.filter(a => a.type === 'Bank Account' || a.type === 'Crypto Wallet').reduce((sum, a) => sum + a.valueUsd, 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                  <Wallet size={24} />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Physical Gold & Metals</p>
                  <p className="text-2xl font-black text-amber-500 italic tracking-tight mt-1">
                    ${assets.filter(a => a.type === 'Precious Metals').reduce((sum, a) => sum + a.valueUsd, 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                  <Coins size={24} />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-500 font-mono uppercase">Yield & Real Estates</p>
                  <p className="text-2xl font-black text-emerald-500 italic tracking-tight mt-1">
                    ${assets.filter(a => a.type === 'Real Estate' || a.type === 'Intellectual Property' || a.type === 'Brokerage').reduce((sum, a) => sum + a.valueUsd, 0).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                  <Building size={24} />
                </div>
              </div>
            </div>

            {/* Comprehensive Assets Registry Grid */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                    <Landmark className="text-indigo-400" size={18} /> Interactive Fiduciary Asset Register
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Authorized holdings of bank reserves, institutional brokerages, physical precious metals, estate title claims, and digital blockchain protocols.</p>
                </div>
                <button 
                  onClick={() => setShowAddAssetModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 border border-indigo-500/20"
                >
                  <Plus size={14} /> Add Asset
                </button>
              </div>

              {/* Assets Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase">
                      <th className="pb-3 font-semibold">Asset Holding</th>
                      <th className="pb-3 font-semibold">Asset Class</th>
                      <th className="pb-3 font-semibold">Registry Identifier</th>
                      <th className="pb-3 font-semibold text-right">Fiduciary Custodian</th>
                      <th className="pb-3 font-semibold text-right">Value (USD)</th>
                      <th className="pb-3 font-semibold text-right">Daily Yield/Delta</th>
                      <th className="pb-3 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {assets.map(a => (
                      <tr key={a.id} className="hover:bg-slate-800/30">
                        <td className="py-4 font-bold text-white text-sm">{a.name}</td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            a.type === 'Bank Account' ? 'bg-indigo-500/10 text-indigo-400' :
                            a.type === 'Crypto Wallet' ? 'bg-purple-500/10 text-purple-400' :
                            a.type === 'Precious Metals' ? 'bg-amber-500/10 text-amber-500' :
                            a.type === 'Real Estate' ? 'bg-emerald-500/10 text-emerald-400' :
                            'bg-slate-800 text-slate-300'
                          }`}>
                            {a.type}
                          </span>
                        </td>
                        <td className="py-4 text-slate-400 text-[10px] break-all max-w-xs">{a.identifier || 'N/A'}</td>
                        <td className="py-4 text-right text-slate-300 font-bold">{a.institution}</td>
                        <td className="py-4 text-right text-white font-black">${a.valueUsd.toLocaleString()}</td>
                        <td className="py-4 text-right">
                          {a.dailyChangePct === 0 ? (
                            <span className="text-slate-500">Flat</span>
                          ) : a.dailyChangePct > 0 ? (
                            <span className="text-emerald-400">+{a.dailyChangePct}%</span>
                          ) : (
                            <span className="text-rose-400">{a.dailyChangePct}%</span>
                          )}
                        </td>
                        <td className="py-4 text-center">
                          <button
                            onClick={() => handleDeleteAsset(a.id)}
                            className="p-1 px-2 bg-slate-950 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 rounded text-rose-400 hover:text-rose-300 transition-all"
                            title="Remove Asset"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {assets.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl">
                          No registered trust assets. Click Add Asset to register one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add Asset Modal Overlay */}
              {showAddAssetModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
                    <h4 className="text-md font-black text-white uppercase tracking-wider italic">Add Fiduciary Trust Asset</h4>
                    <form onSubmit={handleAddAsset} className="space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Asset Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. JPMorgan Operational Liquidity Reserve"
                          value={newAssetName} 
                          onChange={e => setNewAssetName(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Asset Class</label>
                          <select 
                            value={newAssetType} 
                            onChange={e => setNewAssetType(e.target.value as any)} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          >
                            <option value="Bank Account">Bank Account</option>
                            <option value="Brokerage">Brokerage</option>
                            <option value="Precious Metals">Precious Metals</option>
                            <option value="Real Estate">Real Estate</option>
                            <option value="Intellectual Property">Intellectual Property</option>
                            <option value="Crypto Wallet">Crypto Wallet</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Fiduciary Custodian</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. JPMorgan Chase"
                            value={newAssetInst} 
                            onChange={e => setNewAssetInst(e.target.value)} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Registry Identifier</label>
                          <input 
                            type="text" 
                            placeholder="e.g. US-JPM-889410"
                            value={newAssetIdent} 
                            onChange={e => setNewAssetIdent(e.target.value)} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Asset Value (USD)</label>
                          <input 
                            type="number" 
                            min="0"
                            required
                            value={newAssetVal} 
                            onChange={e => setNewAssetVal(Number(e.target.value))} 
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowAddAssetModal(false)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Register Asset
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ==================== SUB-TAB 3: FINANCIAL & PAYFLOWS ==================== */}
        {activeSubTab === 'WORKFLOWS' && (
          <motion.div
            key="workflows_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            
            {/* Payout Calculator Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 lg:col-span-3">
              <div>
                <h3 className="text-md font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                  <Scale className="text-indigo-400" size={18} /> Mandatory Income Payout Calculator (NRS 164.820)
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-1">Estimate mandatory distributions upon interest expiration.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                    <p className="text-sm font-bold text-white mb-2">Payout Result</p>
                    <div className="flex justify-between items-center py-2 border-b border-slate-800">
                      <span className="text-xs text-slate-400">Total Net Payout:</span>
                      <span className="text-sm font-black text-emerald-400">${incomePayoutCalculation.payout.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-xs text-slate-400">Excluded (Added to Principal):</span>
                      <span className="text-sm font-black text-rose-400">${incomePayoutCalculation.addedToPrincipal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                  <p className="text-xs text-slate-400 font-mono">Adjust Parameters:</p>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider">Interest End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 uppercase tracking-wider">Revocable Portion (%)</label>
                    <input
                      type="number"
                      value={(trustInfo.revocablePortionRatio * 100).toFixed(0)}
                      onChange={(e) => setTrustInfo({ ...trustInfo, revocablePortionRatio: parseFloat(e.target.value) / 100 })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Row 1: The Payflow Pipeline Builder & simulator */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Payflow Configurator */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 lg:col-span-1">
                <div>
                  <h3 className="text-md font-black text-white uppercase italic tracking-wider">
                    Trust Payflow Parameters
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Configure discretionary yield distribution mechanics.</p>
                </div>

                <div className="space-y-4">
                  {/* Simulated Income Influx */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">Inflow Yield Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-xs">$</span>
                      <input 
                        type="number" 
                        value={simulatedIncome} 
                        onChange={e => setSimulatedIncome(Math.max(0, Number(e.target.value)))} 
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 pl-7 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Tax withholding reserving rate */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span>Trust Tax Reserve Allocation</span>
                      <span className="text-amber-500 font-bold">{taxBracketPct}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="45" 
                      value={taxBracketPct} 
                      onChange={e => setTaxBracketPct(Number(e.target.value))} 
                      className="w-full accent-indigo-500"
                    />
                    <span className="text-[9px] text-slate-500 font-mono block mt-1">Nevada zero-state tax; standard IRS bracket rules apply.</span>
                  </div>

                  {/* Operating Budget */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span>Operating Fiduciary Budget</span>
                      <span className="text-indigo-400 font-bold">{operatingBudgetPct}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="15" 
                      value={operatingBudgetPct} 
                      onChange={e => setOperatingBudgetPct(Number(e.target.value))} 
                      className="w-full accent-indigo-500"
                    />
                  </div>

                  {/* Investment reallocation */}
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span>Investment Pool Reserve</span>
                      <span className="text-emerald-400 font-bold">{investmentPct}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="60" 
                      value={investmentPct} 
                      onChange={e => setInvestmentPct(Number(e.target.value))} 
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>Beneficiary Distributable Pool</span>
                      <span className="text-emerald-400 font-bold">{distributionPercentage}% (${calculatedDistribution.toLocaleString()})</span>
                    </div>
                  </div>

                  <button 
                    onClick={commitFiduciaryPayflow}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <Play size={12} /> Commit Distribution Ledger
                  </button>
                </div>
              </div>

              {/* Interactive Visualizer Map */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-2 flex flex-col justify-between">
                <div>
                  <h3 className="text-md font-black text-white uppercase italic tracking-wider">
                    Discretionary Trust Payflow Architecture
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Real-time mapping of capital flows. Track inbound capital to distributions & ledgering.</p>
                </div>

                {/* Pipeline chart */}
                <div className="py-6 flex flex-col justify-center space-y-4">
                  
                  {/* Step 1: Inflow */}
                  <div className="flex items-center">
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex-1 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <div>
                          <p className="text-xs font-bold text-white uppercase">1. Income Yield Received</p>
                          <p className="text-[10px] text-slate-500">Sovereign Asset Influx Source</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-white">${simulatedIncome.toLocaleString()}</span>
                    </div>
                    <div className="px-4 text-slate-600"><ArrowRight size={16} /></div>
                    
                    {/* Step 2: Categorization */}
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex-1 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                        <div>
                          <p className="text-xs font-bold text-white uppercase">2. Categorize & Sync</p>
                          <p className="text-[10px] text-slate-500">Classify Fiduciary Capital</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded uppercase font-black">AUTOMATED</span>
                    </div>
                  </div>

                  {/* Flow Arrow down */}
                  <div className="flex justify-around text-slate-600 pl-16 pr-16 h-4">
                    <span>|</span>
                    <span>|</span>
                  </div>

                  {/* Step 3: Splits (Tax Reserve, Operations, Investment, Beneficiaries) */}
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-slate-950 border border-amber-500/30 p-2.5 rounded-xl space-y-1 text-center">
                      <p className="text-[9px] text-slate-500 uppercase font-bold font-mono">Tax Reserve ({taxBracketPct}%)</p>
                      <p className="text-xs font-black text-amber-500">${calculatedTaxReserve.toLocaleString()}</p>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl space-y-1 text-center">
                      <p className="text-[9px] text-slate-500 uppercase font-bold font-mono">Operating ({operatingBudgetPct}%)</p>
                      <p className="text-xs font-black text-indigo-400">${calculatedOperating.toLocaleString()}</p>
                    </div>
                    <div className="bg-slate-950 border border-emerald-500/30 p-2.5 rounded-xl space-y-1 text-center">
                      <p className="text-[9px] text-slate-500 uppercase font-bold font-mono">Invest Portfolio ({investmentPct}%)</p>
                      <p className="text-xs font-black text-emerald-400">${calculatedInvestment.toLocaleString()}</p>
                    </div>
                    <div className="bg-indigo-950/20 border border-indigo-500/30 p-2.5 rounded-xl space-y-1 text-center">
                      <p className="text-[9px] text-slate-400 uppercase font-bold font-mono">Beneficiary Pool ({distributionPercentage}%)</p>
                      <p className="text-xs font-black text-white">${calculatedDistribution.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Flow Arrow down */}
                  <div className="flex justify-around text-slate-600 pl-16 pr-16 h-4">
                    <span>|</span>
                  </div>

                  {/* Step 4: Final ledger entry and distributions */}
                  <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-4 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                        <Scale size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white uppercase">6. Double-Entry Accounting Entry & Audit Record</p>
                        <p className="text-[10px] text-slate-500 font-mono">Generates cryptographically sealed ledger transactions & K-1 updates</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                      <ShieldCheck size={14} /> IMMUTABLE
                    </span>
                  </div>

                </div>

                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/60 text-[10px] font-mono text-slate-400 flex items-center gap-2">
                  <InfoIcon size={14} className="text-indigo-400 shrink-0" />
                  <span>The platform auto-synchronizes each distribution to the **Filing Console** and the **Double Entry Ledger** on execution.</span>
                </div>
              </div>
            </div>

            {/* Row 2: Live Payment / Distribution Request Workflow Pipeline */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h3 className="text-lg font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                  <Activity className="text-indigo-400" size={18} /> Discretionary Distribution Execution Pipeline (Trust Compliance)
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-1">Submit, screen, approve, and execute actual payout transfers under complete SEC regulatory guidelines.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* 1. Request Parameters Form */}
                <div className="space-y-4">
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Distribution Request Parameters</h4>
                    
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Beneficiary Target</label>
                      <select 
                        value={payRequestTarget} 
                        onChange={e => setPayRequestTarget(e.target.value)} 
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                      >
                        <option value="Eleanor Vance">Eleanor Vance Sterling Trust (BEN-01)</option>
                        <option value="Arthur Sterling">Arthur Sterling Educational Endowment (BEN-02)</option>
                        <option value="Vance Wildlife Sanctuary">Vance Wildlife Sanctuary Foundation (BEN-03)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Discretionary Amount</label>
                        <input 
                          type="number" 
                          value={payRequestAmount} 
                          onChange={e => setPayRequestAmount(Number(e.target.value))} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Payment Rail</label>
                        <select 
                          value={payRequestType} 
                          onChange={e => setPayRequestType(e.target.value as any)} 
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                        >
                          <option value="Wire">Fedwire / Wire Transfer</option>
                          <option value="ACH">ACH Transfer</option>
                          <option value="Check">Fiduciary Check Print</option>
                          <option value="Crypto Monad">Monad Native Core</option>
                          <option value="Stablecoin (USDC)">Stablecoin USDC (Circle)</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button 
                        disabled={pipelineStep !== 0}
                        onClick={runRiskCheck}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5"
                      >
                        <Play size={14} /> Launch Distribution pipeline
                      </button>
                    </div>

                    {pipelineStep > 0 && (
                      <div>
                        <button 
                          onClick={resetPipeline}
                          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Reset Pipeline
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Interactive Stepper Visualizer */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Stepper Node Pipeline */}
                  <div className="grid grid-cols-5 gap-2 relative">
                    
                    {/* Background connector line */}
                    <div className="absolute top-5 left-10 right-10 h-0.5 bg-slate-800 -z-0" />
                    
                    {/* Node 1 */}
                    <div className="flex flex-col items-center space-y-2 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        pipelineStep >= 1 ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-950 text-slate-500 border-slate-800'
                      }`}>
                        <Shield size={16} />
                      </div>
                      <span className="text-[9px] font-bold text-center font-mono uppercase text-slate-400">1. AML OFAC</span>
                    </div>

                    {/* Node 2 */}
                    <div className="flex flex-col items-center space-y-2 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        pipelineStep >= 2 ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-950 text-slate-500 border-slate-800'
                      }`}>
                        <Vote size={16} />
                      </div>
                      <span className="text-[9px] font-bold text-center font-mono uppercase text-slate-400">2. Signatures</span>
                    </div>

                    {/* Node 3 */}
                    <div className="flex flex-col items-center space-y-2 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        pipelineStep >= 3 ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-950 text-slate-500 border-slate-800'
                      }`}>
                        <Scale size={16} />
                      </div>
                      <span className="text-[9px] font-bold text-center font-mono uppercase text-slate-400">3. Compliancy</span>
                    </div>

                    {/* Node 4 */}
                    <div className="flex flex-col items-center space-y-2 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        pipelineStep >= 4 ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-950 text-slate-500 border-slate-800'
                      }`}>
                        <BankIcon size={16} />
                      </div>
                      <span className="text-[9px] font-bold text-center font-mono uppercase text-slate-400">4. Settlement</span>
                    </div>

                    {/* Node 5 */}
                    <div className="flex flex-col items-center space-y-2 z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        pipelineStep >= 5 ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-slate-950 text-slate-500 border-slate-800'
                      }`}>
                        <Lock size={16} />
                      </div>
                      <span className="text-[9px] font-bold text-center font-mono uppercase text-slate-400">5. Ledger Vault</span>
                    </div>

                  </div>

                  {/* Stepper Action Card Details */}
                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 min-h-[140px] flex flex-col justify-between">
                    <div>
                      {pipelineStep === 0 && (
                        <div className="text-center py-6 space-y-2">
                          <HelpIcon size={32} className="text-slate-500 mx-auto" />
                          <p className="text-xs text-slate-400 font-mono">Select parameters and click "Launch Distribution pipeline" to run the compliance engine.</p>
                        </div>
                      )}

                      {pipelineStep === 1 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-white uppercase font-mono">Step 1: OFAC, KYC, & AML Screening</h5>
                            {pipelineProcessing ? (
                              <span className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><RefreshCw className="animate-spin" size={10} /> Checking Database...</span>
                            ) : (
                              <span className="text-[9px] font-black uppercase text-amber-500">Awaiting Trigger</span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">This step verifies that the target candidate does not violate OFAC global sanction directives, is listed in the approved beneficiary directory, and meets basic velocity limit constraints.</p>
                        </div>
                      )}

                      {pipelineStep === 2 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-white uppercase font-mono">Step 2: Collect Fiduciary Trustee Signatures</h5>
                            {pipelineProcessing ? (
                              <span className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><RefreshCw className="animate-spin" size={10} /> Processing Multisig...</span>
                            ) : (
                              <button 
                                onClick={runTrusteeApproval}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg"
                              >
                                Collect Signatures
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">A discretionary payout of $125,000 requires 70% consensus power approval according to Article IV of the Irrevocable Trust Deed. Click to authorize SW Partners and Vance signatures.</p>
                        </div>
                      )}

                      {pipelineStep === 3 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-white uppercase font-mono">Step 3: IRS Accounting & Compliance Holdback Limits</h5>
                            {pipelineProcessing ? (
                              <span className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><RefreshCw className="animate-spin" size={10} /> Computing Tax reserves...</span>
                            ) : (
                              <button 
                                onClick={runComplianceReview}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg"
                              >
                                Approve Tax Reserves
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">The system scans remaining quarterly distributions to verify compliance under distributable net income (DNI) constraints and calculate tax withholding reserve requirements.</p>
                        </div>
                      )}

                      {pipelineStep === 4 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-white uppercase font-mono">Step 4: Execute Fiduciary Settlement Rails</h5>
                            {pipelineProcessing ? (
                              <span className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><RefreshCw className="animate-spin" size={10} /> Handshaking Chase Fedwire...</span>
                            ) : (
                              <button 
                                onClick={runPaymentExecution}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg font-mono flex items-center gap-1"
                              >
                                <Play size={10} /> Direct {payRequestType} Rails
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">Direct API handshakes to transmit payout via securely encrypted **{payRequestType}** connection to JPMorgan Chase Trust. Click to trigger payment execution.</p>
                        </div>
                      )}

                      {pipelineStep === 5 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h5 className="text-xs font-bold text-white uppercase font-mono">Step 5: Fiduciary Double-Entry ledger Synchronization</h5>
                            {pipelineProcessing ? (
                              <span className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1"><RefreshCw className="animate-spin" size={10} /> Committing Ledger...</span>
                            ) : (
                              <button 
                                onClick={finalizeLedgerAndAudit}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-black uppercase tracking-wider rounded-lg"
                              >
                                Finalize Audit & Seal Ledger
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-mono">Payments completed with Bank Reference ID **{wireControlRef}**. To seal the pipeline, click to transmit the debit journal to the immutable Ledger Audit Trail.</p>
                        </div>
                      )}

                      {pipelineStep === 6 && (
                        <div className="space-y-3 py-2 text-center">
                          <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-full inline-block border border-emerald-500/20">
                            <ShieldCheck size={28} />
                          </span>
                          <h5 className="text-sm font-black text-emerald-400 uppercase tracking-widest font-mono">Pipeline Executed & Locked</h5>
                          <p className="text-[10px] text-slate-400 leading-relaxed max-w-md mx-auto">Discretionary payout of **${payRequestAmount.toLocaleString()}** completed successfully. Trust ledger balanced, beneficiary registries incremented, and cryptographic hashes generated for historical archiving.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terminal Log outputs */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[9px] text-slate-400 space-y-1 max-h-[140px] overflow-y-auto">
                    <p className="text-indigo-400 font-bold uppercase mb-1">Fiduciary Audit Streams</p>
                    {pipelineLogs.length === 0 ? (
                      <p className="text-slate-600">No active process streams.</p>
                    ) : (
                      pipelineLogs.map((log, index) => (
                        <p key={index} className={log.includes('FAIL') || log.includes('ALERT') ? 'text-rose-400' : log.includes('SUCCESS') || log.includes('PASS') ? 'text-emerald-400' : 'text-slate-400'}>
                          {log}
                        </p>
                      ))
                    )}
                  </div>

                </div>

              </div>
            </div>

            {/* Reconciliation logs */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-md font-black text-white uppercase italic tracking-wider">
                  Fiduciary Transaction Ledger Entries
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-1">Immutable double-entry audit records registered to general ledger.</p>
              </div>

              <div className="space-y-2">
                {reconciliationLog.map(entry => (
                  <div key={entry.id} className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-2 font-mono text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500">{entry.timestamp}</span>
                        <p className="font-bold text-white">{entry.description}</p>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Debit Account: <span className="text-indigo-400">{entry.debitAccount}</span> | Credit Account: <span className="text-emerald-400">{entry.creditAccount}</span>
                      </p>
                    </div>
                    <div className="text-right flex items-center sm:flex-col gap-2 sm:gap-0 justify-between">
                      <span className="font-black text-white">${entry.amount.toLocaleString()}</span>
                      <span className="text-[9px] text-slate-500 font-bold">SHA-Hash: {entry.hash}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}

        {/* ==================== SUB-TAB 4: DOCUMENTS & DEEDS ==================== */}
        {activeSubTab === 'DOCUMENTS' && (
          <motion.div
            key="documents_tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Documents List */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-1 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-md font-black text-white uppercase italic tracking-wider flex items-center gap-2">
                    <FileText className="text-indigo-400" size={16} /> Trust Repository
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">Sovereign Fiduciary documents.</p>
                </div>
                <button 
                  onClick={() => setShowAddDocModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 border border-indigo-500/20"
                >
                  <Plus size={14} /> Upload
                </button>
              </div>

              {/* Upload document Modal */}
              {showAddDocModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
                    <h4 className="text-md font-black text-white uppercase tracking-wider italic">Upload Secure Trust Document</h4>
                    <form onSubmit={handleUploadDocument} className="space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Document Name / Title</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Resolution to Rebalance Precious Metals"
                          value={newDocName} 
                          onChange={e => setNewDocName(e.target.value)} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Category</label>
                        <select 
                          value={newDocCat} 
                          onChange={e => setNewDocCat(e.target.value as TrustDocument['category'])} 
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                        >
                          <option value="Resolution">Resolution</option>
                          <option value="Trust Deed">Trust Deed</option>
                          <option value="Tax Filing">Tax Filing</option>
                          <option value="Asset Deed">Asset Deed</option>
                          <option value="Minutes">Meeting Minutes</option>
                        </select>
                      </div>
                      <div className="flex gap-2 pt-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowAddDocModal(false)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl"
                        >
                          Commit & Sign File
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* List of documents */}
              <div className="space-y-3">
                {documents.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all space-y-2 flex flex-col justify-between ${
                      selectedDocId === doc.id ? 'bg-indigo-950/20 border-indigo-500/50 shadow-md' : 'bg-slate-950 border-slate-800 hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[8px] font-black uppercase font-mono">{doc.category}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{doc.version}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs line-clamp-2">{doc.name}</h4>
                      <p className="text-[9px] text-slate-500 font-mono mt-1">Uploaded: {doc.uploadedAt}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Document Details & Cryptographic Signatures */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-2 space-y-6">
              {(() => {
                const doc = documents.find(d => d.id === selectedDocId);
                if (!doc) return <p className="text-slate-400 text-xs">Select a document from repository to view details.</p>;
                return (
                  <>
                    <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                      <div>
                        <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[9px] font-black uppercase font-mono">{doc.category}</span>
                        <h3 className="text-lg font-black text-white uppercase italic tracking-wider mt-1.5">{doc.name}</h3>
                        <p className="text-xs text-slate-400 font-mono mt-1">Registry Record ID: <span className="text-indigo-400 font-bold">{doc.id}</span> | SHA-256 Hash Verified</p>
                      </div>
                      <button 
                        onClick={() => alert(`Downloading Document: ${doc.name}`)}
                        className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-800 flex items-center gap-1.5 text-xs font-mono font-bold"
                      >
                        <Download size={14} /> Download PDF
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Document Meta Info */}
                      <div className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
                          <p className="font-bold text-slate-400 uppercase text-[10px] mb-2">Cryptographic Parameters</p>
                          <div className="space-y-1.5">
                            <p className="text-slate-500">SHA-256 Vault Seal:</p>
                            <p className="text-[10px] text-white break-all bg-slate-900 p-2 rounded border border-slate-800">{doc.sha256Hash}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-2 text-[10px]">
                            <div>
                              <p className="text-slate-500">Committed By:</p>
                              <p className="text-white font-bold">{doc.uploadedBy}</p>
                            </div>
                            <div>
                              <p className="text-slate-500">Registry Date:</p>
                              <p className="text-white font-bold">{doc.uploadedAt}</p>
                            </div>
                          </div>
                        </div>

                        {/* Revision History */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                            <GitBranch size={14} className="text-indigo-400" /> Version History
                          </h4>
                          <div className="space-y-2 max-h-[160px] overflow-y-auto">
                            {doc.history.map((hist, i) => (
                              <div key={i} className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1 text-[11px] font-mono">
                                <div className="flex justify-between font-bold">
                                  <span className="text-indigo-400">{hist.version}</span>
                                  <span className="text-slate-500">{hist.date}</span>
                                </div>
                                <p className="text-slate-300 font-bold">By: {hist.changedBy}</p>
                                <p className="text-slate-400 text-[10px]">{hist.comment}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Trustee Digital Signatures Box */}
                      <div className="space-y-4">
                        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4 flex flex-col justify-between min-h-[300px]">
                          <div>
                            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                              <FileSignature size={14} className="text-indigo-400" /> Trustee Digital Witness & Seal
                            </h4>
                            <p className="text-[10px] text-slate-400 font-mono mt-1">Attest validity of this document resolution by stamping a 256-bit cryptographic verification.</p>
                          </div>

                          <div className="space-y-3 pt-2">
                            <div>
                              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-mono">Select Signing Entity</label>
                              <select 
                                value={signatureName}
                                onChange={e => setSignatureName(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
                              >
                                <option value="">-- Choose Trustee Entity --</option>
                                <option value="SW Partners LLC (Primary Trustee)">Sovereign Wealth Partners LLC (Primary Trustee)</option>
                                <option value="Hon. Margaret Vance (Co-Trustee)">Hon. Margaret Vance (Co-Trustee)</option>
                                <option value="Marcus Aurelius (Trust Protector)">Marcus Aurelius (Trust Protector)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-mono">Enter Legal Name to Attest</label>
                              <input 
                                type="text" 
                                placeholder="Type Full Legal Name"
                                value={signatureName.split(' ')[0]} 
                                onChange={e => setSignatureName(e.target.value)} 
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>

                          <div className="space-y-3 pt-2">
                            <button
                              disabled={isSigning || !signatureName}
                              onClick={handleDigitalSign}
                              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5"
                            >
                              {isSigning ? (
                                <><RefreshCw className="animate-spin" size={12} /> Sealing Document Certificate...</>
                              ) : (
                                <><PenTool size={12} /> Sign and Witness Resolution</>
                              )}
                            </button>

                            {signatureSuccess && (
                              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20 text-[10px] font-mono space-y-1">
                                <p className="font-bold flex items-center gap-1"><Check size={12} /> Signature Successfully Stamp-Locked!</p>
                                <p className="break-all text-[9px] text-slate-400">Cert: {signatureHash}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  </>
                );
              })()}
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

// Utility icon
function InfoIcon({ className, size = 16 }: { className?: string; size?: number }) {
  return (
    <svg 
      className={className} 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
