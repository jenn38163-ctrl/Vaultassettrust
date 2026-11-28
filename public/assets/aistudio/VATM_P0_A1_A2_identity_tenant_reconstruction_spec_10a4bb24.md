# VATM Clean Reconstruction — P0-A1/A2 Identity & Tenant Authorization Specification

**Status:** Design artifact; not implementation evidence.  
**Source:** static inspection of `VATM_clean_reconstruction_P0_containment.zip`.  
**No deployment, database connection, live provider access, credential use, or test execution performed.**

## Confirmed source paths to trace
- `src/server/firebase-admin.ts`
- `src/middleware/jwt.ts`
- `src/middleware/audit.ts`
- `src/services/backendCore.ts`
- `src/services/FirebaseAuth.ts`
- `src/services/TreasuryService.ts`
- `src/services/AssetService.ts`
- `src/services/TrustService.ts`
- `src/services/ApprovalService.ts`
- `src/services/WorkflowEngineService.ts`
- `firestore.rules` (working-copy default-deny containment scaffold)

File presence does not prove that the server boundary is effective.

## P0-A1: Identity verification requirements
1. Verify Firebase identity tokens on the server, including revocation checks where supported and required.
2. Reject missing, malformed, expired, revoked, or otherwise invalid tokens.
3. Never accept identity or role claims supplied solely in request body, query, headers other than validated credentials, or client state.
4. Establish an explicit request identity object only after token verification.
5. Define service identities separately from human users; authenticate service-to-service requests.
6. Fail closed if the identity verification dependency fails.

## P0-A2: Tenant authority requirements
1. Resolve tenant membership from a trusted server-side membership source.
2. Validate active membership and permitted role/scope for every operation.
3. Do not trust a client-supplied `tenant_id` as authorization.
4. Bind requested resources to the authorized tenant before reads, writes, exports, or actions.
5. Enforce ownership relationships at the database layer where possible; application checks alone are insufficient.
6. Privileged cross-tenant access must be explicit, scoped, audited, and unavailable to ordinary roles.
7. Workers and webhooks must carry validated tenant context; never infer tenant from untrusted payloads alone.

## Target request boundary
`request -> token verification -> identity context -> trusted tenant membership -> role/policy authorization -> resource ownership validation -> domain service -> database constraint -> audit`

## Required denial behavior
- No token or invalid token: deny.
- Tenant missing or ambiguous: deny.
- Membership inactive or insufficient: deny.
- Resource belongs to another tenant: deny without leaking existence details.
- Ownership relationship invalid: reject at application and database boundary.
- Authorization dependency unavailable: fail closed.
- Audit requirements cannot be met for sensitive operations: fail according to documented safe policy; financial operations should not proceed without required audit evidence.

## Synthetic adversarial tests (not executed)
- Invalid, expired, and revoked tokens.
- Tenant ID spoofing in body, query, and headers.
- Cross-tenant trust, asset, account, transfer, approval, and ledger reads/writes.
- Membership revocation during session.
- Role escalation and self-assigned membership.
- Resource-ID substitution.
- Worker job with mismatched tenant context.
- Webhook tenant mapping mismatch.
- Audit failure for protected operations.
- Authorization dependency outage.
- Concurrent membership or permission changes.

## Migration plan (no changes executed)
1. Inspect exact server/middleware implementations and call sites.
2. Establish verified request identity and tenant-context contracts.
3. Implement/validate centralized authorization middleware.
4. Define tenant ownership schema and database constraints.
5. Move sensitive client CRUD behind authorized server endpoints.
6. Secure Admin SDK paths separately (Firestore client rules do not constrain Admin SDK access).
7. Add synthetic tests and run them in an isolated emulator/test environment.
8. Capture test/build/commit evidence and independent review.

## Release gate
HOLD until identity verification, tenant membership, authorization, resource ownership, database enforcement, privileged access, and adversarial tests are independently evidenced. This document is a specification, not proof of implementation.
