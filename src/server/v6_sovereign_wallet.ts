import { Router, Request, Response } from 'express';
import { AgentWalletLedgerAdapter, VaultLedgerAdapter, ensureTenantSharedAccounts } from './shared_financial_kernel';
import { authenticateToken, requireRole } from '../middleware/auth';

export const sovereignWalletRouter = Router();

// Enforce authentication across all Sovereign Wallet endpoints
sovereignWalletRouter.use(authenticateToken);

const MAX_WALLET_TX_CENTS = 100_000_000_00; // $100,000,000.00 upper single-tx bound

// --- SOVEREIGN WALLET ---
sovereignWalletRouter.get(
  '/dashboard',
  requireRole(['Administrator', 'TREASURY_ADMIN', 'Operator', 'Auditor']),
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.user?.tenantId;
      if (!tenantId || typeof tenantId !== 'string' || tenantId.trim() === '') {
        return res.status(403).json({ error: 'Access Denied: Missing verified tenantId' });
      }

      await ensureTenantSharedAccounts(tenantId);
      const walletPos = await AgentWalletLedgerAdapter.getAgentWalletPosition(tenantId);
      const vaultPos = await VaultLedgerAdapter.getVaultFinancialPosition(tenantId);
      const directFloatCents = walletPos.walletFloatReserveCents;

      return res.json([
        {
          tenantId,
          owner: req.user?.name || req.user?.email || 'Verified Tenant Account',
          availableBalance: Number((directFloatCents / 100).toFixed(2)),
          currency: 'USD',
          userDepositLiabilities: Number((walletPos.userDepositLiabilitiesCents / 100).toFixed(2)),
          trustAssets: Number((vaultPos.collateralAssetCents / 100).toFixed(2)),
          totalFeeIncome: Number((walletPos.totalFeeIncomeCents / 100).toFixed(2)),
          treasuryHealth: walletPos.solvencyRatio >= 1.0 ? 'HEALTHY' : 'REVIEW_REQUIRED',
          sharedLedgerLinked: true,
          ledgerFloatCents: directFloatCents
        }
      ]);
    } catch (err: unknown) {
      return res.status(503).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }
);

// Autonomous payment execution endpoint hooked into PostgreSQL shared ledger
sovereignWalletRouter.post(
  '/transact',
  requireRole(['Administrator', 'TREASURY_ADMIN', 'Operator']),
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.user?.tenantId;
      if (!tenantId || typeof tenantId !== 'string' || tenantId.trim() === '') {
        return res.status(403).json({ error: 'Access Denied: Missing verified tenantId' });
      }

      const body = req.body || {};
      if (body.tenantId !== undefined && body.tenantId !== tenantId) {
        return res.status(403).json({ error: 'Access Denied: Client-supplied tenantId does not match authenticated tenant' });
      }

      const authUserId = req.user?.userId;
      const authRole = String(req.user?.role || '');
      let senderUserId = authUserId;
      if (body.senderUserId !== undefined) {
        if (typeof body.senderUserId !== 'string' || body.senderUserId.trim() === '') {
          return res.status(400).json({ error: 'Validation Error: senderUserId must be a non-empty string' });
        }
        const canDelegate = authRole === 'Administrator' || authRole === 'TREASURY_ADMIN';
        if (body.senderUserId.trim() !== authUserId && !canDelegate) {
          return res.status(403).json({ error: 'Access Denied: Cannot initiate payment on behalf of another user without delegation privileges' });
        }
        senderUserId = body.senderUserId.trim();
      }

      if (!senderUserId) {
        return res.status(403).json({ error: 'Access Denied: Missing verified sender identity' });
      }

      const { recipientAgentId, amountCents, feeCents, idempotencyKey } = body;

      if (typeof recipientAgentId !== 'string' || !/^[a-zA-Z0-9_\-:.]{3,128}$/.test(recipientAgentId.trim())) {
        return res.status(400).json({ error: 'Validation Error: Explicit valid recipientAgentId is required' });
      }

      if (
        typeof amountCents !== 'number' ||
        !Number.isSafeInteger(amountCents) ||
        amountCents <= 0 ||
        amountCents > MAX_WALLET_TX_CENTS
      ) {
        return res.status(400).json({
          error: `Validation Error: amountCents must be a positive integer between 1 and ${MAX_WALLET_TX_CENTS}`
        });
      }

      if (
        typeof feeCents !== 'number' ||
        !Number.isSafeInteger(feeCents) ||
        feeCents < 0 ||
        feeCents > amountCents
      ) {
        return res.status(400).json({
          error: 'Validation Error: feeCents must be a non-negative integer not exceeding amountCents'
        });
      }

      if (typeof idempotencyKey !== 'string' || idempotencyKey.trim().length < 8 || idempotencyKey.trim().length > 128) {
        return res.status(400).json({
          error: 'Validation Error: Explicit durable idempotencyKey (8-128 chars) is required for payment execution'
        });
      }

      const result = await AgentWalletLedgerAdapter.executeAutonomousAgentPayment({
        tenantId,
        senderUserId,
        recipientAgentId: recipientAgentId.trim(),
        amountCents,
        feeCents,
        idempotencyKey: idempotencyKey.trim()
      });

      if (!result.success) {
        return res.status(result.status || 400).json({
          success: false,
          error: result.error || 'Transaction rejected by financial ledger',
          status: result.status
        });
      }

      return res.status(200).json({
        success: true,
        isReplay: result.isReplay,
        journalId: result.journalId,
        status: result.status,
        tenantId,
        timestamp: new Date().toISOString()
      });
    } catch (err: unknown) {
      return res.status(500).json({ error: (err instanceof Error ? err.message : String(err)) });
    }
  }
);


