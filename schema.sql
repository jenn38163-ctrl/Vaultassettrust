-- Sovereign Trust OS & Financial Kernel Production Schema
-- Engine: PostgreSQL 14+

-- Core Securities & Capital Tables
CREATE TABLE IF NOT EXISTS securities (
  ticker VARCHAR(32) PRIMARY KEY,
  parent_ticker VARCHAR(32),
  issuer_name TEXT,
  lei VARCHAR(20),
  ein VARCHAR(15),
  jurisdiction VARCHAR(50),
  instrument_type VARCHAR(50),
  class VARCHAR(50),
  asset_class VARCHAR(100),
  vintage_year INT,
  status VARCHAR(20),
  governing_law VARCHAR(50),
  cusip VARCHAR(12),
  isin VARCHAR(15),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS series_terms (
  ticker VARCHAR(32) PRIMARY KEY REFERENCES securities(ticker) ON DELETE CASCADE,
  series CHAR(1),
  priority INT,
  interest_rate VARCHAR(10),
  interest_type VARCHAR(20),
  payment_frequency VARCHAR(20),
  maturity_date DATE,
  day_count VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker VARCHAR(32),
  action VARCHAR(50) NOT NULL,
  actor VARCHAR(100) NOT NULL,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- AUTHORITATIVE FINANCIAL LEDGER & POSTGRESQL TRANSACTION KERNEL (P1-V3)
-- =========================================================================

-- 1. Financial Chart of Accounts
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

-- 2. Immutable Financial Journals (Append-Only Cryptographic Hash Chain)
CREATE TABLE IF NOT EXISTS financial_journals (
  id VARCHAR(64) PRIMARY KEY,
  sequence_num BIGSERIAL,
  tenant_id VARCHAR(64) NOT NULL,
  date DATE NOT NULL,
  memo TEXT NOT NULL,
  anchor TEXT,
  prev_hash VARCHAR(64) NOT NULL,
  block_hash VARCHAR(64) NOT NULL,
  signature TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_financial_journals_tenant ON financial_journals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financial_journals_tenant_seq ON financial_journals(tenant_id, sequence_num);
CREATE INDEX IF NOT EXISTS idx_financial_journals_created ON financial_journals(tenant_id, created_at);

-- 2b. Per-Tenant Monotonic Sequence Counter (Cluster-Safe Atomic Counter)
CREATE TABLE IF NOT EXISTS tenant_ledger_sequences (
  tenant_id VARCHAR(64) PRIMARY KEY,
  last_sequence BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Financial Journal Lines (Strict Integer-Cent Debits & Credits)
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

-- 4. Durable Idempotency Registry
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

-- 5. Provider Transactions (CardPointe, Fiserv, Fedwire, Circle)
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

-- 6. Settlement Batches (Clearing & Bank Settlement Files)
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

-- 7. Reconciliation Events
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

CREATE INDEX IF NOT EXISTS idx_reconciliation_tenant_event ON reconciliation_events(tenant_id, provider_ref);

-- Immutability Enforcement Functions & Triggers for Append-Only Financial Ledger
CREATE OR REPLACE FUNCTION fn_prevent_financial_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE_RECORD_VIOLATION: Committed financial journals and lines cannot be updated or deleted. Issue a reversing/adjusting journal entry instead.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_journal_update ON financial_journals;
CREATE TRIGGER trg_prevent_journal_update
BEFORE UPDATE OR DELETE ON financial_journals
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();

DROP TRIGGER IF EXISTS trg_prevent_lines_update ON financial_journal_lines;
CREATE TRIGGER trg_prevent_lines_update
BEFORE UPDATE OR DELETE ON financial_journal_lines
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();

