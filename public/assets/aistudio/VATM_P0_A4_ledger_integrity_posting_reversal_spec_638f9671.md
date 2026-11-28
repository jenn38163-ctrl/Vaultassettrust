# VATM P0-A4 — Ledger Integrity, Posting Authority, Reversals & Transaction Boundaries

**Disposition: HOLD / source-level findings only**  
**Scope:** exact source package inspection of `Vault_Asset_Trust_Manager_Cleaned.zip`; no live system, credentials, database, or deployment used.

## 1. Source observations

### 1.1 `src/components/DoubleEntryLedger.tsx`
- The UI initializes account balances and journal entries as hard-coded local state, including illustrative entries and account balances (approximately lines 178–406).
- The component has a backend fetch path for `/api/v1/ledger/accounts`, `/api/v1/ledger/entries`, and `/api/v1/ledger/provisions`, passing a browser-local `sessionId` and `x-tenant-id` header (approximately lines 133–160).
- The posting UI checks that displayed debit/credit totals balance and that a memo is nonempty; it sends formatted lines, date, memo, and a generated idempotency key to `/api/v1/ledger/entries` (approximately lines 1010–1050). The inspected client code does not establish server-side controls, account authorization, or server enforcement of idempotency.
- A generated idempotency key is created client-side from randomness. It is not visibly tied to a durable posting request identity in the inspected client code.
- Reconciliation requests are made to `/api/v1/ledger/reconciliation`; the client presents returned logs/status, but the source does not independently establish integrity or truth of the server response.
- The provisions UI stores state in browser localStorage and has multi-step reversal/invoice/payment behavior (approximately lines 1160–1280). These steps create local journal/account state updates, with delayed callbacks, and generated IDs/anchor-like strings. The inspected client does not establish an atomic server transaction spanning the three accounting steps.
- A tamper demonstration changes local journal/account state and a “heal” handler restores UI state from local backups. This is a simulation, not proof of cryptographic integrity, immutable storage, or backup recovery.
- The initial account and journal data includes values and memo/anchor labels presented in the UI. These are package defaults and must not be treated as verified financial records.

### 1.2 Related direct-client services
- `src/services/TreasuryService.ts`: Firestore client SDK collection-wide account and transfer reads and a direct client write to `treasury_transfers` for transfer initiation.
- `src/services/ApprovalService.ts`: invoice threshold check for amounts above $1,000; comments explicitly describe annual-limit aggregation as simplified/not implemented. `recordTransaction` writes a `financial_transactions` document directly through the client SDK.
- Earlier P0-A3 findings also identified direct client-side Firestore access to protected financial/trust domains and unverified tenant enforcement.

## 2. P0 risks / required controls

1. **Single posting authority:** all financial posting, account validation, tenant membership, approval policy, and posting permission checks must be enforced server-side. Client checks are UX only.
2. **Balanced journals:** server validates nonempty journal, currency, allowed accounts, debit/credit exclusivity, positive amounts, precision, and exact equality per currency; no floating-point accounting arithmetic.
3. **Atomic posting:** header, lines, account/ledger effects, sequence/hash metadata, idempotency record, and audit event must commit in one database transaction.
4. **Durable idempotency:** server-generated or server-validated key, tenant + operation scope, payload fingerprint, durable uniqueness, deterministic replay response; reject same key with different payload.
5. **Append-only history:** posted journal entries cannot be edited or deleted. Corrections require a linked reversal or correcting entry with actor, reason, approval and timestamps.
6. **Reversal integrity:** reverse exact original lines and amounts, preserve original entry linkage, enforce authorization and reason, and transact reversal + state transition atomically. No automatic sequence of local state changes can represent settlement.
7. **Decimal arithmetic:** use fixed precision/decimal library; explicitly define rounding per currency and calculation domain. Never rely on JS `number` for financial authority.
8. **Tenant-qualified data model:** all ledger/account/entry/reversal relationships tenant-qualified at schema, queries, authorization and export layers; cross-tenant requests fail closed.
9. **Audit provenance:** append-only audit records tied to authenticated server identity and transaction commit; distinguish simulated/demo data, imported records, and verified source evidence.
10. **Reconciliation:** independent reconciliation compares ledger against source records and reports discrepancies; UI status or simulated logs are not sufficient proof.

## 3. Suggested authoritative schema constraints (not executed)

- `ledger_accounts`: primary key `(tenant_id, account_id)`; currency, account type, status and permitted posting metadata.
- `journal_entries`: primary key `(tenant_id, entry_id)`; status, created/posting actor, reason, posted_at, reversal_of_entry_id, idempotency scope and payload hash.
- `journal_lines`: primary key `(tenant_id, entry_id, line_id)`; composite foreign key to tenant-qualified entry and account; positive amount, debit/credit side, currency.
- Posted entries immutable; database trigger or constrained write pathway prevents mutation/deletion after posting.
- Durable unique idempotency constraint scoped by tenant and posting operation.
- Reversal reference constrained to same tenant; reversal must balance and reference original entry.
- Store currency decimal amounts using fixed-precision numeric, not floating point.

## 4. Synthetic test plan — not run

- Reject unbalanced journal, zero/negative lines, empty journal, invalid account, closed account, duplicate account line edge cases, and currency mismatch.
- Reject unauthorized posting role, expired/revoked identity, missing tenant membership, and tenant-header spoofing.
- Verify atomic rollback if any journal-line, audit, or idempotency write fails.
- Same idempotency key + same payload returns same result; same key + different payload rejects.
- Posted-entry edit/delete rejects; linked reversal is exact, balanced, authorized, and atomic.
- Race two requests with same idempotency key; exactly one posting occurs.
- Race duplicate reversal requests; only one reversal succeeds.
- Validate decimal rounding and deterministic balances across currencies.
- Cross-tenant account/entry/reversal lookups, exports, and reconciliation are denied.
- Reconciliation must detect seeded synthetic discrepancy and distinguish UI demo logs from authoritative records.

## 5. Remediation sequence

1. Keep financial posting, transfers, provision execution, and client direct-write paths blocked until authoritative server controls are implemented and independently tested.
2. Establish database schema, immutable posting service, server authorization, durable idempotency and transaction boundaries.
3. Replace client-authoritative account/entry/provision state with server reads and commands; label demo fixtures clearly and segregate them.
4. Implement correction/reversal workflows with approval and immutable linkage.
5. Add synthetic adversarial tests, CI evidence, independent review, and production telemetry/backup validation.

## 6. Evidence limitations

This review did not execute code, tests, migrations, transactions, provider calls, or deployments. It does not establish whether referenced API endpoints exist, are deployed, are reachable, or implement controls. Findings are limited to the inspected source behavior and comments. Production certification remains **HOLD**.
