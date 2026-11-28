# VATM P0-A5 — Trust, Beneficiary, Asset Ownership & Custody Boundaries

**Review type:** Evidence-only source inspection and reconstruction specification  
**Package:** `Vault_Asset_Trust_Manager_Cleaned.zip`  
**Disposition:** HOLD — no implementation or runtime validation performed  

## Scope and evidence
Reviewed exact packaged source excerpts from:
- `src/services/TrustService.ts`
- `src/services/AssetService.ts`
- `src/components/TrustManagement.tsx`
- `src/components/BeneficiaryPortal.tsx`
- `src/components/AssetRegistry.tsx`
- `src/components/AssetIntegrityMatrix.tsx`

These are static-source observations. Deployment, data authenticity, server enforcement, external custody and operational behavior remain unverified.

## Source observations

### TrustService.ts
- `createTrust()` writes to Firestore `trusts` directly from the client.
- `listTrusts()` queries the entire `trusts` collection, ordered by name, with no tenant filter visible in this method.
- `getTrust(id)` reads by document ID; `updateTrust(id, updates)` updates by document ID.
- The data shape embeds trustee and beneficiary objects in the trust record; this service shows no independent trustee/beneficiary membership or authorization boundary.

### AssetService.ts
- `registerAsset()` directly writes to Firestore `assets` and initializes valuation history and ownership history with generic registration values.
- `listAssets()` queries the collection-wide `assets` collection.
- `updateValuation()` reads and updates an asset by document ID, appending client-generated valuation history.
- The interface includes custodian, location, valuation, ownership-history and document URL fields, but this service does not show verification of legal title, custody evidence, provenance, tenant ownership or authorized valuers.

### TrustManagement.tsx
- Trust, trustee, beneficiary, proposal, document, asset and reconciliation state is held in browser local storage under keys including `trust_management_trustees_v1`, `trust_management_beneficiaries_v1`, `trust_management_proposals_v1`, `trust_management_documents_v1`, `trust_management_assets_v1`, and `trust_management_reconciliation_v1`.
- Defaults and example records contain trust, beneficiary, trustee, asset, value and distribution details. These are source-embedded example/default data, not evidence of actual trust records or transactions.
- The component also calls `sprint4Api.getTrusts()`; the security and data integrity of that endpoint require separate server-side tracing.

### BeneficiaryPortal.tsx
- Fetches beneficiary overview data through `sprint4Api.getBeneficiaryOverview()`.
- The inspected component does not itself show the identity, trust membership, beneficiary eligibility, authorization, or tenant scoping checks; these must be verified at the API/server boundary.
- UI displays trust value, scheduled distribution and recent distribution data. UI presentation alone does not establish the underlying data's authenticity or entitlement.

### AssetRegistry.tsx
- The inspected component calls `sprint4Api` for asset data; exact server enforcement remains to be traced.

### AssetIntegrityMatrix.tsx
- Uses `liveAssets` or fallback example assets with pre-set integrity ratings, status, vault location, custodian, addresses and document names.
- Local state initializes two asset verification flags as `true`; the re-verification handler uses a timer and resets those flags to `true` without evidence of a custody provider, physical inspection, title check or external cryptographic verification in the inspected component.
- The UI uses a “Live Fiduciary Matrix” label and displays integrity/verification claims. These display labels and local simulation behavior must not be interpreted as real custody or verification evidence.

## Risk and required controls
1. **Tenant/trust scoping:** all trust, beneficiary, asset, custody, document and distribution reads/writes must be scoped by server-derived tenant and trust membership; never accept client-supplied trust/tenant authority without verification.
2. **Trust authority:** maintain authoritative, versioned trustee roles, powers, successor status, voting thresholds, delegations, effective dates and revocations; enforce them server-side for each protected action.
3. **Beneficiary privacy and entitlement:** enforce trust-specific beneficiary access, purpose-limited data views, minimum disclosure, distribution eligibility and approval rules; prevent cross-trust enumeration.
4. **Asset legal ownership:** record asset identifiers, legal owner/title evidence, source/provenance, acquisition/transfer history, liens/encumbrances, jurisdiction, effective dates and dispute status; separate asserted ownership from independently verified evidence.
5. **Custody evidence:** record custodian identity, independently verified contract/account reference, custody agreement, location, evidence source, timestamps, attestation provenance, reconciliation status and exceptions. Avoid storing secrets or unrestricted sensitive documents in client-readable records.
6. **Valuation:** require authorized valuation sources, methodology, currency, timestamp, effective date, stale-data flags and immutable valuation history; never allow clients to overwrite authoritative valuation history.
7. **Documents:** server-controlled access, versioning, hash commitments, evidence provenance, signature/authority validation and immutable audit trails; URLs alone are not proof of custody/title.
8. **Auditability:** preserve append-only records for trust/beneficiary changes, ownership changes, custody changes, valuation, approvals, access and distributions; bind records to actor, tenant, trust, object, action, reason, request/correlation ID and outcome.
9. **Simulation labeling:** mock/fallback/example/local-state verification must be conspicuously labeled as simulation and prohibited from creating operational trust/custody attestations.
10. **Fail-closed release:** deny privileged actions when membership, authority, ownership, custody evidence, eligibility or provider verification is absent, stale, conflicting or revoked.

## Proposed domain boundaries (not implemented)
- Tenant → trust → trustee authority/membership → beneficiary entitlements.
- Trust → asset ownership claims → title/provenance evidence → custody relationships → valuations → liens/disputes.
- Trust → documents/evidence/signatures → approvals → distribution instructions → ledger postings.
- External custodians and valuation providers are evidence sources; their claims must be separately verified and versioned. No external provider assertion should silently become authoritative ownership or ledger state.

## Synthetic adversarial test plan (not executed)
- Cross-tenant trust enumeration/read/update denied.
- Beneficiary cannot view another trust's documents, assets or distribution history.
- Revoked, inactive, expired or non-authorized trustee cannot approve, transfer or alter assets.
- Client cannot assign itself trustee, beneficiary, custodian, owner, verifier or valuation authority.
- Asset transfer requires valid trust authority, evidence, approvals and atomic ledger linkage.
- Title/custody evidence absent, stale, disputed or contradictory blocks status promotion and operational transfer.
- Valuation history cannot be edited/deleted by client; corrections are append-only.
- Document URL substitution, hash mismatch and unauthorized document access denied.
- Simulated verification state cannot be promoted to real verified custody status.
- API beneficiary overview is trust-scoped and entitlement-filtered.
- Audit events capture actor, trust, tenant, object, decision, reason and correlation ID.
- Concurrent ownership/custody updates preserve version integrity and reject conflicting stale writes.

## Remediation sequence
1. Disable direct client writes/reads for protected trust and asset collections through fail-closed rules and API boundaries.
2. Implement server-derived tenant/trust membership and trustee authority checks.
3. Separate trust, trustee, beneficiary, asset, title/provenance, custodian, valuation, evidence/document and entitlement records.
4. Enforce immutable evidence/version history and append-only audit.
5. Implement server-side workflows for asset acquisition, ownership change, custody change, valuation, approval and distribution.
6. Build synthetic isolation, authority, evidence integrity, stale/conflict and workflow tests.
7. Verify API/server and database controls independently; only then consider release predicates.

## Release status
- Source inspection: completed for the listed paths.
- Specification: created.
- Code changes: none.
- Tests: not executed.
- External custody/title/provider verification: not performed.
- Production deployment/runtime state: unknown.
- **Release: HOLD.**
