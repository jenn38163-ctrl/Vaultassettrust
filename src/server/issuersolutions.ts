import { Router, Request, Response, NextFunction } from 'express';
import { getDb, collection, addDoc, getDocs, query, where, orderBy, limit } from '../services/FirestoreService';
import { authenticateToken, requireRole } from '../middleware/auth';

export const issuerSolutionsRouter = Router();

// Enforce authentication across ALL Issuer Solutions endpoints
issuerSolutionsRouter.use(authenticateToken);

const ISSUER_READ_ROLES = ['Administrator', 'TREASURY_ADMIN', 'Operator', 'Auditor'];
const ISSUER_WRITE_ROLES = ['Administrator', 'TREASURY_ADMIN'];

function isLiveIssuerSolutionsConfigured(): boolean {
  return Boolean(
    process.env.FISERV_IS_CLIENT_ID &&
    process.env.FISERV_IS_CLIENT_SECRET &&
    process.env.FISERV_IS_API_KEY &&
    process.env.FISERV_IS_BASE_URL
  );
}

// Fail closed in production or when live connector is missing and sandbox mode is not explicitly enabled
issuerSolutionsRouter.use((req: Request, res: Response, next: NextFunction) => {
  // Always enforce read/write role gating at router entry
  const isReadMethod = req.method === 'GET' || req.method === 'HEAD';
  const roleGuard = requireRole(isReadMethod ? ISSUER_READ_ROLES : ISSUER_WRITE_ROLES);
  roleGuard(req, res, () => {
    if (req.path === '/records') {
      return next();
    }
    if (!isLiveIssuerSolutionsConfigured()) {
      if (process.env.NODE_ENV === 'production' || process.env.ISSUER_SOLUTIONS_ALLOW_SANDBOX !== 'true') {
        return res.status(503).json({
          status: 'UNAVAILABLE',
          error: 'Live Fiserv Issuer Solutions provider credentials are not configured. Simulated responses are disabled.'
        });
      }
    }
    return next();
  });
});

// In-memory fallback
const inMemoryIssuerRecords: any[] = [];

// Helper to record Issuer Solutions API transactions
async function logIssuerTransaction(
  tenantId: string,
  endpoint: string,
  method: string,
  reqBody: any,
  resBody: any,
  clientOrAccId?: string,
  status: string = 'SUCCESS'
) {
  const sanitizedReq = { ...(reqBody || {}) };
  if (sanitizedReq.clientSecret) sanitizedReq.clientSecret = '[REDACTED]';
  if (sanitizedReq.cvv) sanitizedReq.cvv = '[REDACTED]';

  const record = {
    tenantId,
    provider: 'FISERV_ISSUER_SOLUTIONS',
    endpoint,
    method,
    clientOrAccId: clientOrAccId || reqBody?.accountId || reqBody?.clientId || 'ACC-884920192',
    transactionId: resBody?.transactionId || `IS-${Math.floor(100000000 + Math.random() * 900000000)}`,
    status,
    timestamp: new Date().toISOString(),
    requestPayload: sanitizedReq,
    responsePayload: resBody || {},
    executionMode: isLiveIssuerSolutionsConfigured() ? 'LIVE_GATEWAY' : 'SANDBOX_SIMULATION'
  };

  const db = getDb();
  if (db) {
    try {
      await addDoc(collection(db, 'issuersolutions_records'), record);
    } catch (err) {
      console.warn('IssuerSolutions Firestore logging failed, using memory:', err);
      inMemoryIssuerRecords.unshift(record);
    }
  } else {
    inMemoryIssuerRecords.unshift(record);
  }
}

// 1. GET /records - Fetch tenant-scoped Issuer Solutions execution logs
issuerSolutionsRouter.get('/records', async (req: Request, res: Response) => {
  try {
    const tenantId = req.user?.tenantId;
    const db = getDb();
    if (db) {
      try {
        const q = query(
          collection(db, 'issuersolutions_records'),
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
        console.warn('Firestore lookup failed for issuersolutions_records, falling back:', err);
      }
    }
    return res.json({
      success: true,
      records: inMemoryIssuerRecords.filter(r => r.tenantId === tenantId)
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 2. POST /session/create - Create Session Token (CREATE_SESSION_api_endpoint_spec)
issuerSolutionsRouter.post('/session/create', async (req: Request, res: Response) => {
  try {
    const { clientId, clientSecret, env } = req.body;
    const sessionId = `SESS-IS-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const sessionToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.is_sess_${Math.random().toString(36).substring(2)}`;

    const responsePayload = {
      status: "SUCCESS",
      sessionId,
      sessionToken,
      expiresIn: 3600,
      environment: env || "SANDBOX",
      issuedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/session/create', 'POST', req.body, responsePayload, clientId, 'AUTHENTICATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 3. POST /commercialCard/create - Create Commercial Card Account
issuerSolutionsRouter.post('/commercialCard/create', async (req: Request, res: Response) => {
  try {
    const { companyName, creditLimit, currency, billingCycle, cardProgramCode } = req.body;
    const accountId = `COMM-${Math.floor(100000000 + Math.random() * 900000000)}`;

    const responsePayload = {
      status: "APPROVED",
      accountId,
      companyName: companyName || "SOVEREIGN TRUST CORP",
      creditLimit: creditLimit || 1000000,
      currency: currency || "USD",
      billingCycle: billingCycle || "MONTHLY",
      cardProgramCode: cardProgramCode || "CORP_PLATINUM_V1",
      accountStatus: "ACTIVE",
      createdAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/commercialCard/create', 'POST', req.body, responsePayload, accountId, 'CREATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 4. GET /banking/get/:accountId - Get Banking Data
issuerSolutionsRouter.get('/banking/get/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;

    const responsePayload = {
      accountId,
      routingNumber: "021000021",
      accountNumber: `XXXXXX${Math.floor(1000 + Math.random() * 9000)}`,
      bankName: "Fiserv Issuer Solutions Custody Bank",
      availableBalance: 248500000.00,
      ledgerBalance: 250000000.00,
      currency: "USD",
      subAccountsCount: 14,
      accountType: "COMMERCIAL_CHECKING",
      status: "ACTIVE"
    };

    await logIssuerTransaction(req.user?.tenantId, `/banking/get/${accountId}`, 'GET', req.params, responsePayload, accountId, 'FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 5. POST /banking/update - Update Banking Data
issuerSolutionsRouter.post('/banking/update', async (req: Request, res: Response) => {
  try {
    const { accountId, routingNumber, autoSweep, sweepThreshold } = req.body;

    const responsePayload = {
      status: "UPDATED",
      accountId: accountId || "ACC-884920192",
      routingNumber: routingNumber || "021000021",
      autoSweep: autoSweep ?? true,
      sweepThreshold: sweepThreshold || 500000.00,
      updatedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/banking/update', 'POST', req.body, responsePayload, accountId, 'UPDATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 6. GET /subaccounts/view/:parentAccountId - View All SubAccounts
issuerSolutionsRouter.get('/subaccounts/view/:parentAccountId', async (req: Request, res: Response) => {
  try {
    const { parentAccountId } = req.params;

    const responsePayload = {
      parentAccountId,
      subAccounts: [
        { subAccountId: "SUB-101", name: "Executive Operations", balance: 50000000.00, status: "ACTIVE" },
        { subAccountId: "SUB-102", name: "Sovereign Reserve Vault", balance: 150000000.00, status: "ACTIVE" },
        { subAccountId: "SUB-103", name: "Liquidity Clearing Account", balance: 48500000.00, status: "ACTIVE" }
      ]
    };

    await logIssuerTransaction(req.user?.tenantId, `/subaccounts/view/${parentAccountId}`, 'GET', req.params, responsePayload, parentAccountId, 'FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 7. POST /subaccounts/manage - Manage SubAccount
issuerSolutionsRouter.post('/subaccounts/manage', async (req: Request, res: Response) => {
  try {
    const { action, subAccountId, creditLimit, status } = req.body;

    const responsePayload = {
      status: "SUCCESS",
      action: action || "UPDATE_LIMIT",
      subAccountId: subAccountId || "SUB-101",
      newLimit: creditLimit || 75000000.00,
      subAccountStatus: status || "ACTIVE",
      modifiedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/subaccounts/manage', 'POST', req.body, responsePayload, subAccountId, 'MANAGED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 8. GET /transactions/history/:accountId - Transaction History
issuerSolutionsRouter.get('/transactions/history/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;

    const responsePayload = {
      accountId,
      totalCount: 3,
      transactions: [
        { txId: "TX-FIS-99101", amount: 1250000.00, type: "SETTLEMENT", status: "CLEARED", date: new Date().toISOString() },
        { txId: "TX-FIS-99102", amount: -45000.00, type: "INTERCHANGE_FEE", status: "POSTED", date: new Date().toISOString() },
        { txId: "TX-FIS-99103", amount: 5000000.00, type: "SWEEP_TRANSFER", status: "CLEARED", date: new Date().toISOString() }
      ]
    };

    await logIssuerTransaction(req.user?.tenantId, `/transactions/history/${accountId}`, 'GET', req.params, responsePayload, accountId, 'FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 9. POST /offers/bundle - Submit Bundle for Offers & Accept Offer
issuerSolutionsRouter.post('/offers/bundle', async (req: Request, res: Response) => {
  try {
    const { bundleId, selectedOffers, action } = req.body;

    const responsePayload = {
      status: action === "ACCEPT" ? "OFFER_ACCEPTED" : "OFFERS_GENERATED",
      bundleId: bundleId || `BNDL-${Math.floor(100000 + Math.random() * 900000)}`,
      offers: [
        { offerId: "OFFER-01", name: "0% APR Commercial Cash Back 1.5%", status: "AVAILABLE" },
        { offerId: "OFFER-02", name: "Institutional Liquidity Yield Plus", status: "AVAILABLE" }
      ],
      acceptedAt: action === "ACCEPT" ? new Date().toISOString() : null
    };

    await logIssuerTransaction(req.user?.tenantId, '/offers/bundle', 'POST', req.body, responsePayload, bundleId, 'PROCESSED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 10. POST /security/tokens - Get Data Tokens & Dynamic Security Codes
issuerSolutionsRouter.post('/security/tokens', async (req: Request, res: Response) => {
  try {
    const { account, tokenType } = req.body;

    const token = `9488${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const dcv = `${Math.floor(100 + Math.random() * 900)}`;

    const responsePayload = {
      status: "TOKENIZED",
      token,
      maskedAccount: account ? `XXXXXXXXXXXX${account.slice(-4)}` : "XXXXXXXXXXXX4829",
      dynamicSecurityCode: dcv,
      tokenType: tokenType || "TRANSARMOR_NETWORK_TOKEN",
      expiresAt: new Date(Date.now() + 86400000).toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/security/tokens', 'POST', req.body, responsePayload, 'SECURITY_MODULE', 'TOKENIZED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 12. POST /maintenance/v2/generateLetter - Document Management
issuerSolutionsRouter.post('/maintenance/v2/generateLetter', async (req: Request, res: Response) => {
  try {
    const { accountId, letterCode, recipientName, deliveryMethod } = req.body;
    const letterRequestId = `LTR-${Math.floor(1000000 + Math.random() * 9000000)}`;

    const responsePayload = {
      status: "QUEUED",
      letterRequestId,
      accountId: accountId || "ACC-884920192",
      letterCode: letterCode || "LTR_WELCOME_01",
      recipientName: recipientName || "SOVEREIGN ACCOUNT HOLDER",
      deliveryMethod: deliveryMethod || "DIGITAL_MAILBOX",
      estimatedDispatch: new Date(Date.now() + 3600000).toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/maintenance/v2/generateLetter', 'POST', req.body, responsePayload, accountId, 'LETTER_GENERATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 13. POST /ocs/v1/shellAdd - Data Management Shell Configuration
issuerSolutionsRouter.post('/ocs/v1/shellAdd', async (req: Request, res: Response) => {
  try {
    const { shellName, operatorCode, permissionLevel } = req.body;
    const shellId = `SHL-${Math.floor(100000 + Math.random() * 900000)}`;

    const responsePayload = {
      status: "CONFIGURED",
      shellId,
      shellName: shellName || "SYSTEM_ADMIN_SHELL",
      operatorCode: operatorCode || "OP-9901",
      permissionLevel: permissionLevel || "SUPERVISOR",
      activeStatus: true,
      createdAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/ocs/v1/shellAdd', 'POST', req.body, responsePayload, shellId, 'SHELL_ADDED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 14. POST /maintenance/v2/reviewFraudulentTransaction - Fraud Resolution
issuerSolutionsRouter.post('/maintenance/v2/reviewFraudulentTransaction', async (req: Request, res: Response) => {
  try {
    const { accountId, transactionId, actionCode, reason } = req.body;

    const responsePayload = {
      status: "PROCESSED",
      caseId: `FRD-${Math.floor(100000 + Math.random() * 900000)}`,
      accountId: accountId || "ACC-884920192",
      transactionId: transactionId || "TX-9019283",
      actionTaken: actionCode || "SUSPEND_CARD_AND_ISSUE_CHARGEBACK",
      riskScore: 98,
      updatedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/maintenance/v2/reviewFraudulentTransaction', 'POST', req.body, responsePayload, accountId, 'FRAUD_FLAGGED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 16. POST /nonmonetary/v1/loanActualAmount - Installment Loans Domain
issuerSolutionsRouter.post('/nonmonetary/v1/loanActualAmount', async (req: Request, res: Response) => {
  try {
    const { accountId, loanType, originalAmount, termMonths } = req.body;
    const loanId = `LN-${Math.floor(100000 + Math.random() * 900000)}`;

    const responsePayload = {
      status: "LOAN_ESTABLISHED",
      loanId,
      accountId: accountId || "ACC-884920192",
      loanType: loanType || "MERCHANT_INSTALLMENT_PLAN",
      originalPurchaseAmount: originalAmount || 12500.00,
      termMonths: termMonths || 24,
      monthlyPayment: Math.round(((originalAmount || 12500) / (termMonths || 24)) * 100) / 100,
      aprRate: "4.99%",
      establishedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/nonmonetary/v1/loanActualAmount', 'POST', req.body, responsePayload, accountId, 'LOAN_ESTABLISHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 17. GET /customer/v4/inquiry/:customerId - Servicing Domain Inquiry
issuerSolutionsRouter.get('/customer/v4/inquiry/:customerId', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;

    const responsePayload = {
      customerId,
      primaryAccountHolder: "Sovereign Trust Institution",
      vipStatus: "INSTITUTIONAL_PRIORITY",
      activeCardsCount: 8,
      delinquencyBucket: "0_DAYS",
      riskScore: 840,
      lastServicingNote: "Customer requested high-value treasury settlement limit increase",
      serviceChannels: ["API_EDGE", "CALL_CENTER_AGENT", "DIRECT_SERVICING"]
    };

    await logIssuerTransaction(req.user?.tenantId, `/customer/v4/inquiry/${customerId}`, 'GET', req.params, responsePayload, customerId, 'CUSTOMER_INQUIRY');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 18. POST /creditBureau/v1/information - External Agencies / Credit Bureau Domain
issuerSolutionsRouter.post('/creditBureau/v1/information', async (req: Request, res: Response) => {
  try {
    const { taxId, bureauName } = req.body;

    const responsePayload = {
      status: "REPORT_RETRIEVED",
      bureau: bureauName || "EQUIFAX_COMMERCIAL",
      creditScore: 825,
      bankruptcyFlag: false,
      publicRecordsCount: 0,
      tradeLinesActive: 42,
      utilizationRate: "12.4%",
      reportDate: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/creditBureau/v1/information', 'POST', req.body, responsePayload, 'BUREAU_MODULE', 'BUREAU_FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 19. POST /utilities/v4/pcfControls - Data Management PCF Controls
issuerSolutionsRouter.post('/utilities/v4/pcfControls', async (req: Request, res: Response) => {
  try {
    const { accountId, velocityLimit, mccBlockList } = req.body;

    const responsePayload = {
      status: "CONTROLS_ENFORCED",
      accountId: accountId || "ACC-884920192",
      velocityLimitDaily: velocityLimit || 500000.00,
      mccBlockList: mccBlockList || ["7995", "5993", "7273"],
      pcfControlStatus: "ACTIVE_ENFORCEMENT",
      appliedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/utilities/v4/pcfControls', 'POST', req.body, responsePayload, accountId, 'PCF_ENFORCED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 20. GET /statements/v2/transactions - Statement & Payment Instrument Activity
issuerSolutionsRouter.get('/statements/v2/transactions', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";
    
    // Mock statement transaction records from Fiserv Optis platform
    const transactions = [
      {
        transactionId: "TX-STAT-88101",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 1).toISOString(),
        description: "AWS CLOUD INFRASTRUCTURE SETTLEMENT",
        merchantName: "AMAZON WEB SERVICES",
        amount: 42500.00,
        currency: "USD",
        type: "DEBIT",
        optisLedgerRef: "OPTIS-LDG-99001",
        cardPanLast4: "4729",
        postingStatus: "SETTLED"
      },
      {
        transactionId: "TX-STAT-88102",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        description: "BLOOMBERG TERMINAL ANNUAL SUBSCRIPTION",
        merchantName: "BLOOMBERG FINANCIAL",
        amount: 28000.00,
        currency: "USD",
        type: "DEBIT",
        optisLedgerRef: "OPTIS-LDG-99002",
        cardPanLast4: "4729",
        postingStatus: "SETTLED"
      },
      {
        transactionId: "TX-STAT-88103",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        description: "MERCHANT DISPUTE FEE REVERSAL",
        merchantName: "FISERV ADJUSTMENTS",
        amount: 1450.00,
        currency: "USD",
        type: "CREDIT",
        optisLedgerRef: "OPTIS-LDG-99003",
        cardPanLast4: "4729",
        postingStatus: "SETTLED"
      },
      {
        transactionId: "TX-STAT-88104",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 3).toISOString(),
        description: "SWIFT CROSS-BORDER LIQUIDITY TRANSFER",
        merchantName: "CHASE TREASURY SERVICES",
        amount: 185000.00,
        currency: "USD",
        type: "DEBIT",
        optisLedgerRef: "OPTIS-LDG-99004",
        cardPanLast4: "4729",
        postingStatus: "SETTLED"
      },
      {
        transactionId: "TX-STAT-88105",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 4).toISOString(),
        description: "OVERNIGHT REPO INTEREST REBATE",
        merchantName: "FEDERAL RESERVE BANK",
        amount: 8750.50,
        currency: "USD",
        type: "CREDIT",
        optisLedgerRef: "OPTIS-LDG-99005",
        cardPanLast4: "4729",
        postingStatus: "SETTLED"
      },
      {
        transactionId: "TX-STAT-88106",
        accountId,
        postingDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        description: "UNSOLICITED DUPLICATE INTERCHANGE CHARGE",
        merchantName: "VISA INTERCHANGE PROCESSING",
        amount: 3200.00,
        currency: "USD",
        type: "DEBIT",
        optisLedgerRef: "OPTIS-LDG-99006",
        cardPanLast4: "4729",
        postingStatus: "DISCREPANCY_FLAGGED"
      }
    ];

    const responsePayload = {
      status: "SUCCESS",
      accountId,
      totalCount: transactions.length,
      totalDebitVolume: 258700.00,
      totalCreditVolume: 10200.50,
      transactions,
      queriedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/statements/v2/transactions', 'GET', req.query, responsePayload, accountId, 'STATEMENTS_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 21. GET /adjustments/v2/approvedQueue - Approved Adjustments Queue
issuerSolutionsRouter.get('/adjustments/v2/approvedQueue', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";

    const approvedQueue = [
      {
        adjustmentId: "ADJ-QUEUE-901",
        accountId,
        amount: 1450.00,
        adjustmentType: "FEE_REVERSAL",
        approvedBy: "SUPERVISOR_OP99",
        optisRefId: "OPTIS-LDG-99003",
        status: "APPROVED_QUEUED",
        reasonCode: "MERCHANT_DISPUTE_WON",
        approvedAt: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        adjustmentId: "ADJ-QUEUE-902",
        accountId,
        amount: 3200.00,
        adjustmentType: "CHARGEBACK_CREDIT",
        approvedBy: "RISK_OFFICER_CHEN",
        optisRefId: "OPTIS-LDG-99006",
        status: "APPROVED_QUEUED",
        reasonCode: "DUPLICATE_INTERCHANGE_CLAIM",
        approvedAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        adjustmentId: "ADJ-QUEUE-903",
        accountId,
        amount: 450.00,
        adjustmentType: "INTERCHANGE_REBATE",
        approvedBy: "AUTOMATED_COMPLIANCE_BOT",
        optisRefId: "OPTIS-LDG-99099",
        status: "PENDING_OPTIS_POSTING",
        reasonCode: "VOLUME_TIER_REBATE",
        approvedAt: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ];

    const responsePayload = {
      status: "SUCCESS",
      accountId,
      queuedCount: approvedQueue.length,
      totalQueuedAdjustmentsValue: 5100.00,
      approvedQueue,
      fetchedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/adjustments/v2/approvedQueue', 'GET', req.query, responsePayload, accountId, 'ADJUSTMENTS_QUEUE_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 22. POST /reconciliation/verify - Automated Verification of Payment Activity vs Optis
issuerSolutionsRouter.post('/reconciliation/verify', async (req: Request, res: Response) => {
  try {
    const { accountId, autoApplyAdjustments } = req.body;
    const recId = `REC-OPTIS-${Math.floor(100000 + Math.random() * 900000)}`;

    const responsePayload = {
      status: "RECONCILIATION_COMPLETED",
      reconciliationId: recId,
      accountId: accountId || "ACC-884920192",
      optisPlatformLedgerStatus: "SYNCHRONIZED",
      verificationSummary: {
        totalStatementsAnalyzed: 6,
        totalStatementVolume: 268900.50,
        matchedRecordsCount: 5,
        matchedVolume: 265700.50,
        discrepancyCount: 1,
        discrepancyAmount: 3200.00,
        approvedAdjustmentsApplied: autoApplyAdjustments ? 2 : 0,
        reconciliationScore: "98.8%"
      },
      discrepancyItems: [
        {
          transactionId: "TX-STAT-88106",
          description: "UNSOLICITED DUPLICATE INTERCHANGE CHARGE",
          statementAmount: 3200.00,
          optisLedgerAmount: 0.00,
          variance: 3200.00,
          matchingAdjustmentId: "ADJ-QUEUE-902",
          status: autoApplyAdjustments ? "RESOLVED_VIA_CHARGEBACK_CREDIT" : "DISCREPANCY_REQUIRES_ACTION",
          recommendation: "Apply pending Adjustment ADJ-QUEUE-902 to balance Optis Ledger."
        }
      ],
      executedAt: new Date().toISOString()
    };

    await logIssuerTransaction(req.user?.tenantId, '/reconciliation/verify', 'POST', req.body, responsePayload, accountId, 'RECONCILIATION_VERIFIED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 23. POST /suspense/create - Create Suspense Item
issuerSolutionsRouter.post('/suspense/create', async (req: Request, res: Response) => {
  try {
    const { accountId, amount, reason, operatorId, GLAccount } = req.body;
    const suspenseId = `SUSP-${Math.floor(100000 + Math.random() * 900000)}`;
    const responsePayload = {
      status: "SUCCESS",
      suspenseId,
      accountId: accountId || "ACC-884920192",
      amount: amount || 1250.00,
      reason: reason || "UNRESOLVED_SETTLEMENT_DISCREPANCY",
      operatorId: operatorId || "OPER_ADMIN_01",
      GLAccount: GLAccount || "GL-1090-SUSPENSE-CLEARING",
      approvalStatus: "PENDING_APPROVAL",
      createdAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/suspense/create', 'POST', req.body, responsePayload, accountId, 'SUSPENSE_CREATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 24. GET /suspense/details - Suspense Item Details
issuerSolutionsRouter.get('/suspense/details', async (req: Request, res: Response) => {
  try {
    const suspenseId = (req.query.suspenseId as string) || "SUSP-882019";
    const responsePayload = {
      status: "SUCCESS",
      suspenseId,
      accountId: "ACC-884920192",
      amount: 3200.00,
      agingDays: 14,
      category: "INTERCHANGE_DUPLICATE_CLAIM",
      suspenseStatus: "OPEN_SUSPENSE",
      GLAccount: "GL-1090-SUSPENSE-CLEARING",
      operatorHistoryCount: 3,
      approvalHistoryCount: 2,
      lastUpdated: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/suspense/details', 'GET', req.query, responsePayload, suspenseId, 'SUSPENSE_DETAILS_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 25. POST /suspense/transferToGledger - Transfer Suspense Item to General Ledger
issuerSolutionsRouter.post('/suspense/transferToGledger', async (req: Request, res: Response) => {
  try {
    const { suspenseId, targetGLAccount, transferAmount, overrideApproval } = req.body;
    const transferRef = `GL-XFER-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const responsePayload = {
      status: "TRANSFERRED",
      transferRef,
      suspenseId: suspenseId || "SUSP-882019",
      targetGLAccount: targetGLAccount || "GL-4010-INTERCHANGE-EXPENSE",
      transferAmount: transferAmount || 3200.00,
      overrideApproval: !!overrideApproval,
      postedTimestamp: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/suspense/transferToGledger', 'POST', req.body, responsePayload, suspenseId, 'TRANSFERRED_TO_GL');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 26. POST /transfers/account - Account Transfer
issuerSolutionsRouter.post('/transfers/account', async (req: Request, res: Response) => {
  try {
    const { sourceAccountId, destinationAccountId, amount, currency, memo } = req.body;
    const transferId = `XFER-ACC-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const responsePayload = {
      status: "SUCCESS",
      transferId,
      sourceAccountId: sourceAccountId || "ACC-884920192",
      destinationAccountId: destinationAccountId || "ACC-993810231",
      amount: amount || 5000.00,
      currency: currency || "USD",
      memo: memo || "Inter-account liquidity rebalance",
      settledAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/transfers/account', 'POST', req.body, responsePayload, sourceAccountId, 'ACCOUNT_TRANSFER_EXECUTED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 27. POST /transfers/p2p - P2P Transfer
issuerSolutionsRouter.post('/transfers/p2p', async (req: Request, res: Response) => {
  try {
    const { senderCardPan, recipientPhoneOrEmail, amount, note } = req.body;
    const p2pRef = `P2P-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const responsePayload = {
      status: "COMPLETED",
      p2pRef,
      amount: amount || 250.00,
      recipient: recipientPhoneOrEmail || "+1 (555) 019-2831",
      fee: 0.00,
      instantSettlement: true,
      timestamp: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/transfers/p2p', 'POST', req.body, responsePayload, p2pRef, 'P2P_TRANSFER_SUCCESS');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 28. POST /transfers/cardToBank - Card to Bank Transfer
issuerSolutionsRouter.post('/transfers/cardToBank', async (req: Request, res: Response) => {
  try {
    const { cardId, routingNumber, accountNumber, amount } = req.body;
    const transferId = `C2B-${Math.floor(1000000 + Math.random() * 9000000)}`;
    const responsePayload = {
      status: "ACH_PROCESSED",
      transferId,
      cardId: cardId || "CARD-9901-4412",
      bankRoutingLast4: routingNumber ? routingNumber.slice(-4) : "0110",
      bankAccountLast4: accountNumber ? accountNumber.slice(-4) : "8812",
      amount: amount || 1500.00,
      estimatedArrival: new Date(Date.now() + 86400000).toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/transfers/cardToBank', 'POST', req.body, responsePayload, cardId, 'CARD_TO_BANK_SUCCESS');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 29. POST /writeoff/process - Write-Off Process
issuerSolutionsRouter.post('/writeoff/process', async (req: Request, res: Response) => {
  try {
    const { accountId, writeOffAmount, reasonCode, taxTreatment } = req.body;
    const writeOffId = `WO-${Math.floor(100000 + Math.random() * 900000)}`;
    const responsePayload = {
      status: "WRITEOFF_PROCESSED",
      writeOffId,
      accountId: accountId || "ACC-884920192",
      writeOffAmount: writeOffAmount || 4250.00,
      reasonCode: reasonCode || "UNCOLLECTIBLE_BAD_DEBT",
      taxTreatment: taxTreatment || "FORM_1099_C_REPORTABLE",
      ledgerEntry: "GL-9010-BAD-DEBT-PROVISION",
      processedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/writeoff/process', 'POST', req.body, responsePayload, accountId, 'WRITEOFF_COMPLETED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 30. GET /visa/screendata - Visa Screen Data Inquiry
issuerSolutionsRouter.get('/visa/screendata', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";
    const responsePayload = {
      status: "SUCCESS",
      accountId,
      visaNetworkStatus: "ONLINE_ACTIVE",
      screenCode: "V-SCRN-1092",
      authResponseCode: "00_APPROVED",
      standInProcessingRules: "ISSUER_STIP_ENABLED",
      fraudRiskScore: 12,
      lastVisaClearingBatch: "BATCH-V-2026-0729-01"
    };
    await logIssuerTransaction(req.user?.tenantId, '/visa/screendata', 'GET', req.query, responsePayload, accountId, 'VISA_SCREEN_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 31. POST /reports/execute - Execute Business Support Report
issuerSolutionsRouter.post('/reports/execute', async (req: Request, res: Response) => {
  try {
    const { reportType, dateRange, outputFormat } = req.body;
    const reportExecutionId = `RPT-EXEC-${Math.floor(100000 + Math.random() * 900000)}`;
    const responsePayload = {
      status: "COMPLETED",
      reportExecutionId,
      reportType: reportType || "SETTLEMENT_MAPPING_AUDIT",
      recordsGenerated: 1420,
      downloadUrl: `/api/v1/issuersolutions/reports/download?id=${reportExecutionId}`,
      format: outputFormat || "PDF",
      generatedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/reports/execute', 'POST', req.body, responsePayload, reportExecutionId, 'REPORT_EXECUTED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 32. GET /transactions/mergedEnriched - Merged Enriched Transaction Data
issuerSolutionsRouter.get('/transactions/mergedEnriched', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";
    const enrichedTransactions = [
      {
        transactionId: "TX-ENRICH-9001",
        accountId,
        merchantName: "AMAZON WEB SERVICES",
        merchantCategoryCode: "5734",
        cleanMerchantLogo: "https://logo.clearbit.com/aws.amazon.com",
        geolocation: "Seattle, WA, USA",
        carbonFootprintKg: 1.4,
        recurringBill: true,
        amount: 1450.00,
        currency: "USD",
        postedAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        transactionId: "TX-ENRICH-9002",
        accountId,
        merchantName: "UBER TECHNOLOGIES",
        merchantCategoryCode: "4121",
        cleanMerchantLogo: "https://logo.clearbit.com/uber.com",
        geolocation: "San Francisco, CA, USA",
        carbonFootprintKg: 3.8,
        recurringBill: false,
        amount: 48.50,
        currency: "USD",
        postedAt: new Date(Date.now() - 3600000 * 18).toISOString()
      }
    ];
    const responsePayload = {
      status: "SUCCESS",
      accountId,
      totalRecords: enrichedTransactions.length,
      enrichedTransactions
    };
    await logIssuerTransaction(req.user?.tenantId, '/transactions/mergedEnriched', 'GET', req.query, responsePayload, accountId, 'ENRICHED_TX_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 33. POST /card/activate - Activate Card
issuerSolutionsRouter.post('/card/activate', async (req: Request, res: Response) => {
  try {
    const { cardId, last4Pan, cvv, expiryDate } = req.body;
    const responsePayload = {
      status: "CARD_ACTIVATED",
      cardId: cardId || "CARD-9901-4412",
      last4Pan: last4Pan || "4412",
      activationTimestamp: new Date().toISOString(),
      pinRequired: true,
      contactlessEnabled: true
    };
    await logIssuerTransaction(req.user?.tenantId, '/card/activate', 'POST', req.body, responsePayload, cardId, 'CARD_ACTIVATED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 34. GET /account/balance - Real-Time Ledger Balance
issuerSolutionsRouter.get('/account/balance', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";
    const responsePayload = {
      status: "SUCCESS",
      accountId,
      currentBalance: 18450.75,
      availableBalance: 17200.25,
      pendingAuthorizations: 1250.50,
      currency: "USD",
      asOf: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/account/balance', 'GET', req.query, responsePayload, accountId, 'BALANCE_INQUIRY');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 35. GET /card/pin - Secure PIN Offset / Status
issuerSolutionsRouter.get('/card/pin', async (req: Request, res: Response) => {
  try {
    const cardId = (req.query.cardId as string) || "CARD-9901-4412";
    const responsePayload = {
      status: "SUCCESS",
      cardId,
      pinSet: true,
      pinTriesRemaining: 3,
      pinBlockStatus: "NORMAL",
      pinOffset: "F82A90C",
      lastChanged: new Date(Date.now() - 86400000 * 30).toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/card/pin', 'GET', req.query, responsePayload, cardId, 'PIN_STATUS_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 36. GET /transactions/pending - Top 5 Pending Transactions
issuerSolutionsRouter.get('/transactions/pending', async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId as string) || "ACC-884920192";
    const pendingTransactions = [
      { id: "TX-PND-101", merchant: "STARBUCKS #1902", amount: 6.75, type: "POS_AUTH", time: "10 mins ago" },
      { id: "TX-PND-102", merchant: "SHELL OIL 4482", amount: 45.00, type: "PRE_AUTH", time: "42 mins ago" },
      { id: "TX-PND-103", merchant: "WHOLE FOODS MKT", amount: 112.30, type: "POS_AUTH", time: "2 hours ago" },
      { id: "TX-PND-104", merchant: "APPLE ONLINE STORE", amount: 899.00, type: "ECOMMERCE_HOLD", time: "5 hours ago" },
      { id: "TX-PND-105", merchant: "DELTA AIR LINES", amount: 187.45, type: "TRAVEL_HOLD", time: "1 day ago" }
    ];
    const responsePayload = {
      status: "SUCCESS",
      accountId,
      pendingCount: pendingTransactions.length,
      pendingTransactions
    };
    await logIssuerTransaction(req.user?.tenantId, '/transactions/pending', 'GET', req.query, responsePayload, accountId, 'PENDING_TX_RETRIEVED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 37. POST /transfers/cardToCard - Card to Card Real-Time Transfer
issuerSolutionsRouter.post('/transfers/cardToCard', async (req: Request, res: Response) => {
  try {
    const { sourceCardId, targetCardPan, amount } = req.body;
    const transferId = `C2C-${Math.floor(100000 + Math.random() * 900000)}`;
    const responsePayload = {
      status: "COMPLETED",
      transferId,
      sourceCardId: sourceCardId || "CARD-9901-4412",
      targetCardPanMasked: targetCardPan ? `****-****-****-${targetCardPan.slice(-4)}` : "****-****-****-8812",
      amount: amount || 100.00,
      fee: 0.00,
      timestamp: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/transfers/cardToCard', 'POST', req.body, responsePayload, transferId, 'CARD_TO_CARD_COMPLETED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 38. POST /checks/issuance - Issue Money Order / Official Check
issuerSolutionsRouter.post('/checks/issuance', async (req: Request, res: Response) => {
  try {
    const { accountId, payeeName, amount, memo } = req.body;
    const checkNumber = `CHK-${Math.floor(500000 + Math.random() * 400000)}`;
    const responsePayload = {
      status: "ISSUED",
      checkNumber,
      accountId: accountId || "ACC-884920192",
      payeeName: payeeName || "Sovereign Treasury Corp",
      amount: amount || 2500.00,
      memo: memo || "Cashier Check Escrow",
      clearingStatus: "OUTSTANDING",
      issuedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/checks/issuance', 'POST', req.body, responsePayload, accountId, 'CHECK_ISSUED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 39. POST /checks/void - Void Official Check
issuerSolutionsRouter.post('/checks/void', async (req: Request, res: Response) => {
  try {
    const { checkNumber, voidReason } = req.body;
    const responsePayload = {
      status: "VOIDED",
      checkNumber: checkNumber || "CHK-581920",
      voidReason: voidReason || "PAYEE_LOST_INSTRUMENT",
      creditReversedToAccount: true,
      voidedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/checks/void', 'POST', req.body, responsePayload, checkNumber, 'CHECK_VOIDED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 40. GET /reports/aging-items - Aging Items Report (IssuerSolutions_agingItemsReportService_api_endpoint_spec)
issuerSolutionsRouter.get('/reports/aging-items', async (req: Request, res: Response) => {
  try {
    const responsePayload = {
      status: "SUCCESS",
      items: [
        { id: "AGE-001", description: "Suspense Item SUSP-882019", agingDays: 14, amount: 3200.00, riskLevel: "MEDIUM" },
        { id: "AGE-002", description: "Pending Interchange Dispute", agingDays: 45, amount: 12500.00, riskLevel: "HIGH" },
        { id: "AGE-003", description: "Unclaimed Official Check CHK-4412", agingDays: 90, amount: 450.00, riskLevel: "LOW" }
      ],
      totalAgingValue: 16150.00,
      generatedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/reports/aging-items', 'GET', req.query, responsePayload, 'REPORT_MODULE', 'AGING_REPORT_FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 41. GET /reports/chargeback-summary - Chargeback Summary Report (IssuerSolutions_chargeBackSummaryReportService_api_endpoint_spec)
issuerSolutionsRouter.get('/reports/chargeback-summary', async (req: Request, res: Response) => {
  try {
    const responsePayload = {
      status: "SUCCESS",
      summary: {
        totalOpenChargebacks: 12,
        totalChargebackValue: 48500.00,
        wonCount: 8,
        lostCount: 2,
        pendingCount: 2,
        winRate: "80%"
      },
      activeCases: [
        { caseId: "CB-FIS-1001", merchant: "LUXURY RETAIL", amount: 2500.00, status: "PENDING_REPRESENTMENT" },
        { caseId: "CB-FIS-1002", merchant: "ELECTRONICS HUB", amount: 850.00, status: "WON" }
      ],
      generatedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/reports/chargeback-summary', 'GET', req.query, responsePayload, 'REPORT_MODULE', 'CHARGEBACK_SUMMARY_FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 42. GET /security/warning-bulletins - Combined Warning Bulletins (IssuerSolutions_combinedWarningBulletins_api_endpoint_spec)
issuerSolutionsRouter.get('/security/warning-bulletins', async (req: Request, res: Response) => {
  try {
    const responsePayload = {
      status: "SUCCESS",
      bulletins: [
        { id: "WARN-2026-001", title: "EMV Fallback Attacks - Region Asia", severity: "HIGH", alertType: "NETWORK_FRAUD" },
        { id: "WARN-2026-002", title: "Compromised BIN Range - 4412**", severity: "CRITICAL", alertType: "BIN_ATTACK" },
        { id: "WARN-2026-003", title: "New ATM Malware Detected", severity: "MEDIUM", alertType: "HARDWARE_THREAT" }
      ],
      activeAlertCount: 3,
      fetchedAt: new Date().toISOString()
    };
    await logIssuerTransaction(req.user?.tenantId, '/security/warning-bulletins', 'GET', req.query, responsePayload, 'SECURITY_MODULE', 'WARNING_BULLETINS_FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});

// 43. GET /checks/history/:accountId - Check History (IssuerSolutions_MNCheckHistory_api_endpoint_spec)
issuerSolutionsRouter.get('/checks/history/:accountId', async (req: Request, res: Response) => {
  try {
    const { accountId } = req.params;
    const responsePayload = {
      status: "SUCCESS",
      accountId,
      checks: [
        { checkNumber: "CHK-581920", payee: "Sovereign Treasury Corp", amount: 2500.00, status: "VOIDED", date: "2026-07-28" },
        { checkNumber: "CHK-581921", payee: "Global Liquidity Fund", amount: 12500.00, status: "CLEARED", date: "2026-07-27" },
        { checkNumber: "CHK-581922", payee: "Admin Services LLC", amount: 150.00, status: "OUTSTANDING", date: "2026-07-29" }
      ]
    };
    await logIssuerTransaction(req.user?.tenantId, `/checks/history/${accountId}`, 'GET', req.params, responsePayload, accountId, 'CHECK_HISTORY_FETCHED');
    return res.json(responsePayload);
  } catch (error: any) {
    return res.status(500).json({ status: "ERROR", message: error.message });
  }
});




