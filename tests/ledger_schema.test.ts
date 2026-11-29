import assert from 'node:assert/strict';
import {
  accounts,
  journalEntries,
  journalLines,
  idempotencyKeys,
  tenantLedgerSequences,
  LEDGER_SCHEMA_DDL,
  ACCOUNTS_TABLE_DDL,
  JOURNAL_ENTRIES_TABLE_DDL,
  JOURNAL_LINES_TABLE_DDL,
  IDEMPOTENCY_KEYS_TABLE_DDL,
  TENANT_SEQUENCES_TABLE_DDL,
  IMMUTABILITY_TRIGGERS_DDL,
  validateAccountData,
  validateDoubleEntryBalance,
  calculateBalanceMovement,
  generateJournalHash
} from '../src/server/ledger_schema';

function testLedgerSchema() {
  console.log('--- Testing src/server/ledger_schema.ts ---');

  // 1. Drizzle Table Definitions
  assert.ok(accounts, 'accounts table must be exported');
  assert.ok(journalEntries, 'journalEntries table must be exported');
  assert.ok(journalLines, 'journalLines table must be exported');
  assert.ok(idempotencyKeys, 'idempotencyKeys table must be exported');
  assert.ok(tenantLedgerSequences, 'tenantLedgerSequences table must be exported');

  // 2. DDL Strings & Constraint Verification
  assert.ok(ACCOUNTS_TABLE_DDL.includes('CREATE TABLE IF NOT EXISTS accounts'));
  assert.ok(ACCOUNTS_TABLE_DDL.includes('CONSTRAINT unq_tenant_account_code UNIQUE (tenant_id, code)'));
  assert.ok(ACCOUNTS_TABLE_DDL.includes('CONSTRAINT chk_account_balance CHECK (allow_negative = TRUE OR balance_cents >= 0)'));

  assert.ok(JOURNAL_ENTRIES_TABLE_DDL.includes('CREATE TABLE IF NOT EXISTS journal_entries'));
  assert.ok(JOURNAL_ENTRIES_TABLE_DDL.includes('CONSTRAINT unq_tenant_journal_seq UNIQUE (tenant_id, sequence_num)'));

  assert.ok(JOURNAL_LINES_TABLE_DDL.includes('CREATE TABLE IF NOT EXISTS journal_lines'));
  assert.ok(JOURNAL_LINES_TABLE_DDL.includes('REFERENCES journal_entries(id) ON DELETE RESTRICT'));
  assert.ok(JOURNAL_LINES_TABLE_DDL.includes('CONSTRAINT chk_positive_movement CHECK (debit_cents > 0 OR credit_cents > 0)'));
  assert.ok(JOURNAL_LINES_TABLE_DDL.includes('CONSTRAINT chk_not_both CHECK (debit_cents = 0 OR credit_cents = 0)'));

  assert.ok(IDEMPOTENCY_KEYS_TABLE_DDL.includes('CREATE TABLE IF NOT EXISTS idempotency_keys'));
  assert.ok(IDEMPOTENCY_KEYS_TABLE_DDL.includes('CONSTRAINT unq_tenant_idempotency_key UNIQUE (tenant_id, idempotency_key)'));

  assert.ok(TENANT_SEQUENCES_TABLE_DDL.includes('CREATE TABLE IF NOT EXISTS tenant_ledger_sequences'));
  assert.ok(IMMUTABILITY_TRIGGERS_DDL.includes('IMMUTABLE_RECORD_VIOLATION'));
  assert.ok(LEDGER_SCHEMA_DDL.includes('financial_accounts'));

  // 3. Domain Validation: validateAccountData
  const v1 = validateAccountData({
    tenantId: 'tenant-default-01',
    code: '1000',
    name: 'Cash Asset',
    type: 'ASSET',
    normal: 'DEBIT',
    balanceCents: 10000
  });
  assert.equal(v1.valid, true);

  const v2 = validateAccountData({
    tenantId: 'tenant-default-01',
    code: '1000',
    name: 'Cash Asset',
    type: 'INVALID_TYPE' as any,
    normal: 'DEBIT'
  });
  assert.equal(v2.valid, false);

  const v3 = validateAccountData({
    tenantId: 'tenant-default-01',
    code: '1000',
    name: 'Cash Asset',
    type: 'ASSET',
    normal: 'DEBIT',
    balanceCents: -500,
    allowNegative: false
  });
  assert.equal(v3.valid, false);

  // 4. Domain Validation: validateDoubleEntryBalance
  const b1 = validateDoubleEntryBalance([
    { code: '1000', debitCents: 5000, creditCents: 0 },
    { code: '2000', debitCents: 0, creditCents: 5000 }
  ]);
  assert.equal(b1.valid, true);
  assert.equal(b1.totalDebitsCents, 5000);
  assert.equal(b1.totalCreditsCents, 5000);

  const b2 = validateDoubleEntryBalance([
    { code: '1000', debitCents: 5000, creditCents: 0 },
    { code: '2000', debitCents: 0, creditCents: 4999 }
  ]);
  assert.equal(b2.valid, false);
  assert.ok(b2.error?.includes('Drift'));

  const b3 = validateDoubleEntryBalance([
    { code: '1000', debitCents: 5000, creditCents: 5000 }
  ]);
  assert.equal(b3.valid, false);

  // 5. Balance Movement calculation
  assert.equal(calculateBalanceMovement(1000, 'DEBIT', 500, 0), 1500);
  assert.equal(calculateBalanceMovement(1000, 'DEBIT', 0, 300), 700);
  assert.equal(calculateBalanceMovement(1000, 'CREDIT', 0, 500), 1500);
  assert.equal(calculateBalanceMovement(1000, 'CREDIT', 300, 0), 700);

  // 6. Cryptographic Journal Hash Generation
  const hash1 = generateJournalHash({
    journalId: 'JE-2026-001',
    sequenceNum: 1,
    tenantId: 'tenant-default-01',
    date: '2026-11-28',
    totalDebitsCents: 5000,
    prevHash: '0000000000000000000000000000000000000000000000000000000000000000',
    lines: [
      { code: '1000', debitCents: 5000, creditCents: 0 },
      { code: '2000', debitCents: 0, creditCents: 5000 }
    ]
  });
  assert.equal(typeof hash1, 'string');
  assert.equal(hash1.length, 64);

  console.log('✅ All src/server/ledger_schema.ts tests PASSED.');
}

testLedgerSchema();
