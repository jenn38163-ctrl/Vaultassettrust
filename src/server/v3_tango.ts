import { Router, Request, Response } from 'express';
import { TangoService } from '../services/TangoService';
import { getDb, collection, addDoc, getDocs, query, orderBy } from '../services/FirestoreService';
import { v4 as uuidv4 } from 'uuid';

export const tangoRouter = Router();

// 1. GET /api/tango/status - Health & configuration check
tangoRouter.get('/status', async (req: Request, res: Response) => {
  try {
    const isConfigured = TangoService.isLiveConfigured();
    const accountData = await TangoService.getAccounts();

    res.json({
      success: true,
      provider: 'Tango Card RaaS API',
      isLiveConfigured: isConfigured,
      mode: isConfigured ? 'LIVE_SANDBOX_OR_PROD' : 'SIMULATED_PRE_FUNDED',
      accounts: accountData.accounts,
      defaultAccount: accountData.accounts[0] || null,
      supportedFeatures: [
        'Live Account Balance Inquiry',
        'Catalog Brand Synchronization (UTID)',
        'Instant Digital Card Order Placement',
        'Automated Credit Card Pre-Funding Deposit',
        'Pro-Forma ACH/Wire Prepayment Invoicing'
      ]
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Tango status check failed' });
  }
});

// 2. GET /api/tango/accounts - Fetch active accounts
tangoRouter.get('/accounts', async (req: Request, res: Response) => {
  try {
    const result = await TangoService.getAccounts();
    res.json({
      success: true,
      isLive: result.isLive,
      accounts: result.accounts
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch Tango accounts' });
  }
});

// 3. GET /api/tango/catalog - Fetch Tango RaaS Catalog
tangoRouter.get('/catalog', async (req: Request, res: Response) => {
  try {
    const result = await TangoService.getCatalog();
    res.json({
      success: true,
      isLive: result.isLive,
      count: result.items.length,
      items: result.items
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch Tango catalog' });
  }
});

// 4. POST /api/tango/orders - Place digital gift card order
tangoRouter.post('/orders', async (req: Request, res: Response) => {
  try {
    const {
      utid = 'U112233',
      amount = 50,
      recipientEmail = 'jenn38163@gmail.com',
      recipientName = 'Jennifer Garcia',
      accountIdentifier,
      customerIdentifier,
      useCase = 'BENEFICIARY_PAYOUT', // 'BENEFICIARY_PAYOUT' | 'EMPLOYEE_BONUS' | 'OFFICE_PROCUREMENT'
      notes = 'Tango RaaS Order via Sovereign Trust OS'
    } = req.body;

    const names = recipientName.trim().split(' ');
    const firstName = names[0] || 'Beneficiary';
    const lastName = names.slice(1).join(' ') || 'Recipient';

    const orderResult = await TangoService.placeOrder({
      accountIdentifier,
      customerIdentifier,
      utid,
      amount: Number(amount),
      sendEmail: true,
      recipient: {
        email: recipientEmail,
        firstName,
        lastName
      },
      notes: `[${useCase}] ${notes}`
    });

    // Write Double-Entry Accounting Record
    const journalEntryId = `JE-TANGO-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const ledgerRecord = {
      id: journalEntryId,
      purchaseId: orderResult.referenceOrderID,
      provider: 'Tango Card RaaS',
      type: `TANGO_${useCase}`,
      status: orderResult.orderStatus === 'FAILED' ? 'REJECTED' : 'POSTED',
      amount: Number(amount),
      currency: 'USD',
      debitAccount: useCase === 'EMPLOYEE_BONUS' 
        ? '5100 - Employee Compensation & Incentives' 
        : useCase === 'OFFICE_PROCUREMENT' 
        ? '5200 - Office Operational Expenses' 
        : '2200 - Fiduciary Beneficiary Distribution Payable',
      creditAccount: '1050 - Tango Pre-Funded Operating Account',
      description: `Tango digital voucher order (${utid}) for ${recipientName} [${useCase}]`,
      imadOmadHash: `TANGO-IMAD-${uuidv4().substring(0, 8).toUpperCase()}`,
      postedAt: timestamp
    };

    const db = getDb();
    if (db) {
      try {
        await addDoc(collection(db, 'tango_orders'), {
          ...orderResult,
          utid,
          amount: Number(amount),
          recipientEmail,
          recipientName,
          useCase,
          journalEntryId,
          createdAt: timestamp
        });
        await addDoc(collection(db, 'ledger_entries'), ledgerRecord);
      } catch (err: any) {
        console.warn('[TANGO_FIRESTORE_WRITE_WARN]', err.message);
      }
    }

    res.status(orderResult.orderStatus === 'FAILED' ? 400 : 201).json({
      success: orderResult.orderStatus !== 'FAILED',
      message: orderResult.orderStatus === 'FAILED' 
        ? `Tango Order Failed: ${orderResult.error}` 
        : `Tango Digital Voucher Order Placed (${orderResult.referenceOrderID})`,
      order: orderResult,
      ledger: ledgerRecord,
      useCase
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Tango order placement failed' });
  }
});

// 5. POST /api/tango/funding/credit-card-deposit - Live automated instant pre-funding reload
tangoRouter.post('/funding/credit-card-deposit', async (req: Request, res: Response) => {
  try {
    const {
      amount = 500,
      creditCardToken = 'TANGO_CC_TOKEN_MASKED_9842',
      accountIdentifier,
      customerIdentifier
    } = req.body;

    const depositResult = await TangoService.depositCreditCard({
      accountIdentifier,
      customerIdentifier,
      creditCardToken,
      amount: Number(amount),
      clientIp: req.ip || '127.0.0.1'
    });

    const timestamp = new Date().toISOString();
    const journalEntryId = `JE-DEP-${Date.now().toString(36).toUpperCase()}`;

    const ledgerRecord = {
      id: journalEntryId,
      depositId: depositResult.depositId,
      provider: 'Tango Card RaaS',
      type: 'TANGO_PRE_FUNDING_RELOAD',
      status: depositResult.status === 'FAILED' ? 'REJECTED' : 'POSTED',
      amount: Number(amount),
      currency: 'USD',
      debitAccount: '1050 - Tango Pre-Funded Operating Account',
      creditAccount: '2100 - Corporate Credit Card Payable',
      description: `Automated live Tango account credit card pre-funding deposit ($${Number(amount).toFixed(2)})`,
      imadOmadHash: `CC-DEP-HASH-${uuidv4().substring(0, 8).toUpperCase()}`,
      postedAt: timestamp
    };

    const db = getDb();
    if (db) {
      try {
        await addDoc(collection(db, 'tango_deposits'), {
          ...depositResult,
          createdAt: timestamp,
          journalEntryId
        });
        await addDoc(collection(db, 'ledger_entries'), ledgerRecord);
      } catch (err: any) {
        console.warn('[TANGO_DEPOSIT_FIRESTORE_WARN]', err.message);
      }
    }

    res.json({
      success: depositResult.status !== 'FAILED',
      message: depositResult.message,
      deposit: depositResult,
      ledger: ledgerRecord
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Tango credit card deposit failed' });
  }
});

// 6. POST /api/tango/proforma-invoice - Create pro-forma deposit invoice record
tangoRouter.post('/proforma-invoice', async (req: Request, res: Response) => {
  try {
    const {
      amount = 5000,
      accountIdentifier = 'SovereignTrustAcc',
      customerIdentifier = 'SovereignTrustOS',
      autoSettleWithCreditCard = true
    } = req.body;

    const invoiceNumber = `TANGO-INV-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = new Date().toISOString();

    const invoiceRecord = {
      invoiceNumber,
      accountIdentifier,
      customerIdentifier,
      amount: Number(amount),
      currency: 'USD',
      status: autoSettleWithCreditCard ? 'SETTLED_VIA_INSTANT_CARD' : 'PENDING_ACH_WIRE',
      achInstructions: {
        bankName: 'Silicon Valley Bank / First Citizens Bank',
        routingNumber: '121141822',
        accountNumber: '9840129482',
        beneficiaryName: 'Tango Card Inc.',
        memo: `ACCOUNT_ID:${accountIdentifier}`
      },
      autoSettleWithCreditCard,
      createdAt: timestamp,
      settledAt: autoSettleWithCreditCard ? timestamp : null
    };

    let cardDepositResult = null;
    if (autoSettleWithCreditCard) {
      cardDepositResult = await TangoService.depositCreditCard({
        accountIdentifier,
        customerIdentifier,
        creditCardToken: 'TANGO_CC_TOKEN_MASKED_9842',
        amount: Number(amount),
        externalRefID: invoiceNumber
      });
    }

    const db = getDb();
    if (db) {
      try {
        await addDoc(collection(db, 'tango_invoices'), invoiceRecord);
      } catch (err: any) {
        console.warn('[TANGO_INVOICE_FIRESTORE_WARN]', err.message);
      }
    }

    res.status(201).json({
      success: true,
      message: autoSettleWithCreditCard
        ? `Pro-Forma Invoice ${invoiceNumber} created and instantly settled via live Tango Credit Card Deposit.`
        : `Pro-Forma Invoice ${invoiceNumber} created for ACH/Wire deposit to Tango.`,
      invoice: invoiceRecord,
      cardDepositResult
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Failed to create pro-forma invoice' });
  }
});

export function registerTangoRoutes(app: any) {
  app.use('/api/tango', tangoRouter);
  app.use('/tango', tangoRouter);
}
