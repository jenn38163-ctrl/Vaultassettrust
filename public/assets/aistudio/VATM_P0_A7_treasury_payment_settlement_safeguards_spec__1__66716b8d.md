# VATM P0-A7 — Treasury, Payment Execution, Transfer Authorization & Settlement Safeguards

**Status:** Specification only — HOLD  
**Scope:** Clean reconstruction of Vault Asset Trust Manager  
**Evidence posture:** Fresh exact-source inspection not completed in this session. This document specifies required controls and tests; it does not assert implementation.

## Objective
Ensure treasury/payment instructions are authorized, tenant-scoped, bounded, idempotent, independently executed, reconciled and auditable. A request, provider acknowledgement, or UI label must not be treated as proof of settlement.

## Required control set
1. **Server authority:** Payment creation, approvals, limits, execution and status transitions must be server-controlled. Client-side roles or flags are never authoritative.
2. **Tenant and account scope:** Every transfer must resolve to an account owned by the authorized tenant and permitted trust/entity; use database-enforced ownership relationships.
3. **Beneficiary controls:** Verify beneficiary identity, ownership, destination details, change history and applicable allowlisting. Beneficiary changes require separate authorization and cooling-off controls as appropriate.
4. **Approval policy:** Enforce amount, currency, transaction type, risk, beneficiary, trust and policy thresholds server-side. Use separation of duties and prohibit self-approval where required.
5. **Step-up authorization:** For high-risk instructions, require fresh authentication and approval evidence bound to the exact transfer intent and content.
6. **Transfer intent binding:** Bind approvals to a canonical payload (source, destination, amount, currency, fee, purpose, reference, policy/version and expiry); any change invalidates prior approval.
7. **Idempotency:** Use durable, scoped idempotency keys and request fingerprints. Replays must not create duplicate financial effects.
8. **Atomic reservation:** Reserve funds atomically when appropriate, preventing concurrent overdraft or double-spend. Keep reservation, posting and settlement distinct.
9. **Ledger and provider separation:** Record a ledger intent/authorization separately from provider submission and provider outcome. Never treat provider submission as settlement.
10. **Provider controls:** Validate provider response authenticity, schema, correlation IDs, replay window, timeouts, retry semantics and status-query behavior. Do not blindly retry ambiguous outcomes.
11. **State machine:** Use explicit states and server-side transitions; terminal state changes require authenticated provider or reconciled evidence.
12. **Limits:** Enforce transaction, daily, rolling, per-beneficiary, per-account and tenant limits using authoritative data and concurrency-safe aggregation.
13. **Settlement and reconciliation:** Reconcile internal ledger, provider records and bank/settlement evidence. Unmatched, partial, reversed or delayed outcomes enter an exception queue.
14. **Cancellation and reversal:** Cancellation is not a reversal. Reversal/return/chargeback must be separate linked events with appropriate approvals and ledger treatment; posted records are not overwritten.
15. **Audit:** Append-only event trail for intent, policy evaluation, approval, reservation, submission, response, status query, settlement, reconciliation, cancellation, reversal and exception handling.
16. **Operational safety:** Circuit breakers, bounded retries, timeouts, rate limits, duplicate suppression, provider outages and emergency disablement must be tested.
17. **Secrets:** Keep provider secrets in managed server-side secret stores; prohibit client bundles, logs, source files and test fixtures from containing live secrets. Rotate exposed credentials through authorized owner processes.
18. **User communications:** Receipts and UI labels must distinguish `REQUESTED`, `AUTHORIZED`, `SUBMITTED`, `PROVIDER_CONFIRMED`, `SETTLED`, `RECONCILED`, `FAILED`, `RETURNED` and `REVERSED`; avoid ambiguous `CONFIRMED` or `COMPLETED` labels.

## Suggested transfer state model
`DRAFT` → `PENDING_APPROVAL` → `AUTHORIZED` → `FUNDS_RESERVED` → `SUBMITTED` → `PROVIDER_PENDING` → `SETTLED` → `RECONCILED`.

Exception states may include `REJECTED`, `CANCELLED`, `FAILED`, `UNKNOWN_OUTCOME`, `RETURNED`, `REVERSAL_PENDING`, `REVERSED`, `EXPIRED` and `RECONCILIATION_EXCEPTION`. The server must enforce transitions. `SETTLED` and `RECONCILED` require appropriate independent evidence; a client callback alone is insufficient.

## Synthetic adversarial tests (not executed)
- Unauthorized actor initiates transfer; deny.
- Cross-tenant source account or beneficiary; deny.
- Approver lacks authority, has revoked authority or self-approves against policy; deny.
- Modify transfer payload after approval; invalidate approval.
- Replay idempotency key with same payload; return existing outcome without duplicate effects.
- Replay key with different payload; reject.
- Concurrent transfer requests exceed balance/limits; atomically prevent overcommit.
- Timeout after provider submission; enter `UNKNOWN_OUTCOME`, query before retry.
- Forged or replayed provider callback; reject.
- Provider reports submitted but not settled; do not mark settled.
- Partial settlement or amount mismatch; flag exception.
- Beneficiary changed after approval; require renewed approval.
- Cancellation after posting; use permitted linked reversal flow, not deletion.
- Duplicate webhook delivery; process idempotently.
- Provider outage; circuit-break and preserve safe status.
- Tenant-scoped audit/read/export access; deny unauthorized access.
- Reconciliation detects missing/duplicate/mismatched entry; create exception and preserve evidence.
- Disable execution feature; no new provider submissions while existing outcomes remain safely tracked.

## Remediation sequence
1. Inventory payment, treasury, provider, approval, callback, reconciliation and worker paths.
2. Establish authoritative server-side transfer state machine.
3. Bind approvals to canonical transfer intent and policy versions.
4. Implement durable idempotency, concurrency-safe reservation and limits.
5. Harden provider adapters and ambiguous-outcome handling.
6. Implement settlement evidence, reconciliation and exception workflows.
7. Add append-only audit and operational controls.
8. Run synthetic tests, then independent review using evidence from the actual clean implementation.

## Disposition
**HOLD.** No live transfer, provider submission, credential use, database mutation, provider connection or deployment is performed by this specification. Production readiness remains unverified.
