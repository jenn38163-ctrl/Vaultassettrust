# VATM Clean Reconstruction — P0-A3 Database Ownership & Tenant Isolation

**Status:** Design/remediation specification; no implementation changes or tests executed.
**Source inspected:** `Vault_Asset_Trust_Manager_Cleaned.zip` exact files listed below.
**Scope boundary:** no live database, Firebase project, provider, credential or financial transaction accessed.

## 1. Source observations (static inspection)

- `src/services/TreasuryService.ts`: `listAccounts()` and `getTransfers()` query collection-wide paths; `initiateTransfer()` writes a transfer directly through the Firestore client.
- `src/services/AssetService.ts`: `registerAsset()` writes directly; `listAssets()` queries assets collection-wide; `updateValuation()` reads/writes a document by ID.
- `src/services/TrustService.ts`: `createTrust()` and `listTrusts()` directly write/query; `getTrust()` and `updateTrust()` use document ID without tenant context in these methods.
- `src/services/WorkflowEngineService.ts`: `createRequest()` and `listPending()` are client-side Firestore operations; `approveRequest(id, userId)` accepts `userId` as an argument and performs read-then-update without a Firestore transaction in this method.
- `src/services/ApprovalService.ts`: `recordTransaction()` writes client-side to `financial_transactions`; `checkTransaction()` contains a simplified invoice check and comment that annual limit aggregation is not implemented.
- `src/server/firebase-admin.ts`: initializes Firebase Admin using service-account JSON environment value or application default credentials. This file alone does not prove safe use or authorization in call sites.
- `src/middleware/jwt.ts`: verifies JWT using `process.env.JWT_SECRET || "default_secret"`; it does not visibly validate a Firebase ID token, tenant membership or revocation in this file.
- `src/services/backendCore.ts`: maintains local browser state via `localStorage`; default state includes a pre-set `Admin` role, `isVerified: true`, `walletConnected: true`, a hard-coded wallet address and a default entity name. Methods shown generate transaction-like hashes/block numbers and label activity as confirmed/mainnet. This is local client state and generated values, not evidence of a real authoritative financial ledger or blockchain settlement.
- `src/services/FirestoreService.ts`: defines `AsyncLocalStorage` request context with optional tenant ID and structured logging. The context declaration/logging alone does not establish tenant enforcement in database operations.

These observations are limited to the exact files and methods inspected; they do not establish reachability, deployment status, or the absence of other controls elsewhere.

## 2. Required ownership model

For every tenant-owned record, define a canonical `tenant_id` (or tenant-rooted path), immutable ownership, and validated relationships. Do not accept ownership changes from ordinary client writes.

Required relationships include:
- tenant -> trust
- tenant/trust -> parties and beneficiary records
- tenant/trust -> asset and custody records
- tenant -> account
- tenant/account -> transfer and ledger records
- tenant -> approval request, signer and execution records
- tenant -> audit and document records
- tenant -> provider account mapping and webhook processing records

For relational storage, prefer tenant-qualified keys and foreign keys (e.g., composite `(tenant_id, account_id)` ownership). If Firestore is retained, establish tenant-rooted paths or explicit ownership fields with server-validated writes and rules that constrain each operation; server Admin SDK paths require application authorization because they bypass Firestore client rules.

## 3. Proposed authorization flow

`verified identity -> active membership -> operation-specific role/policy -> tenant-bound resource lookup -> relationship/ownership validation -> domain operation -> database constraints/transaction -> audit`

Fail closed when tenant context, membership, policy, ownership, or required audit cannot be established. Return non-enumerating responses for unauthorized resource access.

## 4. Suggested schema (illustrative, not executed)

```sql
CREATE TABLE tenants (
  tenant_id UUID PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','SUSPENDED','CLOSED'))
);

CREATE TABLE tenant_accounts (
  tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
  account_id UUID NOT NULL,
  account_status TEXT NOT NULL,
  PRIMARY KEY (tenant_id, account_id)
);

CREATE TABLE tenant_transfers (
  tenant_id UUID NOT NULL,
  transfer_id UUID NOT NULL,
  from_account_id UUID NOT NULL,
  to_account_id UUID NOT NULL,
  status TEXT NOT NULL,
  PRIMARY KEY (tenant_id, transfer_id),
  FOREIGN KEY (tenant_id, from_account_id)
    REFERENCES tenant_accounts (tenant_id, account_id),
  FOREIGN KEY (tenant_id, to_account_id)
    REFERENCES tenant_accounts (tenant_id, account_id)
);
```

This example only demonstrates tenant-qualified ownership relationships. It is not a complete financial schema, migration, or recommendation to migrate the system to SQL without architectural review.

## 5. P0 test matrix (synthetic; not executed)

| ID | Scenario | Expected |
|---|---|---|
| DB-ISO-01 | Tenant A reads Tenant B trust | Deny; no existence leak |
| DB-ISO-02 | Tenant A updates Tenant B asset | Deny |
| DB-ISO-03 | Tenant A transfers from B account | Deny |
| DB-ISO-04 | Transfer references destination from another tenant | Constraint/policy rejection |
| DB-ISO-05 | Tenant ID altered in request payload | Ignore/reject; derive from trusted context |
| DB-ISO-06 | Cross-tenant approval signature | Deny |
| DB-ISO-07 | Tenant membership revoked | Deny subsequent protected action |
| DB-ISO-08 | Worker job tenant mismatch | Reject/quarantine |
| DB-ISO-09 | Admin SDK path without authorization | Deny at server boundary |
| DB-ISO-10 | Audit dependency unavailable for protected operation | Safe failure according to policy |
| DB-ISO-11 | Concurrent ownership update | Transaction/constraint prevents invalid state |
| DB-ISO-12 | Export/search pagination crosses tenants | No leakage |
| DB-ISO-13 | Cache key reused across tenants | No cross-tenant result |
| DB-ISO-14 | Resource ID substitution | Deny |

## 6. Remediation sequence

1. Trace every route/call site for the listed client services.
2. Define tenant, membership, role, resource ownership and service identity contracts.
3. Move sensitive CRUD and financial intents behind authenticated server APIs.
4. Enforce ownership in server logic and database relationships; configure RLS/rules as a second enforcement layer where supported.
5. Replace direct client writes for trust, asset, treasury, approval, transaction and ledger operations.
6. Ensure Admin SDK handlers apply explicit authorization; rules alone are insufficient.
7. Add synthetic adversarial and concurrency tests.
8. Execute tests in an isolated emulator or synthetic environment, preserve results and have them independently reviewed.

## 7. Release disposition

**HOLD.** Static source findings indicate collection-wide client access patterns and methods without visible tenant context in the inspected service files. The actual effective security boundary, runtime reachability, deployed rules and tests remain unverified. No changes were made to application source or databases.
