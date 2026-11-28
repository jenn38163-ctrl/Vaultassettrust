# VATM P0-A6 — Document Integrity, Legal Execution, Signature Authority & Evidence Custody

**Status:** Specification only — HOLD  
**Scope:** Clean reconstruction of Vault Asset Trust Manager  
**Evidence posture:** Source inspection not completed in this session. This document specifies required controls and test cases; it does not claim implementation or verification.

## Objective
Prevent a document from being represented as authentic, legally executed, authorized, delivered, or custody-verified based solely on client-side state, UI labels, or unverified metadata.

## Required controls
1. **Document identity:** Stable document ID, tenant/trust association, version, content hash (SHA-256 or stronger), MIME type, size, timestamps and source provenance.
2. **Version immutability:** Preserve each executed version; amendments create new versions linked to prior versions. Do not overwrite executed content.
3. **Authority:** Server-side validation of signer identity, role, trust/tenant scope, delegation, authority effective dates, revocation and required signing order.
4. **Execution evidence:** Record document hash at signing, signer identity verification method, intent-to-sign evidence, signature method, timestamp, consent text/version, and any required witness/notary evidence.
5. **Wet-ink / physical execution:** Where the instrument requires physical signature, store scanned evidence separately from the original; record original location, custody transfers, receiving party, timestamps and verification. A scan is not a substitute for the original.
6. **Physical fingerprint impression:** If required by the user's process, treat impression as physical evidence with handling restrictions, provenance and custody records—not as a digital biometric authentication credential.
7. **Delivery:** Track recipient, channel, delivery attempt, result and acknowledgement separately from execution status.
8. **Audit:** Append-only events for upload, view, download, version, approval, execution, delivery, custody transfer, retention action and legal hold.
9. **Access controls:** Tenant/trust-qualified authorization; least privilege; no public links by default; time-limited access and revocation.
10. **Retention and legal hold:** Policy-based retention, preservation of held records, documented deletion authority and evidence of disposition.
11. **Fail-closed status:** Missing or contradictory evidence must not produce `EXECUTED`, `VERIFIED`, `DELIVERED` or `IN_CUSTODY`.
12. **Cryptographic verification:** Recompute hashes when retrieving artifacts; verify signatures and certificate chain where applicable; preserve verification result, algorithm and verifier version.

## Suggested status model
`DRAFT` → `REVIEW_PENDING` → `AUTHORITY_VERIFIED` → `SIGNING_PENDING` → `EXECUTED` (only with required evidence) → `DELIVERY_PENDING` → `DELIVERED` (delivery evidence required).  
Use separate `CUSTODY_RECORDED` and `CUSTODY_VERIFIED` states; neither implies legal execution. `REJECTED`, `VOIDED`, `SUPERSEDED`, `EXPIRED`, `DISPUTED` and `LEGAL_HOLD` are separate states. Do not permit client-side status transitions.

## Synthetic adversarial test plan (not executed)
- Alter document bytes after signing; hash mismatch must fail.
- Attempt to overwrite an executed version; reject and create a linked amendment instead.
- Sign as a user without authority, revoked authority or expired delegation; reject.
- Sign across tenants/trusts; reject.
- Reorder signatures where signing order is mandatory; reject.
- Missing witness/notary evidence where required; execution status remains blocked.
- Mark delivery complete without delivery evidence; reject.
- Record custody transfer without receiving party acknowledgement; remain unverified.
- Attempt public retrieval of private document; deny.
- Revoke access and test old links/tokens; deny.
- Replay signing callback; idempotently reject or return existing outcome.
- Introduce inconsistent audit events; integrity verification must flag.
- Apply legal hold and attempt deletion; block.
- Test restoration and hash verification from backup.

## Remediation sequence
1. Inventory document stores, APIs, signing providers, status fields and physical-document workflows.
2. Establish authoritative server-side document and execution state machine.
3. Implement hash/version ledger and signature validation.
4. Implement authority/delegation checks and tenant/trust scoping.
5. Implement delivery and custody evidence independently.
6. Add audit, retention and legal hold controls.
7. Run synthetic tests and independent verification.

## Disposition
**HOLD.** No implementation, provider connection, credential use, live document signing, database mutation, or deployment is performed by this specification. Production readiness remains unverified.
