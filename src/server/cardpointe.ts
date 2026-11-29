import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { getDb, collection, addDoc, getDocs, query, where, orderBy, limit } from '../services/FirestoreService';
import { authenticateToken, requireRole } from '../middleware/auth';
import { postgresLedger } from './postgres_ledger';

export const cardpointeRouter = Router();

// Apply authentication middleware across all CardPointe routes
cardpointeRouter.use(authenticateToken);

const CARDPOINTE_READ_ROLES = ['Administrator', 'TREASURY_ADMIN', 'Operator', 'Auditor'];
const CARDPOINTE_WRITE_ROLES = ['Administrator', 'TREASURY_ADMIN'];

// In-memory record log fallback if Firestore is unreachable in non-production
const inMemoryCardPointeRecords: any[] = [];

function isCardPointeLiveConfigured(): boolean {
  return Boolean(process.env.CARDPOINTE_API_URL && process.env.CARDPOINTE_AUTH_HEADER);
}

function failClosedIfProductionUnconfigured(req: Request, res: Response, next: NextFunction) {
  if (process.env.NODE_ENV === 'production' && !isCardPointeLiveConfigured()) {
    return res.status(503).json({
      respstat: 'C',
      respcode: '503',
      resptext: 'Live CardPointe Settlement Gateway credentials are not configured in production environment.'
    });
  }
  return next();
}

cardpointeRouter.use(failClosedIfProductionUnconfigured);

function parseAmountToCents(rawAmount: unknown): number {
  if (typeof rawAmount === 'number' && Number.isFinite(rawAmount) && rawAmount > 0) {
    // CardPointe amounts may be decimal string/number ("100.00") or integer cents
    return Math.round(rawAmount * 100);
  }
  if (typeof rawAmount === 'string') {
    const cleaned = rawAmount.trim();
    if (!cleaned) return 0;
    if (/^\d+$/.test(cleaned)) {
      return Number(cleaned);
    }
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : 0;
  }
  return 0;
}

/**
 * Sanitizes request and response bodies to ensure strict PCI-DSS compliance.
 * Strips PAN, CVV, pin blocks, and raw authorization secrets before persistence.
 */
function sanitizePciPayload(payload: any): any {
  if (!payload || typeof payload !== 'object') return {};
  const sanitized = { ...payload };

  if (sanitized.account) {
    const accStr = String(sanitized.account);
    sanitized.account = accStr.length >= 4 ? `XXXX-XXXX-XXXX-${accStr.slice(-4)}` : 'XXXX-REDACTED';
    sanitized.maskedPan = sanitized.account;
  }
  if (sanitized.cvv) sanitized.cvv = '[REDACTED]';
  if (sanitized.expiry) sanitized.expiry = '**/**';
  if (sanitized.trackData) sanitized.trackData = '[REDACTED]';
  if (sanitized.pin) sanitized.pin = '[REDACTED]';
  if (sanitized.password) sanitized.password = '[REDACTED]';

  return sanitized;
}

// Helper to record CardPointe API transactions securely
async function logCardPointeTransaction(
  tenantId: string,
  endpoint: string,
  method: string,
  reqBody: any,
  resBody: any,
  merchid?: string,
  status: string = 'SUCCESS'
) {
  const sanitizedReq = sanitizePciPayload(reqBody);
  const sanitizedRes = sanitizePciPayload(resBody);

  const record = {
    tenantId,
    provider: 'CARDPOINTE',
    endpoint,
    method,
    merchid: merchid || reqBody?.merchid || process.env.CARDPOINTE_MERCHANT_ID || 'UNCONFIGURED_MERCHANT',
    retref: resBody?.retref || reqBody?.retref || `CP-${Math.floor(100000000000 + Math.random() * 900000000000)}`,
    status,
    timestamp: new Date().toISOString(),
    requestPayload: sanitizedReq,
    responsePayload: sanitizedRes,
    executionMode: isCardPointeLiveConfigured() ? 'LIVE_GATEWAY' : 'SANDBOX_SIMULATION'
  };

  const db = getDb();
  if (db) {
    try {
      await addDoc(collection(db, 'cardpointe_records'), record);
    } catch (err) {
      console.warn('CardPointe Firestore logging failed, using memory:', err);
      inMemoryCardPointeRecords.unshift(record);
    }
  } else {
    inMemoryCardPointeRecords.unshift(record);
  }
}

// GET /cardconnect/rest/records - Fetch tenant-scoped CardPointe transaction logs
cardpointeRouter.get('/records', requireRole(CARDPOINTE_READ_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const db = getDb();
    if (db) {
      try {
        const q = query(
          collection(db, 'cardpointe_records'),
          where('tenantId', '==', tenantId),
          orderBy('timestamp', 'desc'),
          limit(100)
        );
        const snapshot = await getDocs(q);
        const records: any[] = [];
        snapshot.forEach((docSnap) => {
          records.push({ id: docSnap.id, ...docSnap.data() });
        });
        return res.json({ success: true, records });
      } catch (err: any) {
        console.warn('Firestore lookup failed for cardpointe_records, falling back:', err);
      }
    }
    return res.json({
      success: true,
      records: inMemoryCardPointeRecords.filter(r => r.tenantId === tenantId)
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 1. POST /auth - Authorize Transaction
cardpointeRouter.post('/auth', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const idempKey = (req.headers['idempotency-key'] as string) || req.body?.idempotencyKey;
    const replay = await postgresLedger.checkGatewayIdempotencyAsync(tenantId, '/cardconnect/rest/auth', idempKey, req.body);
    if (replay.kind === 'conflict') return res.status(409).json({ respstat: 'C', respcode: '409', resptext: replay.error });
    if (replay.kind === 'hit') return res.status(replay.status).json(replay.payload);

    const { merchid, account, expiry, amount, currency, name, orderid } = req.body;
    const effectiveMerchId = merchid || process.env.CARDPOINTE_MERCHANT_ID;
    
    if (!effectiveMerchId || !account || !expiry || !amount) {
      return res.status(400).json({
        respstat: "C",
        respcode: "100",
        resptext: "Missing required auth fields: merchid, account, expiry, amount",
        respproc: "FNOR"
      });
    }

    const amountCents = parseAmountToCents(amount);

    if (isCardPointeLiveConfigured()) {
      try {
        const upstreamResp = await fetch(`${process.env.CARDPOINTE_API_URL}/cardconnect/rest/auth`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': process.env.CARDPOINTE_AUTH_HEADER!
          },
          body: JSON.stringify(req.body)
        });
        const liveData = await upstreamResp.json();
        await logCardPointeTransaction(tenantId, '/auth', 'POST', req.body, liveData, effectiveMerchId, liveData.respstat === 'A' ? 'APPROVED' : 'DECLINED');
        if (liveData?.retref && amountCents > 0) {
          await postgresLedger.upsertProviderTransactionAsync({
            tenantId,
            provider: 'CARDPOINTE',
            providerRef: String(liveData.retref),
            internalIntentId: String(orderid || liveData.retref),
            amountCents,
            currency: currency || 'USD',
            status: 'AUTHORIZED',
            metadata: { merchid: effectiveMerchId, respstat: liveData.respstat }
          });
        }
        if (replay.scopedKey && replay.requestHash) {
          await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, upstreamResp.status, liveData);
        }
        return res.status(upstreamResp.status).json(liveData);
      } catch (upstreamErr: any) {
        console.error('[CARDPOINTE GATEWAY ERROR]:', upstreamErr);
        return res.status(502).json({ respstat: "C", respcode: "502", resptext: "CardPointe Upstream Gateway Error" });
      }
    }

    // Explicit Sandbox Simulation (non-production only)
    const retref = `CP-${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const authcode = `A${Math.floor(100000 + Math.random() * 900000)}`;
    const resolvedOrderId = orderid || `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const responsePayload = {
      merchid: effectiveMerchId,
      retref,
      account: account.length >= 4 ? `xxxxxxxxxxxx${account.slice(-4)}` : account,
      amount: String(amount),
      currency: currency || "USD",
      respstat: "A",
      respcode: "00",
      resptext: "Approval (Sandbox Simulation Only)",
      respproc: "FNOR",
      authcode,
      avsresp: "Y",
      cvvresp: "M",
      emv: "",
      entrymode: "manual",
      orderid: resolvedOrderId,
      token: account.startsWith("9") ? account : `94${Math.floor(10000000000000 + Math.random() * 90000000000000)}`,
      user: name || "SOVEREIGN OS",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, '/auth', 'POST', req.body, responsePayload, effectiveMerchId, 'APPROVED');
    if (amountCents > 0) {
      await postgresLedger.upsertProviderTransactionAsync({
        tenantId,
        provider: 'CARDPOINTE',
        providerRef: retref,
        internalIntentId: resolvedOrderId,
        amountCents,
        currency: currency || 'USD',
        status: 'AUTHORIZED',
        metadata: { merchid: effectiveMerchId, sandboxSimulation: true }
      });
    }
    if (replay.scopedKey && replay.requestHash) {
      await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, 200, responsePayload);
    }
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message, respproc: "FNOR" });
  }
});

// 2. PUT /capture - Capture Pre-Authorized Transaction
cardpointeRouter.put('/capture', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const idempKey = (req.headers['idempotency-key'] as string) || req.body?.idempotencyKey;
    const replay = await postgresLedger.checkGatewayIdempotencyAsync(tenantId, '/cardconnect/rest/capture', idempKey, req.body);
    if (replay.kind === 'conflict') return res.status(409).json({ respstat: 'C', respcode: '409', resptext: replay.error });
    if (replay.kind === 'hit') return res.status(replay.status).json(replay.payload);

    const { merchid, retref, amount } = req.body;
    const effectiveMerchId = merchid || process.env.CARDPOINTE_MERCHANT_ID;

    if (!effectiveMerchId || !retref) {
      return res.status(400).json({
        respstat: "C",
        respcode: "101",
        resptext: "Missing merchid or retref for capture",
        respproc: "FNOR"
      });
    }

    const amountCents = parseAmountToCents(amount || '100.00');

    if (isCardPointeLiveConfigured()) {
      try {
        const upstreamResp = await fetch(`${process.env.CARDPOINTE_API_URL}/cardconnect/rest/capture`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': process.env.CARDPOINTE_AUTH_HEADER!
          },
          body: JSON.stringify(req.body)
        });
        const liveData = await upstreamResp.json();
        await logCardPointeTransaction(tenantId, '/capture', 'PUT', req.body, liveData, effectiveMerchId, 'CAPTURED');
        if (amountCents > 0) {
          await postgresLedger.upsertProviderTransactionAsync({
            tenantId,
            provider: 'CARDPOINTE',
            providerRef: String(retref),
            internalIntentId: String(retref),
            amountCents,
            status: 'CAPTURED',
            metadata: { merchid: effectiveMerchId }
          });
        }
        if (replay.scopedKey && replay.requestHash) {
          await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, upstreamResp.status, liveData);
        }
        return res.status(upstreamResp.status).json(liveData);
      } catch (upstreamErr: any) {
        return res.status(502).json({ respstat: "C", respcode: "502", resptext: "CardPointe Gateway Error" });
      }
    }

    const responsePayload = {
      merchid: effectiveMerchId,
      retref,
      amount: amount ? String(amount) : "100.00",
      respstat: "A",
      respcode: "00",
      resptext: "Approved and Queued for Settlement (Sandbox Simulation Only)",
      respproc: "FNOR",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, '/capture', 'PUT', req.body, responsePayload, effectiveMerchId, 'CAPTURED');
    if (amountCents > 0) {
      await postgresLedger.upsertProviderTransactionAsync({
        tenantId,
        provider: 'CARDPOINTE',
        providerRef: String(retref),
        internalIntentId: String(retref),
        amountCents,
        status: 'CAPTURED',
        metadata: { merchid: effectiveMerchId, sandboxSimulation: true }
      });
    }
    if (replay.scopedKey && replay.requestHash) {
      await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, 200, responsePayload);
    }
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 3. PUT /void - Void Transaction
cardpointeRouter.put('/void', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const idempKey = (req.headers['idempotency-key'] as string) || req.body?.idempotencyKey;
    const replay = await postgresLedger.checkGatewayIdempotencyAsync(tenantId, '/cardconnect/rest/void', idempKey, req.body);
    if (replay.kind === 'conflict') return res.status(409).json({ respstat: 'C', respcode: '409', resptext: replay.error });
    if (replay.kind === 'hit') return res.status(replay.status).json(replay.payload);

    const { merchid, retref, amount } = req.body;
    const effectiveMerchId = merchid || process.env.CARDPOINTE_MERCHANT_ID;

    if (!retref) {
      return res.status(400).json({ respstat: "C", respcode: "101", resptext: "Missing retref for void" });
    }

    const amountCents = parseAmountToCents(amount || '100.00');

    if (isCardPointeLiveConfigured()) {
      const upstreamResp = await fetch(`${process.env.CARDPOINTE_API_URL}/cardconnect/rest/void`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': process.env.CARDPOINTE_AUTH_HEADER!
        },
        body: JSON.stringify(req.body)
      });
      const liveData = await upstreamResp.json();
      await logCardPointeTransaction(tenantId, '/void', 'PUT', req.body, liveData, effectiveMerchId, 'VOIDED');
      if (amountCents > 0) {
        await postgresLedger.upsertProviderTransactionAsync({
          tenantId,
          provider: 'CARDPOINTE',
          providerRef: String(retref),
          internalIntentId: String(retref),
          amountCents,
          status: 'VOIDED',
          metadata: { merchid: effectiveMerchId }
        });
      }
      if (replay.scopedKey && replay.requestHash) {
        await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, upstreamResp.status, liveData);
      }
      return res.status(upstreamResp.status).json(liveData);
    }

    const responsePayload = {
      merchid: effectiveMerchId || "UNCONFIGURED_MERCHANT",
      retref,
      respstat: "A",
      respcode: "00",
      resptext: "Void Successful (Sandbox Simulation Only)",
      respproc: "FNOR",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, '/void', 'PUT', req.body, responsePayload, effectiveMerchId, 'VOIDED');
    if (amountCents > 0) {
      await postgresLedger.upsertProviderTransactionAsync({
        tenantId,
        provider: 'CARDPOINTE',
        providerRef: String(retref),
        internalIntentId: String(retref),
        amountCents,
        status: 'VOIDED',
        metadata: { merchid: effectiveMerchId, sandboxSimulation: true }
      });
    }
    if (replay.scopedKey && replay.requestHash) {
      await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, 200, responsePayload);
    }
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 4. PUT /refund - Refund Transaction
cardpointeRouter.put('/refund', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const idempKey = (req.headers['idempotency-key'] as string) || req.body?.idempotencyKey;
    const replay = await postgresLedger.checkGatewayIdempotencyAsync(tenantId, '/cardconnect/rest/refund', idempKey, req.body);
    if (replay.kind === 'conflict') return res.status(409).json({ respstat: 'C', respcode: '409', resptext: replay.error });
    if (replay.kind === 'hit') return res.status(replay.status).json(replay.payload);

    const { merchid, retref, amount } = req.body;
    const effectiveMerchId = merchid || process.env.CARDPOINTE_MERCHANT_ID;

    if (!retref) {
      return res.status(400).json({ respstat: "C", respcode: "101", resptext: "Missing retref for refund" });
    }

    const amountCents = parseAmountToCents(amount || '50.00');

    if (isCardPointeLiveConfigured()) {
      const upstreamResp = await fetch(`${process.env.CARDPOINTE_API_URL}/cardconnect/rest/refund`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': process.env.CARDPOINTE_AUTH_HEADER!
        },
        body: JSON.stringify(req.body)
      });
      const liveData = await upstreamResp.json();
      await logCardPointeTransaction(tenantId, '/refund', 'PUT', req.body, liveData, effectiveMerchId, 'REFUNDED');
      if (amountCents > 0) {
        await postgresLedger.upsertProviderTransactionAsync({
          tenantId,
          provider: 'CARDPOINTE',
          providerRef: String(retref),
          internalIntentId: String(retref),
          amountCents,
          status: 'REFUNDED',
          metadata: { merchid: effectiveMerchId }
        });
      }
      if (replay.scopedKey && replay.requestHash) {
        await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, upstreamResp.status, liveData);
      }
      return res.status(upstreamResp.status).json(liveData);
    }

    const responsePayload = {
      merchid: effectiveMerchId || "UNCONFIGURED_MERCHANT",
      retref,
      amount: amount ? String(amount) : "50.00",
      respstat: "A",
      respcode: "00",
      resptext: "Refund Approved (Sandbox Simulation Only)",
      respproc: "FNOR",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, '/refund', 'PUT', req.body, responsePayload, effectiveMerchId, 'REFUNDED');
    if (amountCents > 0) {
      await postgresLedger.upsertProviderTransactionAsync({
        tenantId,
        provider: 'CARDPOINTE',
        providerRef: String(retref),
        internalIntentId: String(retref),
        amountCents,
        status: 'REFUNDED',
        metadata: { merchid: effectiveMerchId, sandboxSimulation: true }
      });
    }
    if (replay.scopedKey && replay.requestHash) {
      await postgresLedger.recordGatewayIdempotencyAsync(tenantId, replay.scopedKey, replay.requestHash, 200, responsePayload);
    }
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 5. GET /inquire/{retref}/{merchid} - Transaction Status Inquiry
cardpointeRouter.get('/inquire/:retref/:merchid', requireRole(CARDPOINTE_READ_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const { retref, merchid } = req.params;

    if (isCardPointeLiveConfigured()) {
      const upstreamResp = await fetch(`${process.env.CARDPOINTE_API_URL}/cardconnect/rest/inquire/${encodeURIComponent(retref)}/${encodeURIComponent(merchid)}`, {
        method: 'GET',
        headers: { 'Authorization': process.env.CARDPOINTE_AUTH_HEADER! }
      });
      const liveData = await upstreamResp.json();
      await logCardPointeTransaction(tenantId, `/inquire/${retref}/${merchid}`, 'GET', req.params, liveData, merchid, 'INQUIRED');
      return res.status(upstreamResp.status).json(liveData);
    }

    const responsePayload = {
      merchid,
      retref,
      amount: "100.00",
      currency: "USD",
      respstat: "A",
      respcode: "00",
      resptext: "Approval (Sandbox Simulation Only)",
      respproc: "FNOR",
      authcode: "A83921",
      settlestatus: "SND",
      token: "9483920192039201",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, `/inquire/${retref}/${merchid}`, 'GET', req.params, responsePayload, merchid, 'INQUIRED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 6. PUT /tokenize - Card Tokenization
cardpointeRouter.put('/tokenize', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const { account } = req.body;
    if (!account) {
      return res.status(400).json({ respstat: "C", respcode: "102", resptext: "Missing account for tokenization" });
    }

    const token = account.startsWith("9") ? account : `94${Math.floor(10000000000000 + Math.random() * 90000000000000)}`;

    const responsePayload = {
      token,
      account: account.length >= 4 ? `xxxxxxxxxxxx${account.slice(-4)}` : account,
      respstat: "A",
      respcode: "00",
      resptext: "Tokenized Successfully (Sandbox Simulation Only)",
      sandboxSimulation: true,
      executionMode: "SANDBOX_SIMULATION"
    };

    await logCardPointeTransaction(tenantId, '/tokenize', 'PUT', req.body, responsePayload, 'GLOBAL', 'TOKENIZED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 7. GET /bin/{merchid}/{bin} - BIN Table Lookup
cardpointeRouter.get('/bin/:merchid/:bin', requireRole(CARDPOINTE_READ_ROLES), async (req: Request, res: Response) => {
  try {
    const { merchid, bin } = req.params;

    const responsePayload = {
      merchid,
      bin,
      cardbrand: bin.startsWith("4") ? "VISA" : bin.startsWith("5") ? "MASTERCARD" : "AMEX",
      cardtype: "CREDIT",
      prepaid: "N",
      country: "USA",
      issuer: "JPMorgan Chase Bank, N.A.",
      sandboxSimulation: true
    };

    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ respstat: "C", respcode: "500", resptext: error.message });
  }
});

// 8. GET /equipmentCatalog/{merchid} - Equipment Catalog Listing
cardpointeRouter.get('/equipmentCatalog/:merchid', requireRole(CARDPOINTE_READ_ROLES), async (req: Request, res: Response) => {
  try {
    const { merchid } = req.params;

    return res.json({
      merchid,
      sandboxSimulation: true,
      equipment: [
        { id: "EQ-CLOVER-FLEX", name: "Clover Flex 3", type: "SMART_TERMINAL", status: "AVAILABLE", price: 499.00 },
        { id: "EQ-INGENICO-LANE3000", name: "Ingenico Lane/3000 Bolt", type: "PIN_PAD", status: "AVAILABLE", price: 299.00 },
        { id: "EQ-CARDPOINTE-VP3300", name: "CardPointe Mobile VP3300", type: "BLUETOOTH_READER", status: "AVAILABLE", price: 99.00 }
      ]
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// 9. GET /listTerminals/{merchid} - Active Terminals List
cardpointeRouter.get('/listTerminals/:merchid', requireRole(CARDPOINTE_READ_ROLES), async (req: Request, res: Response) => {
  try {
    const { merchid } = req.params;

    return res.json({
      merchid,
      sandboxSimulation: true,
      terminals: [
        { hsn: "BOLT-8823901", name: "Front Counter Lane 1", status: "CONNECTED", ip: "192.168.1.101" },
        { hsn: "BOLT-8823902", name: "Executive Desk Terminal", status: "CONNECTED", ip: "192.168.1.102" }
      ]
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

// 10. Bolt Terminal Commands (readCard, readManual, readSignature, display, clearDisplay, ping)
cardpointeRouter.post('/bolt/:action', requireRole(CARDPOINTE_WRITE_ROLES), async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const { action } = req.params;
    const { hsn, merchid } = req.body;
    const effectiveMerchId = merchid || process.env.CARDPOINTE_MERCHANT_ID || 'UNCONFIGURED_MERCHANT';

    const responsePayload = {
      hsn: hsn || "BOLT-8823901",
      merchid: effectiveMerchId,
      action: action.toUpperCase(),
      status: "SUCCESS",
      message: `Bolt Terminal Command '${action}' processed in sandbox simulation.`,
      sandboxSimulation: true,
      timestamp: new Date().toISOString()
    };

    await logCardPointeTransaction(tenantId, `/bolt/${action}`, 'POST', req.body, responsePayload, effectiveMerchId, 'BOLT_EXEC');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

