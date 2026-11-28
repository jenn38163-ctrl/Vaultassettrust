# VATM P0-A27 — Data Classification, Privacy, Retention & Legal Holds

**Status:** Specification only; not implemented, applied, or independently verified. **Release:** HOLD.

## 1. Purpose and boundaries
Define controls for classification, access, retention, export, archival, destruction, and legal hold across fiduciary and financial records. Apply only to a clean reconstruction and synthetic data until authorized.

## 2. Classification tiers
- **C0 Public:** approved public information; no internal identifiers or records.
- **C1 Internal:** operational documentation and non-sensitive configuration.
- **C2 Confidential:** business records, account metadata, transaction summaries, contracts, operational logs.
- **C3 Restricted:** identity/beneficiary details, bank/payment data, private signing materials, sensitive trust documents, authentication secrets, security evidence, and detailed financial records.

Classification is a minimum; record-level sensitivity and legal requirements may raise it. Secrets should be separately managed and never embedded in data records or logs.

## 3. Data inventory and ownership
For each data category, maintain: named owner, purpose, legal/contractual basis where applicable, classification, authoritative system, tenant boundary, access roles, processor/provider, retention rule, storage location, export route, deletion method, legal-hold status, and evidence of periodic review. Unknown ownership or retention must be treated as a blocker for sensitive production data.

## 4. Access and privacy controls
- Enforce least privilege, tenant scope, purpose-limited access, and server-side authorization.
- Mask or minimize sensitive fields in UI, API responses, telemetry, exports, support views, and test fixtures.
- Prohibit sensitive identifiers and credentials in ordinary logs, traces, analytics, URLs, and error messages.
- Use synthetic or irreversibly de-identified data for development and testing; avoid reusing production records.
- Export only explicitly selected, authorized, tenant-scoped records; log export intent, scope, actor, and result without duplicating sensitive content.
- Document access to restricted data and periodically review privileged access.

## 5. Retention and disposal
- Establish retention schedules by record class, jurisdiction, contract, and business purpose; do not assume one universal duration.
- Legal, regulatory, fiduciary, tax, contractual, and litigation requirements must be reviewed by qualified counsel/records owners before schedule approval.
- Retention expiry triggers a documented disposition review, not automatic deletion where a hold or mandatory retention applies.
- Destruction must cover active stores, replicas, caches, exports, and backups where technically and legally feasible; document exceptions and residual backup expiry.
- Avoid deleting or altering posted ledger entries or evidence records; use corrections, linked reversals, or governed archival mechanisms.
- Preserve records needed for auditability and reconcile archival completeness before retirement of source storage.

## 6. Legal holds
A hold record must identify authorized issuer, scope (record categories, tenants, custodians, systems, dates), reason/reference, effective date, review cadence, release authority, and evidence. Hold state must block destruction/disposition within its scope. Holds must be discoverable by disposition processes and propagate to relevant copies/providers where required. Release requires explicit authorized action and evidence; never infer release from expiry or inactivity.

## 7. Data subject / stakeholder requests
Route requests for access, correction, portability, deletion, or restriction to a documented workflow that validates identity and authority, scopes records, considers legal obligations and holds, records decisions, and avoids unauthorized modification of immutable accounting or evidentiary records. Do not promise outcomes before legal and operational review.

## 8. Providers and cross-boundary transfers
Inventory providers, data categories, transfer purposes, security requirements, contract/processor terms, region and cross-border considerations, deletion/return commitments, and incident obligations. Minimize data sent to external integrations and redact provider payloads in logs. Provider deletion/hold requests must be tracked and evidenced.

## 9. Synthetic acceptance scenarios (not executed)
1. Restricted beneficiary data is inaccessible across tenants.
2. Sensitive fields are masked in standard support views.
3. Logs contain no secrets or unnecessary identifiers.
4. Export requires server-side permission and tenant scope.
5. Unauthorized export is denied and logged.
6. Retention schedule missing for restricted category blocks production readiness.
7. Expired retention does not override an active hold.
8. Hold blocks deletion across mapped stores and provider copies.
9. Hold release requires authorized evidence.
10. Disposition includes active stores and documented backup lifecycle.
11. Posted journals cannot be deleted through retention workflow.
12. Correction request does not mutate immutable evidence.
13. Provider payload minimization is verified.
14. Development fixture contains no production secrets or personal data.
15. Access recertification identifies stale privileged roles.
16. Audit export is integrity-checked and scoped.
17. Archive restore verifies completeness and integrity.
18. Tenant-scoped cache entries cannot leak after context changes.
19. Data inventory ownership and retention metadata are complete.
20. Exception disposition is approved, documented, and independently reviewed where required.

## 10. Evidence requirements
Capture version/commit, inventory source, policy schedule version, synthetic fixture identifiers, exact commands, environment, test results, exceptions, reviewer, timestamps, and integrity hashes. Never include raw restricted records in evidence packages unless explicitly authorized and protected.

## 11. Release gate
**HOLD.** No implementation, legal schedule approval, live data processing, deletion, provider action, or runtime verification is claimed. Exact source package/repository must be reacquired for source-level inspection and implementation in the isolated clean copy.
