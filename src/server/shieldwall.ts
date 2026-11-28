import { Router, Request, Response } from 'express';

export const shieldwallRouter = Router();

interface ShieldWallLog {
  id: string;
  timestamp: string;
  transactionId: string;
  amount?: number;
  currency?: string;
  productType?: string;
  status: 'ALLOWED' | 'BLOCKED';
  responseCode: number;
  reason: string;
  payload: any;
  clientIp?: string;
}

const webhookLogs: ShieldWallLog[] = [
  {
    id: 'SW-101',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    transactionId: 'TX-ZEND-9821',
    amount: 5000,
    currency: 'USD',
    productType: 'VOUCHER',
    status: 'ALLOWED',
    responseCode: 200,
    reason: 'Transaction verified and approved by ShieldWall security guard.',
    payload: { transactionId: 'TX-ZEND-9821', amount: 5000, currency: 'USD' },
    clientIp: '192.168.1.45'
  },
  {
    id: 'SW-102',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    transactionId: 'TX-FRAUD-001',
    amount: 75000,
    currency: 'USD',
    productType: 'TOPUP',
    status: 'BLOCKED',
    responseCode: 404,
    reason: 'Transaction ID TX-FRAUD-001 is blacklisted by ShieldWall risk policy.',
    payload: { transactionId: 'TX-FRAUD-001', amount: 75000, currency: 'USD' },
    clientIp: '203.0.113.42'
  }
];

const blockedTransactionIds = new Set<string>(['TX-FRAUD-001', 'TX-BLOCKED-999', 'TEST-FAIL']);

shieldwallRouter.post('/webhooks/shieldwall', (req: Request, res: Response) => {
  const payload = req.body || {};
  const transactionId = payload.transactionId || payload.id || `TX-${Date.now()}`;
  const amount = payload.amount || 0;
  const currency = payload.currency || 'USD';
  const productType = payload.productType || 'TOPUP';
  const clientIp = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';

  let isBlocked = false;
  let reason = 'Transaction verified and approved by ShieldWall security guard.';

  if (blockedTransactionIds.has(transactionId)) {
    isBlocked = true;
    reason = `Transaction ID ${transactionId} is blacklisted by ShieldWall risk policy.`;
  } else if (amount > 500000) {
    isBlocked = true;
    reason = `Amount ${amount} exceeds automated risk threshold without secondary MFA approval.`;
  } else if (payload.status === 'FAILED' || payload.status === 'BLOCKED') {
    isBlocked = true;
    reason = `Incoming transaction status is marked as ${payload.status}.`;
  }

  const logEntry: ShieldWallLog = {
    id: `SW-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    transactionId,
    amount,
    currency,
    productType,
    status: isBlocked ? 'BLOCKED' : 'ALLOWED',
    responseCode: isBlocked ? 404 : 200,
    reason,
    payload,
    clientIp: String(clientIp)
  };

  webhookLogs.unshift(logEntry);
  if (webhookLogs.length > 100) webhookLogs.pop();

  if (isBlocked) {
    return res.status(404).json({
      errorCode: 'SHIELDWALL_BLOCKED',
      message: reason,
      transactionId,
      status: 'BLOCKED'
    });
  }

  return res.status(200).json({
    status: 'ACCEPTED',
    action: 'ALLOW',
    transactionId,
    message: 'ShieldWall validation successful. Transaction authorized.',
    timestamp: new Date().toISOString()
  });
});

shieldwallRouter.get('/webhooks/shieldwall/logs', (req: Request, res: Response) => {
  res.json({
    total: webhookLogs.length,
    list: webhookLogs
  });
});

shieldwallRouter.post('/webhooks/shieldwall/test', async (req: Request, res: Response) => {
  const { transactionId, amount, currency, shouldFail } = req.body;
  const testTxId = transactionId || `TX-TEST-${Date.now()}`;
  
  if (shouldFail) {
    blockedTransactionIds.add(testTxId);
  } else {
    blockedTransactionIds.delete(testTxId);
  }

  const mockPayload = {
    transactionId: testTxId,
    amount: amount || 2500,
    currency: currency || 'USD',
    productType: 'VOUCHER',
    createdAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: `ShieldWall test configuration updated for ${testTxId}`,
    payload: mockPayload
  });
});
