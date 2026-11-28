# P0-A1/A2 Authentication containment checkpoint

Date: 2026-11-28

## Changes in isolated clean reconstruction
- Removed the hard-coded JWT secret fallback from `server.ts`; startup now refuses to proceed unless `JWT_SECRET` is explicitly set and at least 32 characters long.
- Removed the `sessionId` / `x-session-id` authentication fallback that assigned Administrator privileges without cryptographic token verification.
- Strictly reject missing or malformed bearer headers in the custom authentication middleware.
- Added an early authentication gate to sensitive namespace prefixes: treasury, fedwire, moov, increase, payment, fiduciary, vault and ledger.
- Previously introduced `src/middleware/firebase-auth.ts` remains present but is not yet wired across all application routes; current route gate still uses the legacy JWT flow.

## Test evidence
- Static containment assertions: 5/5 passed.
- Protected-prefix assertions: passed.
- TypeScript compilation and runtime/integration tests: not run; dependencies (`node_modules`) are absent in the extracted workspace.

## Limitations
This is partial containment, not full authentication or authorization. Tokens are not proven to have tenant membership, roles are not enforced in the new prefix gate, session/refresh logic remains source-level legacy, route exemptions and webhook verification require separate review, and these changes have not been deployed. No live credentials or provider operations were used.

Status: HOLD / NOT CERTIFIED.
