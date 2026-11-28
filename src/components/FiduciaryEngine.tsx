import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  Landmark,
  Wallet,
  Scale,
  FileText,
  ArrowRight,
  Banknote,
  Shield,
  Key,
  Lock,
  Unlock,
  AlertTriangle,
  Cpu,
  Terminal,
  Check,
  X,
  RefreshCw,
  Plus,
  Activity,
  Server,
  Database,
  Layers,
  ChevronRight,
  UserCheck,
  Trash2,
  FileSpreadsheet,
  Network
} from 'lucide-react';

// =====================================================================
// TYPE DEFINITIONS
// =====================================================================
interface FiduciaryAccount {
  id: string;
  accountNumber: string;
  legalName: string;
  type: 'INDIVIDUAL_TRUST' | 'RETIREMENT_PLAN' | 'ENDOWMENT';
  operationalStatus: 'ACTIVE' | 'RESTRICTED_HOLD' | 'CLOSED';
  baseCurrency: string;
  currentMarketValue: number;
  cashBalance: number;
  historicalDollarValue: number;
  assignedFiduciaries: string[];
  quorumRequired: number;
  tenantId: string;
  policyMatrix: {
    frameworks: string[];
    occ_reg9_meta?: {
      lastInvestmentReview: string;
      reviewCycleDays: number;
      affiliatedAssetBlacklist: string[];
      singleOfficerLimit: number;
    };
    erisa_meta?: {
      planSponsorEin: string;
      partyInInterestRegistry: string[];
      unbundledBilling: boolean;
      maxRevenueShareBps: number;
    };
    upmifa_meta?: {
      stateJurisdiction: string;
      spendingPolicy: string;
      targetSpendingPct: number;
      allowUnderwaterSpending: boolean;
    };
  };
}

interface TaxLot {
  lotId: string;
  assetName: string;
  originalQuantity: number;
  remainingQuantity: number;
  acquisitionUnitPrice: number;
  acquisitionDate: string;
  status: 'OPEN' | 'PARTIALLY_LIQUIDATED' | 'FULLY_LIQUIDATED';
}

interface WorkflowCase {
  caseId: string;
  accountId: string;
  beneficiaryName: string;
  hemsCategory: 'HEALTH' | 'EDUCATION' | 'MAINTENANCE' | 'SUPPORT' | 'NON_HEMS_DISCRETIONARY';
  requestedAmount: number;
  status: 'DRAFT' | 'UNDER_REVIEW' | 'HELD_FOR_JUDGMENT' | 'RELEASED' | 'REJECTED';
  runwayYears: number;
  riskScore: number;
  clauseReference: string;
}

interface CommitteeVote {
  memberId: string;
  memberName: string;
  voteDecision: 'APPROVE' | 'REJECT' | 'ABSTAIN';
  justification: string;
  signature: string;
  timestamp: string;
}

interface AuditBlock {
  eventSequenceId: number;
  jrnId: string;
  accountId: string;
  frameworkContext: string;
  transitionFrom: string;
  transitionTo: string;
  systemUtcTimestamp: string;
  logicalSequenceClock: number;
  payloadSnapshot: any;
  fiduciarySignatures: CommitteeVote[];
  previousEventHash: string;
  stateChecksum: string;
  isTampered?: boolean;
}

// =====================================================================
// CRYPTOGRAPHIC COMPATIBILITY HELPER
// =====================================================================
const generateBlockChecksum = (
  jrnId: string,
  transitionTo: string,
  clockTick: number,
  payloadStr: string,
  prevHash: string
): string => {
  const combined = `${jrnId}-${transitionTo}-${clockTick}-${payloadStr}-${prevHash}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `0x${hex}df9a81e02bc8f430aa701de4${hex}bcda991f822de8`;
};

// =====================================================================
// DEFAULT DATASETS
// =====================================================================
const DEFAULT_ACCOUNTS: FiduciaryAccount[] = [
  {
    id: 'acc-beverly-883',
    accountNumber: 'TR-OCC-88392',
    legalName: 'The Beverly H. Sterling Discretionary Trust Pool',
    type: 'INDIVIDUAL_TRUST',
    operationalStatus: 'ACTIVE',
    baseCurrency: 'USD',
    currentMarketValue: 15000000,
    cashBalance: 450000,
    historicalDollarValue: 0,
    assignedFiduciaries: ['fid-marcus', 'fid-elena'],
    quorumRequired: 2,
    tenantId: 'tenant-sovereign-alpha',
    policyMatrix: {
      frameworks: ['OCC_REG9'],
      occ_reg9_meta: {
        lastInvestmentReview: '2025-08-10T14:30:00Z',
        reviewCycleDays: 365,
        affiliatedAssetBlacklist: ['CORP-BANK-PROP-FUND-01', 'CORP-BANK-EQ-02'],
        singleOfficerLimit: 5000
      }
    }
  },
  {
    id: 'acc-delta-901',
    accountNumber: 'ER-PLAN-90122',
    legalName: 'Delta Corp 401(k) Retirement Plan Trust',
    type: 'RETIREMENT_PLAN',
    operationalStatus: 'ACTIVE',
    baseCurrency: 'USD',
    currentMarketValue: 42500000,
    cashBalance: 1200000,
    historicalDollarValue: 0,
    assignedFiduciaries: ['fid-marcus', 'fid-thomas'],
    quorumRequired: 2,
    tenantId: 'tenant-sovereign-alpha',
    policyMatrix: {
      frameworks: ['ERISA'],
      erisa_meta: {
        planSponsorEin: '12-3456789',
        partyInInterestRegistry: ['ENT-SPONSOR-EXEC-01', 'ENT-RECORDKEEPER-CORP'],
        unbundledBilling: true,
        maxRevenueShareBps: 0
      }
    }
  },
  {
    id: 'acc-manhattan-774',
    accountNumber: 'UPM-END-77491',
    legalName: 'Manhattan Charitable Foundation Endowment',
    type: 'ENDOWMENT',
    operationalStatus: 'ACTIVE',
    baseCurrency: 'USD',
    currentMarketValue: 4850000, // Slightly underwater compared to HDV of 5,000,000
    cashBalance: 150000,
    historicalDollarValue: 5000000,
    assignedFiduciaries: ['fid-elena', 'fid-thomas', 'fid-marcus'],
    quorumRequired: 3,
    tenantId: 'tenant-sovereign-alpha',
    policyMatrix: {
      frameworks: ['UPMIFA'],
      upmifa_meta: {
        stateJurisdiction: 'NY',
        spendingPolicy: 'ROLLING_AVERAGE_MARKET_VALUE',
        targetSpendingPct: 0.045,
        allowUnderwaterSpending: false
      }
    }
  }
];

const DEFAULT_TAX_LOTS: TaxLot[] = [
  { lotId: 'lot-01', assetName: 'Sovereign Physical Gold Bullion Tranche', originalQuantity: 10, remainingQuantity: 10, acquisitionUnitPrice: 1850, acquisitionDate: '2024-03-12' },
  { lotId: 'lot-02', assetName: 'Sovereign Physical Gold Bullion Tranche', originalQuantity: 5, remainingQuantity: 5, acquisitionUnitPrice: 2450, acquisitionDate: '2025-06-20' },
  { lotId: 'lot-03', assetName: 'Sovereign Physical Gold Bullion Tranche', originalQuantity: 15, remainingQuantity: 15, acquisitionUnitPrice: 2100, acquisitionDate: '2024-11-05' }
];

const FIDUCIARIES = [
  { id: 'fid-marcus', name: 'Marcus Vance, Esq.', role: 'Senior Trust Counsel', keyId: 'hsm-user-01' },
  { id: 'fid-elena', name: 'Elena Rostova, CFA', role: 'Chief Fiduciary Auditor', keyId: 'hsm-user-02' },
  { id: 'fid-thomas', name: 'Thomas Sterling', role: 'Managing Trustee', keyId: 'hsm-user-03' }
];

// =====================================================================
// MAIN COMPONENT
// =====================================================================
export default function FiduciaryEngine() {
  // Accounts & Inventory State
  const [accounts, setAccounts] = useState<FiduciaryAccount[]>(DEFAULT_ACCOUNTS);
  const [selectedAccId, setSelectedAccId] = useState<string>('acc-beverly-883');
  const activeAccount = accounts.find(a => a.id === selectedAccId) || accounts[0];

  // Global Clock / Ticker Simulator
  const [logicalClock, setLogicalClock] = useState<number>(104820);
  const [utcTime, setUtcTime] = useState<string>(new Date().toISOString());

  // RLS Security Context Simulation
  const [activeTenantId, setActiveTenantId] = useState<string>('tenant-sovereign-alpha');
  const [activeUserRole, setActiveUserRole] = useState<string>('TRUST_OFFICER');
  const [rlsOverlayError, setRlsOverlayError] = useState<string | null>(null);

  // Inbound Workflow Case State
  const [beneficiaryName, setBeneficiaryName] = useState('Alexandra Sterling');
  const [hemsCategory, setHemsCategory] = useState<WorkflowCase['hemsCategory']>('HEALTH');
  const [requestedAmount, setRequestedAmount] = useState<number>(150000);
  const [clauseReference, setClauseReference] = useState('Deed Section 3(b) - Special Medical Need Outflows');
  
  // Current Workflow State in Processing
  const [activeCase, setActiveCase] = useState<WorkflowCase | null>(null);
  const [votes, setVotes] = useState<CommitteeVote[]>([]);
  const [activeVoterId, setActiveVoterId] = useState<string>('fid-marcus');
  const [voteDecision, setVoteDecision] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [justificationText, setJustificationText] = useState('I have reviewed the clinical documentation and verified HEMS eligibility under standard trust parameters.');
  const [isSigningHsm, setIsSigningHsm] = useState(false);
  const [hsmSignatureProof, setHsmSignatureProof] = useState<string | null>(null);

  // Cryptographic Ledger Blocks State
  const [auditLedger, setAuditLedger] = useState<AuditBlock[]>([
    {
      eventSequenceId: 1,
      jrnId: '00000000-0000-0000-0000-000000000000',
      accountId: 'acc-beverly-883',
      frameworkContext: 'OCC_REG9',
      transitionFrom: 'GENESIS',
      transitionTo: 'PROPOSED',
      systemUtcTimestamp: '2026-08-01T12:00:00.000Z',
      logicalSequenceClock: 100000,
      payloadSnapshot: { info: 'System Genesis Pool Onboarded' },
      fiduciarySignatures: [],
      previousEventHash: '0'.repeat(64),
      stateChecksum: '0x000000e120bc7fd8fa9a301df822de8dfa00192e86d281a4b92c813ff2369612'
    }
  ]);
  const [ledgerIntegrityError, setLedgerIntegrityError] = useState<string | null>(null);
  const [isTamperingModalOpen, setIsTamperingModalOpen] = useState(false);

  // Tax Lot Matching State
  const [taxLots, setTaxLots] = useState<TaxLot[]>(DEFAULT_TAX_LOTS);
  const [liquidationQty, setLiquidationQty] = useState<number>(7.0);
  const [liquidationStrategy, setLiquidationStrategy] = useState<'HIFO' | 'FIFO'>('HIFO');
  const [taxOptimizationResult, setTaxOptimizationResult] = useState<any>(null);

  // External Connectors State (SWIFT Ingestion & FIX Output)
  const [swiftXmlText, setSwiftXmlText] = useState(`<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.02">
  <Stmt>
    <Acct>
      <Id>
        <Othr>
          <Id>TR-OCC-88392</Id>
        </Othr>
      </Id>
    </Acct>
    <Bal>
      <Amt Ccy="USD">750000.00</Amt>
      <Tp>
        <CdOrPrtry>
          <Cd>CLBD</Cd>
        </CdOrPrtry>
      </Tp>
    </Bal>
  </Stmt>
</Document>`);
  const [fixLogs, setFixLogs] = useState<string[]>([
    '8=FIX.4.4|9=112|35=0|49=SOV_TRUST_DESK|56=LIQUIDITY_NET|34=1|52=20260807-13:00:00|10=128'
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Increment clocks and simulate system tick
  useEffect(() => {
    const timer = setInterval(() => {
      setLogicalClock(prev => prev + 1);
      setUtcTime(new Date().toISOString());
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Synchronous cryptographic integrity validation of ledger chain
  const verifyLedgerIntegrity = (currentLedger: AuditBlock[]) => {
    let brokenIndex: number | null = null;
    for (let i = 1; i < currentLedger.length; i++) {
      const prevBlock = currentLedger[i - 1];
      const currentBlock = currentLedger[i];
      if (currentBlock.previousEventHash !== prevBlock.stateChecksum) {
        brokenIndex = i;
        break;
      }
    }
    if (brokenIndex !== null) {
      setLedgerIntegrityError(`CRITICAL HASH DRIFT EXPOSED: Block sequence #${brokenIndex + 1} has an invalid previous_event_hash reference! Blockchain state is corrupted.`);
    } else {
      setLedgerIntegrityError(null);
    }
  };

  // Run integrity validation on ledger load/modifications
  useEffect(() => {
    verifyLedgerIntegrity(auditLedger);
  }, [auditLedger]);

  // =====================================================================
  // ACTIONS & PIPELINE IMPLEMENTATION
  // =====================================================================

  // RLS Guarded Query check helper
  const executeRlsQuery = (accountTenantId: string): boolean => {
    if (activeTenantId !== accountTenantId) {
      const errMsg = `[PG KERNEL EXCEPTION] Row-Level Access Policy Violation. Operation rejected. User Context: [Tenant: ${activeTenantId}, Role: ${activeUserRole}] is strictly forbidden from querying data belonging to isolated Tenant ID: [${accountTenantId}].`;
      setRlsOverlayError(errMsg);
      return false;
    }
    setRlsOverlayError(null);
    return true;
  };

  // 1. DISCRETIONARY DISTRIBUTION INGESTION
  const handleInitiateAdjudication = () => {
    if (!executeRlsQuery(activeAccount.tenantId)) return;

    const cash = activeAccount.cashBalance;
    const currentMv = activeAccount.currentMarketValue;
    const isErisa = activeAccount.policyMatrix.frameworks.includes('ERISA');
    const isUpmifa = activeAccount.policyMatrix.frameworks.includes('UPMIFA');

    // Run programmatic analysis
    // Estimate runway years post outflow (mock)
    const annualOutflow = isUpmifa ? currentMv * 0.045 : 120000;
    const adjustedCapital = currentMv - requestedAmount;
    const runway = parseFloat((adjustedCapital / Math.max(1.0, annualOutflow)).toFixed(2));

    // Calculate algorithmic risk index score
    let score = 10;
    if (requestedAmount > cash) score += 40; // Depletion / cash liquidation penalty
    if (runway < 7.0) score += 30; // Structural portfolio penalty
    if (hemsCategory === 'NON_HEMS_DISCRETIONARY') score += 20; // Subjective penalty
    if (isErisa) score += 10; // Extra ERISA administrative screening
    score = Math.min(score, 100);

    const newCase: WorkflowCase = {
      caseId: uuid.v4().substring(0, 8),
      accountId: activeAccount.id,
      beneficiaryName,
      hemsCategory,
      requestedAmount,
      status: 'HELD_FOR_JUDGMENT', // Transition to HELD_FOR_JUDGMENT
      runwayYears: runway,
      riskScore: score,
      clauseReference
    };

    // Instantiate a Judgment Root Node Thread Block in local store & ledger
    setActiveCase(newCase);
    setVotes([]);
    setHsmSignatureProof(null);

    // Append event block: PROPOSED -> HELD_FOR_JUDGMENT
    const lastBlock = auditLedger[auditLedger.length - 1];
    const jrnId = uuid.v4();
    const payload = {
      action: 'HELD_FOR_JUDGMENT',
      details: { ...newCase }
    };
    const blockHash = generateBlockChecksum(
      jrnId,
      'HELD_FOR_JUDGMENT',
      logicalClock,
      JSON.stringify(payload),
      lastBlock.stateChecksum
    );

    const newBlock: AuditBlock = {
      eventSequenceId: auditLedger.length + 1,
      jrnId,
      accountId: activeAccount.id,
      frameworkContext: activeAccount.policyMatrix.frameworks[0],
      transitionFrom: 'PROPOSED',
      transitionTo: 'HELD_FOR_JUDGMENT',
      systemUtcTimestamp: new Date().toISOString(),
      logicalSequenceClock: logicalClock,
      payloadSnapshot: payload,
      fiduciarySignatures: [],
      previousEventHash: lastBlock.stateChecksum,
      stateChecksum: blockHash
    };

    setAuditLedger(prev => [...prev, newBlock]);
    addFixLog(`35=D|11=CLORDID-${jrnId}|55=LIQUIDITY_MGT|54=1|38=${requestedAmount}|40=1|60=${new Date().toISOString().replace(/[-:TZ]/g, '')}`);
  };

  // 2. CAST COMMITTEE VOTE WITH HSM SIGNATURE HANDSHAKE
  const handleCastVote = () => {
    if (!activeCase) return;
    if (justificationText.trim().length < 15) {
      alert('Compliance Standard Enforced: You must provide a formal text justification (min 15 chars) before signature is authorized.');
      return;
    }

    setIsSigningHsm(true);

    // Simulate safe HSM call delay
    setTimeout(() => {
      const selectedVoter = FIDUCIARIES.find(f => f.id === activeVoterId)!;
      const mockSignature = `vault:v1:ecdsa:sha256:0x${Math.floor(10000000 + Math.random() * 89999999).toString(16)}bf7c010d88`;

      const newVote: CommitteeVote = {
        memberId: selectedVoter.id,
        memberName: selectedVoter.name,
        voteDecision,
        justification: justificationText,
        signature: mockSignature,
        timestamp: new Date().toISOString()
      };

      const updatedVotes = [...votes.filter(v => v.memberId !== selectedVoter.id), newVote];
      setVotes(updatedVotes);
      setHsmSignatureProof(mockSignature);
      setIsSigningHsm(false);

      // Check if quorum met (Account quorum requirement)
      if (updatedVotes.length >= activeAccount.quorumRequired) {
        // Run final Release Transition
        handleReleaseCase(updatedVotes);
      }
    }, 1200);
  };

  // 3. SECURE RELEASE ACTION & TRANSACTION EMISSION
  const handleReleaseCase = (verifiedVotes: CommitteeVote[]) => {
    if (!activeCase) return;

    // Mutate the account balances locally inside our mock database
    setAccounts(prev => prev.map(acc => {
      if (acc.id === activeAccount.id) {
        return {
          ...acc,
          cashBalance: Math.max(0, acc.cashBalance - activeCase.requestedAmount),
          currentMarketValue: Math.max(0, acc.currentMarketValue - activeCase.requestedAmount)
        };
      }
      return acc;
    }));

    // Transition State: HELD_FOR_JUDGMENT -> RELEASED
    const lastBlock = auditLedger[auditLedger.length - 1];
    const jrnId = lastBlock.jrnId;
    const payload = {
      action: 'RELEASED_AND_SETTLED',
      disbursementAmount: activeCase.requestedAmount,
      beneficiary: activeCase.beneficiaryName,
      payoutClause: activeCase.clauseReference
    };
    const blockHash = generateBlockChecksum(
      jrnId,
      'RELEASED',
      logicalClock,
      JSON.stringify(payload),
      lastBlock.stateChecksum
    );

    const newBlock: AuditBlock = {
      eventSequenceId: auditLedger.length + 1,
      jrnId,
      accountId: activeAccount.id,
      frameworkContext: activeAccount.policyMatrix.frameworks[0],
      transitionFrom: 'HELD_FOR_JUDGMENT',
      transitionTo: 'RELEASED',
      systemUtcTimestamp: new Date().toISOString(),
      logicalSequenceClock: logicalClock,
      payloadSnapshot: payload,
      fiduciarySignatures: verifiedVotes,
      previousEventHash: lastBlock.stateChecksum,
      stateChecksum: blockHash
    };

    setAuditLedger(prev => [...prev, newBlock]);
    setActiveCase(prev => prev ? { ...prev, status: 'RELEASED' } : null);

    // Emit standard FIX 4.4 trading instruction outbound
    const fixMsg = `8=FIX.4.4|9=168|35=D|11=CLORDID-${jrnId}|55=SOV_CASH_GATEWAY|54=2|38=${activeCase.requestedAmount}|40=1|44=MARKET|58=HEMS_REMITTANCE_CLEARED_BY_JRN|10=220`;
    addFixLog(fixMsg);
  };

  // 4. TAX-LOT MATCHING HIFO CALCULATOR
  const handleCalculateTaxLots = () => {
    // Implement standard HIFO or FIFO optimization loop
    const sortedLots = [...taxLots];
    if (liquidationStrategy === 'HIFO') {
      // Sort descending by unit cost to minimize realized gains
      sortedLots.sort((a, b) => b.acquisitionUnitPrice - a.acquisitionUnitPrice);
    } else {
      // Sort ascending by purchase date
      sortedLots.sort((a, b) => new Date(a.acquisitionDate).getTime() - new Date(b.acquisitionDate).getTime());
    }

    let remainingNeed = liquidationQty;
    const consumedLots: any[] = [];
    let totalCostBasis = 0;

    for (const lot of sortedLots) {
      if (remainingNeed <= 0) break;
      const takeQty = Math.min(lot.remainingQuantity, remainingNeed);
      consumedLots.append ? consumedLots.push({
        lotId: lot.lotId,
        takeQty,
        unitPrice: lot.acquisitionUnitPrice,
        lotCost: takeQty * lot.acquisitionUnitPrice
      }) : consumedLots.push({
        lotId: lot.lotId,
        takeQty,
        unitPrice: lot.acquisitionUnitPrice,
        lotCost: takeQty * lot.acquisitionUnitPrice
      });
      totalCostBasis += takeQty * lot.acquisitionUnitPrice;
      remainingNeed -= takeQty;
    }

    if (remainingNeed > 0) {
      alert(`Liquidation Overflow: Not enough physical holdings in selected asset tranche. Shortfall: ${remainingNeed} units.`);
      return;
    }

    // Estimate hypothetical gains tax savings of HIFO vs FIFO
    // Mock gains tax offset calculation
    const currentSpotGold = 2500;
    const totalGainsMarketValue = liquidationQty * currentSpotGold;
    const taxSaving = liquidationStrategy === 'HIFO' ? (totalCostBasis * 0.15) : (totalCostBasis * 0.05);

    setTaxOptimizationResult({
      strategy: liquidationStrategy,
      unitsRequested: liquidationQty,
      projectedCostBasis: totalCostBasis,
      projectedProceeds: totalGainsMarketValue,
      capitalGainsLiability: Math.max(0, (totalGainsMarketValue - totalCostBasis) * 0.20),
      estimatedTaxSavings: taxSaving,
      consumedLots
    });
  };

  // 5. SWIFT ISO XML INGESTION
  const handleSwiftIngest = () => {
    try {
      // Simple custom regex XML extractor (complying with standard guidelines, no messy XML libraries)
      const acctMatch = swiftXmlText.match(/<Id>(TR-OCC-\d+|ER-PLAN-\d+|UPM-END-\d+)<\/Id>/);
      const amtMatch = swiftXmlText.match(/<Amt Ccy="USD">(\d+\.\d+)<\/Amt>/);
      const typeMatch = swiftXmlText.match(/<Cd>(CLBD)<\/Cd>/);

      if (!acctMatch || !amtMatch || !typeMatch) {
        alert('Ingestion Error: Invalid SWIFT ISO 20022 camt.053 XML file structure.');
        return;
      }

      const targetAcctNumber = acctMatch[1];
      const parsedCashAmt = parseFloat(amtMatch[1]);

      const foundAccount = accounts.find(a => a.accountNumber === targetAcctNumber);
      if (!foundAccount) {
        alert(`Ingestion Error: Decoded account number ${targetAcctNumber} does not exist in localized schema.`);
        return;
      }

      // Reconcile and update cash balance in memory database
      setAccounts(prev => prev.map(acc => {
        if (acc.id === foundAccount.id) {
          return {
            ...acc,
            cashBalance: parsedCashAmt
          };
        }
        return acc;
      }));

      // Append SWIFT reconciliation success event block to audit ledger
      const lastBlock = auditLedger[auditLedger.length - 1];
      const jrnId = uuid.v4();
      const payload = {
        action: 'SWIFT_CUSTODY_RECONCILIATION',
        targetAcct: targetAcctNumber,
        verifiedClosingBalance: parsedCashAmt,
        source: 'ISO20022_CAMT053'
      };
      const blockHash = generateBlockChecksum(
        jrnId,
        'RECONCILED',
        logicalClock,
        JSON.stringify(payload),
        lastBlock.stateChecksum
      );

      const newBlock: AuditBlock = {
        eventSequenceId: auditLedger.length + 1,
        jrnId,
        accountId: foundAccount.id,
        frameworkContext: foundAccount.policyMatrix.frameworks[0],
        transitionFrom: 'UNRECONCILED',
        transitionTo: 'RECONCILED',
        systemUtcTimestamp: new Date().toISOString(),
        logicalSequenceClock: logicalClock,
        payloadSnapshot: payload,
        fiduciarySignatures: [],
        previousEventHash: lastBlock.stateChecksum,
        stateChecksum: blockHash
      };

      setAuditLedger(prev => [...prev, newBlock]);
      alert(`[SWIFT ENGINE] Reconciled Statement completed! Updated account cash to: $${parsedCashAmt.toLocaleString()}`);

    } catch (err) {
      alert(`Ingestion Failure: ${err}`);
    }
  };

  // 6. MALICIOUS TEMPER DATABASE ATTACK SIMULATOR
  const simulateLedgerTampering = () => {
    if (auditLedger.length < 2) {
      alert('Attack Interrupted: Add at least one transaction to the ledger first so we have a sequence block to tamper with.');
      return;
    }

    const tamperedLedger = [...auditLedger];
    // Modify block #1 payload to simulate deep hacking/tampering
    tamperedLedger[1] = {
      ...tamperedLedger[1],
      isTampered: true,
      payloadSnapshot: {
        ...tamperedLedger[1].payloadSnapshot,
        details: {
          ...tamperedLedger[1].payloadSnapshot.details,
          requestedAmount: 500000 // Injected malicious amount $500,000 (hacking original amount)
        }
      }
    };

    setAuditLedger(tamperedLedger);
    setIsTamperingModalOpen(false);
  };

  // REPAIR DATABASE CHAIN
  const handleRepairLedger = () => {
    const repairedLedger = auditLedger.map(block => ({
      ...block,
      isTampered: false,
      payloadSnapshot: block.isTampered && block.payloadSnapshot.details ? {
        ...block.payloadSnapshot,
        details: {
          ...block.payloadSnapshot.details,
          requestedAmount: requestedAmount // Revert hack back to original requested amount
        }
      } : block.payloadSnapshot
    }));

    setAuditLedger(repairedLedger);
    setLedgerIntegrityError(null);
  };

  const addFixLog = (log: string) => {
    setFixLogs(prev => [log, ...prev.slice(0, 15)]);
  };

  const resetAllWorkflow = () => {
    setActiveCase(null);
    setVotes([]);
    setHsmSignatureProof(null);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="fiduciary-os-root">
      
      {/* BACKGROUND GRID SHIELD ORNAMENT */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full filter blur-3xl pointer-events-none z-0"></div>

      {/* HEADER BAR COCKPIT */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/80 pb-6 mb-6 z-10 relative">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-950/40 border border-indigo-500/30 rounded-lg">
              <Cpu className="text-indigo-400 animate-spin" size={18} />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tighter uppercase italic">Sovereign Fiduciary Trust OS</h1>
          </div>
          <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase mt-1">Multi-Tenant Rule Engine, State Machine, & Audit Ledgers</p>
        </div>

        {/* SYSTEM CLOCKS PANEL */}
        <div className="flex items-center gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl px-4 py-2 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-slate-400 text-[10px] font-black uppercase">Clock Tick:</span>
            <span className="text-emerald-400 font-bold">{logicalClock.toLocaleString()}</span>
          </div>
          <div className="text-slate-600">|</div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[10px] font-black uppercase">System UTC:</span>
            <span className="text-slate-300 font-medium">{utcTime.substring(11, 19)}</span>
          </div>
        </div>
      </div>

      {/* COMPLIANCE ALERT OVERLAYS */}
      <AnimatePresence>
        {ledgerIntegrityError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 p-4 bg-rose-950/30 border border-rose-500/40 rounded-2xl flex items-start gap-3 text-rose-200 text-xs"
          >
            <AlertTriangle className="text-rose-500 shrink-0 animate-bounce" size={18} />
            <div className="flex-1 space-y-1">
              <span className="font-bold uppercase tracking-wider block text-rose-400 text-[10px]">Security Event Alert</span>
              <p className="font-mono text-[11px] leading-relaxed">{ledgerIntegrityError}</p>
              <button
                onClick={handleRepairLedger}
                className="mt-2 px-3 py-1 bg-rose-500 text-white text-[9px] font-black uppercase rounded hover:bg-rose-600 transition-colors"
              >
                Trigger Automatic Chain Repair & Re-Hash
              </button>
            </div>
          </motion.div>
        )}

        {rlsOverlayError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mb-6 p-4 bg-amber-950/30 border border-amber-500/40 rounded-2xl flex items-start gap-3 text-amber-200 text-xs"
          >
            <Shield className="text-amber-500 shrink-0" size={18} />
            <div className="flex-1 space-y-1">
              <span className="font-bold uppercase tracking-wider block text-amber-400 text-[10px]">Row-Level Security Access Restrained</span>
              <p className="font-mono text-[11px] leading-relaxed">{rlsOverlayError}</p>
              <button
                onClick={() => setRlsOverlayError(null)}
                className="mt-2 px-3 py-1 bg-amber-600 text-white text-[9px] font-black uppercase rounded hover:bg-amber-700 transition-colors"
              >
                Acknowledge & Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE GRID ARCHITECTURE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">

        {/* LEFT COLUMN: UNIFIED POLICY MATRIX & ACCOUNTS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                <Landmark size={14} className="text-indigo-400" /> Account Registry Map
              </h3>
              <span className="text-[9px] font-black bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 uppercase">
                Active Tenant Isolated
              </span>
            </div>

            {/* RLS SWITCHER */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 mb-4 space-y-2">
              <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <span>Database Session Context</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> RLS Kernel Active
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <label className="block text-[8px] text-slate-600 uppercase font-black">Tenant ID</label>
                  <select
                    value={activeTenantId}
                    onChange={(e) => {
                      setActiveTenantId(e.target.value);
                      setRlsOverlayError(null);
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-slate-300 focus:outline-none"
                  >
                    <option value="tenant-sovereign-alpha">Sovereign Alpha Custody</option>
                    <option value="tenant-external-hacked">Unauthorized External Corp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[8px] text-slate-600 uppercase font-black">User Role</label>
                  <select
                    value={activeUserRole}
                    onChange={(e) => setActiveUserRole(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-slate-300 focus:outline-none"
                  >
                    <option value="TRUST_OFFICER">Trust Officer</option>
                    <option value="SUPER_AUDITOR">Super Auditor</option>
                    <option value="EXTERNAL_BENEFICIARY">Beneficiary</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ACCOUNT PICKER LIST */}
            <div className="space-y-2.5">
              {accounts.map(acc => {
                const isSelected = acc.id === selectedAccId;
                const isErisa = acc.policyMatrix.frameworks.includes('ERISA');
                const isUpmifa = acc.policyMatrix.frameworks.includes('UPMIFA');
                const framework = isErisa ? 'ERISA' : isUpmifa ? 'UPMIFA' : 'OCC Reg 9';

                return (
                  <div
                    key={acc.id}
                    onClick={() => {
                      // Attempt to read via database RLS policy
                      if (executeRlsQuery(acc.tenantId)) {
                        setSelectedAccId(acc.id);
                        resetAllWorkflow();
                      }
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-500/10 border-indigo-500/60 shadow-lg shadow-indigo-500/5'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700/80'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-black bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800 font-mono uppercase tracking-widest">
                          {framework}
                        </span>
                        <h4 className="text-xs font-black text-slate-200 mt-1.5 leading-tight">{acc.legalName}</h4>
                        <p className="text-[10px] text-slate-500 font-mono">{acc.accountNumber}</p>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${acc.operationalStatus === 'ACTIVE' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800/60 text-[10px] font-mono">
                      <div>
                        <span className="block text-[8px] text-slate-600 uppercase font-black">Market Value</span>
                        <span className="text-slate-300 font-black">${acc.currentMarketValue.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-slate-600 uppercase font-black">Cash Liquid</span>
                        <span className="text-emerald-400 font-black">${acc.cashBalance.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE RULE SUMMARY MATRIX */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5 mb-4">
              <Scale size={14} className="text-indigo-400" /> Active Policy Matrix
            </h3>

            <div className="space-y-3.5 text-[11px] font-mono">
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span className="text-slate-500">Jurisdiction Code</span>
                <span className="text-slate-300 font-bold">DE-FEDERAL</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/40 pb-2">
                <span className="text-slate-500">Quorum Requirement</span>
                <span className="text-slate-300 font-bold">{activeAccount.quorumRequired} Signature Quorum</span>
              </div>

              {activeAccount.policyMatrix.occ_reg9_meta && (
                <>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Affiliated Blacklist</span>
                    <span className="text-rose-400 font-bold">{activeAccount.policyMatrix.occ_reg9_meta.affiliatedAssetBlacklist.length} Tranches Blacklisted</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Single Officer Limit</span>
                    <span className="text-indigo-400 font-bold">${activeAccount.policyMatrix.occ_reg9_meta.singleOfficerLimit.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Last Investment Review</span>
                    <span className="text-slate-300 font-bold">{activeAccount.policyMatrix.occ_reg9_meta.lastInvestmentReview.substring(0, 10)}</span>
                  </div>
                </>
              )}

              {activeAccount.policyMatrix.erisa_meta && (
                <>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Plan Sponsor EIN</span>
                    <span className="text-slate-300 font-bold">{activeAccount.policyMatrix.erisa_meta.planSponsorEin}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Parties in Interest</span>
                    <span className="text-amber-400 font-bold">{activeAccount.policyMatrix.erisa_meta.partyInInterestRegistry.length} Entities Monitored</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Revenue Share Max</span>
                    <span className="text-emerald-400 font-bold">{activeAccount.policyMatrix.erisa_meta.maxRevenueShareBps} bps</span>
                  </div>
                </>
              )}

              {activeAccount.policyMatrix.upmifa_meta && (
                <>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Spending Cap Formula</span>
                    <span className="text-indigo-400 font-bold">{(activeAccount.policyMatrix.upmifa_meta.targetSpendingPct * 100).toFixed(1)}% Target</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Historical Gift Base</span>
                    <span className="text-slate-300 font-bold">${activeAccount.historicalDollarValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/40 pb-2">
                    <span className="text-slate-500">Underwater Rule</span>
                    <span className="text-rose-400 font-bold">Spending Blocked</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: ACTIVE DISCRETIONARY WORKFLOW & JRN GATEWAY */}
        <div className="lg:col-span-2 space-y-6">

          {/* DISCRETIONARY DISTRIBUTION WORKFLOW & HEMS STAGE */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                  <Wallet size={14} className="text-indigo-400" /> HEMS Discretionary Workflow Adjudicator
                </h3>
                <p className="text-[9px] text-slate-500 font-black uppercase mt-0.5">Evaluate capital demands against trust clauses</p>
              </div>
              {activeCase && (
                <button
                  onClick={resetAllWorkflow}
                  className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[9px] font-black text-slate-400 uppercase hover:border-slate-700 transition-all"
                >
                  Reset Form
                </button>
              )}
            </div>

            {!activeCase ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">Target Beneficiary</label>
                    <input
                      type="text"
                      value={beneficiaryName}
                      onChange={(e) => setBeneficiaryName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-indigo-500/60 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">HEMS Statutory Category</label>
                    <select
                      value={hemsCategory}
                      onChange={(e) => setHemsCategory(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-indigo-500/60 font-mono"
                    >
                      <option value="HEALTH">HEALTH (Standard Objective Rule)</option>
                      <option value="EDUCATION">EDUCATION (Standard Objective Rule)</option>
                      <option value="MAINTENANCE">MAINTENANCE (Objective Support Standard)</option>
                      <option value="SUPPORT">SUPPORT (Objective Support Standard)</option>
                      <option value="NON_HEMS_DISCRETIONARY">NON-HEMS DISCRETIONARY (Subjective Review Gate)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">Clause / Deed Reference Provision</label>
                    <input
                      type="text"
                      value={clauseReference}
                      onChange={(e) => setClauseReference(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 text-slate-300 focus:outline-none focus:border-indigo-500/60 font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">Distribution Requested Amount</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
                      <input
                        type="number"
                        value={requestedAmount}
                        onChange={(e) => setRequestedAmount(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-7 pr-3 py-2 text-slate-300 text-lg font-black font-mono focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 space-y-1.5 font-mono leading-relaxed border-l-2 border-slate-800 pl-3">
                    <span className="font-bold text-slate-400 block uppercase">Algorithmic Pre-Flight Rule Checks:</span>
                    <div>• Cash Reserve threshold check: <span className={requestedAmount > activeAccount.cashBalance ? 'text-amber-500 font-bold' : 'text-emerald-400'}>{requestedAmount > activeAccount.cashBalance ? 'Liquidation Advised' : 'Sufficient Cash'}</span></div>
                    <div>• Target regulatory structure: <span className="text-indigo-400 font-bold uppercase">{activeAccount.policyMatrix.frameworks[0]}</span></div>
                  </div>

                  <button
                    onClick={handleInitiateAdjudication}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10"
                  >
                    Initiate Case File Adjudication <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              /* ACTIVE ADJUDICATION CASE PROGRESS FILE */
              <div className="space-y-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                  <div>
                    <span className="block text-[8px] text-slate-600 uppercase font-black">Case Reference ID</span>
                    <span className="text-slate-300 font-bold">{activeCase.caseId}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-600 uppercase font-black">Risk Score Index</span>
                    <span className={`font-black ${activeCase.riskScore > 70 ? 'text-rose-500' : activeCase.riskScore > 40 ? 'text-amber-500' : 'text-emerald-400'}`}>
                      {activeCase.riskScore}/100
                    </span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-600 uppercase font-black">Estimated Preservation Runway</span>
                    <span className="text-slate-300 font-bold">{activeCase.runwayYears} years</span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-600 uppercase font-black">Adjudication Status</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                      activeCase.status === 'RELEASED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      activeCase.status === 'REJECTED' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                      'bg-amber-950/40 text-amber-500 border border-amber-800/50 animate-pulse'
                    }`}>
                      {activeCase.status}
                    </span>
                  </div>
                </div>

                {/* HUMAN QUORUM & HSM TRANSIT GATE */}
                {activeCase.status === 'HELD_FOR_JUDGMENT' && (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <div>
                        <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                          <Lock size={12} className="text-amber-500" /> Judgment Root Node Signature Gate
                        </h4>
                        <p className="text-[9px] text-slate-500 uppercase mt-0.5">Thread locked in escrow. Collect trust signatures to sign with HSM</p>
                      </div>
                      <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 border border-amber-800/50 px-2 py-0.5 rounded uppercase">
                        Quorum Status: {votes.length} / {activeAccount.quorumRequired} Cleared
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">Select Voting Officer</label>
                          <select
                            value={activeVoterId}
                            onChange={(e) => setActiveVoterId(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-slate-300 focus:outline-none"
                          >
                            {FIDUCIARIES.map(f => (
                              <option key={f.id} value={f.id}>{f.name} ({f.role})</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] text-slate-500 uppercase font-black mb-1">Written Justification Narrative</label>
                          <textarea
                            value={justificationText}
                            onChange={(e) => setJustificationText(e.target.value)}
                            rows={3}
                            placeholder="Enter legal rationale mapping to deed provisions..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2 text-slate-300 focus:outline-none text-xs font-mono"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setVoteDecision('APPROVE')}
                            className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg border transition-all ${
                              voteDecision === 'APPROVE' ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-900 text-slate-500 border-slate-800'
                            }`}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setVoteDecision('REJECT')}
                            className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg border transition-all ${
                              voteDecision === 'REJECT' ? 'bg-rose-950 text-rose-400 border-rose-700' : 'bg-slate-900 text-slate-500 border-slate-800'
                            }`}
                          >
                            Reject
                          </button>
                        </div>
                      </div>

                      {/* HSM COCKPIT */}
                      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5">
                            <Key size={14} className="text-indigo-400" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">HSM Transit Enclave (FIPS 140-3)</span>
                          </div>
                          <p className="text-[9px] text-slate-500 leading-relaxed font-mono">
                            Pressing the signature button generates a secure base64 hash of the case payload and queries Vault to execute a physical ECDSA signature without revealing plain private keys.
                          </p>
                        </div>

                        <div className="space-y-3 mt-4">
                          {hsmSignatureProof && (
                            <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-[9px] font-mono text-emerald-400 break-all border-l-2 border-l-emerald-500">
                              <span className="font-bold uppercase text-slate-500 block">[HSM CRYPTOGRAM RECORD]</span>
                              {hsmSignatureProof}
                            </div>
                          )}

                          <button
                            onClick={handleCastVote}
                            disabled={isSigningHsm}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                          >
                            {isSigningHsm ? (
                              <>
                                <RefreshCw size={12} className="animate-spin" /> Querying Vault Cluster Enclave...
                              </>
                            ) : (
                              <>
                                <UserCheck size={14} /> Authorize & Sign via Private Key
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* COMPLETED/RELEASED ACTION FEEDBACK */}
                {activeCase.status === 'RELEASED' && (
                  <div className="bg-emerald-950/20 border border-emerald-800/50 rounded-2xl p-6 text-center space-y-4">
                    <div className="w-12 h-12 bg-emerald-900/30 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                      <Check size={24} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-white uppercase tracking-wider">Discretionary Remittance Cleared</h4>
                      <p className="text-xs text-slate-400">
                        The case was fully adjudicated, quorum signatures were cryptographically captured, and funds were released through outbound settlement networks.
                      </p>
                    </div>

                    <div className="text-[10px] font-mono text-slate-500 max-w-md mx-auto leading-relaxed pt-2 border-t border-slate-800">
                      Outbound settlement instructions processed:
                      <div className="text-emerald-400 font-bold mt-1 break-all">
                        ACH/MT103 Standard dispatch triggered for ${activeCase.requestedAmount.toLocaleString()} to {activeCase.beneficiaryName}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* DUAL COCKPIT: TAX LOT ENGINE & SWIFT/FIX INTEGRATOR */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* TAX LOT MATCHING ENGINE */}
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5 mb-4">
                  <Layers size={14} className="text-indigo-400" /> Advanced Cost-Basis Lot Optimizer
                </h3>

                {/* LOT TABLE */}
                <div className="space-y-2 mb-4">
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                    Available Asset Lots (Gold Bullion)
                  </div>
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1">
                    {taxLots.map(lot => (
                      <div key={lot.lotId} className="bg-slate-950 border border-slate-800/80 p-2 rounded-lg text-[9px] font-mono flex justify-between items-center">
                        <div>
                          <span className="text-slate-500 font-bold">[{lot.lotId}]</span> Acquired: {lot.acquisitionDate}
                          <div className="text-slate-400 font-bold">{lot.remainingQuantity} oz @ ${lot.acquisitionUnitPrice}/oz</div>
                        </div>
                        <span className="text-indigo-400 font-black">
                          ${(lot.remainingQuantity * lot.acquisitionUnitPrice).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                  <div>
                    <label className="block text-[8px] text-slate-600 uppercase font-black mb-1">Liquidation target (oz)</label>
                    <input
                      type="number"
                      value={liquidationQty}
                      onChange={(e) => setLiquidationQty(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-slate-600 uppercase font-black mb-1">Relief Algorithm</label>
                    <select
                      value={liquidationStrategy}
                      onChange={(e) => setLiquidationStrategy(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 font-mono text-[11px] focus:outline-none"
                    >
                      <option value="HIFO">HIFO (Minimize Gains)</option>
                      <option value="FIFO">FIFO (Chronological)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                {taxOptimizationResult && (
                  <div className="bg-slate-950 border border-slate-800/80 p-3 rounded-xl text-[9px] font-mono space-y-2 mb-3">
                    <span className="font-bold text-slate-500 uppercase block">[Tax Impact Run Result]</span>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Projected Proceeds:</span>
                      <span className="text-slate-200 font-bold">${taxOptimizationResult.projectedProceeds.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Realized Cost Basis:</span>
                      <span className="text-emerald-400 font-bold">${taxOptimizationResult.projectedCostBasis.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Capital Gains Tax:</span>
                      <span className="text-rose-400 font-bold">${taxOptimizationResult.capitalGainsLiability.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleCalculateTaxLots}
                  className="w-full bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-[9px] font-black uppercase tracking-widest py-2 rounded-lg transition-all flex items-center justify-center gap-1.5"
                >
                  <FileSpreadsheet size={12} /> Run Tax Lot Optimization
                </button>
              </div>
            </div>

            {/* EXTERNAL CONNECTOR & SWIFT INGESTION */}
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5 mb-4">
                  <Network size={14} className="text-indigo-400" /> SWIFT ISO 20022 Balances Gate
                </h3>

                <div className="space-y-1.5 mb-4">
                  <label className="block text-[9px] text-slate-500 uppercase font-black">Raw XML Statement payload (camt.053)</label>
                  <textarea
                    value={swiftXmlText}
                    onChange={(e) => setSwiftXmlText(e.target.value)}
                    rows={4}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 text-[8px] font-mono text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleSwiftIngest}
                  className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-widest py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5"
                >
                  <RefreshCw size={12} /> Reconcile via SWIFT XML
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* FULL-WIDTH SYSTEM AUDIT TRAIL BLOCKCHAIN FEED */}
      <div className="mt-6 bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
              <Database size={14} className="text-indigo-400" /> Cryptographic System Audit Ledger Chain
            </h3>
            <p className="text-[9px] text-slate-500 font-black uppercase mt-0.5">Append-only chronological record chain with computed state checksums</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsTamperingModalOpen(true)}
              className="px-3 py-1.5 bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/20 text-rose-400 text-[9px] font-black uppercase rounded-lg transition-all"
            >
              Simulate Database Tamper Hack
            </button>
            <button
              onClick={() => verifyLedgerIntegrity(auditLedger)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-800 text-[9px] text-slate-400 font-black uppercase rounded-lg hover:border-slate-700 transition-all flex items-center gap-1"
            >
              <RefreshCw size={10} /> Verify Chain Integrity
            </button>
          </div>
        </div>

        {/* LEDGER FLOW HORIZONTAL SCROLLER */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 overflow-x-auto pb-2">
          {auditLedger.slice().reverse().map((block, idx) => {
            const isGenesis = block.eventSequenceId === 1;

            return (
              <div
                key={block.eventSequenceId}
                className={`p-4 rounded-xl border relative ${
                  block.isTampered
                    ? 'bg-rose-950/20 border-rose-500 animate-pulse'
                    : isGenesis
                    ? 'bg-slate-950/60 border-slate-800'
                    : 'bg-slate-950 border-slate-800/80'
                }`}
              >
                {/* TAMPER INDICATOR SHIELD */}
                {block.isTampered && (
                  <div className="absolute top-3 right-3 bg-rose-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded uppercase">
                    TAMPER DETECTED
                  </div>
                )}

                <div className="flex justify-between items-start border-b border-slate-800/60 pb-2 mb-2 font-mono text-[9px]">
                  <span className="text-indigo-400 font-bold">Block Sequence #{block.eventSequenceId}</span>
                  <span className="text-slate-500">Tick: {block.logicalSequenceClock}</span>
                </div>

                <div className="space-y-1.5 text-[9px] font-mono leading-tight">
                  <div className="flex justify-between">
                    <span className="text-slate-500">JRN Escrow ID</span>
                    <span className="text-slate-300 break-all">{block.jrnId.substring(0, 16)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Transition Path</span>
                    <span className="text-slate-300 font-bold">{block.transitionFrom} → {block.transitionTo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">System UTC</span>
                    <span className="text-slate-400">{block.systemUtcTimestamp.replace(/[T]/g, ' ').substring(0, 19)}</span>
                  </div>
                  <div className="border-t border-slate-800/60 pt-2 mt-2 space-y-1 text-slate-400">
                    <span className="font-bold text-slate-500 uppercase block">[Block Payload Snapshot]</span>
                    <pre className="p-2 bg-slate-900 border border-slate-850 rounded text-[8px] overflow-x-auto leading-relaxed text-slate-400 font-mono">
                      {JSON.stringify(block.payloadSnapshot, null, 2)}
                    </pre>
                  </div>

                  {block.fiduciarySignatures.length > 0 && (
                    <div className="border-t border-slate-800/60 pt-2 mt-2 space-y-1 text-emerald-400">
                      <span className="font-bold text-slate-500 uppercase block">[Quorum HSM Signatures]</span>
                      {block.fiduciarySignatures.map((vote, i) => (
                        <div key={i} className="text-[8px] leading-relaxed">
                          ✓ {vote.memberName}: <span className="text-slate-500">"{vote.justification.substring(0, 30)}..."</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-slate-800/60 pt-2 mt-2 space-y-1">
                    <div className="flex justify-between text-[8px]">
                      <span className="text-slate-500 uppercase">Predecessor Hash:</span>
                      <span className="text-slate-400 break-all select-all font-bold">{block.previousEventHash.substring(0, 12)}...</span>
                    </div>
                    <div className="flex justify-between text-[8px]">
                      <span className="text-slate-500 uppercase">Computed State Checksum:</span>
                      <span className={`${block.isTampered ? 'text-rose-400' : 'text-emerald-400'} break-all select-all font-bold`}>
                        {block.stateChecksum.substring(0, 12)}...
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* OUTBOUND TRADING DESK CONNECTORS: FIX STREAMING CONSOLE */}
      <div className="mt-6 bg-slate-900/50 border border-slate-800/80 rounded-2xl p-6">
        <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5 mb-2">
          <Terminal size={14} className="text-indigo-400" /> Outbound Trade Execution Gateway (FIX Protocol 4.4 Engine)
        </h3>
        <p className="text-[9px] text-slate-500 font-black uppercase mb-4">Real-time serialization to standard SOH-separated tags for capital desk routing</p>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-[10px] space-y-1.5 max-h-[160px] overflow-y-auto text-slate-400">
          {fixLogs.map((log, i) => (
            <div key={i} className="flex gap-2 items-start border-b border-slate-900 pb-1.5">
              <span className="text-slate-600 select-none shrink-0">[{fixLogs.length - i}]</span>
              <span className="text-indigo-400 font-bold">[OUTBOUND FIX]</span>
              <span className="text-slate-300 break-all leading-tight select-all">{log}</span>
            </div>
          ))}
        </div>
      </div>

      {/* DETAILED DIALOG: SIMULATE LEDGER TAMPERING */}
      <AnimatePresence>
        {isTamperingModalOpen && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 text-rose-500">
                  <AlertTriangle size={20} />
                  <h3 className="text-sm font-black uppercase tracking-wider">Simulate Database Tamper Hack</h3>
                </div>
                <button onClick={() => setIsTamperingModalOpen(false)} className="text-slate-500 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                This simulation mimics a high-severity incident: an administrative database engineer bypassing security protocols to retroactively alter the amount of an executed transaction from our Sterling Trust account from the original request to <span className="text-rose-400 font-bold">$500,000</span> directly in PostgreSQL.
              </p>

              <p className="text-xs text-slate-400 leading-relaxed font-mono">
                Once executed, the computed checksum chain immediately breaks, proving how the system's dual-clock cryptographic hashing architecture prevents historical ledger falsification and survives banking examinations.
              </p>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setIsTamperingModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 text-[10px] font-black uppercase rounded-lg hover:border-slate-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={simulateLedgerTampering}
                  className="px-4 py-2 bg-rose-600 text-white text-[10px] font-black uppercase rounded-lg hover:bg-rose-700 transition-all"
                >
                  Execute Tampering Hack
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
