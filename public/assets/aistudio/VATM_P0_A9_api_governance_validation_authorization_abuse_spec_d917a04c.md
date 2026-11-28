# VATM P0-A9 — API Governance, Request Validation, Rate Limiting, Authorization & Abuse Resistance

**Status:** Specification only — HOLD  
**Scope:** Clean reconstruction of Vault Asset Trust Manager  
**Evidence posture:** Specification based on previously documented package observations; fresh exact-source inspection and tests were not performed.

## Objective
Ensure every API route has explicit ownership, authentication, authorization, validation, rate limiting, safe response handling and evidence-backed governance. No client-side state, route naming or hidden UI can substitute for server controls.

## Required controls
1. **API catalog:** Inventory route, method, owner, version, purpose, request/response schemas, data classification, tenant scope, roles, rate policy, dependencies and lifecycle.
2. **Default-deny:** Routes must require explicit authentication and authorization unless intentionally public with a documented exception.
3. **Authentication:** Verify trusted identity tokens using supported server-side verification; reject malformed, expired, revoked where applicable, or incorrectly scoped tokens.
4. **Authorization:** Enforce actor, tenant, trust, resource and action policy on every request. Avoid insecure direct object references; resolve ownership server-side.
5. **Input validation:** Strict schema validation, allowlisted fields, bounds, enum validation, safe parsing and rejection of unexpected properties for sensitive endpoints.
6. **Canonicalization:** Normalize identifiers, numeric representations, Unicode and request data consistently before validation, signature checks, idempotency and policy evaluation.
7. **Financial input handling:** Use fixed-point or decimal arithmetic, explicit currency, precision and rounding policy; reject invalid precision and unsafe coercions.
8. **Rate limiting:** Per identity, tenant, route and IP as appropriate; include concurrency limits and cost-based limits for expensive operations. Avoid relying on in-memory limits where distributed enforcement is needed.
9. **Abuse resistance:** Protect against enumeration, credential stuffing, automated approvals, scraping, mass exports, denial of service, request flooding and repeated workflow actions.
10. **Pagination and exports:** Bound page size, query complexity, time range, export size and concurrency; enforce tenant scope and authorization for every page/row.
11. **Mutation protections:** Require durable idempotency for sensitive mutations; use concurrency-safe state transitions; guard against replay.
12. **Error responses:** Consistent safe error codes; do not expose stack traces, secrets, sensitive records or internal topology.
13. **CORS and headers:** Explicit trusted origins, minimal methods/headers, secure transport and security headers; never use permissive credentialed CORS.
14. **API versioning:** Compatibility and deprecation policy; validate contract changes; avoid silent widening of access or semantics.
15. **Monitoring:** Security events, denied access, throttling, schema failures, anomalous usage, export volume, latency and availability, with privacy-preserving logs.
16. **Documentation:** OpenAPI/contract documentation reflects actual routes, auth, schemas, limits, status codes and operational behavior.
17. **Testing:** Unit, integration and adversarial tests for authorization, tenant isolation, validation, rate limiting, concurrency, idempotency and error handling.
18. **Governance:** Changes to route authority, public exposure, sensitive fields or rate policies require review and recorded approvals.

## Route risk tiers
- **Tier 0 — Public read:** Explicitly public, bounded and reviewed.
- **Tier 1 — Authenticated low-risk:** Read-only, scoped, minimal data.
- **Tier 2 — Sensitive read/write:** Trust, asset, document, beneficiary or tenant data; authorization, audit and limits.
- **Tier 3 — Financial or privileged:** Transfers, posting, approvals, exports, identity administration, provider operations; strong authority, step-up where appropriate, dual control and independent evidence.

Every endpoint must be assigned a tier; tier defaults to the highest plausible risk until classified.

## Synthetic adversarial tests (not executed)
- Unauthenticated request to protected endpoint; deny.
- Valid token but missing tenant membership; deny.
- Tenant A requests Tenant B resource by ID; deny.
- User attempts privileged action through hidden route; deny.
- Unexpected request fields or invalid schema; reject.
- Numeric precision, overflow or currency mismatch; reject safely.
- Rate-limit threshold exceeded; bounded denial.
- Distributed concurrent requests exceed quota; enforce.
- Pagination/export attempts bypass row scope; deny.
- Repeated mutation with same idempotency key; no duplicate effect.
- Same key with different payload; reject.
- Enumeration attempts; response behavior avoids unnecessary disclosure.
- CORS from untrusted origin; deny.
- Expensive query or oversized request; bound and reject.
- API contract drift; test fails and release is blocked.
- Sensitive errors/logs; redact and avoid disclosure.
- Privileged mutation without audit evidence; fail closed.

## Remediation sequence
1. Build route catalog from actual source and runtime evidence.
2. Assign risk tiers and explicit access policies.
3. Implement centralized validation, authentication and authorization with route-specific policy.
4. Implement distributed rate limits and concurrency controls.
5. Harden pagination, exports, error handling, CORS and API versioning.
6. Add audit and security telemetry.
7. Run synthetic adversarial API test suite and independent verification.

## Disposition
**HOLD.** No code changes, database changes, live API requests, credentials, provider actions or deployments are performed by this specification. Production readiness remains unverified.
