# VATM P0 source findings and containment checkpoint

## Source provenance
Reviewed the uploaded archive `remix_-vault-asset-trust-manager (8).zip` (SHA-256 `ebc3ede8939061602197cb6cc96a9e735c7183cb7b0791ee4f68380871c8a826`). This checkpoint is local reconstruction work only; no original archive files were modified, and no cloud/provider operation or credential use occurred.

## Clean reconstruction extraction
A controlled working tree was created at `clean_worktree/`. Extraction skipped `__MACOSX` artifacts, paths above 15 MiB, and unsafe paths. Key/certificate and credential-sensitive file-path candidates were diverted into `quarantine/`; manifest `clean_copy_manifest.json` records each extracted/quarantined path, SHA-256, size, and disposition. This is partial extraction, not yet a complete repository clone/build.

## Confirmed source observations
- `firestore.rules`: multiple collection matches and a recursive fallback grant unauthenticated read/create/update (`if true`). Delete is denied, but that does not constrain reading or altering existing documents. If these rules are deployed, access is broadly exposed. Deployment state is not verified.
- `src/middleware/jwt.ts`: verifies a bearer JWT using `JWT_SECRET` with a literal `default_secret` fallback; no tenant or role checks appear in this middleware. This file alone cannot establish whether other route-level controls exist.
- `src/middleware/audit.ts`: creates a UUID/time/action/actor/ticker/payload object, but does not persist it or enforce append-only storage by itself.
- `src/server/firebase-admin.ts`: initializes Admin SDK from JSON environment credential or ADC. Initialization source alone does not establish credential exposure or runtime configuration.
- `src/services/ApprovalService.ts`: client Firestore transaction-record writes; threshold check is a simple >$1,000 invoice gate; annual limit is explicitly described as simplified and not implemented here.
- `src/services/AssetService.ts`, `TrustService.ts`, `TreasuryService.ts`, `WorkflowEngineService.ts`: initial inspection indicates client-side Firestore service layer. Detailed method-by-method review remains in progress.
- `src/api/webhooks/billing.ts`: excerpt contains mock/sandbox signature bypass when provider signature secrets are missing, plus fallback user identifiers. Treat as P0: fail closed, eliminate fallback identities and mock processing from production path, enforce event deduplication and strict provider-specific verification.
- `src/services/backendCore.ts`: previously identified UI/demo-generated transaction and wallet state requires separation from authoritative ledger data; this is a source-level concern, not proof of chain activity.

## Local containment change
The clean working copy's `firestore.rules` was replaced with an explicit deny-all baseline. This intentionally blocks client access until collection-specific rules and tenant-bound authorization are designed and tested. The original file remains intact in the uploaded archive. No deployment occurred. This baseline is not a complete production ruleset.

## P0 actions
1. Verify deployment state externally and disable/restrict any deployed permissive Firestore rules through an authorized operator; this review did not access cloud deployment state.
2. Rotate/revoke suspected credential artifacts through providers; this review did not read/use credential values or perform credential validation.
3. Remove JWT fallback secret and implement trusted identity verification, role authority, and tenant binding on server routes.
4. Disable mock webhook acceptance; require strict signatures, timestamp/replay protections, idempotent event processing, and verified user/subscription binding.
5. Replace direct client financial writes/reads with server-authoritative API paths and tenant-enforced data access.
6. Preserve original source and quarantine manifest; continue targeted inspection, isolated tests, and review before any release.

## Verification status
No application tests, Firestore emulator tests, build, deployment, runtime telemetry, or independent audit were performed at this checkpoint. Release remains **HOLD / NOT CERTIFIED**.
