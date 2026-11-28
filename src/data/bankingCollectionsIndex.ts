export interface PostmanRequestItem {
  id: string;
  name: string;
  folder: string;
  collectionName: string;
  method: string;
  url: string;
  description?: string;
  headers: { key: string; value: string; disabled?: boolean }[];
  bodyMode?: string;
  bodyRaw?: string;
  sampleResponse?: {
    status: string;
    code: number;
    body: string;
  };
}

export interface CollectionSummary {
  id: string;
  name: string;
  version: string;
  provider: string;
  endpointCount: number;
  description: string;
  categories: string[];
  filePath: string;
}

export const BANKING_COLLECTIONS_CATALOG: CollectionSummary[] = [
  {
    id: 'col-signature-2026',
    name: 'Signature Banking Hub (R2026.2.3)',
    version: 'R2026.2.3',
    provider: 'Fiserv Signature Core',
    endpointCount: 142,
    description: 'High-availability core banking endpoints for DDA, SDA, CDA accounts, real-time ledger balance queries, and transaction postings.',
    categories: ['Account Services', 'Ledger Balances', 'Deposits', 'Memos', 'Transfers'],
    filePath: '/postman-collections/Signature_Banking_Hub_Trial_Postman_Collection_R2026.2.3.json'
  },
  {
    id: 'col-precision-2026',
    name: 'Precision Banking Hub (R2026.2.3)',
    version: 'R2026.2.3',
    provider: 'Fiserv Precision Platform',
    endpointCount: 118,
    description: 'Precision core processing API suite for real-time account management, Wire/ACH sweeps, loan servicing, and customer profiling.',
    categories: ['Account Management', 'Wire Sweeps', 'Loan Servicing', 'OAuth2 Security'],
    filePath: '/postman-collections/Precision_Banking_Hub_Trial_Postman_Collection_R2026.2.3.json'
  },
  {
    id: 'col-premier-2026',
    name: 'Premier Banking Hub (R2026.2.3)',
    version: 'R2026.2.3',
    provider: 'Fiserv Premier Core',
    endpointCount: 135,
    description: 'Premier enterprise core banking endpoints for commercial accounts, real-time payments, interest rate tiers, and regulatory reporting.',
    categories: ['Commercial Checking', 'Real-Time Payments', 'Interest Tiers', 'Compliance'],
    filePath: '/postman-collections/Premier_Banking_Hub_Trial_Postman_Collection_R2026.2.3.json'
  },
  {
    id: 'col-director-nautilus',
    name: 'Director-Nautilus Banking Hub',
    version: 'R2026.2.2',
    provider: 'Fiserv Director / Nautilus ECM',
    endpointCount: 86,
    description: 'Document management, optical storage archiving, check image retrieval, and enterprise content integration for banking operations.',
    categories: ['Document Management', 'Check Imaging', 'Statement Archive', 'ECM Search'],
    filePath: '/postman-collections/Director-Nautilus_Banking_Hub_Trail_Postman_Collection.json'
  },
  {
    id: 'col-identity-apim',
    name: 'Identity APIM Banking Hub',
    version: '1.0.0',
    provider: 'Fiserv APIM Identity Gateway',
    endpointCount: 42,
    description: 'Centralized OAuth2 token issuance, client credential validation, biometric step-up, and multi-tenant organization authorization.',
    categories: ['OAuth2 Auth', 'Client Credentials', 'Token Refresh', 'Tenant Context'],
    filePath: '/postman-collections/Identity_APIM_Banking_Hub_Trail_Postman_Collection.json'
  },
  {
    id: 'col-ddp-merchant',
    name: 'DDP Merchant Services',
    version: '1.0.0',
    provider: 'Digital Disbursement Platform',
    endpointCount: 38,
    description: 'Merchant onboarding, sub-merchant hierarchy management, settlement schedule configuration, and fee structures.',
    categories: ['Merchant Onboarding', 'Payout Rules', 'Fee Schedules', 'Settlement'],
    filePath: '/digital-disbursements/1.0.0/MerchantService/ddp-merchant-services.json'
  },
  {
    id: 'col-ddp-payout',
    name: 'DDP Payout & Payment Services',
    version: '1.0.0',
    provider: 'Digital Disbursement Platform',
    endpointCount: 64,
    description: 'Single and batch disbursements, instant push-to-card, ACH credit transfers, RTP processing, and payout status webhooks.',
    categories: ['Batch Payouts', 'Push-to-Card', 'ACH Direct', 'RTP Clearing'],
    filePath: '/digital-disbursements/1.0.0/PayoutService/ddp-payment-services.json'
  },
  {
    id: 'col-ddp-recipient',
    name: 'DDP Recipient Services',
    version: '1.0.0',
    provider: 'Digital Disbursement Platform',
    endpointCount: 29,
    description: 'Recipient enrollment, payment choice portal link generation, debit card tokenization, and KYC verification.',
    categories: ['Recipient Portal', 'Card Tokenization', 'KYC Verification', 'Preferences'],
    filePath: '/digital-disbursements/1.0.0/RecipientServices/ddp-recipient-services.json'
  },
  {
    id: 'col-ddp-transaction',
    name: 'DDP Transaction Services',
    version: '1.0.0',
    provider: 'Digital Disbursement Platform',
    endpointCount: 51,
    description: 'Real-time transaction status queries, ledger reconciliation, refund processing, dispute management, and audit logs.',
    categories: ['Transaction Search', 'Reconciliation', 'Refunds', 'Audit Logs'],
    filePath: '/digital-disbursements/1.0.0/TransactionService/ddp-transaction-services.json'
  },
  {
    id: 'col-ddp-visaplus',
    name: 'DDP Visa+ Payname Services',
    version: '1.0.0',
    provider: 'Visa+ Gateway',
    endpointCount: 22,
    description: 'Visa+ alias resolution, payname handle registration, cross-app P2P payment routing, and settlement confirmation.',
    categories: ['Visa+ Paynames', 'Alias Resolution', 'Interoperable P2P', 'Settlement'],
    filePath: '/digital-disbursements/1.0.0/VisaPlus/visa-plus.json'
  }
];

export const FEATURED_POSTMAN_REQUESTS: PostmanRequestItem[] = [
  {
    id: 'req-sig-dda-get',
    name: 'Get Account - DDA INET',
    folder: 'Account Service',
    collectionName: 'Signature Banking Hub (R2026.2.3)',
    method: 'POST',
    url: '{{HostName}}/acctservice/acctmgmt/accounts/secured',
    description: 'Retrieves comprehensive checking account record (DDA), including ledger balance, available balance, hold amounts, and account status.',
    headers: [
      { key: 'accept', value: 'application/json' },
      { key: 'EFXHeader', value: '{"OrganizationId":"{{OrgId}}","Context":{"Channel":"Internet"}}' },
      { key: 'Content-Type', value: 'application/json' },
      { key: 'Authorization', value: 'Bearer {{access_token_sig}}' }
    ],
    bodyMode: 'raw',
    bodyRaw: JSON.stringify({
      AcctSel: {
        AcctKeys: {
          AcctId: "19",
          AcctType: "DDA"
        }
      }
    }, null, 2),
    sampleResponse: {
      status: 'OK',
      code: 200,
      body: JSON.stringify({
        Status: { StatusCode: "0", StatusDesc: "Success", Severity: "Info", SvcProviderName: "Signature" },
        AcctRec: {
          AcctKeys: { AcctId: "19", AcctType: "DDA" },
          DepositAcctInfo: {
            AcctDtlStatus: "Active",
            Desc: "CLASSIC CHECKING",
            AcctBal: [
              { BalType: "Ledger", CurAmt: { Amt: 9770.11, CurCode: { CurCodeValue: "USD" } } },
              { BalType: "Avail", CurAmt: { Amt: 9770.11, CurCode: { CurCodeValue: "USD" } } }
            ]
          }
        }
      }, null, 2)
    }
  },
  {
    id: 'req-prec-token-get',
    name: 'AccessTokenReq (Precision)',
    folder: 'AccessTokenRequest',
    collectionName: 'Precision Banking Hub (R2026.2.3)',
    method: 'POST',
    url: '{{authToken_Hostname}}/oauth/v2/token',
    description: 'Issues OAuth2 bearer access token using client credentials grant for Precision core services.',
    headers: [
      { key: 'Content-Type', value: 'application/x-www-form-urlencoded' },
      { key: 'Authorization', value: 'Basic {{authToken_Base64Credentials}}' }
    ],
    bodyMode: 'urlencoded',
    bodyRaw: 'grant_type=client_credentials',
    sampleResponse: {
      status: 'OK',
      code: 200,
      body: JSON.stringify({
        access_token: "precision_eyJhbGciOiJSUzI1NiIsI...",
        token_type: "Bearer",
        expires_in: 3600,
        scope: "precision.core.read precision.core.write"
      }, null, 2)
    }
  },
  {
    id: 'req-ddp-payout-single',
    name: 'Initiate Single Direct Payout',
    folder: 'Payout Management',
    collectionName: 'DDP Payout & Payment Services',
    method: 'POST',
    url: 'https://api.digitaldisbursements.com/v1/payouts/direct',
    description: 'Submits a real-time single disbursement to a beneficiary via Push-to-Card or Instant ACH.',
    headers: [
      { key: 'Content-Type', value: 'application/json' },
      { key: 'X-DDP-Signature', value: 'sha256={{hmac_sig}}' }
    ],
    bodyMode: 'raw',
    bodyRaw: JSON.stringify({
      disbursementId: "DISB-2026-088192",
      merchantId: "MERCH-8801",
      amount: 15000.00,
      currency: "USD",
      payoutMethod: "PUSH_TO_CARD",
      recipient: {
        recipientId: "RCP-9901",
        name: "Sovereign Vault Recipient",
        cardToken: "tok_visa_41112233"
      }
    }, null, 2),
    sampleResponse: {
      status: 'ACCEPTED',
      code: 202,
      body: JSON.stringify({
        status: "SUCCESS",
        payoutId: "PYT-998811",
        clearingNetwork: "VISA_DIRECT",
        settlementTimestamp: "2026-08-01T04:15:00Z",
        transactionFee: 2.50
      }, null, 2)
    }
  }
];
