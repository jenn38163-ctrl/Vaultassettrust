import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import express from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import {
  PostgresLedgerEngine,
  PgPoolLike,
  PgClientLike,
  PgQueryResult,
  CrashPoint
} from '../src/server/ledger_persistence';
import {
  getJwtSecret,
  registerTenant,
  setTenantStatus,
  registerMembership,
  setMembershipStatus,
  resetAuthRegistriesForTesting,
  authenticateToken,
  requireRole,
  requireActiveMembership,
  rejectClientTenantOverride,
  requireResourceOwnership
} from '../src/middleware/auth';
import { registerRewardsCertRoutes } from '../src/server/v3_rewards_certification';

/**
 * Persistent in-memory relational SQL engine mock modeling PostgreSQL READ COMMITTED
 * ACID transactions, SELECT ... FOR UPDATE row locks, UNIQUE/CHECK constraints,
 * ON CONFLICT handling, and append-only immutability triggers.
 */
interface MockPgStoreState {
  financial_accounts: any[];
  financial_journals: any[];
  tenant_ledger_sequences: any[];
  financial_journal_lines: any[];
  durable_idempotency: any[];
  provider_transactions: any[];
  settlement_batches: any[];
  reconciliation_events: any[];
}

class MockTransactionalPgDatabase {
  public state: MockPgStoreState = {
    financial_accounts: [],
    financial_journals: [],
    tenant_ledger_sequences: [],
    financial_journal_lines: [],
    durable_idempotency: [],
    provider_transactions: [],
    settlement_batches: [],
    reconciliation_events: []
  };

  private rowLockQueues = new Map<string, Array<{ ownerTxId: string; grant: () => void }>>();
  private activeLocks = new Map<string, string>(); // lockKey -> ownerTxId
  private txHeldLocks = new Map<string, Set<string>>(); // txId -> Set<lockKey>

  public cloneState(): MockPgStoreState {
    return JSON.parse(JSON.stringify(this.state));
  }

  public async acquireRowLock(txId: string, lockKey: string, timeoutMs = 8000): Promise<void> {
    const currentOwner = this.activeLocks.get(lockKey);
    if (currentOwner === txId) {
      return;
    }

    if (!currentOwner) {
      this.activeLocks.set(lockKey, txId);
      let held = this.txHeldLocks.get(txId);
      if (!held) {
        held = new Set();
        this.txHeldLocks.set(txId, held);
      }
      held.add(lockKey);
      return;
    }

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        const q = this.rowLockQueues.get(lockKey) || [];
        const idx = q.findIndex(item => item.ownerTxId === txId);
        if (idx !== -1) q.splice(idx, 1);
        reject(new Error(`SQLSTATE 55P03 lock_not_available on ${lockKey}`));
      }, timeoutMs);

      const grant = () => {
        clearTimeout(timer);
        this.activeLocks.set(lockKey, txId);
        let held = this.txHeldLocks.get(txId);
        if (!held) {
          held = new Set();
          this.txHeldLocks.set(txId, held);
        }
        held.add(lockKey);
        resolve();
      };

      const q = this.rowLockQueues.get(lockKey) || [];
      q.push({ ownerTxId: txId, grant });
      this.rowLockQueues.set(lockKey, q);
    });
  }

  public releaseAllLocksForTx(txId: string): void {
    const held = this.txHeldLocks.get(txId);
    if (!held) return;
    for (const lockKey of held) {
      if (this.activeLocks.get(lockKey) === txId) {
        this.activeLocks.delete(lockKey);
        const q = this.rowLockQueues.get(lockKey);
        if (q && q.length > 0) {
          const next = q.shift()!;
          next.grant();
        } else {
          this.rowLockQueues.delete(lockKey);
        }
      }
    }
    this.txHeldLocks.delete(txId);
  }
}

class MockTransactionalPgClient implements PgClientLike {
  private db: MockTransactionalPgDatabase;
  private txId: string | null = null;
  private workingState: MockPgStoreState | null = null;
  private dirtyAccountIds = new Set<string>();
  public queriesExecuted: string[] = [];

  constructor(db: MockTransactionalPgDatabase) {
    this.db = db;
  }

  private get targetState(): MockPgStoreState {
    return this.workingState || this.db.state;
  }

  public async query<R = any>(text: string, params: any[] = []): Promise<PgQueryResult<R>> {
    const sql = text.replace(/\s+/g, ' ').trim();
    this.queriesExecuted.push(sql);

    if (sql === 'SELECT 1') {
      return { rows: [{ '?column?': 1 } as any], rowCount: 1 };
    }

    if (sql.includes('CREATE TABLE IF NOT EXISTS')) {
      // DDL schema verification check
      return { rows: [], rowCount: 0 };
    }

    if (sql === 'BEGIN') {
      this.txId = `tx-${uuidv4()}`;
      this.workingState = this.db.cloneState();
      this.dirtyAccountIds.clear();
      return { rows: [], rowCount: 0 };
    }

    if (sql === 'COMMIT') {
      if (this.txId && this.workingState) {
        this.mergeCommitState();
        this.workingState = null;
        this.dirtyAccountIds.clear();
        const finishedTx = this.txId;
        this.txId = null;
        this.db.releaseAllLocksForTx(finishedTx);
      }
      return { rows: [], rowCount: 0 };
    }

    if (sql === 'ROLLBACK') {
      this.workingState = null;
      if (this.txId) {
        const finishedTx = this.txId;
        this.txId = null;
        this.db.releaseAllLocksForTx(finishedTx);
      }
      return { rows: [], rowCount: 0 };
    }

    // Immutability triggers on journals & lines
    if (/^UPDATE financial_journals\b/i.test(sql) || /^DELETE FROM financial_journals\b/i.test(sql)) {
      throw new Error(
        'IMMUTABLE_RECORD_VIOLATION: Committed financial journals and lines cannot be updated or deleted. Issue a reversing/adjusting journal entry instead.'
      );
    }
    if (/^UPDATE financial_journal_lines\b/i.test(sql) || /^DELETE FROM financial_journal_lines\b/i.test(sql)) {
      throw new Error(
        'IMMUTABLE_RECORD_VIOLATION: Committed financial journals and lines cannot be updated or deleted. Issue a reversing/adjusting journal entry instead.'
      );
    }

    // Read current committed/working snapshot helper
    // Note: in READ COMMITTED, when acquiring locks inside tx we also refresh committed rows for that locked key
    if (sql.startsWith('INSERT INTO durable_idempotency')) {
      const [id, tenantId, key, requestHash] = params;
      const isCommittedDirect = sql.includes("'COMMITTED'");
      const lockKey = `idem:${tenantId}:${key}`;
      if (this.txId) {
        await this.db.acquireRowLock(this.txId, lockKey);
      }
      const existingCommitted = this.db.state.durable_idempotency.find(
        r => r.tenant_id === tenantId && r.idempotency_key === key
      );
      if (existingCommitted) {
        if (sql.includes('ON CONFLICT')) {
          return { rows: [], rowCount: 0 };
        }
        throw new Error('duplicate key value violates unique constraint "unq_tenant_idempotency"');
      }
      const row = isCommittedDirect
        ? {
            id,
            tenant_id: tenantId,
            idempotency_key: key,
            request_hash: requestHash,
            status: 'COMMITTED',
            response_status: params[4],
            response_body: JSON.parse(params[5]),
            locked_at: new Date(),
            created_at: new Date()
          }
        : {
            id,
            tenant_id: tenantId,
            idempotency_key: key,
            request_hash: requestHash,
            status: 'PROCESSING',
            response_status: null,
            response_body: null,
            locked_at: new Date(),
            created_at: new Date()
          };
      if (this.txId && this.workingState) {
        this.workingState.durable_idempotency.push(row);
      } else {
        this.db.state.durable_idempotency.push(row);
      }
      return { rows: [{ id: row.id } as any], rowCount: 1 };
    }

    if (sql.includes('FROM durable_idempotency WHERE tenant_id = $1 AND idempotency_key = $2')) {
      const [tenantId, key] = params;
      if (this.txId && sql.includes('FOR UPDATE')) {
        await this.db.acquireRowLock(this.txId, `idem:${tenantId}:${key}`);
      }
      const found = this.db.state.durable_idempotency.filter(
        r => r.tenant_id === tenantId && r.idempotency_key === key
      );
      return { rows: found as any, rowCount: found.length };
    }

    if (sql.startsWith('UPDATE durable_idempotency SET status =')) {
      const [responseBodyJson, tenantId, key] = params;
      const target = this.targetState.durable_idempotency.find(
        r => r.tenant_id === tenantId && r.idempotency_key === key
      );
      if (target) {
        target.status = 'COMMITTED';
        target.response_status = 200;
        target.response_body = JSON.parse(responseBodyJson);
      }
      return { rows: [], rowCount: target ? 1 : 0 };
    }

    if (sql.startsWith('INSERT INTO financial_accounts')) {
      const [id, tenantId, code, name, type, normal, balanceCents, allowNegative, verified] = params;
      const exists = this.targetState.financial_accounts.find(
        a => a.tenant_id === tenantId && a.code === code
      );
      if (exists) {
        if (sql.includes('ON CONFLICT')) {
          return { rows: [], rowCount: 0 };
        }
        throw new Error('duplicate key value violates unique constraint "unq_tenant_account_code"');
      }
      if (!allowNegative && balanceCents < 0) {
        throw new Error('new row for relation "financial_accounts" violates check constraint "chk_account_balance"');
      }
      const now = new Date();
      this.targetState.financial_accounts.push({
        id,
        tenant_id: tenantId,
        code,
        name,
        type,
        normal,
        balance_cents: Number(balanceCents),
        allow_negative: Boolean(allowNegative),
        verified: Boolean(verified),
        created_at: now,
        updated_at: now
      });
      return { rows: [], rowCount: 1 };
    }

    if (sql.includes('FROM financial_accounts WHERE tenant_id = $1 AND code = ANY($2::varchar[])')) {
      const [tenantId, codes] = params as [string, string[]];
      const sortedCodes = [...codes].sort();
      if (this.txId && sql.includes('FOR UPDATE')) {
        for (const c of sortedCodes) {
          await this.db.acquireRowLock(this.txId, `acct:${tenantId}:${c}`);
        }
        // READ COMMITTED refresh after lock acquisition
        const freshRows = this.db.state.financial_accounts
          .filter(a => a.tenant_id === tenantId && sortedCodes.includes(a.code))
          .sort((a, b) => a.code.localeCompare(b.code))
          .map(r => ({ ...r }));
        if (this.workingState) {
          // Sync latest committed balances into workingState for locked accounts
          for (const fr of freshRows) {
            const idx = this.workingState.financial_accounts.findIndex(w => w.id === fr.id);
            if (idx !== -1) this.workingState.financial_accounts[idx] = { ...fr };
            else this.workingState.financial_accounts.push({ ...fr });
          }
        }
        return { rows: freshRows as any, rowCount: freshRows.length };
      }
      const rows = this.targetState.financial_accounts
        .filter(a => a.tenant_id === tenantId && sortedCodes.includes(a.code))
        .sort((a, b) => a.code.localeCompare(b.code));
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('FROM financial_accounts WHERE tenant_id = $1 AND code = $2')) {
      const [tenantId, code] = params;
      const rows = this.targetState.financial_accounts.filter(
        a => a.tenant_id === tenantId && a.code === code
      );
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('FROM financial_accounts WHERE tenant_id = $1 ORDER BY code ASC')) {
      const [tenantId] = params;
      const rows = this.targetState.financial_accounts
        .filter(a => a.tenant_id === tenantId)
        .sort((a, b) => a.code.localeCompare(b.code));
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.startsWith('SELECT DISTINCT tenant_id FROM financial_accounts')) {
      const ids = Array.from(new Set(this.targetState.financial_accounts.map(a => a.tenant_id))).sort();
      return { rows: ids.map(t => ({ tenant_id: t } as any)), rowCount: ids.length };
    }

    if (sql.startsWith('UPDATE financial_accounts SET balance_cents = $1')) {
      const [newBal, accId, tenantId] = params;
      const acc = this.targetState.financial_accounts.find(a => a.id === accId && a.tenant_id === tenantId);
      if (acc) {
        if (!acc.allow_negative && Number(newBal) < 0) {
          throw new Error('new row for relation "financial_accounts" violates check constraint "chk_account_balance"');
        }
        acc.balance_cents = Number(newBal);
        acc.updated_at = new Date();
        this.dirtyAccountIds.add(acc.id);
      }
      return { rows: [], rowCount: acc ? 1 : 0 };
    }

    if (sql.startsWith('INSERT INTO tenant_ledger_sequences')) {
      const [tenantId] = params;
      if (this.txId) {
        await this.db.acquireRowLock(this.txId, `seq:${tenantId}`);
      }
      let seqRow = this.db.state.tenant_ledger_sequences.find(s => s.tenant_id === tenantId);
      const nextSeq = seqRow ? Number(seqRow.last_sequence) + 1 : 1;
      if (this.workingState) {
        let wRow = this.workingState.tenant_ledger_sequences.find(s => s.tenant_id === tenantId);
        if (wRow) {
          wRow.last_sequence = nextSeq;
          wRow.updated_at = new Date();
        } else {
          this.workingState.tenant_ledger_sequences.push({
            tenant_id: tenantId,
            last_sequence: nextSeq,
            updated_at: new Date()
          });
        }
      } else {
        if (seqRow) {
          seqRow.last_sequence = nextSeq;
        } else {
          this.db.state.tenant_ledger_sequences.push({
            tenant_id: tenantId,
            last_sequence: nextSeq,
            updated_at: new Date()
          });
        }
      }
      return { rows: [{ last_sequence: nextSeq } as any], rowCount: 1 };
    }

    if (sql.includes('SELECT block_hash FROM financial_journals WHERE tenant_id = $1')) {
      const [tenantId] = params;
      const journals = this.db.state.financial_journals
        .filter(j => j.tenant_id === tenantId)
        .sort((a, b) => Number(b.sequence_num) - Number(a.sequence_num));
      return {
        rows: journals.length > 0 ? [{ block_hash: journals[0].block_hash } as any] : [],
        rowCount: journals.length > 0 ? 1 : 0
      };
    }

    if (sql.startsWith('INSERT INTO financial_journals')) {
      const [id, seqNum, tenantId, date, memo, anchor, prevHash, blockHash, signature, createdAt] = params;
      const dupSeq = this.targetState.financial_journals.find(
        j => j.tenant_id === tenantId && Number(j.sequence_num) === Number(seqNum)
      );
      if (dupSeq) {
        throw new Error('duplicate key value violates unique constraint "unq_tenant_sequence"');
      }
      this.targetState.financial_journals.push({
        id,
        sequence_num: Number(seqNum),
        tenant_id: tenantId,
        date,
        memo,
        anchor,
        prev_hash: prevHash,
        block_hash: blockHash,
        signature,
        created_at: new Date(createdAt)
      });
      return { rows: [], rowCount: 1 };
    }

    if (sql.startsWith('INSERT INTO financial_journal_lines')) {
      const [id, journalId, tenantId, accountCode, name, debitCents, creditCents, lineOrder, createdAt] = params;
      if (debitCents <= 0 && creditCents <= 0) {
        throw new Error('new row for relation "financial_journal_lines" violates check constraint "chk_positive_movement"');
      }
      if (debitCents > 0 && creditCents > 0) {
        throw new Error('new row for relation "financial_journal_lines" violates check constraint "chk_not_both"');
      }
      this.targetState.financial_journal_lines.push({
        id,
        journal_id: journalId,
        tenant_id: tenantId,
        account_code: accountCode,
        name,
        debit_cents: Number(debitCents),
        credit_cents: Number(creditCents),
        line_order: Number(lineOrder),
        created_at: new Date(createdAt)
      });
      return { rows: [], rowCount: 1 };
    }

    if (sql.includes('FROM financial_journals WHERE tenant_id = $1 AND id = $2')) {
      const [tenantId, journalId] = params;
      const rows = this.targetState.financial_journals.filter(
        j => j.tenant_id === tenantId && j.id === journalId
      );
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('FROM financial_journals WHERE tenant_id = $1 ORDER BY sequence_num ASC')) {
      const [tenantId] = params;
      const rows = this.targetState.financial_journals
        .filter(j => j.tenant_id === tenantId)
        .sort((a, b) => Number(a.sequence_num) - Number(b.sequence_num));
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('FROM financial_journal_lines WHERE tenant_id = $1 AND journal_id = $2')) {
      const [tenantId, journalId] = params;
      const rows = this.targetState.financial_journal_lines
        .filter(l => l.tenant_id === tenantId && l.journal_id === journalId)
        .sort((a, b) => Number(a.line_order) - Number(b.line_order));
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('FROM financial_journal_lines WHERE tenant_id = $1 ORDER BY line_order ASC')) {
      const [tenantId] = params;
      const rows = this.targetState.financial_journal_lines
        .filter(l => l.tenant_id === tenantId)
        .sort((a, b) => Number(a.line_order) - Number(b.line_order));
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.includes('SELECT COUNT(*)::int AS cnt FROM financial_journals WHERE tenant_id = $1')) {
      const [tenantId] = params;
      const cnt = this.targetState.financial_journals.filter(j => j.tenant_id === tenantId).length;
      return { rows: [{ cnt } as any], rowCount: 1 };
    }

    if (sql.startsWith('DELETE FROM financial_accounts WHERE tenant_id = $1')) {
      const [tenantId] = params;
      const before = this.db.state.financial_accounts.length;
      this.db.state.financial_accounts = this.db.state.financial_accounts.filter(a => a.tenant_id !== tenantId);
      return { rows: [], rowCount: before - this.db.state.financial_accounts.length };
    }

    if (sql.startsWith('INSERT INTO provider_transactions')) {
      const [id, tenantId, provider, providerRef, intentId, journalId, amountCents, currency, status, metadataJson] = params;
      if (this.txId) {
        await this.db.acquireRowLock(this.txId, `ptx:${provider}:${providerRef}`);
      }
      const existing = this.targetState.provider_transactions.find(
        p => p.provider === provider && p.provider_ref === providerRef
      );
      if (existing) {
        if (sql.includes('ON CONFLICT (provider, provider_ref) DO UPDATE')) {
          if (existing.tenant_id === tenantId) {
            existing.status = status;
            existing.raw_metadata = JSON.parse(metadataJson);
            existing.updated_at = new Date();
          }
          return { rows: [], rowCount: existing.tenant_id === tenantId ? 1 : 0 };
        }
        throw new Error('duplicate key value violates unique constraint "unq_provider_ref"');
      }
      this.targetState.provider_transactions.push({
        id,
        tenant_id: tenantId,
        provider,
        provider_ref: providerRef,
        internal_intent_id: intentId,
        journal_id: journalId || null,
        amount_cents: Number(amountCents),
        currency,
        status,
        raw_metadata: JSON.parse(metadataJson),
        created_at: new Date(),
        updated_at: new Date()
      });
      return { rows: [], rowCount: 1 };
    }

    if (sql.includes('FROM provider_transactions WHERE provider = $1 AND provider_ref = $2')) {
      const [provider, providerRef] = params;
      if (this.txId && sql.includes('FOR UPDATE')) {
        await this.db.acquireRowLock(this.txId, `ptx:${provider}:${providerRef}`);
      }
      const rows = this.targetState.provider_transactions.filter(
        p => p.provider === provider && p.provider_ref === providerRef
      );
      return { rows: rows as any, rowCount: rows.length };
    }

    if (sql.startsWith('UPDATE provider_transactions SET status =')) {
      const [ptxId] = params;
      const p = this.targetState.provider_transactions.find(x => x.id === ptxId);
      if (p) {
        p.status = 'SETTLED';
        p.updated_at = new Date();
      }
      return { rows: [], rowCount: p ? 1 : 0 };
    }

    if (sql.startsWith('INSERT INTO settlement_batches')) {
      const [id, tenantId, provider, batchDate, totalSettledCents, varianceCents, status] = params;
      const exists = this.targetState.settlement_batches.find(b => b.id === id);
      if (!exists) {
        this.targetState.settlement_batches.push({
          id,
          tenant_id: tenantId,
          provider,
          batch_date: batchDate,
          total_transactions: 1,
          total_settled_cents: Number(totalSettledCents),
          clearing_variance_cents: Number(varianceCents),
          status,
          created_at: new Date()
        });
      }
      return { rows: [], rowCount: exists ? 0 : 1 };
    }

    if (sql.startsWith('INSERT INTO reconciliation_events')) {
      const [id, tenantId, provider, providerRef, journalId, settlementBatchId, matchStatus, varianceCents, reconciledAt, detailsJson] = params;
      this.targetState.reconciliation_events.push({
        id,
        tenant_id: tenantId,
        provider,
        provider_ref: providerRef,
        journal_id: journalId || null,
        settlement_batch_id: settlementBatchId || null,
        match_status: matchStatus,
        variance_cents: Number(varianceCents),
        reconciled_at: new Date(reconciledAt),
        details: JSON.parse(detailsJson)
      });
      return { rows: [], rowCount: 1 };
    }

    if (sql.includes('FROM reconciliation_events WHERE tenant_id = $1')) {
      const [tenantId] = params;
      const rows = this.targetState.reconciliation_events
        .filter(r => r.tenant_id === tenantId)
        .sort((a, b) => new Date(b.reconciled_at).getTime() - new Date(a.reconciled_at).getTime());
      return { rows: rows as any, rowCount: rows.length };
    }

    throw new Error(`Unhandled SQL in MockTransactionalPgClient: ${sql}`);
  }

  private mergeCommitState() {
    if (!this.workingState) return;
    // Update accounts modified/inserted in this tx cleanly
    for (const wAcc of this.workingState.financial_accounts) {
      const idx = this.db.state.financial_accounts.findIndex(a => a.id === wAcc.id);
      if (idx === -1) {
        this.db.state.financial_accounts.push({ ...wAcc });
      } else if (this.dirtyAccountIds.has(wAcc.id)) {
        this.db.state.financial_accounts[idx] = { ...wAcc };
      }
    }
    // Upsert tenant sequences locked in this tx
    for (const wSeq of this.workingState.tenant_ledger_sequences) {
      const idx = this.db.state.tenant_ledger_sequences.findIndex(s => s.tenant_id === wSeq.tenant_id);
      if (idx !== -1) {
        if (wSeq.last_sequence > this.db.state.tenant_ledger_sequences[idx].last_sequence) {
          this.db.state.tenant_ledger_sequences[idx] = { ...wSeq };
        }
      } else {
        this.db.state.tenant_ledger_sequences.push({ ...wSeq });
      }
    }
    // Append new journals
    for (const wJ of this.workingState.financial_journals) {
      if (!this.db.state.financial_journals.some(j => j.id === wJ.id)) {
        this.db.state.financial_journals.push({ ...wJ });
      }
    }
    // Append new lines
    for (const wL of this.workingState.financial_journal_lines) {
      if (!this.db.state.financial_journal_lines.some(l => l.id === wL.id)) {
        this.db.state.financial_journal_lines.push({ ...wL });
      }
    }
    // Upsert idempotency rows added/updated in this tx
    for (const wIdem of this.workingState.durable_idempotency) {
      const idx = this.db.state.durable_idempotency.findIndex(
        i => i.tenant_id === wIdem.tenant_id && i.idempotency_key === wIdem.idempotency_key
      );
      if (idx !== -1) {
        this.db.state.durable_idempotency[idx] = { ...wIdem };
      } else {
        this.db.state.durable_idempotency.push({ ...wIdem });
      }
    }
    // Upsert provider_transactions
    for (const wPtx of this.workingState.provider_transactions) {
      const idx = this.db.state.provider_transactions.findIndex(p => p.id === wPtx.id);
      if (idx !== -1) {
        this.db.state.provider_transactions[idx] = { ...wPtx };
      } else {
        this.db.state.provider_transactions.push({ ...wPtx });
      }
    }
    // Append settlement_batches
    for (const wB of this.workingState.settlement_batches) {
      if (!this.db.state.settlement_batches.some(b => b.id === wB.id)) {
        this.db.state.settlement_batches.push({ ...wB });
      }
    }
    // Append reconciliation_events
    for (const wR of this.workingState.reconciliation_events) {
      if (!this.db.state.reconciliation_events.some(r => r.id === wR.id)) {
        this.db.state.reconciliation_events.push({ ...wR });
      }
    }
  }

  public release(): void {
    if (this.txId) {
      this.workingState = null;
      const leakedTx = this.txId;
      this.txId = null;
      this.db.releaseAllLocksForTx(leakedTx);
    }
  }
}

class MockTransactionalPgPool implements PgPoolLike {
  public readonly db: MockTransactionalPgDatabase;
  public readonly allExecutedSql: string[] = [];

  constructor(db?: MockTransactionalPgDatabase) {
    this.db = db || new MockTransactionalPgDatabase();
  }

  public async query<R = any>(text: string, params: any[] = []): Promise<PgQueryResult<R>> {
    const client = new MockTransactionalPgClient(this.db);
    try {
      const res = await client.query<R>(text, params);
      this.allExecutedSql.push(...client.queriesExecuted);
      return res;
    } finally {
      client.release();
    }
  }

  public async connect(): Promise<PgClientLike> {
    const client = new MockTransactionalPgClient(this.db);
    const origQuery = client.query.bind(client);
    client.query = async <R = any>(text: string, params: any[] = []) => {
      const res = await origQuery<R>(text, params);
      this.allExecutedSql.push(text.replace(/\s+/g, ' ').trim());
      return res;
    };
    return client;
  }
}

async function httpRequest(
  server: http.Server,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: any
): Promise<{ status: number; body: any }> {
  const addr = server.address() as { port: number };
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(payload)) } : {}),
          ...headers
        }
      },
      res => {
        let raw = '';
        res.on('data', chunk => (raw += chunk));
        res.on('end', () => {
          let parsed: any = raw;
          try {
            parsed = raw ? JSON.parse(raw) : {};
          } catch {
            // keep text
          }
          resolve({ status: res.statusCode || 500, body: parsed });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runPersistenceTests() {
  console.log('--- Running Authoritative PostgreSQL Persistence Tests ---');
  const sharedDb = new MockTransactionalPgDatabase();
  const pool1 = new MockTransactionalPgPool(sharedDb);
  const engine1 = new PostgresLedgerEngine(pool1);

  // 1. Schema Init & Status
  const ready = await engine1.verifyAndInitSchema();
  assert.equal(ready, true, 'Schema init should return true');
  assert.equal(engine1.isLivePg, true, 'isLivePg must be true when PG connected');
  assert.equal(engine1.persistenceMode, 'POSTGRES_AUTHORITATIVE');
  assert.ok(pool1.allExecutedSql.some(s => s.includes('SELECT 1')));
  assert.ok(pool1.allExecutedSql.some(s => s.includes('CREATE TABLE IF NOT EXISTS financial_journals')));

  // 2. Seed & Server Restart Survival
  const tAlpha = 'tenant-persist-alpha';
  const tBeta = 'tenant-persist-beta';
  await engine1.seedAccountAsync({
    id: uuidv4(),
    tenantId: tAlpha,
    code: '1000',
    name: 'Alpha Cash',
    type: 'ASSET',
    normal: 'DEBIT',
    balanceCents: 10000,
    allowNegative: false,
    verified: true
  });
  await engine1.seedAccountAsync({
    id: uuidv4(),
    tenantId: tAlpha,
    code: '5000',
    name: 'Alpha Expense',
    type: 'EXPENSE',
    normal: 'DEBIT',
    balanceCents: 0,
    allowNegative: true,
    verified: true
  });
  await engine1.seedAccountAsync({
    id: uuidv4(),
    tenantId: tBeta,
    code: '1000',
    name: 'Beta Cash',
    type: 'ASSET',
    normal: 'DEBIT',
    balanceCents: 750000,
    allowNegative: false,
    verified: true
  });

  const post1 = await engine1.executeAtomicPosting({
    tenantId: tAlpha,
    memo: 'Initial SQL durability post',
    lines: [
      { code: '5000', debitCents: 1000, creditCents: 0 },
      { code: '1000', debitCents: 0, creditCents: 1000 }
    ],
    idempotencyKey: 'persist-key-1'
  });
  assert.equal(post1.success, true);

  // Simulate process restart by instantiating fresh engine2 over same SQL DB
  const pool2 = new MockTransactionalPgPool(sharedDb);
  const engine2 = new PostgresLedgerEngine(pool2);
  await engine2.verifyAndInitSchema();

  const cashAfterRestart = await engine2.getAccountAsync(tAlpha, '1000');
  const journalsAfterRestart = await engine2.getJournalsAsync(tAlpha);
  assert.equal(cashAfterRestart?.balanceCents, 9000, 'Balance must survive server restart via SQL');
  assert.equal(journalsAfterRestart.length, 1, 'Journal must survive server restart via SQL');
  assert.equal(journalsAfterRestart[0].sequenceNum, 1);

  // 3. Multi-instance concurrency & ordered row locking ($90.00 -> 100 parallel $2.00 debits across engine1 & engine2)
  const concurrentCalls = Array.from({ length: 100 }).map((_, i) =>
    (i % 2 === 0 ? engine1 : engine2).executeAtomicPosting({
      tenantId: tAlpha,
      memo: `Multi-instance debit ${i}`,
      lines: [
        { code: '5000', debitCents: 200, creditCents: 0 },
        { code: '1000', debitCents: 0, creditCents: 200 }
      ],
      idempotencyKey: `multi-inst-debit-${i}`
    })
  );
  const outcomes = await Promise.all(concurrentCalls);
  const succeeded = outcomes.filter(r => r.success).length;
  const rejected = outcomes.filter(r => !r.success && r.status === 400).length;
  assert.equal(succeeded, 45, `Expected 45 succeeded ($90 / $2), got ${succeeded}`);
  assert.equal(rejected, 55, `Expected 55 insufficient funds, got ${rejected}`);
  assert.equal((await engine2.getAccountAsync(tAlpha, '1000'))?.balanceCents, 0);

  // Verify strict monotonic sequence numbers across multi-instance writes
  const allAlphaJournals = await engine2.getJournalsAsync(tAlpha);
  assert.equal(allAlphaJournals.length, 46);
  allAlphaJournals.forEach((j, idx) => {
    assert.equal(j.sequenceNum, idx + 1, `Sequence number gap/collision at index ${idx}`);
  });

  // 4. Concurrent idempotency race + payload mismatch 409
  const idemRaceKey = 'race-key-sql-01';
  const racePayload = {
    tenantId: tAlpha,
    memo: 'Concurrent SQL idempotency',
    lines: [
      { code: '1000', debitCents: 5000, creditCents: 0 },
      { code: '5000', debitCents: 0, creditCents: 5000 }
    ]
  };
  const raceRes = await Promise.all([
    engine1.executeAtomicPosting({ ...racePayload, idempotencyKey: idemRaceKey }),
    engine2.executeAtomicPosting({ ...racePayload, idempotencyKey: idemRaceKey }),
    engine1.executeAtomicPosting({ ...racePayload, idempotencyKey: idemRaceKey })
  ]);
  assert.equal(raceRes.filter(r => r.success && !r.fromIdempotencyCache).length, 1);
  assert.equal((await engine2.getAccountAsync(tAlpha, '1000'))?.balanceCents, 5000);

  const conflictRes = await engine2.executeAtomicPosting({
    tenantId: tAlpha,
    memo: 'Tampered payload reuse',
    lines: [
      { code: '1000', debitCents: 9999, creditCents: 0 },
      { code: '5000', debitCents: 0, creditCents: 9999 }
    ],
    idempotencyKey: idemRaceKey
  });
  assert.equal(conflictRes.status, 409);

  // 5. All 6 CrashPoints -> Full SQL ROLLBACK, 0 orphans
  const crashPoints: CrashPoint[] = [
    'AFTER_IDEMPOTENCY_CLAIM',
    'AFTER_JOURNAL_INSERT',
    'AFTER_LINES_INSERT',
    'AFTER_BALANCE_UPDATE',
    'AFTER_PROVIDER_TX_INSERT',
    'BEFORE_COMMIT'
  ];
  for (const cp of crashPoints) {
    const jBefore = sharedDb.state.financial_journals.length;
    const lBefore = sharedDb.state.financial_journal_lines.length;
    const pBefore = sharedDb.state.provider_transactions.length;
    const iBefore = sharedDb.state.durable_idempotency.length;
    const balBefore = (await engine2.getAccountAsync(tAlpha, '1000'))?.balanceCents;

    const res = await engine1.executeAtomicPosting({
      tenantId: tAlpha,
      memo: `Crash test ${cp}`,
      lines: [
        { code: '5000', debitCents: 1000, creditCents: 0 },
        { code: '1000', debitCents: 0, creditCents: 1000 }
      ],
      idempotencyKey: `crash-sql-${cp}`,
      providerTx: {
        provider: 'CARDPOINTE',
        providerRef: `ref-${cp}`,
        internalIntentId: `intent-${cp}`,
        amountCents: 1000,
        status: 'CAPTURED'
      },
      crashPoint: cp
    });
    assert.equal(res.success, false, `Crash point ${cp} must fail`);
    assert.equal(sharedDb.state.financial_journals.length, jBefore, `No orphan journals at ${cp}`);
    assert.equal(sharedDb.state.financial_journal_lines.length, lBefore, `No orphan lines at ${cp}`);
    assert.equal(sharedDb.state.provider_transactions.length, pBefore, `No orphan provider_tx at ${cp}`);
    assert.equal(sharedDb.state.durable_idempotency.length, iBefore, `No leaked PROCESSING idempotency key at ${cp}`);
    assert.equal((await engine2.getAccountAsync(tAlpha, '1000'))?.balanceCents, balBefore);
  }

  // 6. Direct SQL UPDATE immutability trigger block
  await assert.rejects(
    async () => {
      await engine1.mutateJournalDirectlyAsync(tAlpha, allAlphaJournals[0].id);
    },
    /IMMUTABLE_RECORD_VIOLATION/
  );

  // 7. Cross-tenant isolation on SQL queries & provider reconciliation
  const betaCash = await engine2.getAccountAsync(tBeta, '1000');
  assert.equal(betaCash?.balanceCents, 750000);
  const crossPost = await engine2.executeAtomicPosting({
    tenantId: tAlpha,
    memo: 'Cross tenant ref check',
    lines: [
      { code: '1000', debitCents: 500, creditCents: 0 },
      { code: '5000', debitCents: 0, creditCents: 500 }
    ],
    providerTx: {
      provider: 'FISERV',
      providerRef: 'shared-ref-01',
      internalIntentId: 'intent-alpha-01',
      amountCents: 500,
      status: 'CAPTURED'
    }
  });
  assert.equal(crossPost.success, true);

  await assert.rejects(
    async () => {
      await engine2.reconcileProviderTransaction({
        tenantId: tBeta,
        provider: 'FISERV',
        providerRef: 'shared-ref-01',
        settledAmountCents: 500
      });
    },
    /TENANT_ISOLATION_VIOLATION/
  );

  // 8. Production fail-closed guard when no PostgreSQL configured
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDbUrl = process.env.DATABASE_URL;
  const prevPgUrl = process.env.POSTGRES_URL;
  const prevPgHost = process.env.PGHOST;
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.PGHOST;
  process.env.NODE_ENV = 'production';
  try {
    const prodFailEngine = new PostgresLedgerEngine();
    assert.equal(prodFailEngine.persistenceMode, 'UNAVAILABLE_FAIL_CLOSED');
    assert.equal(prodFailEngine.isLivePg, false);
    const failPost = await prodFailEngine.executeAtomicPosting({
      tenantId: tAlpha,
      memo: 'Should fail closed',
      lines: [
        { code: '5000', debitCents: 100, creditCents: 0 },
        { code: '1000', debitCents: 0, creditCents: 100 }
      ]
    });
    assert.equal(failPost.success, false);
    assert.equal(failPost.status, 503);
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    if (prevDbUrl) process.env.DATABASE_URL = prevDbUrl;
    if (prevPgUrl) process.env.POSTGRES_URL = prevPgUrl;
    if (prevPgHost) process.env.PGHOST = prevPgHost;
  }

  // 9. Run built-in 7-gate suite directly on SQL pool
  const suiteReport = await engine2.runP1FinancialIntegrityTestSuite();
  assert.equal(suiteReport.status, 'PASS');
  assert.equal(suiteReport.postgresqlCertified, true);
  assert.equal(suiteReport.summary.passed, 7);

  console.log('✅ All PostgreSQL Persistence Invariants PASSED (SQL driver + restart + multi-instance concurrency + 6 crash rollbacks + triggers + prod fail-closed).');
}

async function runGateA1FailClosedTests() {
  console.log('--- Running 12 Gate A1 Fail-Closed Acceptance Tests ---');
  resetAuthRegistriesForTesting();

  const secret = getJwtSecret();

  // Seed test memberships
  registerTenant({ id: 'tenant-default-01', name: 'Sovereign Trust', status: 'ACTIVE' });
  registerTenant({ id: 'tenant-remic-02', name: 'REMIC Treasury', status: 'ACTIVE' });
  registerTenant({ id: 'tenant-suspended-99', name: 'Suspended Org', status: 'SUSPENDED' });

  registerMembership({ userId: 'usr-admin-a', tenantId: 'tenant-default-01', role: 'Administrator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-op-a', tenantId: 'tenant-default-01', role: 'Operator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-op-a2', tenantId: 'tenant-default-01', role: 'Operator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-suspended-a', tenantId: 'tenant-default-01', role: 'Administrator', status: 'SUSPENDED', verified: true });
  registerMembership({ userId: 'usr-unverified-a', tenantId: 'tenant-default-01', role: 'Operator', status: 'ACTIVE', verified: false });
  registerMembership({ userId: 'usr-susp-tenant', tenantId: 'tenant-suspended-99', role: 'Administrator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-admin-b', tenantId: 'tenant-remic-02', role: 'Administrator', status: 'ACTIVE', verified: true });

  const ownedResourceStore = new Map<string, { id: string; tenantId: string; ownerUserId: string }>([
    ['res-op-a', { id: 'res-op-a', tenantId: 'tenant-default-01', ownerUserId: 'usr-op-a' }],
    ['res-tenant-b', { id: 'res-tenant-b', tenantId: 'tenant-remic-02', ownerUserId: 'usr-admin-b' }]
  ]);

  const app = express();
  app.use(express.json());
  registerRewardsCertRoutes(app);

  app.get('/test/protected', authenticateToken, requireActiveMembership, (req, res) => {
    res.json({ ok: true, user: req.user });
  });

  app.post('/test/tenant-scoped', authenticateToken, rejectClientTenantOverride, (req, res) => {
    res.json({ ok: true, tenantId: req.user.tenantId });
  });

  app.post('/test/tenant-scoped/:tenantId', authenticateToken, rejectClientTenantOverride, (req, res) => {
    res.json({ ok: true, tenantId: req.user.tenantId });
  });

  app.post('/test/admin-action', authenticateToken, requireRole(['Administrator', 'TREASURY_ADMIN']), rejectClientTenantOverride, (req, res) => {
    res.json({ ok: true, role: req.user.role, tenantId: req.user.tenantId });
  });

  app.patch(
    '/test/resource/:id',
    authenticateToken,
    rejectClientTenantOverride,
    requireResourceOwnership(req => ownedResourceStore.get(req.params.id) || null),
    (req, res) => {
      res.json({ ok: true, resourceId: req.params.id, actor: req.user.userId });
    }
  );

  const server = http.createServer(app);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()));
  try {
    const sign = (payload: any, signingKey = secret, expiresIn: any = '1h') =>
      jwt.sign(payload, signingKey, { algorithm: 'HS256', expiresIn });

    const tokAdminA = sign({ userId: 'usr-admin-a', tenantId: 'tenant-default-01', role: 'Administrator' });
    const tokOpA = sign({ userId: 'usr-op-a', tenantId: 'tenant-default-01', role: 'Operator' });
    const tokOpA2 = sign({ userId: 'usr-op-a2', tenantId: 'tenant-default-01', role: 'Operator' });
    const tokNoMem = sign({ userId: 'usr-ghost-999', tenantId: 'tenant-default-01', role: 'Administrator' });
    const tokSuspMem = sign({ userId: 'usr-suspended-a', tenantId: 'tenant-default-01', role: 'Administrator' });
    const tokUnverifiedMem = sign({ userId: 'usr-unverified-a', tenantId: 'tenant-default-01', role: 'Operator' });
    const tokSuspTenant = sign({ userId: 'usr-susp-tenant', tenantId: 'tenant-suspended-99', role: 'Administrator' });
    const tokAdminB = sign({ userId: 'usr-admin-b', tenantId: 'tenant-remic-02', role: 'Administrator' });
    const tokMissingTenant = sign({ userId: 'usr-admin-a', role: 'Administrator' });
    const tokForged = sign({ userId: 'usr-admin-a', tenantId: 'tenant-default-01', role: 'Administrator' }, 'wrong-signing-secret');
    const tokExpired = jwt.sign(
      { userId: 'usr-admin-a', tenantId: 'tenant-default-01', role: 'Administrator', exp: Math.floor(Date.now() / 1000) - 60 },
      secret,
      { algorithm: 'HS256' }
    );
    const tokRoleMismatch = sign({ userId: 'usr-op-a', tenantId: 'tenant-default-01', role: 'Administrator' });

    // A1.01 Missing token -> 401
    const t1 = await httpRequest(server, 'GET', '/test/protected');
    assert.equal(t1.status, 401, 'A1.01 missing token must reject 401');

    // A1.02 Expired token -> 401
    const t2 = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokExpired}` });
    assert.equal(t2.status, 401, 'A1.02 expired token must reject 401');

    // A1.03 Invalid/forged signature -> 403
    const t3 = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokForged}` });
    assert.equal(t3.status, 403, 'A1.03 invalid signature must reject 403');

    // A1.04 Missing mandatory tenantId claim -> 403
    const t4 = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokMissingTenant}` });
    assert.equal(t4.status, 403, 'A1.04 missing tenantId must reject 403');

    // A1.05 Client-supplied tenantId override in body -> 403
    const t5 = await httpRequest(
      server,
      'POST',
      '/test/tenant-scoped',
      { Authorization: `Bearer ${tokAdminA}` },
      { tenantId: 'tenant-remic-02' }
    );
    assert.equal(t5.status, 403, 'A1.05 body tenantId override must reject 403');

    // A1.06 Client-supplied tenantId override in query & params -> 403
    const t6q = await httpRequest(
      server,
      'POST',
      '/test/tenant-scoped?tenantId=tenant-remic-02',
      { Authorization: `Bearer ${tokAdminA}` },
      {}
    );
    const t6p = await httpRequest(
      server,
      'POST',
      '/test/tenant-scoped/tenant-remic-02',
      { Authorization: `Bearer ${tokAdminA}` },
      {}
    );
    assert.equal(t6q.status, 403, 'A1.06 query tenantId override must reject 403');
    assert.equal(t6p.status, 403, 'A1.06 param tenantId override must reject 403');

    // A1.07 Unregistered/missing server-side membership -> 403
    const t7 = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokNoMem}` });
    assert.equal(t7.status, 403, 'A1.07 unregistered user membership must reject 403');

    // A1.08 Suspended / revoked / unverified membership -> 403
    const t8a = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokSuspMem}` });
    const t8b = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokUnverifiedMem}` });
    setMembershipStatus('usr-op-a2', 'REVOKED');
    const t8c = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokOpA2}` });
    setMembershipStatus('usr-op-a2', 'ACTIVE');
    assert.equal(t8a.status, 403, 'A1.08a suspended membership must reject 403');
    assert.equal(t8b.status, 403, 'A1.08b unverified membership must reject 403');
    assert.equal(t8c.status, 403, 'A1.08c revoked membership must reject 403');

    // A1.09 Suspended tenant -> 403 (even with Administrator token)
    const t9 = await httpRequest(server, 'GET', '/test/protected', { Authorization: `Bearer ${tokSuspTenant}` });
    assert.equal(t9.status, 403, 'A1.09 suspended tenant must reject 403');

    // A1.10 Cross-tenant resource access (Tenant A Admin accessing Tenant B resource) -> 403
    const t10 = await httpRequest(
      server,
      'PATCH',
      '/test/resource/res-tenant-b',
      { Authorization: `Bearer ${tokAdminA}` },
      {}
    );
    assert.equal(t10.status, 403, 'A1.10 cross-tenant resource access must reject 403');

    // A1.11 Unauthorized RBAC role escalation & forged role claim mismatch -> 403
    const t11a = await httpRequest(
      server,
      'POST',
      '/test/admin-action',
      { Authorization: `Bearer ${tokOpA}` },
      {}
    );
    const t11b = await httpRequest(
      server,
      'POST',
      '/test/admin-action',
      { Authorization: `Bearer ${tokRoleMismatch}` },
      {}
    );
    assert.equal(t11a.status, 403, 'A1.11a Operator calling admin endpoint must reject 403');
    assert.equal(t11b.status, 403, 'A1.11b Role mismatch vs server registry must reject 403');

    // A1.12 Non-owner resource mutation -> 403 vs Verified Same-Tenant Owner/Admin -> 200
    const t12Deny = await httpRequest(
      server,
      'PATCH',
      '/test/resource/res-op-a',
      { Authorization: `Bearer ${tokOpA2}` },
      {}
    );
    const t12AllowOwner = await httpRequest(
      server,
      'PATCH',
      '/test/resource/res-op-a',
      { Authorization: `Bearer ${tokOpA}` },
      {}
    );
    const t12AllowAdminB = await httpRequest(
      server,
      'PATCH',
      '/test/resource/res-tenant-b',
      { Authorization: `Bearer ${tokAdminB}` },
      {}
    );
    assert.equal(t12Deny.status, 403, 'A1.12 non-owner Operator must be rejected 403');
    assert.equal(t12AllowOwner.status, 200, 'A1.12 resource owner must succeed 200');
    assert.equal(t12AllowAdminB.status, 200, 'A1.12 same-tenant verified Admin must succeed 200');

    // Bonus containment check: /api/v1/auth/generate-token fails closed for unauth, non-admin, and admin-role minting
    const tCertUnauth = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', {}, { email: 'a@test.local', role: 'Administrator' });
    const tCertOp = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', { Authorization: `Bearer ${tokOpA}` }, { email: 'b@test.local', role: 'Operator' });
    const tCertEscalate = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', { Authorization: `Bearer ${tokAdminA}` }, { email: 'c@test.local', role: 'Administrator' });
    const tCertValid = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', { Authorization: `Bearer ${tokAdminA}` }, { email: 'auditor@test.local', role: 'Auditor', name: 'Cert Auditor 1' });
    assert.equal(tCertUnauth.status, 401);
    assert.equal(tCertOp.status, 403);
    assert.equal(tCertEscalate.status, 403);
    assert.equal(tCertValid.status, 200);
    assert.equal(tCertValid.body.payload.tenantId, 'tenant-default-01');
  } finally {
    server.close();
    setTenantStatus('tenant-suspended-99', 'SUSPENDED');
  }

  console.log('✅ All 12 Gate A1 Fail-Closed Acceptance Tests PASSED.');
}

async function main() {
  await runPersistenceTests();
  await runGateA1FailClosedTests();
  console.log('ALL LEDGER PERSISTENCE & GATE A1 SECURITY TESTS PASSED.');
}

main().catch(err => {
  console.error('❌ Test Failure:', err);
  process.exit(1);
});
