-- Migration 0001: Initial Authoritative Financial Ledger Schema
-- Defines core double-entry tables, integer cent balance constraints, and tenant isolation

CREATE TABLE IF NOT EXISTS _schema_migrations (
  version INT PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS financial_accounts (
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

CREATE INDEX IF NOT EXISTS idx_financial_accounts_tenant ON financial_accounts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financial_accounts_tenant_code ON financial_accounts(tenant_id, code);

CREATE TABLE IF NOT EXISTS financial_journals (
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
  CONSTRAINT unq_tenant_sequence UNIQUE (tenant_id, sequence_num)
);

CREATE INDEX IF NOT EXISTS idx_financial_journals_tenant ON financial_journals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financial_journals_tenant_seq ON financial_journals(tenant_id, sequence_num);
CREATE INDEX IF NOT EXISTS idx_financial_journals_created ON financial_journals(tenant_id, created_at);

CREATE TABLE IF NOT EXISTS tenant_ledger_sequences (
  tenant_id VARCHAR(64) PRIMARY KEY,
  last_sequence BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS financial_journal_lines (
  id VARCHAR(64) PRIMARY KEY,
  journal_id VARCHAR(64) NOT NULL REFERENCES financial_journals(id) ON DELETE RESTRICT,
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

CREATE INDEX IF NOT EXISTS idx_journal_lines_journal ON financial_journal_lines(journal_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_tenant_account ON financial_journal_lines(tenant_id, account_code);

CREATE TABLE IF NOT EXISTS durable_idempotency (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL,
  request_hash VARCHAR(64) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('PROCESSING', 'COMMITTED', 'FAILED')),
  response_status INT,
  response_body JSONB,
  locked_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unq_tenant_idempotency UNIQUE (tenant_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_idempotency_tenant_key ON durable_idempotency(tenant_id, idempotency_key);

CREATE TABLE IF NOT EXISTS provider_transactions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  provider VARCHAR(32) NOT NULL CHECK (provider IN ('CARDPOINTE', 'FISERV', 'FEDWIRE', 'CIRCLE')),
  provider_ref VARCHAR(128) NOT NULL,
  internal_intent_id VARCHAR(128) NOT NULL,
  journal_id VARCHAR(64) REFERENCES financial_journals(id) ON DELETE RESTRICT,
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  status VARCHAR(32) NOT NULL CHECK (status IN ('AUTHORIZED', 'CAPTURED', 'SETTLED', 'REFUNDED', 'VOIDED')),
  raw_metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unq_provider_ref UNIQUE (provider, provider_ref)
);

CREATE INDEX IF NOT EXISTS idx_provider_tx_tenant_ref ON provider_transactions(tenant_id, provider_ref);
CREATE INDEX IF NOT EXISTS idx_provider_tx_tenant_intent ON provider_transactions(tenant_id, internal_intent_id);

CREATE TABLE IF NOT EXISTS settlement_batches (
  id VARCHAR(128) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  provider VARCHAR(32) NOT NULL,
  batch_date DATE NOT NULL,
  total_transactions INT NOT NULL DEFAULT 0,
  total_settled_cents BIGINT NOT NULL DEFAULT 0,
  clearing_variance_cents BIGINT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL CHECK (status IN ('OPEN', 'INGESTED', 'RECONCILED', 'DISCREPANCY')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reconciliation_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  provider VARCHAR(32) NOT NULL,
  provider_ref VARCHAR(128) NOT NULL,
  journal_id VARCHAR(64) REFERENCES financial_journals(id) ON DELETE RESTRICT,
  settlement_batch_id VARCHAR(128) REFERENCES settlement_batches(id) ON DELETE RESTRICT,
  match_status VARCHAR(32) NOT NULL CHECK (match_status IN ('MATCHED', 'DISCREPANCY', 'UNRECONCILED')),
  variance_cents BIGINT NOT NULL DEFAULT 0,
  reconciled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  details JSONB
);

-- Canonical table aliases for schema compatibility
CREATE OR REPLACE VIEW accounts AS SELECT * FROM financial_accounts;
CREATE OR REPLACE VIEW journal_entries AS SELECT * FROM financial_journals;
CREATE OR REPLACE VIEW journal_lines AS SELECT * FROM financial_journal_lines;
CREATE OR REPLACE VIEW idempotency_keys AS SELECT * FROM durable_idempotency;
