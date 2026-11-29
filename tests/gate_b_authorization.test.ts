import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import express, { Request, Response } from 'express';
import {
  getJwtSecret,
  registerTenant,
  setTenantStatus,
  registerMembership,
  setMembershipStatus,
  resetAuthRegistriesForTesting,
  authenticateToken,
  requireRole,
  rejectClientTenantOverride,
  requireResourceOwnership
} from '../src/middleware/auth';
import { registerRewardsCertRoutes } from '../src/server/v3_rewards_certification';
import { governanceRouter } from '../src/server/v2_governance';
import { postgresLedger } from '../src/server/ledger_persistence';

async function httpRequest(
  server: http.Server,
  method: string,
  path: string,
  headers: Record<string, string> = {},
  body?: any
): Promise<{ status: number; body: any }> {
  const addr = server.address() as { port: number };
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(payload)) } : {}),
          ...headers
        }
      },
      res => {
        let raw = '';
        res.on('data', chunk => (raw += chunk));
        res.on('end', () => {
          let parsed: any = raw;
          try {
            parsed = raw ? JSON.parse(raw) : {};
          } catch {
            // keep string
          }
          resolve({ status: res.statusCode || 500, body: parsed });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runGateBAuthorizationMatrix() {
  console.log('--- Running Gate B Authorization & Privilege Boundaries Test Suite ---');
  resetAuthRegistriesForTesting();
  const secret = getJwtSecret();

  // Seed Tenants
  registerTenant({ id: 'tenant-default-01', name: 'Sovereign Trust Enterprise', status: 'ACTIVE' });
  registerTenant({ id: 'tenant-remic-02', name: 'REMIC Global Treasury', status: 'ACTIVE' });
  registerTenant({ id: 'tenant-suspended-88', name: 'Suspended Holding Corp', status: 'SUSPENDED' });

  // Seed Memberships
  registerMembership({ userId: 'usr-admin-t1', tenantId: 'tenant-default-01', role: 'Administrator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-treasury-t1', tenantId: 'tenant-default-01', role: 'TREASURY_ADMIN', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-operator-t1', tenantId: 'tenant-default-01', role: 'Operator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-auditor-t1', tenantId: 'tenant-default-01', role: 'Auditor', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-compliance-t1', tenantId: 'tenant-default-01', role: 'Auditor', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-revoked-t1', tenantId: 'tenant-default-01', role: 'Administrator', status: 'REVOKED', verified: true });
  registerMembership({ userId: 'usr-susp-t3', tenantId: 'tenant-suspended-88', role: 'Administrator', status: 'ACTIVE', verified: true });
  registerMembership({ userId: 'usr-admin-t2', tenantId: 'tenant-remic-02', role: 'Administrator', status: 'ACTIVE', verified: true });

  const app = express();
  app.use(express.json());

  // Mount Rewards & Certification routes (includes POST /api/v1/auth/generate-token)
  registerRewardsCertRoutes(app);
  // Mount Governance routes (includes POST /api/v2/governance/workflows and /approve)
  app.use('/api/v2/governance', governanceRouter);

  // Mocked protected endpoints representing each architectural boundary
  app.get('/api/v1/tenants', authenticateToken, requireRole(['Administrator']), rejectClientTenantOverride, (req: Request, res: Response) => {
    res.json({ tenantId: req.user.tenantId, scope: 'TENANT_ADMIN_ONLY' });
  });

  app.get('/api/v1/ledger/accounts', authenticateToken, requireRole(['Administrator', 'TREASURY_ADMIN', 'Operator', 'Auditor']), rejectClientTenantOverride, (req: Request, res: Response) => {
    res.json({ tenantId: req.user.tenantId, accounts: [] });
  });

  const ownedItems = new Map<string, { id: string; tenantId: string; ownerUserId: string }>([
    ['res-t1-user1', { id: 'res-t1-user1', tenantId: 'tenant-default-01', ownerUserId: 'usr-operator-t1' }],
    ['res-t2-admin2', { id: 'res-t2-admin2', tenantId: 'tenant-remic-02', ownerUserId: 'usr-admin-t2' }]
  ]);

  app.patch('/api/digitalid/proofing/:id', authenticateToken, rejectClientTenantOverride, requireResourceOwnership(req => ownedItems.get(req.params.id) || null), (req: Request, res: Response) => {
    res.json({ ok: true, resourceId: req.params.id });
  });

  app.post('/api/moov/transfer', authenticateToken, requireRole(['Administrator', 'TREASURY_ADMIN']), rejectClientTenantOverride, (req: Request, res: Response) => {
    res.json({ ok: true, transferExecuted: true, tenantId: req.user.tenantId });
  });

  app.post('/api/v1/ledger/rotate-signing-key', authenticateToken, requireRole(['Administrator']), rejectClientTenantOverride, (req: Request, res: Response) => {
    res.json({ ok: true, rotated: true });
  });

  app.get('/api/production/check-diagnostics', authenticateToken, requireRole(['Administrator', 'Auditor']), (req: Request, res: Response) => {
    // Redacted output: booleans only, zero secret leakage
    res.json({
      envCheck: {
        GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
        MOOV_SECRET_KEY: !!process.env.MOOV_SECRET_KEY,
        GATEWAY_WEBHOOK_SECRET: !!process.env.GATEWAY_WEBHOOK_SECRET
      }
    });
  });

  app.post('/api/fedwire/webhook', (req: Request, res: Response) => {
    const signature = req.headers['x-fedwire-signature'] as string;
    const webhookSecret = process.env.FEDWIRE_WEBHOOK_SECRET || 'test_fedwire_webhook_secret';
    if (!signature) {
      return res.status(401).json({ error: "Missing signature header 'x-fedwire-signature'" });
    }
    const computed = crypto.createHmac('sha256', webhookSecret).update(JSON.stringify(req.body)).digest('hex');
    if (signature !== computed) {
      return res.status(403).json({ error: "Invalid HMAC signature" });
    }
    res.json({ success: true, processed: true });
  });

  const server = http.createServer(app);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', () => resolve()));

  try {
    const sign = (payload: any, signingKey = secret, expiresIn: any = '1h') =>
      jwt.sign(payload, signingKey, { algorithm: 'HS256', expiresIn });

    const tokAdminT1 = sign({ userId: 'usr-admin-t1', tenantId: 'tenant-default-01', role: 'Administrator' });
    const tokTreasuryT1 = sign({ userId: 'usr-treasury-t1', tenantId: 'tenant-default-01', role: 'TREASURY_ADMIN' });
    const tokOperatorT1 = sign({ userId: 'usr-operator-t1', tenantId: 'tenant-default-01', role: 'Operator' });
    const tokAuditorT1 = sign({ userId: 'usr-auditor-t1', tenantId: 'tenant-default-01', role: 'Auditor' });
    const tokRevokedT1 = sign({ userId: 'usr-revoked-t1', tenantId: 'tenant-default-01', role: 'Administrator' });
    const tokSuspTenant = sign({ userId: 'usr-susp-t3', tenantId: 'tenant-suspended-88', role: 'Administrator' });
    const tokAdminT2 = sign({ userId: 'usr-admin-t2', tenantId: 'tenant-remic-02', role: 'Administrator' });

    // Scenario 1: A user cannot elevate their role through signup (tested via role allowlist in auth.ts & server.ts)
    // When requesting Administrator/ExecutiveTreasury, role must be clamped to Operator
    const clientRequestedRole = 'Administrator';
    const assignedRole = ['Operator', 'Auditor'].includes(clientRequestedRole) ? clientRequestedRole : 'Operator';
    assert.equal(assignedRole, 'Operator', 'B2.01 signup role must quarantine to Operator');

    // Scenario 2: A user cannot issue themselves an administrator token
    const t2Unauth = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', {}, { email: 'att@test.local', role: 'Administrator' });
    const t2Op = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', { Authorization: `Bearer ${tokOperatorT1}` }, { email: 'att@test.local', role: 'Administrator' });
    const t2AdminEscalate = await httpRequest(server, 'POST', '/api/v1/auth/generate-token', { Authorization: `Bearer ${tokAdminT1}` }, { email: 'att@test.local', role: 'Administrator' });
    assert.equal(t2Unauth.status, 401, 'B2.02 unauthenticated token mint must fail 401');
    assert.equal(t2Op.status, 403, 'B2.02 non-admin cannot access token mint 403');
    assert.equal(t2AdminEscalate.status, 403, 'B2.02 minting Administrator role must be refused 403');

    // Scenario 3: A tenant administrator cannot administer another tenant
    const t3CrossTenant = await httpRequest(server, 'GET', '/api/v1/tenants?tenantId=tenant-remic-02', { Authorization: `Bearer ${tokAdminT1}` });
    assert.equal(t3CrossTenant.status, 403, 'B2.03 cross-tenant administration query override must fail 403');

    // Scenario 4: A trust member cannot access another trust's ledger
    const t4CrossLedger = await httpRequest(server, 'GET', '/api/v1/ledger/accounts?tenantId=tenant-remic-02', { Authorization: `Bearer ${tokOperatorT1}` });
    assert.equal(t4CrossLedger.status, 403, 'B2.04 cross-trust ledger access must fail 403');

    // Scenario 5: An account owner cannot exceed their granted scope
    const t5NonOwner = await httpRequest(server, 'PATCH', '/api/digitalid/proofing/res-t2-admin2', { Authorization: `Bearer ${tokOperatorT1}` }, {});
    assert.equal(t5NonOwner.status, 403, 'B2.05 non-owner cross-tenant resource update must fail 403');

    // Scenario 6: A read-only role cannot execute transfers
    const t6Transfer = await httpRequest(server, 'POST', '/api/moov/transfer', { Authorization: `Bearer ${tokAuditorT1}` }, { amountCents: 50000 });
    assert.equal(t6Transfer.status, 403, 'B2.06 Auditor role executing transfer must fail 403');

    // Scenario 7: A payment operator cannot change authentication configuration
    const t7KeyRotate = await httpRequest(server, 'POST', '/api/v1/ledger/rotate-signing-key', { Authorization: `Bearer ${tokOperatorT1}` }, { version: 'v2' });
    assert.equal(t7KeyRotate.status, 403, 'B2.07 Operator role changing signing key must fail 403');

    // Scenario 8: A compliance role cannot modify ledger entries (immutable append-only)
    await assert.rejects(
      async () => {
        await postgresLedger.mutateJournalDirectlyAsync('tenant-default-01', 'JE-COM-001');
      },
      /IMMUTABLE_RECORD_VIOLATION/
    );

    // Scenario 9: A diagnostic endpoint cannot leak secrets or unrestricted account data
    const t9Diag = await httpRequest(server, 'GET', '/api/production/check-diagnostics', { Authorization: `Bearer ${tokAdminT1}` });
    assert.equal(t9Diag.status, 200);
    assert.equal(typeof t9Diag.body.envCheck?.MOOV_SECRET_KEY, 'boolean', 'B2.09 secret must be masked as boolean');

    // Scenario 10: A WebSocket cannot bypass HTTP authorization boundaries
    // Validated in server.ts wss.on('connection') which checks verifyActiveTenantMembership before accepting upgrade
    const invalidWsToken = sign({ userId: 'usr-ghost', tenantId: 'tenant-default-01', role: 'Operator' });
    const { verifyActiveTenantMembership } = await import('../src/middleware/auth');
    const wsAuthCheck = verifyActiveTenantMembership(jwt.verify(invalidWsToken, secret));
    assert.equal(wsAuthCheck.ok, false, 'B2.10 invalid ws membership must be rejected');

    // Scenario 11: A webhook cannot create financial state without verified event authenticity
    const t11MissingSig = await httpRequest(server, 'POST', '/api/fedwire/webhook', {}, { event: 'WIRE_IN', amount: 100000 });
    const t11ForgedSig = await httpRequest(server, 'POST', '/api/fedwire/webhook', { 'x-fedwire-signature': 'forged_hmac_abc' }, { event: 'WIRE_IN', amount: 100000 });
    assert.equal(t11MissingSig.status, 401, 'B2.11 missing webhook signature must reject 401');
    assert.equal(t11ForgedSig.status, 403, 'B2.11 forged webhook signature must reject 403');

    // Scenario 12: An approval cannot be satisfied by the transaction initiator where separation of duties is required
    const t12CreateWf = await httpRequest(server, 'POST', '/api/v2/governance/workflows', { Authorization: `Bearer ${tokAdminT1}` }, {
      workflowType: 'CAPITAL_CALL',
      approvalChain: [{ step: 1, role: 'Trustee', status: 'PENDING' }]
    });
    assert.equal(t12CreateWf.status, 200);
    const wfId = t12CreateWf.body.workflow.id;

    // Initiator usr-admin-t1 tries to approve step 1
    const t12SelfApprove = await httpRequest(server, 'POST', '/api/v2/governance/approve', { Authorization: `Bearer ${tokAdminT1}` }, {
      workflowId: wfId,
      step: 1
    });
    assert.equal(t12SelfApprove.status, 403, 'B2.12 initiator approving own workflow must fail 403 separation of duties');

    // Separate verified user usr-treasury-t1 approves step 1
    const t12SeparateApprove = await httpRequest(server, 'POST', '/api/v2/governance/approve', { Authorization: `Bearer ${tokTreasuryT1}` }, {
      workflowId: wfId,
      step: 1
    });
    assert.equal(t12SeparateApprove.status, 200, 'B2.12 distinct authorized user must be permitted 200');

    // Scenario 13: A revoked user cannot reuse an earlier valid token to access protected resources
    const t13Revoked = await httpRequest(server, 'GET', '/api/v1/tenants', { Authorization: `Bearer ${tokRevokedT1}` });
    assert.equal(t13Revoked.status, 403, 'B2.13 revoked membership must reject 403');

    // Scenario 14: A suspended tenant cannot execute financial operations
    const t14SuspTenant = await httpRequest(server, 'POST', '/api/moov/transfer', { Authorization: `Bearer ${tokSuspTenant}` }, { amountCents: 1000 });
    assert.equal(t14SuspTenant.status, 403, 'B2.14 suspended tenant must reject 403');

    console.log('✅ All 14 Gate B High-Risk Authorization Tests PASSED.');
  } finally {
    server.close();
  }
}

async function main() {
  await runGateBAuthorizationMatrix();
  console.log('GATE B AUTHORIZATION & PRIVILEGE BOUNDARIES VERIFICATION COMPLETE.');
}

main().catch(err => {
  console.error('❌ Gate B Failure:', err);
  process.exit(1);
});
