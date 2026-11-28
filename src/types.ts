export interface UserState {
  role: string;
  isVerified: boolean;
  walletConnected: boolean;
  walletAddress: string;
  cafAgentId: string;
}

export enum AuditEventType {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  SEC_ALERT = 'SEC_ALERT',
  TRANSFER = 'TRANSFER',
  MINT = 'MINT',
  SYSTEM_ACCESS = 'SYSTEM_ACCESS',
  MARQETA_TOKENIZATION = 'MARQETA_TOKENIZATION',
  CARD_REVEAL_SENSITIVE = 'CARD_REVEAL_SENSITIVE'
}

export interface AuditEnvelope {
  id: string;
  timestamp: string;
  type: AuditEventType | string;
  eventType?: AuditEventType;
  txHash?: string;
  blockNumber?: number;
  network?: string;
  gasUsed?: string;
  origin?: string;
  destination?: string;
  amount?: string;
  status?: string;
  metadata?: Record<string, any>;
  message?: string;
  source?: string;
}

export interface CreditProduct {
  id: string;
  name: string;
  limit: number;
  rate: number;
  status: string;
}

export interface PayoutPocket {
  id: string;
  name: string;
  balance: number;
}

export interface PayoutCard {
  id: string;
  holder: string;
  lastFour: string;
  status: string;
  balance: number;
  pockets: PayoutPocket[];
}

export interface PayoutTransaction {
  id: string;
  cardId?: string;
  type: string;
  amount?: number;
  timestamp: string;
  details: Record<string, any>;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  value: number;
  jurisdiction?: string;
  currency?: string;
}

export type MainTab = string;
export type AuditEntry = AuditEnvelope;

// --- Systemaccounting & Financial Type System (Layer 1 & Layer 2) ---
export type InstrumentType =
  | 'settlement_balance'
  | 'deposit_claim'
  | 'loan_claim'
  | 'equity'
  | 'tax_liability'
  | 'invoice'
  | 'wage'
  | 'commodity';

export type ClaimType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'CLAIM' | 'SETTLEMENT';

export interface Position {
  owner: string;
  instrument: string;
  instrumentType: InstrumentType;
  quantity: string;
  scale: number;
  claimType: ClaimType;
  counterparty?: string;
  maturity?: string;
}

export interface ScaledAmount {
  amount: string; // Integer minor units (e.g. "1000")
  scale: number;  // 3 -> 1.000
}

export interface TransactionLine {
  id: string;
  account: string;
  instrument: string;
  instrumentType: InstrumentType;
  direction: 'credit' | 'debit';
  amount: string; // Integer representation
  scale: number;
  description?: string;
}

export interface TransactionApproval {
  party: string;
  timestamp: string;
  signature: string;
  keyId: string;
  transactionHash: string;
}

export interface SystemAccountingTransaction {
  id: string;
  idempotencyKey: string;
  status: 'PENDING' | 'SETTLED' | 'REJECTED' | 'FAILED';
  currency: string;
  lines: TransactionLine[];
  approvals: TransactionApproval[];
  rulesApplied: string[];
  previousHash: string;
  transactionHash: string;
  createdAt: string;
  finalizedAt?: string;
  cgaBivector?: {
    basis: string; // e.g. "GroceryStore ^ JacobWebb"
    magnitude: number;
    orientation: number; // +1 or -1
    spaceCoords: [number, number, number, number, number]; // 5D coords: [Goods, Services, Inventory, Debtor, Creditor]
  };
  carsMetadata?: {
    tas: string;
    betc: string;
    alc: string;
    ussgl: string;
    carsStatus: 'PENDING' | 'RECONCILED' | 'EXCEPTION';
  };
}

// --- CAF (Capital Allocation Facility) Loan Engine ---
export interface FacilityCollateral {
  collateralId: string;
  facilityId: string;
  asset: string;
  appraisedValue: number;
  haircut: number; // e.g. 0.25 (25%)
  eligibleValue: number; // appraisedValue * (1 - haircut)
  priority: number;
  status: 'PERFECTED' | 'PENDING' | 'RELEASED';
}

export interface FacilityLoan {
  facilityId: string;
  borrower: string;
  agent: string; // CAF Agent ID
  lenders: Array<{ lenderId: string; sharePct: number; commitmentAmount: number }>;
  currency: string;
  commitment: number;
  drawn: number;
  undrawn: number;
  maturity: string;
  rate: {
    type: 'empirical' | 'fixed' | 'spread';
    value: number; // e.g. 0.075 (7.5%)
    benchmark: string;
  };
  collateral: FacilityCollateral[];
  covenants: {
    maxLtv: number;       // e.g. 0.70 (70%)
    minDscr: number;      // e.g. 1.25
    maxDebtToEbitda: number; // e.g. 3.5
  };
  metrics: {
    currentLtv: number;
    currentDscr: number;
    debtToEbitda: number;
    facilityUtilization: number;
    returnOnCapital: number;
  };
  status: 'ACTIVE' | 'RESTRICTED' | 'DEFAULT' | 'MATURED';
}

export interface SCorpOperatingPerformance {
  companyName: string;
  revenue: number;
  expenses: number;
  operatingMargin: number;
  operatingProfit: number;
  cashFlow: number;
  existingDebt: number;
  debtService: number;
  facilityRequested: number;
  publishedAt: string;
}

// --- CARS / Treasury Subledger ---
export interface GeneralFundSubledger {
  cash: number;
  borrowings: number;
  debt: number;
  receipts: number;
  disbursements: number;
  accountsReceivable: number;
  otherAssets: number;
  liabilities: number;
  intergovernmentalAccounts: number;
  fundBalanceWithTreasury: number; // USSGL 101000
}

export interface CarsReportingEntry {
  id: string;
  transactionId: string;
  tas: string;
  betc: string;
  alc: string;
  ussgl: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: 'SETTLED' | 'PENDING' | 'RECONCILED';
  carsStatus: 'SUBMITTED' | 'ACCEPTED' | 'DISCREPANCY' | 'RECONCILED';
  timestamp: string;
}

export interface Order {
  id: string;
  title: string;
  status: string;
  amount: number;
  createdAt: string;
  customer?: string;
  items?: any[];
}

export interface CorporateResolution {
  id: string;
  title: string;
  body: string;
  status: 'DRAFT' | 'ADOPTED' | 'EXECUTED';
  adoptedDate?: string;
  signatories: string[];
}

export interface SecurityInterest {
  id: string;
  debtor: string;
  securedParty: string;
  collateralDescription: string;
  filingDate: string;
  jurisdiction: string;
  status: 'PERFECTED' | 'LAPSED' | 'TERMINATED';
}

// --- Visa Token Service (VTS) & Push Provisioning Suite ---
export interface ResponseStatus {
  code: string;
  message: string;
}

export interface PushProvisioningActivationPayload {
  action: 'INITIATE' | 'PROVISION' | 'ACTIVATE' | 'SUSPEND' | 'RESUME' | 'DELETE';
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  responseStatus: ResponseStatus;
  timestamp: string; // ISO 8601 string
  vtsTraceId: string;
}

export type TokenStatus = 'PENDING' | 'PROVISIONED' | 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type ProvisioningAction = 'INITIATE' | 'PROVISION' | 'ACTIVATE' | 'SUSPEND' | 'RESUME' | 'DELETE';
export type TargetWallet = 'APPLE_PAY' | 'GOOGLE_PAY' | 'SAMSUNG_PAY' | 'MERCHANT_ON_FILE' | 'CUSTOM_APP';

export interface CardToken {
  id: string;
  userId: string;
  vtsTraceId: string;
  cardLastFour: string;
  tokenLastFour: string;
  tokenExpMonth: number;
  tokenExpYear: number;
  targetWallet: TargetWallet;
  status: TokenStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TokenProvisioningHistory {
  historyId: string;
  tokenId: string;
  vtsTraceId: string;
  action: ProvisioningAction;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  responseCode?: string;
  responseMessage?: string;
  rawPayload: any;
  eventTimestamp: string;
  createdAt: string;
}

export interface DLQJob {
  id: string;
  originalJobId?: string;
  failedAt: string;
  attemptsMade: number;
  errorReason: string;
  payload: {
    vtsTraceId: string;
    action: ProvisioningAction;
    status: string;
    responseStatus: ResponseStatus;
    timestamp: string;
    rawPayload: any;
  };
}


