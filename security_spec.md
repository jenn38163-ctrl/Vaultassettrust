# Security Specification — Firestore Access Boundaries & Invariants

## Core Access Invariants
1. **Default Deny**: All unmatched document paths reject reads and writes (`allow read, write: if false;`).
2. **Server-Authoritative Financial & Secret Collections**: Financial journals (`vault_ledgers`, `financial_transactions`, `ledger_entries`), provider transaction stores (`cardpointe_records`, `issuersolutions_records`, `pos_transactions`, `moov_transfers`, `tango_*`, `zendit_*`, `paytm_*`, `rewards_*`), cryptographic/HSM configs (`hsm_config`, `zendit_keys`), security/webhook telemetry (`intercepted_webhooks`, `billing_webhook_logs`, `cloudflare_blocked_ips`, `login_attempts`, `access_attempts`), and cold archival logs (`audit_logs_cold_storage`, `archival_job_history`, `identity_audit_logs`) deny all direct client SDK reads and writes.
3. **Verified Identity**: Client-accessible collections require `request.auth != null && request.auth.token.email_verified == true`.
4. **Tenant & Owner Scoping**: Client reads (`get` and `list`) and writes enforce `ownerId`/`userId` equality with `request.auth.uid` or matching `tenantId` custom claim (`request.auth.token.tenantId`), unless the caller is a verified administrator.
5. **Immutable Audit History**: Audit and activity collections disallow all client updates and deletes (`allow update, delete: if false;`).
6. **Privilege Escalation Prevention**: Users cannot assign `role: "Administrator"` or mutate `admins/{uid}` unless already a verified administrator (`jenn38163@gmail.com` bootstrap or registered `admins` document).
7. **Schema & Field Immutability**: Document creation validates required fields, string length limits, and positive document IDs; updates validate allowed `affectedKeys()` and preserve `ownerId`, `userId`, `tenantId`, and `createdAt`.

## Dirty Dozen Adversarial Payloads Tested Against Rules
1. Unauthenticated read of `/vault_ledgers/doc1` -> Denied.
2. Authenticated unverified-email read/write on `/cards/c1` -> Denied (`email_verified == true` required).
3. Client write to `/financial_transactions/tx1` or `/cardpointe_records/rec1` -> Denied (`false`).
4. Client read of `/hsm_config/cfg1` or `/zendit_keys/k1` -> Denied (`false`).
5. Cross-user `get` on `/cards/c1` where `resource.data.ownerId != request.auth.uid` -> Denied.
6. Unbounded `list` query on `/orders` without `ownerId == request.auth.uid` filter -> Denied.
7. Cross-tenant creation on `/assets/a1` spoofing another `ownerId` -> Denied.
8. Update on `/orders/o1` attempting to modify `ownerId`, `tenantId`, or `createdAt` -> Denied.
9. Client update or delete on `/audit_logs/a1` or `/security_audit_logs/s1` -> Denied.
10. Self-promotion by writing `{ role: "Administrator" }` into `/users/{uid}` -> Denied.
11. Unbounded 100KB payload string injected into `/audit_logs/a1` -> Denied by `.size()` bounds.
12. Unknown collection `/arbitrary_shadow_ledger/x1` read/write -> Denied by default fallback.
