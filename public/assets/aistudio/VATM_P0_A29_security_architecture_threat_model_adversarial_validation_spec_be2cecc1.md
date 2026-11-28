# VATM P0-A29 — Security Architecture, Threat Model & Adversarial Validation

**Status:** Design specification only — implementation and tests not executed.  
**Release disposition:** HOLD / NOT CERTIFIED.  
**Scope:** Clean reconstruction of Vault Asset Trust Manager (VATM); synthetic data only.

## 1. Objectives

Define threat boundaries, adversary assumptions, prioritized abuse cases, preventive controls, evidence requirements, and adversarial acceptance tests. This document does not assert that the controls exist in the source or production.

## 2. Threat actors and assumptions

- Unauthenticated external attacker.
- Authenticated low-privilege user attempting privilege escalation or cross-tenant access.
- Malicious or compromised tenant administrator.
- Compromised service credential, integration or worker.
- Insider with privileged access.
- Supply-chain or build/deployment compromise.
- Provider callback or event source that is forged, replayed, delayed, reordered or malformed.
- Data corruption or operational error.

Assume clients, identifiers supplied by clients, cached state, webhook payloads, logs, and external provider responses are untrusted until validated. A successful authentication is not proof of tenant membership, resource ownership, or authority to perform a specific action.

## 3. Trust boundaries

1. Client/device ↔ public API.
2. Authentication provider ↔ VATM identity verification.
3. API/service ↔ tenant authorization and policy engine.
4. Application services ↔ PostgreSQL financial system of record.
5. Database ↔ asynchronous workers and queues.
6. VATM ↔ payment, banking, wallet, document and other providers.
7. Provider callbacks ↔ webhook ingress.
8. Build/deployment pipeline ↔ runtime environment.
9. Runtime ↔ secrets, key custody and backup systems.
10. Operational staff ↔ privileged administration and recovery.
11. Evidence/audit subsystem ↔ application and reviewer access.

## 4. Critical assets

- Financial journal and account balances derived from posted journal entries.
- Trust/entity ownership and tenant membership data.
- Beneficiary, identity and restricted personal records.
- Approval evidence and signer authority records.
- Document versions, execution evidence and custody records.
- Payment instructions, idempotency keys and settlement state.
- Provider secrets, signing keys and authentication credentials.
- Audit trail, reconciliation evidence and incident records.
- Backup artifacts, deployment configuration and source provenance.

## 5. Threat/control matrix

| ID | Abuse case | Required control | Evidence to collect |
|---|---|---|---|
| T01 | Cross-tenant object access | Tenant-bound authorization on every access; database constraints and tested RLS | Adversarial tests and DB policy inspection |
| T02 | Forged client role/tenant | Server-verified identity; server-side membership and action authorization | Auth middleware tests and code review |
| T03 | Approval reused or payload altered | Approval binds canonical transaction digest, amount, currency, beneficiary and expiry | Mutation/replay tests |
| T04 | Duplicate payment/posting | Durable idempotency; atomic reservation/posting; uniqueness constraints | Concurrent duplicate tests |
| T05 | Unbalanced or partial posting | Database-controlled atomic posting and invariant enforcement | Transaction rollback and balance tests |
| T06 | Posted entry altered/deleted | Append-only posting controls; linked correction/reversal | DB role and mutation-denial tests |
| T07 | Webhook spoof/replay | Signature verification, replay window, event uniqueness and schema validation | Invalid signature and replay tests |
| T08 | Callback cross-tenant injection | Tenant/provider-account binding; no trust in payload tenant alone | Adversarial callback tests |
| T09 | Credential leakage | Secret store, least privilege, redaction, rotation/revocation procedure | Secret scan and redaction test; never expose secret values |
| T10 | Worker privilege escalation | Narrow service role, tenant-bound job payloads, authorization at execution | Worker boundary tests |
| T11 | Cache/context leakage | Tenant-keyed cache, safe context propagation and pool reset | Cross-tenant cache and pooled-connection tests |
| T12 | API abuse / mass assignment | Strict schemas, field allowlists, rate limits and resource authorization | Fuzz/property and negative tests |
| T13 | Export data leakage | Server-authorized tenant-scoped export; safe file delivery | Export boundary tests |
| T14 | Document substitution | Version/hash binding, signer authority, execution/custody evidence | Version substitution and digest tests |
| T15 | Audit alteration or omission | Restricted append-only evidence path; independent integrity checks | Tampering and completeness tests |
| T16 | Recovery to unsafe state | Isolated restore; reconciliation; separate restart authorization | Restore exercise evidence |
| T17 | Build/supply-chain compromise | Lockfiles, provenance, protected CI, dependency scanning and review | CI logs, SBOM and signed provenance |
| T18 | Privileged insider abuse | Separation of duties, scoped privilege, monitoring and periodic review | Access review and simulated abuse evidence |
| T19 | Denial of service | Rate limiting, bounded work, queue controls and operational monitoring | Load/abuse test results |
| T20 | SSRF/outbound request abuse | Destination allowlists, blocked private ranges, safe redirects and timeouts | Outbound boundary tests |

## 6. Adversarial test design

All testing must occur against an isolated clean environment with synthetic data and non-production credentials. Tests must not send real payments, invoke live provider actions, expose secrets, or target third-party systems.

1. No identity token, malformed token, expired token and revoked token.
2. Valid identity without tenant membership.
3. Membership exists but action role is insufficient.
4. Cross-tenant read, update, delete and export attempts.
5. Tenant context omitted, stale, forged or leaked through pooled connections.
6. Approval reused against changed amount, currency, account or beneficiary.
7. Duplicate idempotency key with changed request body.
8. Concurrent duplicate posting and concurrent reservation.
9. Unbalanced journal and invalid currency/account relationship.
10. Mutation/delete attempt against posted entries.
11. Webhook signature invalid, replayed, reordered and malformed.
12. Worker receives cross-tenant or altered job payload.
13. Cache key collision/context leak.
14. Mass assignment and unexpected fields.
15. Export scope bypass.
16. Document digest/version mismatch.
17. Audit write failure, omission or alteration simulation.
18. Recovery with pending/unknown external outcome.
19. Dependency/build artifact mismatch.
20. Outbound request to disallowed destination or redirect chain.

## 7. Test evidence format

For every test: identifier, environment, commit/source hash, test fixture ID, exact command or test procedure, expected result, actual result, log/evidence reference, reviewer, date, and disposition. Keep secret values and personal data out of evidence.

## 8. Release gate

Release must remain blocked until all critical threats have implemented controls, negative tests pass, evidence is reviewed independently, outstanding exceptions have approved scope and expiry, and the exact release artifact is identified. A passing test suite alone does not prove production safety.

## 9. Explicit non-claims

This specification is not a source-code audit, penetration test, implementation, runtime test, certification, provider verification, credential rotation, deployment or legal/compliance opinion.
