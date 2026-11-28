# VATM P0-A8 — External Integrations, Provider Credentials, Webhooks & API Trust Boundaries

**Status:** Specification only — HOLD  
**Scope:** Clean reconstruction of Vault Asset Trust Manager  
**Evidence posture:** Based on previously recorded findings and control requirements; fresh exact-source inspection was not performed in this session.

## Objective
Treat every provider, API, SDK, callback, webhook, OAuth grant and external data feed as an untrusted boundary. Protect credentials, verify incoming messages, limit privileges and preserve provenance.

## Required controls
1. **Provider inventory:** Maintain provider name, purpose, data classes, tenant scope, endpoints, auth method, scopes, owner, environment, dependencies, contract/version, retention and disablement mechanism.
2. **Credential isolation:** Secrets server-side only; managed secret storage, least privilege, expiration, rotation, revocation and access logs. Never expose keys in source, client bundles, logs, URLs, issue reports or fixtures.
3. **Credential containment:** Identify potentially exposed keys without using them. Owners must validate provenance and revoke/rotate active exposures through authorized channels.
4. **OAuth scope minimization:** Request only necessary scopes; separate provider applications and grants by purpose/environment; review consent, token storage, refresh, revocation and access lifecycle.
5. **API authorization:** Authenticate and authorize every request at server-side boundaries; enforce tenant, trust, actor, resource and operation scope. Do not rely on UI gates.
6. **Outbound API safety:** Restrict destinations and redirect behavior; validate hostnames and TLS; guard against SSRF; constrain payload size, timeout, rate, retries and response parsing.
7. **Webhook authenticity:** Verify signatures using documented algorithms and secret rotation; validate timestamp/window; reject unsigned or malformed requests; use constant-time comparison where applicable.
8. **Replay/idempotency:** Persist event IDs and scoped deduplication outcomes; process repeated deliveries idempotently. Validate ordering and state transitions.
9. **Webhook state binding:** Callback must map to an existing authorized provider operation and tenant-scoped correlation identifier. Callback content cannot independently create authority or change unrelated records.
10. **Schema validation:** Validate types, ranges, enums, sizes and canonicalization; reject malformed and unexpected fields. Avoid trusting provider messages as authoritative for unrelated data.
11. **Provider adapter isolation:** Normalize provider responses; keep provider-specific logic isolated; fail closed on unknown response/status and contract changes.
12. **Error handling:** Avoid leaking credentials, personal data, internal stack traces or financial details in errors. Store restricted diagnostic context.
13. **Logging:** Redact tokens, keys, secrets, sensitive payloads and personal data; log correlation IDs, source, validation outcome and bounded metadata.
14. **Availability and resilience:** Rate limits, bounded retries, circuit breakers, timeouts, queue limits, outage modes, dead-letter handling and operational monitoring.
15. **Data minimization:** Limit information shared with providers; document purpose, retention, deletion, legal basis and data residency requirements.
16. **Environment separation:** Production, staging, development and synthetic fixtures use separate credentials, endpoints, data and grants.
17. **Supply chain:** Pin versions, monitor advisories, review dependency provenance, constrain SDK permissions and remove unnecessary vendor bundles.
18. **Incident readiness:** Define provider compromise, webhook forgery, leaked secret, OAuth misuse and data exposure playbooks with evidence preservation.

## Suggested integration workflow
`INVENTORIED` → `SECURITY_REVIEW` → `SCOPES_APPROVED` → `CONFIGURED` → `TESTED_WITH_SYNTHETIC_DATA` → `INDEPENDENTLY_VERIFIED` → `ENABLED`.

Provider status is separate from payment or ledger status. Unknown, compromised or expired integration states must fail closed. An enablement status requires documented evidence and approval; a UI flag alone is insufficient.

## Synthetic adversarial test plan (not executed)
- Leaked credential pattern is detected; secret value is not printed or used.
- OAuth grant requests unnecessary scope; review blocks enablement.
- Revoked/expired token; fail closed and record safe diagnostic.
- Webhook with invalid signature; reject.
- Webhook with stale timestamp; reject.
- Webhook replay; deduplicate without repeat effects.
- Callback for unknown operation or cross-tenant operation; reject.
- Callback with altered amount, currency, beneficiary or status; reject or flag mismatch.
- Provider schema unexpected/oversized response; reject safely.
- SSRF attempts, redirect to disallowed host, malformed URL; block.
- Timeout after submission; safe unknown outcome without blind retry.
- Provider outage; circuit breaker and queue behavior bounded.
- Error/log path contains no secret or sensitive payload.
- Dependency version with known relevant advisory; review and remediation evidence required.
- Environment credential mismatch; fail closed.
- Provider webhook processing cannot bypass server authorization, ledger invariants or audit.

## Remediation sequence
1. Inventory integrations, SDKs, OAuth grants, secrets, endpoints, webhook paths and queues.
2. Remove client-side privileged operations and move provider authority to isolated server adapters.
3. Minimize and document scopes and credentials.
4. Harden webhook signature, replay, tenant mapping and idempotency.
5. Add outbound API restrictions, resilience and safe errors.
6. Add logging redaction, monitoring and incident playbooks.
7. Run synthetic adversarial tests and independent verification.

## Disposition
**HOLD.** No credential use, OAuth grant, provider connection, live webhook processing, financial transaction, database mutation or deployment is performed by this specification. Production readiness remains unverified.
