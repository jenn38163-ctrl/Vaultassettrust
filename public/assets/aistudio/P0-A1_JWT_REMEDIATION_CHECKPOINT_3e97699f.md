# VATM P0-A1 JWT middleware remediation checkpoint

## Scope
Isolated reconstruction worktree only. No production deployment, provider connection, financial transaction, or live credential use.

## Change made
`src/middleware/jwt.ts` now:
- fails closed (503) when `JWT_SECRET` is absent or blank;
- removes the `default_secret` fallback;
- parses a strict Bearer token form;
- restricts JWT verification to HS256;
- returns 401 for missing/malformed or invalid tokens.

## Test evidence
A local static assertion test was added at `tests/security/jwt-middleware-static.test.py` and executed. 5/5 static assertions passed.

This is NOT an integration test, JWT cryptographic test, Firebase token verification, RBAC/tenant authorization test, or independent audit. Dependencies were not installed and the TypeScript project compilation was not run.

## Remaining risk
This middleware still verifies locally signed HS256 tokens; it does not establish Firebase ID-token verification, revocation checking, issuer/audience validation, user membership, tenant context, or authorization. Those remain P0 follow-up controls.

## Status
HOLD / NOT CERTIFIED. Change is isolated and undeployed.
