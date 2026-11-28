import { Router, Request, Response } from 'express';
import { getDb, collection, addDoc } from '../services/FirestoreService';
import { v4 as uuidv4 } from 'uuid';
import { fiservIntegrationHub } from '../services/FiservIntegrationHub';
import { authenticateToken } from '../middleware/auth';

export const fiservRouter = Router();

// Enforce authentication across all Fiserv integration and configuration endpoints
fiservRouter.use(authenticateToken);

// Track OAuth logs in memory for the UI dashboard
const oauthLogs: any[] = [];
function logFiservOauth(event: string, details: string, status: 'SUCCESS' | 'ERROR' | 'INFO' = 'INFO') {
  oauthLogs.unshift({
    id: uuidv4().substring(0, 8),
    timestamp: new Date().toISOString(),
    event,
    details,
    status
  });
  if (oauthLogs.length > 100) oauthLogs.pop();
}

// 0. GET /api/v1/fiserv/oauth/status - Fiserv Gateway Connection Status & Config
fiservRouter.get('/oauth/status', async (req: Request, res: Response) => {
  try {
    const product = req.query.product?.toString() || 'BANKING_HUB';
    const statusInfo = await fiservIntegrationHub.getProductStatus(product);
    // Reconstruct the token state for the frontend
    const isConfigured = fiservIntegrationHub.credentialManager.isConfigured(product);
    const tokenStateData = fiservIntegrationHub.oauthManager.getTokenState(product);

    res.json({
      success: true,
      config: {
        environment: statusInfo.environment.toLowerCase() === 'certification' ? 'sandbox' : 'production',
        isActive: isConfigured,
        clientId: fiservIntegrationHub.credentialManager.getConfig(product).clientId || '',
        clientSecret: fiservIntegrationHub.credentialManager.getConfig(product).clientSecret ? '********' : '',
        tokenUrl: fiservIntegrationHub.credentialManager.getConfig(product).tokenUrl || ''
      },
      tokenState: {
        status: tokenStateData.status,
        accessToken: tokenStateData.partialToken,
        expiresIn: tokenStateData.expiresIn,
        timeLeft: tokenStateData.timeLeft,
        issuedAt: tokenStateData.issuedAt,
        expiresAt: tokenStateData.expiresAt
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/v1/fiserv/oauth/logs
fiservRouter.get('/oauth/logs', async (req: Request, res: Response) => {
  res.json({ success: true, logs: oauthLogs });
});

// POST /api/v1/fiserv/oauth/configure
fiservRouter.post('/oauth/configure', async (req: Request, res: Response) => {
  try {
    const { product = 'BANKING_HUB', clientId, clientSecret, tokenUrl, environment, isActive } = req.body;
    
    // In a real system, we'd update process.env or Secret Manager.
    // Here we'll just update the instance for the session.
    const updates: any = {};
    if (clientId) updates.clientId = clientId;
    if (clientSecret && clientSecret !== '********') updates.clientSecret = clientSecret;
    if (tokenUrl) updates.tokenUrl = tokenUrl;
    if (environment === 'sandbox') updates.baseUrl = 'https://cert.api.fiservapps.com';
    else if (environment === 'production') updates.baseUrl = 'https://prod.api.fiservapps.com';
    
    fiservIntegrationHub.credentialManager.updateConfig(product, updates);

    logFiservOauth('CONFIG_UPDATED', `OAuth configuration updated for environment: ${environment}`, 'SUCCESS');
    
    res.json({ success: true });
  } catch (err: any) {
    logFiservOauth('CONFIG_ERROR', err.message, 'ERROR');
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/v1/fiserv/oauth/refresh
fiservRouter.post('/oauth/refresh', async (req: Request, res: Response) => {
  try {
    logFiservOauth('TOKEN_REQUESTED', 'Initiating manual OAuth2 Client Credentials flow', 'INFO');
    // Force refresh by expiring current token
    const product = req.body.product || 'BANKING_HUB';
    fiservIntegrationHub.oauthManager.forceExpireToken(product);
    await fiservIntegrationHub.oauthManager.getAccessToken(product);
    logFiservOauth('TOKEN_ACQUIRED', 'Successfully acquired new access token from Fiserv', 'SUCCESS');
    
    // Call status to return the new state
    const tokenStateData = fiservIntegrationHub.oauthManager.getTokenState(product);
    
    res.json({ 
      success: true,
      tokenState: {
        status: tokenStateData.status,
        accessToken: tokenStateData.partialToken,
        expiresIn: tokenStateData.expiresIn,
        timeLeft: tokenStateData.timeLeft,
        issuedAt: tokenStateData.issuedAt,
        expiresAt: tokenStateData.expiresAt
      }
    });
  } catch (err: any) {
    logFiservOauth('TOKEN_FAILED', err.message, 'ERROR');
    res.status(500).json({ success: false, error: err.message });
  }
});

// Robust mock structure for active discrepancies between Fiserv statement logs and the internal Treasury Ledger.
let activeDiscrepancies = [
  {
    id: 'DISC-701',
    type: 'MISSING_LEDGER_ENTRY',
    severity: 'HIGH',
    amount: 12500.00,
    currency: 'USD',
    title: 'Unrecorded Incoming Fiduciary Wire',
    description: 'Incoming wire credit processed on Fiserv Optis settlement log, but no matching transaction exists in the Treasury Ledger.',
    fiservRecord: {
      txnId: 'TXN-FSV-701',
      date: '2026-08-01',
      amount: 12500.00,
      type: 'CREDIT',
      description: 'Incoming Fiduciary Wire - Wells Fargo Ref #8812',
      merchantName: 'WELLS FARGO WIRE TRANSFER'
    },
    ledgerRecord: null,
    suggestedAdjustment: {
      debitAccount: '1010 - Corporate Treasury Clearing Reserve',
      creditAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
      amount: 12500.00,
      description: 'Fiserv Auto-Adjust: Recov wire credit Wells Fargo Ref #8812 (Fiserv TXN-FSV-701)'
    },
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
  },
  {
    id: 'DISC-702',
    type: 'AMOUNT_MISMATCH',
    severity: 'MEDIUM',
    amount: 500.00, // 24500 (Fiserv) - 24000 (Ledger)
    currency: 'USD',
    title: 'ACH Pre-Funding Amount Variance',
    description: 'Fiserv settlement card debit of $24,500.00 detected, but internal ledger entry JE-DEP-L8X94W3 is posted as $24,000.00.',
    fiservRecord: {
      txnId: 'TXN-FSV-702',
      date: '2026-08-02',
      amount: 24500.00,
      type: 'DEBIT',
      description: 'Tango Card Raas Pre-Funding - ACH Ref #3321',
      merchantName: 'TANGO CARD RAAS'
    },
    ledgerRecord: {
      id: 'JE-DEP-L8X94W3',
      date: '2026-08-02',
      amount: 24000.00,
      type: 'DEBIT',
      description: 'Automated live Tango account credit card pre-funding deposit ($24,000.00)'
    },
    suggestedAdjustment: {
      debitAccount: '1050 - Tango Pre-Funded Operating Account',
      creditAccount: '2100 - Corporate Credit Card Payable',
      amount: 500.00,
      description: 'Fiserv Auto-Adjust: Correction for pre-funding variance Ref #3321 (Fiserv TXN-FSV-702)'
    },
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 43200000).toISOString() // 12 hours ago
  },
  {
    id: 'DISC-703',
    type: 'MISSING_STATEMENT_RECORD',
    severity: 'LOW',
    amount: 2500.00,
    currency: 'USD',
    title: 'Uncleared Transit Disbursement',
    description: 'Walmart eGift Card payout of $2,500.00 is posted in internal ledger (JE-ZEND-VOUCH), but has not cleared the Fiserv ledger statement.',
    fiservRecord: null,
    ledgerRecord: {
      id: 'JE-ZEND-VOUCH',
      date: '2026-08-03',
      amount: 2500.00,
      type: 'DEBIT',
      description: 'Disbursed digital Walmart eGift Card ($2,500.00) to corporate pool'
    },
    suggestedAdjustment: {
      debitAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
      creditAccount: '1060 - Zendit Automated Clearing Settlement Wallet',
      amount: 2500.00,
      description: 'Fiserv Transit Resolution: Force clear transit disbursement JE-ZEND-VOUCH'
    },
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 32400000).toISOString() // 9 hours ago
  },
  {
    id: 'DISC-704',
    type: 'MISSING_LEDGER_ENTRY',
    severity: 'HIGH',
    amount: 8420.00,
    currency: 'USD',
    title: 'Unrecorded Network Token SaaS Fees',
    description: 'Fiserv monthly tokenization software charges debited directly from corporate reserve account but not registered in ledger bookkeeping.',
    fiservRecord: {
      txnId: 'TXN-FSV-704',
      date: '2026-08-04',
      amount: 8420.00,
      type: 'DEBIT',
      description: 'Monthly Fiserv Network Tokenization SaaS Fee',
      merchantName: 'FISERV CARAT SYSTEM CHARGES'
    },
    ledgerRecord: null,
    suggestedAdjustment: {
      debitAccount: '5500 - Software & Technology Expenses',
      creditAccount: '1010 - Corporate Treasury Clearing Reserve',
      amount: 8420.00,
      description: 'Fiserv Auto-Adjust: Recognize unrecorded tokenization SaaS fees (Fiserv TXN-FSV-704)'
    },
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 14400000).toISOString() // 4 hours ago
  },
  {
    id: 'DISC-705',
    type: 'STATUS_MISMATCH',
    severity: 'LOW',
    amount: 1250.00,
    currency: 'USD',
    title: 'Stablecoin Offramp Cleared/Pending Variance',
    description: 'Transaction cleared on Fiserv banking logs but remains in PENDING status in the internal Treasury Ledger.',
    fiservRecord: {
      txnId: 'TXN-FSV-705',
      date: '2026-08-05',
      amount: 1250.00,
      type: 'CREDIT',
      description: 'Cardholder Deposit - PyUSD stablecoin offramp',
      status: 'COMPLETED'
    },
    ledgerRecord: {
      id: 'JE-PYUSD-9921',
      date: '2026-08-05',
      amount: 1250.00,
      type: 'CREDIT',
      status: 'PENDING',
      description: 'Cardholder Deposit - PyUSD stablecoin offramp'
    },
    suggestedAdjustment: {
      debitAccount: '1010 - Corporate Treasury Clearing Reserve',
      creditAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
      amount: 0.00, // No amount adjustment needed, status update only
      description: 'Fiserv Auto-Adjust: Match cleared stablecoin deposit (Fiserv TXN-FSV-705)'
    },
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
  }
];

// Archived resolved discrepancies
const resolvedDiscrepanciesHistory: any[] = [];

// 1. GET /api/v1/fiserv/discrepancies - Fetch all discrepancies
fiservRouter.get('/discrepancies', async (req: Request, res: Response) => {
  try {
    const systemSummary = {
      totalDiscrepancyCount: activeDiscrepancies.filter(d => d.status === 'OPEN').length,
      highSeverityCount: activeDiscrepancies.filter(d => d.status === 'OPEN' && d.severity === 'HIGH').length,
      totalUnresolvedAmount: activeDiscrepancies
        .filter(d => d.status === 'OPEN')
        .reduce((sum, d) => sum + d.amount, 0),
      lastSyncTime: new Date().toISOString()
    };

    res.json({
      success: true,
      discrepancies: activeDiscrepancies,
      history: resolvedDiscrepanciesHistory,
      summary: systemSummary
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. POST /api/v1/fiserv/fix-discrepancy - One-click resolution
fiservRouter.post('/fix-discrepancy', async (req: Request, res: Response) => {
  try {
    const { discrepancyId, overrideAdjustment } = req.body;
    if (!discrepancyId) {
      return res.status(400).json({ success: false, error: 'discrepancyId is required' });
    }

    const discIndex = activeDiscrepancies.findIndex(d => d.id === discrepancyId);
    if (discIndex === -1) {
      return res.status(404).json({ success: false, error: `Discrepancy with ID ${discrepancyId} not found or already resolved.` });
    }

    const discrepancy = activeDiscrepancies[discIndex];
    const adjustment = overrideAdjustment || discrepancy.suggestedAdjustment;

    // Create the adjusting double-entry bookkeeping journal record
    const journalId = `JE-RECON-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const adjustingJournalRecord = {
      id: journalId,
      purchaseId: discrepancy.fiservRecord?.txnId || `ADJ-${uuidv4().substring(0, 8).toUpperCase()}`,
      provider: 'Fiserv Optis Reconciliation Engine',
      type: 'RECONCILIATION_ADJUSTMENT',
      status: 'POSTED',
      amount: adjustment.amount,
      currency: discrepancy.currency,
      debitAccount: adjustment.debitAccount,
      creditAccount: adjustment.creditAccount,
      description: adjustment.description || `Adjusting entry for discrepancy ${discrepancyId}`,
      imadOmadHash: `ADJ-HASH-${uuidv4().substring(0, 12).toUpperCase()}`,
      postedAt: timestamp,
      metadata: {
        discrepancyId: discrepancy.id,
        type: discrepancy.type,
        resolvedBy: 'Sovereign Automated Reconciliation Hub'
      }
    };

    // Attempt to write to Firestore general ledger
    const db = getDb();
    let dbStatus = 'STANDBY';
    if (db) {
      try {
        await addDoc(collection(db, 'ledger_entries'), adjustingJournalRecord);
        dbStatus = 'POSTED_TO_FIRESTORE';
      } catch (dbErr: any) {
        console.warn('[FIRESTORE_WRITE_DISCREP_WARN] Falling back to in-memory only:', dbErr.message);
        dbStatus = 'POSTED_TO_MEMORY_FALLBACK';
      }
    }

    // Update state to mark discrepancy resolved
    discrepancy.status = 'RESOLVED';
    const resolvedDiscrepancy = {
      ...discrepancy,
      resolvedAt: timestamp,
      reconciliationJournalId: journalId,
      dbStatus,
      appliedAdjustment: adjustment
    };

    // Move from active array to history logs
    activeDiscrepancies.splice(discIndex, 1);
    resolvedDiscrepanciesHistory.unshift(resolvedDiscrepancy);

    res.json({
      success: true,
      message: `Discrepancy ${discrepancyId} successfully resolved. Posted adjusting entry ${journalId}.`,
      journalEntry: adjustingJournalRecord,
      resolvedRecord: resolvedDiscrepancy
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. POST /api/v1/fiserv/reset - Reset discrepancies for review/sandbox demo
fiservRouter.post('/reset', async (req: Request, res: Response) => {
  try {
    // Repopulate active discrepancies
    activeDiscrepancies = [
      {
        id: 'DISC-701',
        type: 'MISSING_LEDGER_ENTRY',
        severity: 'HIGH',
        amount: 12500.00,
        currency: 'USD',
        title: 'Unrecorded Incoming Fiduciary Wire',
        description: 'Incoming wire credit processed on Fiserv Optis settlement log, but no matching transaction exists in the Treasury Ledger.',
        fiservRecord: {
          txnId: 'TXN-FSV-701',
          date: '2026-08-01',
          amount: 12500.00,
          type: 'CREDIT',
          description: 'Incoming Fiduciary Wire - Wells Fargo Ref #8812',
          merchantName: 'WELLS FARGO WIRE TRANSFER'
        },
        ledgerRecord: null,
        suggestedAdjustment: {
          debitAccount: '1010 - Corporate Treasury Clearing Reserve',
          creditAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
          amount: 12500.00,
          description: 'Fiserv Auto-Adjust: Recov wire credit Wells Fargo Ref #8812 (Fiserv TXN-FSV-701)'
        },
        status: 'OPEN',
        detectedAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'DISC-702',
        type: 'AMOUNT_MISMATCH',
        severity: 'MEDIUM',
        amount: 500.00,
        currency: 'USD',
        title: 'ACH Pre-Funding Amount Variance',
        description: 'Fiserv settlement card debit of $24,500.00 detected, but internal ledger entry JE-DEP-L8X94W3 is posted as $24,000.00.',
        fiservRecord: {
          txnId: 'TXN-FSV-702',
          date: '2026-08-02',
          amount: 24500.00,
          type: 'DEBIT',
          description: 'Tango Card Raas Pre-Funding - ACH Ref #3321',
          merchantName: 'TANGO CARD RAAS'
        },
        ledgerRecord: {
          id: 'JE-DEP-L8X94W3',
          date: '2026-08-02',
          amount: 24000.00,
          type: 'DEBIT',
          description: 'Automated live Tango account credit card pre-funding deposit ($24,000.00)'
        },
        suggestedAdjustment: {
          debitAccount: '1050 - Tango Pre-Funded Operating Account',
          creditAccount: '2100 - Corporate Credit Card Payable',
          amount: 500.00,
          description: 'Fiserv Auto-Adjust: Correction for pre-funding variance Ref #3321 (Fiserv TXN-FSV-702)'
        },
        status: 'OPEN',
        detectedAt: new Date(Date.now() - 43200000).toISOString()
      },
      {
        id: 'DISC-703',
        type: 'MISSING_STATEMENT_RECORD',
        severity: 'LOW',
        amount: 2500.00,
        currency: 'USD',
        title: 'Uncleared Transit Disbursement',
        description: 'Walmart eGift Card payout of $2,500.00 is posted in internal ledger (JE-ZEND-VOUCH), but has not cleared the Fiserv ledger statement.',
        fiservRecord: null,
        ledgerRecord: {
          id: 'JE-ZEND-VOUCH',
          date: '2026-08-03',
          amount: 2500.00,
          type: 'DEBIT',
          description: 'Disbursed digital Walmart eGift Card ($2,500.00) to corporate pool'
        },
        suggestedAdjustment: {
          debitAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
          creditAccount: '1060 - Zendit Automated Clearing Settlement Wallet',
          amount: 2500.00,
          description: 'Fiserv Transit Resolution: Force clear transit disbursement JE-ZEND-VOUCH'
        },
        status: 'OPEN',
        detectedAt: new Date(Date.now() - 32400000).toISOString()
      },
      {
        id: 'DISC-704',
        type: 'MISSING_LEDGER_ENTRY',
        severity: 'HIGH',
        amount: 8420.00,
        currency: 'USD',
        title: 'Unrecorded Network Token SaaS Fees',
        description: 'Fiserv monthly tokenization software charges debited directly from corporate reserve account but not registered in ledger bookkeeping.',
        fiservRecord: {
          txnId: 'TXN-FSV-704',
          date: '2026-08-04',
          amount: 8420.00,
          type: 'DEBIT',
          description: 'Monthly Fiserv Network Tokenization SaaS Fee',
          merchantName: 'FISERV CARAT SYSTEM CHARGES'
        },
        ledgerRecord: null,
        suggestedAdjustment: {
          debitAccount: '5500 - Software & Technology Expenses',
          creditAccount: '1010 - Corporate Treasury Clearing Reserve',
          amount: 8420.00,
          description: 'Fiserv Auto-Adjust: Recognize unrecorded tokenization SaaS fees (Fiserv TXN-FSV-704)'
        },
        status: 'OPEN',
        detectedAt: new Date(Date.now() - 14400000).toISOString()
      },
      {
        id: 'DISC-705',
        type: 'STATUS_MISMATCH',
        severity: 'LOW',
        amount: 1250.00,
        currency: 'USD',
        title: 'Stablecoin Offramp Cleared/Pending Variance',
        description: 'Transaction cleared on Fiserv banking logs but remains in PENDING status in the internal Treasury Ledger.',
        fiservRecord: {
          txnId: 'TXN-FSV-705',
          date: '2026-08-05',
          amount: 1250.00,
          type: 'CREDIT',
          description: 'Cardholder Deposit - PyUSD stablecoin offramp',
          status: 'COMPLETED'
        },
        ledgerRecord: {
          id: 'JE-PYUSD-9921',
          date: '2026-08-05',
          amount: 1250.00,
          type: 'CREDIT',
          status: 'PENDING',
          description: 'Cardholder Deposit - PyUSD stablecoin offramp'
        },
        suggestedAdjustment: {
          debitAccount: '1010 - Corporate Treasury Clearing Reserve',
          creditAccount: '2200 - Fiduciary Beneficiary Distribution Payable',
          amount: 0.00,
          description: 'Fiserv Auto-Adjust: Match cleared stablecoin deposit (Fiserv TXN-FSV-705)'
        },
        status: 'OPEN',
        detectedAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];

    resolvedDiscrepanciesHistory.length = 0;

    res.json({
      success: true,
      message: 'Fiserv discrepancy sandbox mock engine successfully re-initialized.',
      discrepancies: activeDiscrepancies
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});
