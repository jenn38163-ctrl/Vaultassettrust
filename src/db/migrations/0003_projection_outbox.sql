-- Migration 0003: Ledger Projection Outbox
-- Tracks controlled, non-authoritative projections from PostgreSQL ledger to Firestore/UI layers
-- Guarantees that projection failures never impact or alter authoritative ledger commits

CREATE TABLE IF NOT EXISTS ledger_projection_outbox (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  journal_id VARCHAR(64) NOT NULL REFERENCES financial_journals(id) ON DELETE CASCADE,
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
