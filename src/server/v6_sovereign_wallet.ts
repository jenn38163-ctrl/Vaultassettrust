import { Router, Request, Response } from 'express';
import { AgentWalletLedgerAdapter, ensureTenantSharedAccounts } from './shared_financial_kernel';
import { postgresLedger } from './postgres_ledger';
import crypto from 'crypto';

export const sovereignWalletRouter = Router();

// --- SOVEREIGN WALLET ---
sovereignWalletRouter.get('/dashboard', (req: Request, res: Response) => {
  const tenantId = (req as any).user?.tenantId || 'tenant-default-01';
  ensureTenantSharedAccounts(tenantId);
  const walletPos = AgentWalletLedgerAdapter.getAgentWalletPosition(tenantId);
  const directFloatCents = walletPos.walletFloatReserveCents;

  res.json([
    {
      owner: 'Jennifer Garcia',
      availableBalance: Number((directFloatCents / 100).toFixed(2)),
      currency: 'USD',
      stablecoin: { amount: 15000, symbol: 'STC' },
      trustAssets: 2100000,
      todaysSpending: 243.91,
      treasuryHealth: 'HEALTHY',
      securityScore: 99,
      aiAdvisor: 'Authoritative PostgreSQL ledger synchronized. No unusual activity detected.',
      sharedLedgerLinked: true,
      ledgerFloatCents: directFloatCents
    },
    {
      owner: 'Gabriella Garcia',
      availableBalance: 52300.50,
      currency: 'USD',
      stablecoin: { amount: 50000, symbol: 'STC' },
      trustAssets: 1500000,
      todaysSpending: 120.00,
      treasuryHealth: 'HEALTHY',
      securityScore: 98,
      aiAdvisor: 'No unusual activity detected.',
      sharedLedgerLinked: true
    },
    {
      owner: 'Lillian Garcia',
      availableBalance: 12400.00,
      currency: 'USD',
      stablecoin: { amount: 10000, symbol: 'STC' },
      trustAssets: 800000,
      todaysSpending: 50.00,
      treasuryHealth: 'HEALTHY',
      securityScore: 95,
      aiAdvisor: 'No unusual activity detected.',
      sharedLedgerLinked: true
    }
  ]);
});

// Autonomous payment execution endpoint hooked into PostgreSQL shared ledger
sovereignWalletRouter.post('/transact', async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId || req.body.tenantId || 'tenant-default-01';
    const { senderUserId, recipientAgentId, amountCents, feeCents, idempotencyKey } = req.body;
    
    const key = idempotencyKey || `wal_tx_${crypto.randomBytes(8).toString('hex')}`;
    const result = await AgentWalletLedgerAdapter.executeAutonomousAgentPayment({
      tenantId,
      senderUserId: senderUserId || 'usr_jennifer_garcia',
      recipientAgentId: recipientAgentId || 'agent_sentinel_01',
      amountCents: Number(amountCents) || 10000,
      feeCents: Number(feeCents) || 150,
      idempotencyKey: key
    });

    res.json({
      success: result.success,
      isReplay: result.isReplay,
      journalId: result.journalId,
      status: result.status,
      timestamp: new Date().toISOString()
    });
  } catch (err: unknown) {
    res.status(500).json({ error: (err instanceof Error ? err.message : String(err)) });
  }
});

