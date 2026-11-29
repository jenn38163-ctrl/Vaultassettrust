import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { 
  CardToken, 
  TokenProvisioningHistory, 
  DLQJob, 
  TokenStatus, 
  ProvisioningAction, 
  TargetWallet 
} from '../types';

import { authenticateToken, requireRole } from '../middleware/auth';

export interface VerifiedRequest extends Request {
  rawBody?: Buffer;
}

const router = express.Router();
let ephemeralVtsSecret: string | null = null;
export function getVtsWebhookSecret(): string {
  const configured = process.env.VTS_WEBHOOK_SECRET?.trim();
  if (configured && configured.length > 0) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('[FATAL_CONFIG_ERROR] VTS_WEBHOOK_SECRET environment variable must be configured in production.');
  }
  if (!ephemeralVtsSecret) ephemeralVtsSecret = crypto.randomBytes(32).toString('hex');
  return ephemeralVtsSecret;
}

// --- In-Memory State for Instant Interactive Functionality ---
let cardTokensStore: CardToken[] = [
  {
    id: 'crd-tok-99210-01',
    userId: 'usr-sovereign-001',
    vtsTraceId: 'VTS-TRC-88992211',
    cardLastFour: '4111',
    tokenLastFour: '9411',
    tokenExpMonth: 12,
    tokenExpYear: 2028,
    targetWallet: 'APPLE_PAY',
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'crd-tok-99210-02',
    userId: 'usr-sovereign-001',
    vtsTraceId: 'VTS-TRC-77441100',
    cardLastFour: '5500',
    tokenLastFour: '8833',
    tokenExpMonth: 6,
    tokenExpYear: 2029,
    targetWallet: 'GOOGLE_PAY',
    status: 'PROVISIONED',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'crd-tok-99210-03',
    userId: 'usr-remic-002',
    vtsTraceId: 'VTS-TRC-33221199',
    cardLastFour: '3782',
    tokenLastFour: '1092',
    tokenExpMonth: 10,
    tokenExpYear: 2027,
    targetWallet: 'SAMSUNG_PAY',
    status: 'SUSPENDED',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  }
];

let provisioningHistoryStore: TokenProvisioningHistory[] = [
  {
    historyId: 'hist-vts-001',
    tokenId: 'crd-tok-99210-01',
    vtsTraceId: 'VTS-TRC-88992211',
    action: 'INITIATE',
    status: 'SUCCESS',
    responseCode: 'CD_200',
    responseMessage: 'Push provisioning session initiated by client wallet',
    rawPayload: { action: 'INITIATE', wallet: 'APPLE_PAY', clientDevice: 'iPhone16Pro' },
    eventTimestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
  },
  {
    historyId: 'hist-vts-002',
    tokenId: 'crd-tok-99210-01',
    vtsTraceId: 'VTS-TRC-88992211',
    action: 'PROVISION',
    status: 'SUCCESS',
    responseCode: 'CD_201',
    responseMessage: 'Token credentials provisioned by Visa Token Service',
    rawPayload: { action: 'PROVISION', tokenLast4: '9411', exp: '12/28' },
    eventTimestamp: new Date(Date.now() - 3600000 * 24 * 3 + 12000).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 3 + 12000).toISOString()
  },
  {
    historyId: 'hist-vts-003',
    tokenId: 'crd-tok-99210-01',
    vtsTraceId: 'VTS-TRC-88992211',
    action: 'ACTIVATE',
    status: 'SUCCESS',
    responseCode: 'CD_200',
    responseMessage: 'Token successfully activated and ready for contactless / in-app transactions',
    rawPayload: { action: 'ACTIVATE', status: 'SUCCESS', vtsTraceId: 'VTS-TRC-88992211' },
    eventTimestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    historyId: 'hist-vts-004',
    tokenId: 'crd-tok-99210-03',
    vtsTraceId: 'VTS-TRC-33221199',
    action: 'SUSPEND',
    status: 'SUCCESS',
    responseCode: 'CD_200',
    responseMessage: 'Token temporarily suspended due to security lock request',
    rawPayload: { action: 'SUSPEND', reason: 'USER_INITIATED_LOCK' },
    eventTimestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

let dlqJobsStore: DLQJob[] = [
  {
    id: 'dlq-job-001',
    originalJobId: 'job-vts-unmatched-994',
    failedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    attemptsMade: 5,
    errorReason: 'UNRECOVERABLE: Token with vtsTraceId VTS-UNKNOWN-TRACE-99 not found in database.',
    payload: {
      vtsTraceId: 'VTS-UNKNOWN-TRACE-99',
      action: 'ACTIVATE',
      status: 'SUCCESS',
      responseStatus: { code: 'ERR_NOT_FOUND', message: 'Token not mapped' },
      timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
      rawPayload: {
        action: 'ACTIVATE',
        vtsTraceId: 'VTS-UNKNOWN-TRACE-99',
        status: 'SUCCESS'
      }
    }
  }
];

// Helper: Calculate HMAC SHA-256 for a given payload string
export function computeVtsHmac(secretKey: string, timestamp: number | string, rawPayloadStr: string): string {
  const payloadToSign = `${timestamp}.${rawPayloadStr}`;
  return crypto.createHmac('sha256', secretKey).update(payloadToSign).digest('hex');
}

/**
 * Validates HMAC SHA-256 signature from webhook provider headers
 */
export const verifyVtsSignature = (getSecretKey: () => string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const signature = (req.headers['x-vts-signature'] || req.headers['x-signature']) as string;
    const timestamp = (req.headers['x-vts-timestamp'] || req.headers['x-timestamp']) as string;

    // Only allow internal simulator bypass in non-production environments
    if (process.env.NODE_ENV !== 'production' && req.headers['x-simulate-vts'] === 'true' && !signature) {
      return next();
    }

    if (!signature || !timestamp) {
      return res.status(401).json({ 
        error: 'Missing security headers', 
        expectedHeaders: ['x-vts-signature (or x-signature)', 'x-vts-timestamp (or x-timestamp)'] 
      });
    }

    // Reject stale requests older than 5 minutes to prevent replay attacks
    const requestTime = parseInt(timestamp, 10);
    const currentTime = Math.floor(Date.now() / 1000);
    if (isNaN(requestTime) || Math.abs(currentTime - requestTime) > 300) {
      return res.status(401).json({ error: 'Webhook timestamp outside allowed window (5 minutes)' });
    }

    // Construct signature string: timestamp + raw payload
    const rawPayload = JSON.stringify(req.body);
    const expectedSignature = computeVtsHmac(getSecretKey(), timestamp, rawPayload);

    try {
      const sigBuffer = Buffer.from(signature, 'hex');
      const expectedBuffer = Buffer.from(expectedSignature, 'hex');

      if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
        console.error('[Security] Invalid webhook signature detected');
        return res.status(403).json({ 
          error: 'Invalid HMAC signature'
        });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid HMAC signature formatting' });
    }

    next();
  };
};

// --- Webhook Endpoint: Fast-ACK + Ingestion ---
router.post('/webhooks/vts/provisioning', verifyVtsSignature(getVtsWebhookSecret), async (req: Request, res: Response) => {
  try {
    const { action, status, responseStatus, timestamp, vtsTraceId } = req.body;

    // Validate required fields
    if (!action || !status || !vtsTraceId) {
      return res.status(400).json({ error: 'Missing required token payload fields (action, status, vtsTraceId)' });
    }

    // Search for existing token
    const token = cardTokensStore.find(t => t.vtsTraceId === vtsTraceId);

    if (!token) {
      // Simulate routing directly to DLQ
      const dlqJob: DLQJob = {
        id: `dlq-job-${Date.now().toString().slice(-6)}`,
        originalJobId: `job-vts-${vtsTraceId}`,
        failedAt: new Date().toISOString(),
        attemptsMade: 5,
        errorReason: `UNRECOVERABLE: Token with vtsTraceId ${vtsTraceId} not found in database.`,
        payload: {
          vtsTraceId,
          action,
          status,
          responseStatus: responseStatus || { code: 'ERR_UNKNOWN', message: 'Trace not matched' },
          timestamp: timestamp || new Date().toISOString(),
          rawPayload: req.body
        }
      };
      dlqJobsStore.unshift(dlqJob);

      return res.status(200).json({ 
        received: true, 
        processed: false, 
        status: 'QUEUED_TO_DLQ', 
        dlqJobId: dlqJob.id,
        reason: 'Token trace ID not recognized' 
      });
    }

    // Determine target status
    let newStatus: TokenStatus | undefined;
    if (status === 'SUCCESS') {
      switch (action) {
        case 'ACTIVATE':
        case 'RESUME':
          newStatus = 'ACTIVE';
          break;
        case 'SUSPEND':
          newStatus = 'SUSPENDED';
          break;
        case 'DELETE':
          newStatus = 'DELETED';
          break;
        case 'PROVISION':
          newStatus = 'PROVISIONED';
          break;
      }
    }

    // Update Token State
    if (newStatus) {
      token.status = newStatus;
      token.updatedAt = new Date().toISOString();
    }

    // Add History Entry
    const historyEntry: TokenProvisioningHistory = {
      historyId: `hist-vts-${Math.random().toString(36).substring(2, 9)}`,
      tokenId: token.id,
      vtsTraceId,
      action,
      status: status === 'SUCCESS' ? 'SUCCESS' : 'FAILED',
      responseCode: responseStatus?.code || (status === 'SUCCESS' ? 'CD_200' : 'ERR_500'),
      responseMessage: responseStatus?.message || `Webhook action ${action} processed with status ${status}`,
      rawPayload: req.body,
      eventTimestamp: timestamp || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    provisioningHistoryStore.unshift(historyEntry);

    return res.status(200).json({ 
      received: true, 
      processed: true, 
      status: 'QUEUED',
      jobId: `vts-${vtsTraceId}-${action}-${Date.now()}`,
      updatedToken: token,
      historyEntry
    });
  } catch (err: unknown) {
    console.error('[VTS Webhook Processing Error]:', err);
    return res.status(500).json({ error: 'Failed to process webhook payload', details: err instanceof Error ? err.message : String(err) });
  }
});

// --- REST APIs for Admin, Inspection, & UI Control ---
router.use('/api/vts', authenticateToken, requireRole(['Administrator', 'TREASURY_ADMIN', 'Operator']));

// GET: All active Card Tokens
router.get('/api/vts/tokens', (req: Request, res: Response) => {
  res.json({ count: cardTokensStore.length, tokens: cardTokensStore });
});

// GET: Provisioning History
router.get('/api/vts/history', (req: Request, res: Response) => {
  const { tokenId, vtsTraceId } = req.query;
  let filtered = [...provisioningHistoryStore];
  if (tokenId) filtered = filtered.filter(h => h.tokenId === tokenId);
  if (vtsTraceId) filtered = filtered.filter(h => h.vtsTraceId === vtsTraceId);
  res.json({ count: filtered.length, history: filtered });
});

// POST: Provision a new card token
router.post('/api/vts/tokens/provision', (req: Request, res: Response) => {
  const { userId, cardLastFour, targetWallet } = req.body;
  const newTraceId = `VTS-TRC-${Math.floor(10000000 + Math.random() * 90000000)}`;
  const newTokenLastFour = `${Math.floor(1000 + Math.random() * 9000)}`;
  
  const newToken: CardToken = {
    id: `crd-tok-${Date.now().toString().slice(-6)}`,
    userId: userId || 'usr-sovereign-001',
    vtsTraceId: newTraceId,
    cardLastFour: cardLastFour || '4111',
    tokenLastFour: newTokenLastFour,
    tokenExpMonth: 12,
    tokenExpYear: 2028,
    targetWallet: targetWallet || 'APPLE_PAY',
    status: 'PROVISIONED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  cardTokensStore.unshift(newToken);

  // Auto-record history
  provisioningHistoryStore.unshift({
    historyId: `hist-vts-${Date.now().toString().slice(-6)}`,
    tokenId: newToken.id,
    vtsTraceId: newTraceId,
    action: 'PROVISION',
    status: 'SUCCESS',
    responseCode: 'CD_201',
    responseMessage: `Token credentials provisioned for wallet ${targetWallet || 'APPLE_PAY'}`,
    rawPayload: { action: 'PROVISION', tokenLastFour: newTokenLastFour, targetWallet },
    eventTimestamp: new Date().toISOString(),
    createdAt: new Date().toISOString()
  });

  res.status(201).json({ success: true, token: newToken });
});

// POST: Execute State Machine Transition
router.post('/api/vts/tokens/transition', (req: Request, res: Response) => {
  const { vtsTraceId, action } = req.body;
  const token = cardTokensStore.find(t => t.vtsTraceId === vtsTraceId);

  if (!token) {
    return res.status(404).json({ error: `Token with trace ID ${vtsTraceId} not found` });
  }

  let nextStatus: TokenStatus = token.status;
  switch (action as ProvisioningAction) {
    case 'ACTIVATE':
    case 'RESUME':
      nextStatus = 'ACTIVE';
      break;
    case 'SUSPEND':
      nextStatus = 'SUSPENDED';
      break;
    case 'DELETE':
      nextStatus = 'DELETED';
      break;
    case 'PROVISION':
      nextStatus = 'PROVISIONED';
      break;
    case 'INITIATE':
      nextStatus = 'PENDING';
      break;
  }

  token.status = nextStatus;
  token.updatedAt = new Date().toISOString();

  const historyEntry: TokenProvisioningHistory = {
    historyId: `hist-vts-${Date.now().toString().slice(-6)}`,
    tokenId: token.id,
    vtsTraceId: token.vtsTraceId,
    action: action as ProvisioningAction,
    status: 'SUCCESS',
    responseCode: 'CD_200',
    responseMessage: `Token state updated to ${nextStatus} via manual transition`,
    rawPayload: { action, nextStatus, triggeredBy: 'ADMIN_CONSOLE' },
    eventTimestamp: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };
  provisioningHistoryStore.unshift(historyEntry);

  res.json({ success: true, token, historyEntry });
});

// GET: Dead-Letter Queue (DLQ) jobs
router.get('/api/vts/dlq', (req: Request, res: Response) => {
  res.json({ count: dlqJobsStore.length, dlq: dlqJobsStore });
});

// POST: Replay a DLQ job
router.post('/api/vts/dlq/replay/:jobId', (req: Request, res: Response) => {
  const { jobId } = req.params;
  const jobIdx = dlqJobsStore.findIndex(j => j.id === jobId);

  if (jobIdx === -1) {
    return res.status(404).json({ error: 'DLQ Job not found' });
  }

  const job = dlqJobsStore[jobIdx];
  dlqJobsStore.splice(jobIdx, 1);

  // If token doesn't exist, create it automatically on replay
  let token = cardTokensStore.find(t => t.vtsTraceId === job.payload.vtsTraceId);
  if (!token) {
    token = {
      id: `crd-tok-${Date.now().toString().slice(-6)}`,
      userId: 'usr-replayed-001',
      vtsTraceId: job.payload.vtsTraceId,
      cardLastFour: '4111',
      tokenLastFour: '9988',
      tokenExpMonth: 12,
      tokenExpYear: 2029,
      targetWallet: 'APPLE_PAY',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    cardTokensStore.unshift(token);
  } else {
    token.status = 'ACTIVE';
    token.updatedAt = new Date().toISOString();
  }

  provisioningHistoryStore.unshift({
    historyId: `hist-vts-replay-${Date.now().toString().slice(-6)}`,
    tokenId: token.id,
    vtsTraceId: token.vtsTraceId,
    action: job.payload.action,
    status: 'SUCCESS',
    responseCode: 'CD_200_REPLAY',
    responseMessage: `DLQ Job ${jobId} successfully replayed and reconciled`,
    rawPayload: job.payload,
    eventTimestamp: new Date().toISOString(),
    createdAt: new Date().toISOString()
  });

  res.json({ 
    success: true, 
    message: `Job ${jobId} successfully replayed back to main processing queue.`,
    token
  });
});

// Helper route to get pre-calculated signature for any payload
router.post('/api/vts/sign-payload', requireRole(['Administrator', 'TREASURY_ADMIN']), (req: Request, res: Response) => {
  const { payload, timestamp, secretKey } = req.body;
  const ts = timestamp || Math.floor(Date.now() / 1000);
  const secret = secretKey || getVtsWebhookSecret();
  const rawPayloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const signature = computeVtsHmac(secret, ts, rawPayloadStr);

  res.json({
    timestamp: ts,
    signature,
    payloadString: rawPayloadStr,
    headers: {
      'x-vts-signature': signature,
      'x-vts-timestamp': ts.toString(),
      'Content-Type': 'application/json'
    }
  });
});

export default router;
