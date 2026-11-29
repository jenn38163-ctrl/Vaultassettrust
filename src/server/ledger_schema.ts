import { sql, relations } from 'drizzle-orm';
import {
  pgTable,
  text,
  varchar,
  bigint,
  boolean,
  timestamp,
  integer,
  jsonb,
  date,
  uuid,
  index,
  uniqueIndex,
  check
} from 'drizzle-orm/pg-core';
import crypto from 'crypto';

/**
 * Authoritative PostgreSQL Ledger Schema
 *
 * Provides strongly-typed, tenant-scoped relational schemas with strict
 * accounting integrity constraints for:
 * 1. `accounts` (Chart of Accounts, integer cent balances, normal balances)
 * 2. `journal_entries` (Double-entry transaction headers, SHA-256 hash-chaining)
 * 3. `journal_lines` (Individual debit/credit movements, exact integer cents)
 * 4. `idempotency_keys` (Durable replay protection, request hash verification)
 * 5. `tenant_ledger_sequences` (Cluster-safe monotonic sequence counter)
 */

// ============================================================================
// 1. DOMAIN TYPES & CONSTANTS
// ============================================================================

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type NormalBalance = 'DEBIT' | 'CREDIT';
export type IdempotencyStatus = 'PROCESSING' | 'COMMITTED' | 'FAILED';

export const VALID_ACCOUNT_TYPES: ReadonlyArray<AccountType> = [
  'ASSET',
  'LIABILITY',
  'EQUITY',
  'REVENUE',
  'EXPENSE'
];

export const VALID_NORMAL_BALANCES: ReadonlyArray<NormalBalance> = ['DEBIT', 'CREDIT'];
export const GENESIS_BLOCK_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

// ============================================================================
// 2. DRIZZLE ORM TABLE SCHEMAS
// ============================================================================

/**
 * Table: `accounts`
 * Stores tenant-partitioned financial accounts with balance in exact integer cents.
 */
export const accounts = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: varchar('tenant_id', { length: 64 }).notNull(),
    code: varchar('code', { length: 32 }).notNull(),
    name: text('name').notNull(),
    type: varchar('type', { length: 20 }).$type<AccountType>().notNull(),
    normal: varchar('normal', { length: 10 }).$type<NormalBalance>().notNull(),
    balanceCents: bigint('balance_cents', { mode: 'number' }).notNull().default(0),
    allowNegative: boolean('allow_negative').notNull().default(false),
    verified: boolean('verified').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    uniqueIndex('unq_tenant_account_code').on(table.tenantId, table.code),
    index('idx_accounts_tenant').on(table.tenantId),
    index('idx_accounts_tenant_code').on(table.tenantId, table.code),
    check('chk_account_balance', sql`allow_negative = TRUE OR balance_cents >= 0`),
    check('chk_account_type', sql`type IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')`),
    check('chk_account_normal', sql`normal IN ('DEBIT', 'CREDIT')`)
  ]
);

/**
 * Table: `journal_entries`
 * Immutable double-entry transaction headers linked in an append-only cryptographic hash chain.
 */
export const journalEntries = pgTable(
  'journal_entries',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    sequenceNum: bigint('sequence_num', { mode: 'number' }).notNull(),
    tenantId: varchar('tenant_id', { length: 64 }).notNull(),
    date: date('date').notNull(),
    memo: text('memo').notNull(),
    anchor: text('anchor'),
    prevHash: varchar('prev_hash', { length: 64 }).notNull(),
    blockHash: varchar('block_hash', { length: 64 }).notNull(),
    signature: text('signature').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    uniqueIndex('unq_tenant_journal_seq').on(table.tenantId, table.sequenceNum),
    index('idx_journals_tenant').on(table.tenantId),
    index('idx_journals_tenant_seq').on(table.tenantId, table.sequenceNum),
    index('idx_journals_created').on(table.tenantId, table.createdAt)
  ]
);

/**
 * Table: `journal_lines`
 * Individual debit and credit line items.
 * Constraints enforce strictly positive movement and that a line cannot contain both debit and credit.
 */
export const journalLines = pgTable(
  'journal_lines',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    journalId: varchar('journal_id', { length: 64 })
      .notNull()
      .references(() => journalEntries.id, { onDelete: 'restrict' }),
    tenantId: varchar('tenant_id', { length: 64 }).notNull(),
    accountCode: varchar('account_code', { length: 32 }).notNull(),
    name: text('name').notNull(),
    debitCents: bigint('debit_cents', { mode: 'number' }).notNull().default(0),
    creditCents: bigint('credit_cents', { mode: 'number' }).notNull().default(0),
    lineOrder: integer('line_order').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    index('idx_lines_journal').on(table.journalId),
    index('idx_lines_tenant_account').on(table.tenantId, table.accountCode),
    check('chk_debit_cents_non_negative', sql`debit_cents >= 0`),
    check('chk_credit_cents_non_negative', sql`credit_cents >= 0`),
    check('chk_positive_movement', sql`debit_cents > 0 OR credit_cents > 0`),
    check('chk_not_both', sql`debit_cents = 0 OR credit_cents = 0`)
  ]
);

/**
 * Table: `idempotency_keys`
 * Durable, tenant-scoped registry preventing duplicate execution of financial requests.
 */
export const idempotencyKeys = pgTable(
  'idempotency_keys',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    tenantId: varchar('tenant_id', { length: 64 }).notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 128 }).notNull(),
    requestHash: varchar('request_hash', { length: 64 }).notNull(),
    status: varchar('status', { length: 20 }).$type<IdempotencyStatus>().notNull(),
    responseStatus: integer('response_status'),
    responseBody: jsonb('response_body'),
    lockedAt: timestamp('locked_at', { withTimezone: true }).defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    uniqueIndex('unq_tenant_idempotency_key').on(table.tenantId, table.idempotencyKey),
    index('idx_idempotency_tenant_key').on(table.tenantId, table.idempotencyKey),
    check('chk_idempotency_status', sql`status IN ('PROCESSING', 'COMMITTED', 'FAILED')`)
  ]
);

/**
 * Table: `tenant_ledger_sequences`
 * Monotonically increasing sequence counters per tenant for cluster-safe journal numbering.
 */
export const tenantLedgerSequences = pgTable(
  'tenant_ledger_sequences',
  {
    tenantId: varchar('tenant_id', { length: 64 }).primaryKey(),
    lastSequence: bigint('last_sequence', { mode: 'number' }).notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
  }
);

/**
 * Table: `ledger_projection_outbox`
 * Tracks non-authoritative projection state to Firestore and guarantees isolation.
 */
export const ledgerProjectionOutbox = pgTable(
  'ledger_projection_outbox',
  {
    id: varchar('id', { length: 64 }).primaryKey(),
    tenantId: varchar('tenant_id', { length: 64 }).notNull(),
    journalId: varchar('journal_id', { length: 64 }).notNull(),
    sequenceNum: bigint('sequence_num', { mode: 'number' }).notNull(),
    projectionTarget: varchar('projection_target', { length: 64 }).notNull().default('FIRESTORE_DOCUMENT_STORE'),
    status: varchar('status', { length: 32 }).notNull(),
    payload: jsonb('payload').notNull(),
    retryCount: integer('retry_count').notNull().default(0),
    lastError: text('last_error'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    projectedAt: timestamp('projected_at', { withTimezone: true })
  },
  (table) => [
    index('idx_projection_outbox_tenant_status').on(table.tenantId, table.status),
    index('idx_projection_outbox_journal').on(table.journalId)
  ]
);

export const DATABASE_AUTHORITY_MATRIX = {
  FINANCIAL_SYSTEM_OF_RECORD: 'POSTGRESQL',
  APPLICATION_DOCUMENT_LAYER: 'FIRESTORE',
  AUTH_IDENTITY_PROVIDER: 'SERVER_AUTHORITATIVE_JWT',
  AUDIT_EVIDENCE_LAYER: 'CRYPTOGRAPHIC_HASH_CHAIN',
  IS_FIRESTORE_AUTHORITATIVE_FOR_BALANCES: false
} as const;

// ============================================================================
// 3. RELATIONS DEFINITIONS
// ============================================================================

export const journalEntriesRelations = relations(journalEntries, ({ many }) => ({
  lines: many(journalLines)
}));

export const journalLinesRelations = relations(journalLines, ({ one }) => ({
  journal: one(journalEntries, {
    fields: [journalLines.journalId],
    references: [journalEntries.id]
  })
}));

// ============================================================================
// 4. TYPESCRIPT INTERFACES
// ============================================================================

export interface AccountRecord {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  type: AccountType;
  normal: NormalBalance;
  balanceCents: number;
  allowNegative: boolean;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JournalLineInput {
  code: string;
  name?: string;
  debitCents: number;
  creditCents: number;
}

export interface JournalLineRecord {
  id: string;
  journalId: string;
  tenantId: string;
  accountCode: string;
  name: string;
  debitCents: number;
  creditCents: number;
  lineOrder: number;
  createdAt: string;
}

export interface JournalEntryRecord {
  id: string;
  sequenceNum: number;
  tenantId: string;
  date: string;
  memo: string;
  anchor: string;
  prevHash: string;
  blockHash: string;
  signature: string;
  lines: JournalLineRecord[];
  createdAt: string;
}

export interface IdempotencyKeyRecord {
  id: string;
  tenantId: string;
  idempotencyKey: string;
  requestHash: string;
  status: IdempotencyStatus;
  responseStatus: number | null;
  responseBody: any;
  lockedAt: string | null;
  createdAt: string;
}

export interface TenantSequenceRecord {
  tenantId: string;
  lastSequence: number;
  updatedAt: string;
}

// Aliases matching existing code conventions
export type FinancialAccountRecord = AccountRecord;
export type DurableIdempotencyRecord = IdempotencyKeyRecord;

// ============================================================================
// 5. POSTGRESQL DDL STRINGS
// ============================================================================

export const ACCOUNTS_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id VARCHAR(64) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name TEXT NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')),
  normal VARCHAR(10) NOT NULL CHECK (normal IN ('DEBIT', 'CREDIT')),
  balance_cents BIGINT NOT NULL DEFAULT 0,
  allow_negative BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unq_tenant_account_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_account_balance CHECK (allow_negative = TRUE OR balance_cents >= 0)
);

CREATE INDEX IF NOT EXISTS idx_accounts_tenant ON accounts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_accounts_tenant_code ON accounts(tenant_id, code);
`;

export const JOURNAL_ENTRIES_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS journal_entries (
  id VARCHAR(64) PRIMARY KEY,
  sequence_num BIGINT NOT NULL,
  tenant_id VARCHAR(64) NOT NULL,
  date DATE NOT NULL,
  memo TEXT NOT NULL,
  anchor TEXT,
  prev_hash VARCHAR(64) NOT NULL,
  block_hash VARCHAR(64) NOT NULL,
  signature TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unq_tenant_journal_seq UNIQUE (tenant_id, sequence_num)
);

CREATE INDEX IF NOT EXISTS idx_journals_tenant ON journal_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_journals_tenant_seq ON journal_entries(tenant_id, sequence_num);
CREATE INDEX IF NOT EXISTS idx_journals_created ON journal_entries(tenant_id, created_at);
`;

export const JOURNAL_LINES_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS journal_lines (
  id VARCHAR(64) PRIMARY KEY,
  journal_id VARCHAR(64) NOT NULL REFERENCES journal_entries(id) ON DELETE RESTRICT,
  tenant_id VARCHAR(64) NOT NULL,
  account_code VARCHAR(32) NOT NULL,
  name TEXT NOT NULL,
  debit_cents BIGINT NOT NULL DEFAULT 0 CHECK (debit_cents >= 0),
  credit_cents BIGINT NOT NULL DEFAULT 0 CHECK (credit_cents >= 0),
  line_order INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_positive_movement CHECK (debit_cents > 0 OR credit_cents > 0),
  CONSTRAINT chk_not_both CHECK (debit_cents = 0 OR credit_cents = 0)
);

CREATE INDEX IF NOT EXISTS idx_lines_journal ON journal_lines(journal_id);
CREATE INDEX IF NOT EXISTS idx_lines_tenant_account ON journal_lines(tenant_id, account_code);
`;

export const IDEMPOTENCY_KEYS_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS idempotency_keys (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('PROCESSING', 'COMMITTED', 'FAILED')),
  response_status INT,
  response_body JSONB,
  locked_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unq_tenant_idempotency_key UNIQUE (tenant_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_idempotency_tenant_key ON idempotency_keys(tenant_id, idempotency_key);
`;

export const TENANT_SEQUENCES_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS tenant_ledger_sequences (
  tenant_id VARCHAR(64) PRIMARY KEY,
  last_sequence BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

export const IMMUTABILITY_TRIGGERS_DDL = `
CREATE OR REPLACE FUNCTION fn_prevent_financial_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE_RECORD_VIOLATION: Committed financial journals and lines cannot be updated or deleted. Issue a reversing/adjusting journal entry instead.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_journal_update ON journal_entries;
CREATE TRIGGER trg_prevent_journal_update
BEFORE UPDATE OR DELETE ON journal_entries
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();

DROP TRIGGER IF EXISTS trg_prevent_lines_update ON journal_lines;
CREATE TRIGGER trg_prevent_lines_update
BEFORE UPDATE OR DELETE ON journal_lines
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();
`;

// Compatibility views mapping canonical names to financial_* table names
export const COMPATIBILITY_VIEWS_DDL = `
-- Dual-table alias views ensuring both table naming conventions resolve transparently
CREATE OR REPLACE VIEW financial_accounts AS SELECT * FROM accounts;
CREATE OR REPLACE VIEW financial_journals AS SELECT * FROM journal_entries;
CREATE OR REPLACE VIEW financial_journal_lines AS SELECT * FROM journal_lines;
CREATE OR REPLACE VIEW durable_idempotency AS SELECT * FROM idempotency_keys;
`;

export const PROJECTION_OUTBOX_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS ledger_projection_outbox (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  journal_id VARCHAR(64) NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  sequence_num BIGINT NOT NULL,
  projection_target VARCHAR(64) NOT NULL DEFAULT 'FIRESTORE_DOCUMENT_STORE',
  status VARCHAR(32) NOT NULL CHECK (status IN ('PENDING', 'PROJECTED', 'FAILED')),
  payload JSONB NOT NULL,
  retry_count INT NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  projected_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_projection_outbox_tenant_status ON ledger_projection_outbox(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_projection_outbox_journal ON ledger_projection_outbox(journal_id);
`;

export const LEDGER_SCHEMA_DDL = `
-- PostgreSQL DDL for Authoritative Double-Entry Financial Ledger
${ACCOUNTS_TABLE_DDL}
${JOURNAL_ENTRIES_TABLE_DDL}
${JOURNAL_LINES_TABLE_DDL}
${IDEMPOTENCY_KEYS_TABLE_DDL}
${TENANT_SEQUENCES_TABLE_DDL}
${PROJECTION_OUTBOX_TABLE_DDL}
${IMMUTABILITY_TRIGGERS_DDL}
${COMPATIBILITY_VIEWS_DDL}
`;

// ============================================================================
// 6. DOMAIN VALIDATION HELPERS
// ============================================================================

export function validateAccountData(account: Partial<AccountRecord>): { valid: boolean; error?: string } {
  if (!account.tenantId || typeof account.tenantId !== 'string' || account.tenantId.trim() === '') {
    return { valid: false, error: 'tenantId is required.' };
  }
  if (!account.code || typeof account.code !== 'string' || account.code.trim() === '') {
    return { valid: false, error: 'Account code is required.' };
  }
  if (!account.name || typeof account.name !== 'string' || account.name.trim() === '') {
    return { valid: false, error: 'Account name is required.' };
  }
  if (!account.type || !VALID_ACCOUNT_TYPES.includes(account.type)) {
    return { valid: false, error: `Invalid account type '${account.type}'. Must be one of ${VALID_ACCOUNT_TYPES.join(', ')}.` };
  }
  if (!account.normal || !VALID_NORMAL_BALANCES.includes(account.normal)) {
    return { valid: false, error: `Invalid normal balance '${account.normal}'. Must be DEBIT or CREDIT.` };
  }
  if (account.balanceCents !== undefined && (!Number.isSafeInteger(account.balanceCents) || (!account.allowNegative && account.balanceCents < 0))) {
    return { valid: false, error: 'Account balance must be an integer cents value >= 0 unless allowNegative is enabled.' };
  }
  return { valid: true };
}

export function validateDoubleEntryBalance(lines: JournalLineInput[]): { valid: boolean; totalDebitsCents: number; totalCreditsCents: number; error?: string } {
  if (!lines || !Array.isArray(lines) || lines.length < 2) {
    return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: 'Double-entry journal requires at least two lines.' };
  }

  let totalDebits = 0;
  let totalCredits = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.code || typeof line.code !== 'string' || line.code.trim() === '') {
      return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: `Line ${i + 1} is missing an account code.` };
    }
    if (!Number.isSafeInteger(line.debitCents) || line.debitCents < 0) {
      return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: `Line ${i + 1} debit must be a non-negative integer cents value.` };
    }
    if (!Number.isSafeInteger(line.creditCents) || line.creditCents < 0) {
      return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: `Line ${i + 1} credit must be a non-negative integer cents value.` };
    }
    if (line.debitCents === 0 && line.creditCents === 0) {
      return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: `Line ${i + 1} must specify a non-zero debit or credit amount.` };
    }
    if (line.debitCents > 0 && line.creditCents > 0) {
      return { valid: false, totalDebitsCents: 0, totalCreditsCents: 0, error: `Line ${i + 1} cannot have both debit and credit amounts.` };
    }
    totalDebits += line.debitCents;
    totalCredits += line.creditCents;
  }

  if (totalDebits !== totalCredits) {
    const drift = Math.abs(totalDebits - totalCredits);
    return {
      valid: false,
      totalDebitsCents: totalDebits,
      totalCreditsCents: totalCredits,
      error: `Debits ($${(totalDebits / 100).toFixed(2)}) and Credits ($${(totalCredits / 100).toFixed(2)}) must balance to exact zero cents. Drift: $${(drift / 100).toFixed(2)}.`
    };
  }

  return { valid: true, totalDebitsCents: totalDebits, totalCreditsCents: totalCredits };
}

export function calculateBalanceMovement(
  currentBalanceCents: number,
  normal: NormalBalance,
  debitCents: number,
  creditCents: number
): number {
  const delta = normal === 'DEBIT' ? debitCents - creditCents : creditCents - debitCents;
  return currentBalanceCents + delta;
}

export function generateJournalHash(params: {
  journalId: string;
  sequenceNum: number;
  tenantId: string;
  date: string;
  totalDebitsCents: number;
  prevHash: string;
  lines: JournalLineInput[];
}): string {
  const lineSummary = params.lines.map((l) => `${l.code}:D${l.debitCents}:C${l.creditCents}`).join('|');
  const preimage = `${params.journalId}:${params.sequenceNum}:${params.tenantId}:${params.date}:${params.totalDebitsCents}:${params.prevHash}:${lineSummary}`;
  return crypto.createHash('sha256').update(preimage).digest('hex');
}
