import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw, 
  Search, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  Database,
  ArrowRightLeft,
  ShieldCheck,
  ShieldAlert,
  Info,
  HelpCircle,
  Activity,
  FileText,
  SlidersHorizontal,
  Terminal,
  ExternalLink,
  Coins,
  ArrowRight,
  Check,
  AlertCircle,
  Trash2,
  Send,
  Download,
  Layers,
  Sparkles,
  ChevronDown,
  HelpCircle as HelpIcon
} from 'lucide-react';

interface ReconciliationProps {
  addToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface LocalVaultRecord {
  trnId: string;
  merchantCustomerId: string;
  amount: number;
  currency: string;
  status: string;
  timestamp: string;
  lastChecked?: string;
  retryCount?: number;
}

import { posCloudSchemas } from '../data/posCloudSchemas';
import { networkTokenSchemas } from '../data/networkTokenSchemas';

export function Reconciliation({ addToast }: ReconciliationProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'reconcile' | 'certification' | 'guide'>('reconcile');
  
  // State
  const [loading, setLoading] = useState(false);
  const [fiservRecords, setFiservRecords] = useState<any[]>([]);
  const [vaultRecords, setVaultRecords] = useState<LocalVaultRecord[]>([]);
  
  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'MATCH' | 'DISCREPANCY' | 'INCONCLUSIVE'>('ALL');
  
  // Sandbox payment form
  const [payAmount, setPayAmount] = useState<string>('60.10');
  const [payCurrency, setPayCurrency] = useState<string>('USD');
  const [payCustId, setPayCustId] = useState<string>(`CUST-${Math.floor(1000 + Math.random() * 9000)}`);
  const [paySource, setPaySource] = useState<'DEBIT' | 'ACH' | 'RTP' | 'VISAPLUS' | 'ECHECK'>('DEBIT');
  const [isPaying, setIsPaying] = useState(false);

  // Active detail modal/panel
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);

  // Certification simulation state
  const [activeTestCase, setActiveTestCase] = useState<number | null>(null);
  const [tcAmount, setTcAmount] = useState<string>('113.05');
  const [tcLog, setTcLog] = useState<string[]>([]);
  const [tcProgress, setTcProgress] = useState<'IDLE' | 'SENDING' | 'TIMEOUT_RECEIVED' | 'RETRIES' | 'SUCCESS' | 'FAILED'>('IDLE');
  const [tcRetryIndex, setTcRetryIndex] = useState<number>(0);

  // Guide Tab Sub-States & Live HMAC Generator
  const [guideSubTab, setGuideSubTab] = useState<'connectivity' | 'schemas' | 'bulk' | 'encryption' | 'advanced' | 'webhooks' | 'faq' | 'poscloud' | 'networktokens' | 'alldata' | 'signature'>('connectivity');
  const [hmacKey, setHmacKey] = useState('YMgw8VSrYMG6WTIUnoUUGv7hF9Aqh3EO');
  const [hmacSecret, setHmacSecret] = useState('client_secret_placeholder_9928172');
  const [hmacTime, setHmacTime] = useState(() => Date.now().toString());
  const [hmacMethod, setHmacMethod] = useState<'GET' | 'POST' | 'PATCH'>('POST');
  const [hmacBody, setHmacBody] = useState(JSON.stringify({
    amount: { total: 60.1, currency: "USD" },
    merchantTransactionId: "txNum3114049042530031"
  }, null, 2));
  const [generatedHmac, setGeneratedHmac] = useState('');
  const [generatedRawSig, setGeneratedRawSig] = useState('');
  const [schemaSelector, setSchemaSelector] = useState<'1a' | '1b' | '1c' | '1d'>('1a');

  // Interactive Encryption Playground States
  const [encKeyType, setEncKeyType] = useState<'single' | 'multi'>('single');
  const [encFieldToEncrypt, setEncFieldToEncrypt] = useState<'debit' | 'ach' | 'coinbase'>('debit');
  const [encInputData, setEncInputData] = useState('4111222233334444');
  const [encFdCustomerId, setEncFdCustomerId] = useState('DLTESTConsumer87066');
  const [encTokenId, setEncTokenId] = useState('exisaiGb0GahRT7uzocKV7kuLmDx');
  const [encPublicKey, setEncPublicKey] = useState('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmshdChcfr8Xy9y7dzRUQoXbP4PfhnT1CU00mBFLo0Gc14mh6We+Np9GHFZJGRyaNjhYS6Ngckrf1N8dqw1YE2PHXkoOksTszFtOoHzGrsMZy03YQb/Sv/UJYCcSWDozDd1VSnTNH8A3+4l2bZaaGARBevi8jGIlaBGAi9IkABBIdG8UA4E4iafdZLkWZtmtsn0TUCJ2ZyaF/7cWTWN/vVmQYR5dz3owG+G5t9FFvqA2ng9rNZMJmE/fFNIbdR9kTe3mIxWaUzeXZbXrUB2GQDcMLmY6xRe5XXwHIDbzTsgp2bKhni72zbAE4KmkoKcFmKBerTZ4Dv0P4dpZ58T0iLQIDAQAB');
  const [encCiphertext, setEncCiphertext] = useState('');
  const [isEncrypting, setIsEncrypting] = useState(false);

  // Advanced feature state
  const [advancedSelector, setAdvancedSelector] = useState<'rtp' | 'a2a' | 'dfapull'>('rtp');
  const [rtpEwsResponse, setRtpEwsResponse] = useState<'PASS' | 'FAIL' | 'INCONCLUSIVE'>('PASS');
  const [rtpPayoutStatus, setRtpPayoutStatus] = useState<string>('Ready');
  const [a2aSenderFirst, setA2aSenderFirst] = useState('John');
  const [a2aSenderLast, setA2aSenderLast] = useState('Doe');
  const [a2aRecipFirst, setA2aRecipFirst] = useState('John');
  const [a2aRecipLast, setA2aRecipLast] = useState('Doe');
  const [a2aFundingSource, setA2aFundingSource] = useState<'TA Token' | 'Bank Account' | 'Card' | 'Wallet'>('TA Token');
  const [a2aPurpose, setA2aPurpose] = useState('SAVINGS');
  const [a2aPaymentType, setA2aPaymentType] = useState<'Crypto Cashout' | 'Fiat Transfer'>('Fiat Transfer');
  const [a2aStatus, setA2aStatus] = useState<string>('Idle');
  
  const [dfaPullMerchantType, setDfaPullMerchantType] = useState<'Good Funds' | 'NextDay'>('Good Funds');
  const [dfaPullBalance, setDfaPullBalance] = useState<number>(1200);
  const [dfaPullDayType, setDfaPullDayType] = useState<'weekday' | 'weekend' | 'holiday'>('weekday');

  // Webhook state
  const [webhookEventSelector, setWebhookEventSelector] = useState<string>('Payment Disbursed');
  const [webhookUrl, setWebhookUrl] = useState('https://merchant-api.com/payments/notification');
  const [webhookBody, setWebhookBody] = useState('');
  const [webhookDispatchLog, setWebhookDispatchLog] = useState<string[]>([]);
  const [isSendingWebhook, setIsSendingWebhook] = useState(false);

  // FAQ state
  const [faqSearch, setFaqSearch] = useState('');
  const [posApiTab, setPosApiTab] = useState<'login' | 'sale_local' | 'sale_card' | 'pre_auth' | 'pre_auth_comp' | 'installment' | 'refund' | 'void' | 'inquiry' | 'settlement'>('login');
  const [networkTokenTab, setNetworkTokenTab] = useState<'token_lifecycle' | 'token_detail' | 'push_notification' | 'provision_token_status' | 'get_card' | 'encryption_key' | 'cryptogram'>('token_lifecycle');
  const [posSessionToken, setPosSessionToken] = useState<string>('');
  const [faqActiveCategory, setFaqActiveCategory] = useState<string>('All');
  const [faqExpandedIndex, setFaqExpandedIndex] = useState<number | null>(null);
  const [allDataTab, setAllDataTab] = useState<'add_account_widget' | 'alert_resolution_widget' | 'instant_verification'>('add_account_widget');
  const [signatureTab, setSignatureTab] = useState<'ping' | 'verify_v1' | 'verify_v3' | 'outcome'>('ping');

  const allDataSchemas: Record<string, any> = {
    add_account_widget: {
      method: 'POST', endpoint: '/od/v1/idv/getIdentityVerification',
      request: { serviceType: "IDV", clientDetails: { homeId: "1020" }, profile: { userId: "user1" } },
      response: { index: 1, abuse_score: "12", abuse_score_action: "ALLOW", id_theft_score: "8" }
    },
    alert_resolution_widget: {
      method: 'POST', endpoint: '/od/v1/idv/getIdentityVerification',
      request: { serviceType: "IDV", clientDetails: { homeId: "1020" }, profile: { userId: "user1" } },
      response: { index: 1, abuse_score: "12", abuse_score_action: "ALLOW", id_theft_score: "8" }
    },
    instant_verification: {
      method: 'POST', endpoint: '/cashedgerws/verifynow/verify/v3',
      request: { VerifyNowAccountRequest: [{ requestId: "verify1" }] },
      response: { VerifyNowAccountResponse: [{ status: [{ statusCode: "VNASM000" }] }] }
    },
    ping: {
      method: 'POST', endpoint: '/cashedgerws/verifynow/ping',
      request: { AdminUserName: "admin", AdminPassword: "password", HomeId: "123" },
      response: { verifyNowPingResponse: [{ statusDesc: "Up and Running" }] }
    },
    verify_v1: {
      method: 'POST', endpoint: '/cashedgerws/verifynow/verify/v1',
      request: { VerifyNowRequest: [{ requestId: "verify1" }] },
      response: { VerifyNowResponse: [{ status: [{ statusCode: "VNASM115" }] }] }
    },
    verify_v3: {
      method: 'POST', endpoint: '/cashedgerws/verifynow/verify/v3',
      request: { VerifyNowAccountRequest: [{ requestId: "verify1" }] },
      response: { VerifyNowAccountResponse: [{ status: [{ statusCode: "VNASM000" }] }] }
    },
    outcome: {
      method: 'POST', endpoint: '/cashedgerws/verifynow/outcome/v1',
      request: { requestId: "verify1", Token: "VOL02##" },
      response: { VerifyNowStatusResponse: [{ status: [{ statusCode: "VNASM000" }] }] }
    }
  };

  // Interactive Live HMAC Signature Generation (standards-compliant SubtleCrypto)
  useEffect(() => {
    const updateHmac = async () => {
      try {
        let rawSignature = `${hmacKey}:${hmacTime}`;
        if (hmacMethod !== 'GET' && hmacBody) {
          try {
            // Normalize JSON formatting if possible
            const cleanedBody = JSON.stringify(JSON.parse(hmacBody));
            const msgBuffer = new TextEncoder().encode(cleanedBody);
            const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashB64 = btoa(hashArray.map(b => String.fromCharCode(b)).join(''));
            rawSignature = `${rawSignature}:${hashB64}`;
          } catch (e) {
            // Treat as raw text if not valid JSON
            const msgBuffer = new TextEncoder().encode(hmacBody);
            const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashB64 = btoa(hashArray.map(b => String.fromCharCode(b)).join(''));
            rawSignature = `${rawSignature}:${hashB64}`;
          }
        }
        setGeneratedRawSig(rawSignature);

        const encoder = new TextEncoder();
        const keyData = encoder.encode(hmacSecret);
        const messageData = encoder.encode(rawSignature);

        const hmacCryptoKey = await crypto.subtle.importKey(
          'raw',
          keyData,
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign']
        );

        const signatureBuffer = await crypto.subtle.sign('HMAC', hmacCryptoKey, messageData);
        const signatureArray = Array.from(new Uint8Array(signatureBuffer));
        const signatureB64 = btoa(signatureArray.map(b => String.fromCharCode(b)).join(''));
        
        setGeneratedHmac(signatureB64);
      } catch (err) {
        setGeneratedHmac('Error calculating signature');
      }
    };
    updateHmac();
  }, [hmacKey, hmacSecret, hmacTime, hmacMethod, hmacBody]);

  // Interactive Encryption Simulation
  const handleSimulateEncryption = () => {
    setIsEncrypting(true);
    setTimeout(() => {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
      let simulatedCipher = '';
      for (let i = 0; i < 172; i++) {
        simulatedCipher += letters.charAt(Math.floor(Math.random() * letters.length));
      }
      simulatedCipher += '==';
      setEncCiphertext(`ENC[${simulatedCipher}]`);
      setIsEncrypting(false);
      addToast(`Account details encrypted with RSA/NONE/PKCS1Padding!`, 'success');
    }, 600);
  };

  // Generate new dynamic single-use public key
  const handleGenerateSingleUseKey = () => {
    setIsEncrypting(true);
    setTimeout(() => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let rTokenId = 'exis';
      for (let i = 0; i < 24; i++) {
        rTokenId += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      let rKey = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAm';
      for (let i = 0; i < 300; i++) {
        rKey += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      rKey += 'IDAQAB';
      
      setEncTokenId(rTokenId);
      setEncPublicKey(rKey);
      setIsEncrypting(false);
      addToast(`Fresh 20-min Single Use public key & tokenId generated successfully!`, 'success');
    }, 500);
  };

  // Live Webhook payload sync effect
  useEffect(() => {
    let payload = {};
    if (webhookEventSelector === 'Payment Disbursed') {
      payload = {
        "merchantId": "526265330880",
        "transactionId": `TID-b7681959-${Math.floor(1000 + Math.random() * 9000)}-4bcc-a808-69ab501e01f0`,
        "created": Date.now(),
        "source": "DEBIT",
        "eventData": {
          "recipientId": "8a7f6589805f4b91018069d8ec6502aa",
          "merchantCustomerId": "TestConsumer1282277113",
          "merchantTransactionId": "2508b1-7490q-922181-2821-a1321412",
          "payments": {
            "paymentId": "d606bc37-b4c9-4b33-8e42-6767f65f8181",
            "amount": {
              "total": 10,
              "currency": "USD"
            },
            "fee": {
              "total": 0,
              "currency": "USD"
            },
            "paymentType": "Revenue Share",
            "paymentStatus": "DI"
          }
        },
        "transactionStatus": "TC"
      };
    } else if (webhookEventSelector === 'Disbursement Failed') {
      payload = {
        "merchantId": "526261603884",
        "transactionId": `TID-762c006e-${Math.floor(1000 + Math.random() * 9000)}-4c6b-9021-044ae0bb32a0`,
        "created": Date.now(),
        "source": "DEBIT",
        "eventData": {
          "recipientId": "8a7f89f57e427e94017e594406941e48",
          "merchantCustomerId": "FR01",
          "payments": {
            "paymentId": "9713df72-386e-4484-9d1f-cf7bf607a7c6",
            "amount": {
              "total": 12.00,
              "currency": "USD"
            },
            "fee": {
              "total": 0,
              "currency": "USD"
            },
            "paymentType": "Wages",
            "paymentStatus": "DD"
          }
        },
        "transactionStatus": "IP"
      };
    } else if (webhookEventSelector === 'Fraud Hold') {
      payload = {
        "merchantId": "526261603884",
        "transactionId": `TID-1c1ecb29-${Math.floor(1000 + Math.random() * 9000)}-402b-ac1b-4d4a455bc33f`,
        "created": Date.now(),
        "source": "DEBIT",
        "eventData": {
          "recipientId": "8a7f89f57e427e94017e594406941e48",
          "merchantCustomerId": "FR01",
          "payments": {
            "paymentId": "1acef796-8662-4c98-b787-82ebb4d1ddbe",
            "amount": {
              "total": 26.00,
              "currency": "USD"
            },
            "fee": {
              "total": 0,
              "currency": "USD"
            },
            "paymentType": "Wages",
            "paymentStatus": "DH"
          }
        },
        "transactionStatus": "TC"
      };
    } else {
      payload = {
        "merchantId": "526261603884",
        "event": webhookEventSelector,
        "timestamp": Date.now(),
        "status": "TRIGGERED"
      };
    }
    setWebhookBody(JSON.stringify(payload, null, 2));
  }, [webhookEventSelector]);

  // Dispatch mock webhook
  const handleDispatchMockWebhook = () => {
    setIsSendingWebhook(true);
    const newLog = `[${new Date().toLocaleTimeString()}] Posting to ${webhookUrl}...`;
    setWebhookDispatchLog(prev => [newLog, ...prev]);
    
    setTimeout(() => {
      const responseStatus = Math.random() > 0.1 ? 200 : 500;
      const logMsg = `[${new Date().toLocaleTimeString()}] Response received: HTTP ${responseStatus} ${responseStatus === 200 ? 'OK' : 'Internal Server Error'}. ${responseStatus === 200 ? 'Delivery Confirmed!' : 'Retrying in 60s...'}`;
      setWebhookDispatchLog(prev => [logMsg, ...prev]);
      setIsSendingWebhook(false);
      if (responseStatus === 200) {
        addToast('Webhook dispatched successfully!', 'success');
      } else {
        addToast('Webhook delivery failed. Retry scheduled.', 'error');
      }
    }, 1000);
  };

  // Load and match records
  const fetchRecords = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetch('/api/v1/fiserv/records');
      const data = await res.json();
      
      if (data.success) {
        // Filter payout & cancel records
        const payoutAndCancel = (data.records || []).filter((r: any) => 
          r.type === 'DDP_PAYOUT_INITIATE' || r.type === 'DDP_PAYOUT_CANCEL'
        );
        
        setFiservRecords(payoutAndCancel);
        
        // Sync local vault records from localStorage or initialize
        const stored = localStorage.getItem('fiserv_local_vault_records');
        let localVault: LocalVaultRecord[] = [];
        
        if (stored) {
          localVault = JSON.parse(stored);
        }

        // Align local vault records with any new Fiserv records
        let updatedVaultNeeded = false;
        payoutAndCancel.forEach((f: any) => {
          const exists = localVault.some(v => v.trnId === f.trnId);
          if (!exists) {
            // Check if amount is in the inconclusive range (113.01 - 113.99)
            const amt = f.requestPayload?.amount?.total || f.responsePayload?.totalTransactionAmount?.total || 60.10;
            const isInconclusiveAmount = amt >= 113.01 && amt <= 113.99;
            
            // Introduce a simulated local discrepancy/matching state
            const isMatch = Math.random() > 0.15; // 85% match rate initially
            const localStatus = isInconclusiveAmount 
              ? 'IP' // In Progress (Inconclusive)
              : (isMatch ? f.status : (f.status === 'PD' ? 'IP' : 'PD'));

            localVault.push({
              trnId: f.trnId,
              merchantCustomerId: f.acctId || 'unknown_cust',
              amount: amt,
              currency: f.requestPayload?.amount?.currency || 'USD',
              status: localStatus,
              timestamp: f.timestamp
            });
            updatedVaultNeeded = true;
          }
        });

        if (updatedVaultNeeded || !stored) {
          localStorage.setItem('fiserv_local_vault_records', JSON.stringify(localVault));
        }
        
        setVaultRecords(localVault);
        if (!silent) {
          addToast('Fiserv settlement records synced successfully', 'success');
        }
      } else {
        if (!silent) addToast('Failed to fetch Fiserv transactions', 'error');
      }
    } catch (err: any) {
      if (!silent) addToast(`Error syncing records: ${err.message}`, 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(true);
  }, []);

  // Post payment via sandbox
  const handleSandboxPaymentSubmit = async () => {
    try {
      setIsPaying(true);
      const url = '/api/v1/fiserv/ddp/payments';
      
      const parsedAmount = parseFloat(payAmount) || 10.00;
      const body: any = {
        amount: {
          total: parsedAmount,
          currency: payCurrency
        },
        merchantTransactionId: `TID-REC-${Math.floor(100000 + Math.random() * 900000)}`,
        recipient: [
          {
            recipientProfileInfo: {
              merchantCustomerId: payCustId,
              recipientType: "Consumer",
              firstName: "Recon",
              lastName: "Tester",
              emailAddress: {
                value: "recon.tester@fiserv.com"
              },
              address: {
                street: "100 Financial Way",
                city: "Irving",
                stateOrProvince: "TX",
                postalCode: "75039",
                country: "USA"
              }
            },
            payments: {
              paymentType: "Claims"
            },
            source: paySource
          }
        ]
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (res.ok) {
        addToast(`Real-time payout created with status: ${data.transactionStatus}`, 'success');
        
        // Immediately insert perfect match into vault records to demonstrate live updates
        const stored = localStorage.getItem('fiserv_local_vault_records');
        const localVault: LocalVaultRecord[] = stored ? JSON.parse(stored) : [];
        
        // If amount is in the inconclusive range, status is 'IP'
        const isInc = parsedAmount >= 113.01 && parsedAmount <= 113.99;
        const initStatus = isInc ? 'IP' : data.transactionStatus;

        localVault.unshift({
          trnId: data.transactionId || `TID-${Math.random().toString(36).substring(7)}`,
          merchantCustomerId: payCustId,
          amount: parsedAmount,
          currency: payCurrency,
          status: initStatus,
          timestamp: new Date().toISOString()
        });

        localStorage.setItem('fiserv_local_vault_records', JSON.stringify(localVault));
        await fetchRecords(true);
      } else {
        addToast(`Failed sandbox payment: ${data.error || 'Server Error'}`, 'error');
      }
    } catch (err: any) {
      addToast(`Error: ${err.message}`, 'error');
    } finally {
      setIsPaying(false);
    }
  };

  // Resolve a single discrepancy
  const handleResolveDiscrepancy = (trnId: string, correctStatus: string) => {
    const updated = vaultRecords.map(vr => {
      if (vr.trnId === trnId) {
        return { ...vr, status: correctStatus };
      }
      return vr;
    });
    setVaultRecords(updated);
    localStorage.setItem('fiserv_local_vault_records', JSON.stringify(updated));
    addToast(`Audit Resolved: Transaction ${trnId} status matched to Fiserv ${correctStatus}`, 'success');
  };

  // Resolve all discrepancies at once
  const handleResolveAllDiscrepancies = () => {
    const updated = vaultRecords.map(vr => {
      const f = fiservRecords.find(fr => fr.trnId === vr.trnId);
      if (f && f.status !== vr.status) {
        return { ...vr, status: f.status };
      }
      return vr;
    });
    setVaultRecords(updated);
    localStorage.setItem('fiserv_local_vault_records', JSON.stringify(updated));
    addToast('Audit perfection completed! All local statuses synced with Fiserv gateway records', 'success');
  };

  // Clean local storage & state records
  const handleResetRecords = () => {
    localStorage.removeItem('fiserv_local_vault_records');
    setVaultRecords([]);
    addToast('Cleared local vault records. Reloading fresh set from server ledger', 'info');
    fetchRecords();
  };

  // Export records to CSV format
  const handleExportReconciliationReport = () => {
    const headers = 'Transaction ID,Customer ID,Amount,Currency,Fiserv Status,Vault Status,Recon State,Timestamp\n';
    const rows = filteredList.map(item => {
      const isMatch = item.vaultRecord?.status === item.fiservRecord?.status;
      const reconState = isMatch ? 'Matched' : (item.fiservRecord?.status === 'IP' ? 'Inconclusive' : 'Discrepancy');
      return `"${item.trnId}","${item.merchantCustomerId}",${item.amount},"${item.currency}","${item.fiservStatus}","${item.vaultStatus}","${reconState}","${item.timestamp}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `Fiserv_Settlement_Reconciliation_Report_${new Date().toISOString().split('T')[0]}.csv`);
    a.click();
    addToast('Reconciliation CSV report generated successfully', 'success');
  };

  // Filter computation
  const unifiedRecords = fiservRecords.map(f => {
    const v = vaultRecords.find(vr => vr.trnId === f.trnId);
    const amt = f.requestPayload?.amount?.total || f.responsePayload?.totalTransactionAmount?.total || 0;
    const cur = f.requestPayload?.amount?.currency || f.responsePayload?.totalTransactionAmount?.currency || 'USD';
    
    return {
      trnId: f.trnId,
      merchantCustomerId: f.acctId || 'N/A',
      amount: amt,
      currency: cur,
      fiservStatus: f.status,
      vaultStatus: v ? v.status : 'MISSING',
      timestamp: f.timestamp,
      fiservRecord: f,
      vaultRecord: v
    };
  });

  const filteredList = unifiedRecords.filter(item => {
    // Search filter
    const matchesSearch = item.trnId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.merchantCustomerId.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter
    if (statusFilter === 'MATCH') {
      return matchesSearch && item.vaultStatus === item.fiservStatus;
    }
    if (statusFilter === 'DISCREPANCY') {
      return matchesSearch && item.vaultStatus !== item.fiservStatus && item.fiservStatus !== 'IP';
    }
    if (statusFilter === 'INCONCLUSIVE') {
      return matchesSearch && item.fiservStatus === 'IP';
    }
    
    return matchesSearch;
  });

  // KPI Calculations
  const totalVerified = unifiedRecords.length;
  const matchCount = unifiedRecords.filter(r => r.vaultStatus === r.fiservStatus).length;
  const discrepancyCount = unifiedRecords.filter(r => r.vaultStatus !== r.fiservStatus && r.fiservStatus !== 'IP').length;
  const inconclusiveCount = unifiedRecords.filter(r => r.fiservStatus === 'IP').length;
  
  const totalAmountReconciled = unifiedRecords.reduce((sum, r) => sum + r.amount, 0);

  // Run Certification Test Case
  const handleRunTestCase = async (tcId: number, name: string) => {
    setActiveTestCase(tcId);
    setTcProgress('SENDING');
    setTcRetryIndex(0);
    
    let currentLogs: string[] = [];
    const log = (msg: string) => {
      currentLogs = [...currentLogs, `[${new Date().toLocaleTimeString()}] ${msg}`];
      setTcLog(currentLogs);
    };

    log(`Initializing Certification Test Case ${tcId}: ${name}`);
    
    const parsedAmount = parseFloat(tcAmount) || 113.05;
    const mtid = `TID-TC-${tcId}-${Math.floor(100000 + Math.random() * 900000)}`;

    const makeRequest = async (isRetry: boolean, customAmount?: number) => {
      const amt = customAmount !== undefined ? customAmount : parsedAmount;
      if (!isRetry) log(`Mocking disbursement request of $${amt} USD...`);
      
      const body: any = {
        amount: { total: amt, currency: 'USD' },
        merchantTransactionId: mtid,
        testCaseId: tcId,
        recipient: [{
          recipientProfileInfo: { merchantCustomerId: "CUST-TC-999" },
          payments: { paymentType: "Claims" },
          source: "DEBIT"
        }]
      };

      try {
        const start = Date.now();
        const res = await fetch('/api/v1/fiserv/ddp/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        const elapsed = Date.now() - start;
        return { status: res.status, data, elapsed };
      } catch (err: any) {
        return { status: 500, error: err.message, elapsed: 0 };
      }
    };

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    // Initial Request
    log(`API POST /api/v1/fiserv/ddp/payments triggered.`);
    let response = await makeRequest(false);
    
    if (response.status >= 500) {
      log(`Gateway returns HTTP ${response.status} with error: ${response.data?.error || response.error}.`);
      setTcProgress('TIMEOUT_RECEIVED');
    } else if (response.data?.transactionStatus === 'IP') {
      log(`Amount is within inconclusive test range ($113.01 - $113.99).`);
      log(`Gateway returns HTTP ${response.status} with Transaction Status: "IP" (In Process).`);
      setTcProgress('TIMEOUT_RECEIVED');
    } else {
      log(`Gateway returns HTTP ${response.status} with Status: ${response.data?.transactionStatus}.`);
    }

    await delay(1500);

    log(`Initiating Inconclusive Response Procedures as a Direct Merchant.`);
    log(`Best Practice Triggered: Waiting 5 minutes before retrying or checking status...`);
    log(`(Simulation is fast-forwarding wait cycle)`);
    setTcProgress('RETRIES');
    
    let currentRetry = 1;
    const maxRetries = tcId === 4 ? 3 : 5; 

    const runRetryLoop = async () => {
      while (currentRetry <= maxRetries) {
        setTcRetryIndex(currentRetry);
        log(`Retry Attempt ${currentRetry} of ${maxRetries} using Idempotent Token...`);
        log(`Checking if MTID remains identical to prevent duplicate charge.`);
        
        await delay(1200);

        // Test Case 5 simulates changing the payload on retry
        const isMismatched = tcId === 5 && currentRetry === 2;
        if (isMismatched) {
           log(`[TC 5] INTENTIONAL MISMATCH: Changing amount to $50.00 while using same MTID.`);
        }
        
        response = await makeRequest(true, isMismatched ? 50.00 : undefined);

        if (response.status === 409) {
           log(`Gateway returns HTTP 409 Conflict: ${response.data?.error}`);
           log(`Duplicate MTID blocked perfectly. Certification Test Case ${tcId} passed!`);
           setTcProgress('SUCCESS');
           addToast(`Test Case ${tcId} Completed successfully!`, 'success');
           return;
        }

        if (response.status === 401) {
           log(`Gateway returns HTTP 401 Unauthorized: ${response.data?.error}`);
           log(`Authentication rejection verified. Certification Test Case ${tcId} passed!`);
           setTcProgress('SUCCESS');
           addToast(`Test Case ${tcId} Completed successfully!`, 'success');
           return;
        }

        if (response.status >= 500) {
           log(`Gateway returns HTTP ${response.status} with error: ${response.data?.error || response.error}.`);
        } else if (response.data?.transactionStatus === 'IP') {
           log(`Response remains Inconclusive ("IP"). Proceeding to next back-off delay.`);
           
           if (tcId === 3 && currentRetry === 2) {
             // In TC3, we send a PATCH CANCEL request after 2 IPs
             log(`Initiating manual PATCH cancel command to API...`);
             const txIdToCancel = response.data?.transactionId || mtid;
             try {
                const cancelRes = await fetch(`/api/v1/fiserv/ddp/payments/${txIdToCancel}/cancel`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ description: "Cancelled due to prolonged IP state" })
                });
                const cancelData = await cancelRes.json();
                
                log(`Gateway returns HTTP ${cancelRes.status} for cancellation.`);
                if (cancelData.transactionStatus === "TC") {
                  log(`Cancellation Confirmed! DDP returns "TC" (Cancelled).`);
                  log(`Certification Test Case ${tcId} passed!`);
                  setTcProgress('SUCCESS');
                  addToast(`Test Case ${tcId} Completed successfully!`, 'success');
                  handleResetRecords();
                  return;
                }
             } catch (err: any) {
                log(`Failed to cancel: ${err.message}`);
             }
           }
        } else {
           log(`Gateway resolves state. Conclusive Status: "${response.data?.transactionStatus}" returned.`);
           log(`Certification Test Case ${tcId} passed!`);
           setTcProgress('SUCCESS');
           addToast(`Test Case ${tcId} Completed successfully!`, 'success');
           
           // Update vault and reload
           handleResetRecords();
           return;
        }
        currentRetry++;
        await delay(1500);
      }

      // If loop finished and no conclusive state
      if (tcId === 2) {
        log(`Server failure persist. Safe retry limit of ${maxRetries} exceeded. Flagged for Operations review.`);
        log(`Certification Test Case ${tcId} terminated with safe status retention.`);
        setTcProgress('FAILED');
        addToast(`Test Case ${tcId} failed gracefully. Check logged logs.`, 'error');
      }
    };

    runRetryLoop();
  };

  return (
    <div className="bg-[#fafbfc] min-h-full pb-12 text-slate-800">
      
      {/* Header Panel */}
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-md">
          {/* Decorative geometric details */}
          <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-violet-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[10px] font-black uppercase rounded-full tracking-widest inline-flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
                V3 settlement engine
              </span>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight uppercase italic leading-none text-white font-display">
                Fiserv Reconciliation Hub
              </h1>
              <p className="text-xs text-slate-400 font-medium max-w-2xl leading-relaxed">
                Verify real-time disbursements and payouts logged on Fiserv with your local vault database. Enforce idempotency controls, manage settlement discrepancies, and execute automated sandbox certification scenarios.
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setActiveTab('reconcile')}
                className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                  activeTab === 'reconcile' 
                    ? 'bg-white text-slate-900' 
                    : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700'
                }`}
              >
                Reconcile Table
              </button>
              <button
                onClick={() => setActiveTab('certification')}
                className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                  activeTab === 'certification' 
                    ? 'bg-white text-slate-900' 
                    : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700'
                }`}
              >
                Cert Test cases
              </button>
              <button
                onClick={() => setActiveTab('guide')}
                className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                  activeTab === 'guide' 
                    ? 'bg-white text-slate-900' 
                    : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700'
                }`}
              >
                SLA Integration Guide
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: RECONCILE HUB */}
          {activeTab === 'reconcile' && (
            <motion.div
              key="reconcile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              
              {/* Quick Summary Widgets */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Total Settlements Verified */}
                <div className="bg-white border border-slate-200/80 rounded-[1.5rem] p-6 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Total Records</span>
                    <h4 className="text-2xl font-black text-slate-900 mt-1">{totalVerified}</h4>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">Synced with Firestore</span>
                  </div>
                </div>

                {/* Perfect Matches */}
                <div className="bg-white border border-slate-200/80 rounded-[1.5rem] p-6 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Matched Settlements</span>
                    <h4 className="text-2xl font-black text-slate-900 mt-1">
                      {matchCount} <span className="text-xs font-semibold text-emerald-500">({totalVerified > 0 ? Math.round((matchCount / totalVerified) * 100) : 0}%)</span>
                    </h4>
                    <span className="text-[10px] text-emerald-600 font-bold block">Perfect status parity</span>
                  </div>
                </div>

                {/* Active Discrepancies */}
                <div className="bg-white border border-slate-200/80 rounded-[1.5rem] p-6 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Discrepancies</span>
                    <h4 className="text-2xl font-black text-rose-600 mt-1">{discrepancyCount}</h4>
                    {discrepancyCount > 0 ? (
                      <button 
                        onClick={handleResolveAllDiscrepancies}
                        className="text-[9px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-wider block hover:underline mt-0.5"
                      >
                        Auto-resolve all
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-semibold block">Audit trails are flawless</span>
                    )}
                  </div>
                </div>

                {/* Reconciled Volume */}
                <div className="bg-white border border-slate-200/80 rounded-[1.5rem] p-6 shadow-sm flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                    <Coins className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Amount Reconciled</span>
                    <h4 className="text-2xl font-black text-slate-900 mt-1">
                      ${totalAmountReconciled.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">USD aggregate volume</span>
                  </div>
                </div>

              </div>

              {/* TWO COLUMN GRID: Live sandbox trigger & Ledger table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Side: Live Sandbox payout Trigger */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Payout Generator Card */}
                  <div className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Send className="w-4 h-4 text-indigo-500" />
                        Payout Sandbox
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Initiate a real disbursement to test dynamic reconciliation.
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Amount ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          placeholder="e.g. 60.10"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:border-indigo-500 focus:bg-white outline-none transition-all"
                        />
                        <p className="text-[8px] text-slate-400 mt-1 italic">
                          💡 Tip: Set amount to 113.01 - 113.99 to force inconclusive 'IP' status!
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Currency</label>
                          <input
                            type="text"
                            value={payCurrency}
                            onChange={(e) => setPayCurrency(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-center focus:border-indigo-500 focus:bg-white outline-none transition-all"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Source Network</label>
                          <select
                            value={paySource}
                            onChange={(e) => setPaySource(e.target.value as any)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:border-indigo-500 focus:bg-white outline-none transition-all"
                          >
                            <option value="DEBIT">Debit Card</option>
                            <option value="ACH">ACH (Standard)</option>
                            <option value="RTP">RTP (Realtime)</option>
                            <option value="VISAPLUS">Visa Plus (+Pay)</option>
                            <option value="ECHECK">Printable eCheck</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Customer reference</label>
                        <input
                          type="text"
                          value={payCustId}
                          onChange={(e) => setPayCustId(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:border-indigo-500 focus:bg-white outline-none transition-all"
                        />
                      </div>

                      <button
                        onClick={handleSandboxPaymentSubmit}
                        disabled={isPaying}
                        className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isPaying ? 'animate-spin' : ''}`} />
                        {isPaying ? 'Processing payout...' : 'Submit Sandbox Payout'}
                      </button>
                    </div>
                  </div>

                  {/* Operational Settings */}
                  <div className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-sm space-y-4">
                    <div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Database Operations</h4>
                      <p className="text-[10px] text-slate-500">Manage persistence data in the local browser store.</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => fetchRecords(false)}
                        disabled={loading}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                        Sync Server
                      </button>
                      <button
                        onClick={handleResetRecords}
                        className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        Reset Local
                      </button>
                    </div>
                  </div>

                </div>

                {/* Right Side: Ledger Table */}
                <div className="lg:col-span-8 space-y-4">
                  
                  {/* Ledger Header & Controls */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    
                    {/* Search Input */}
                    <div className="relative w-full md:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search Tx ID, Customer Ref..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      />
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
                      <button
                        onClick={() => setStatusFilter('ALL')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                          statusFilter === 'ALL' ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        All ({totalVerified})
                      </button>
                      <button
                        onClick={() => setStatusFilter('MATCH')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                          statusFilter === 'MATCH' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        Matched ({matchCount})
                      </button>
                      <button
                        onClick={() => setStatusFilter('DISCREPANCY')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                          statusFilter === 'DISCREPANCY' ? 'bg-rose-600 text-white shadow-sm' : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        Discrepancies ({discrepancyCount})
                      </button>
                      <button
                        onClick={() => setStatusFilter('INCONCLUSIVE')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                          statusFilter === 'INCONCLUSIVE' ? 'bg-amber-600 text-white shadow-sm' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        Inconclusive ({inconclusiveCount})
                      </button>
                    </div>

                    {/* Export */}
                    <button
                      onClick={handleExportReconciliationReport}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center justify-center shrink-0 border border-slate-200"
                      title="Export CSV report"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Main Table */}
                  <div className="bg-white border border-slate-200/80 rounded-[1.5rem] shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-black uppercase tracking-widest text-slate-500">
                            <th className="px-6 py-4">Transaction / Customer ID</th>
                            <th className="px-6 py-4 text-center">Fiserv Status</th>
                            <th className="px-6 py-4 text-center">Vault Status</th>
                            <th className="px-6 py-4 text-right">Settlement Amt</th>
                            <th className="px-6 py-4 text-center">Recon Health</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {filteredList.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                                <div className="flex flex-col items-center justify-center gap-3">
                                  <SlidersHorizontal className="w-8 h-8 text-slate-300" />
                                  <div>
                                    <p className="font-bold text-slate-700">No records match criteria</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Try changing filters or trigger a fresh sandbox payout.</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            filteredList.map((item, index) => {
                              const isMatch = item.vaultStatus === item.fiservStatus;
                              const isInc = item.fiservStatus === 'IP';
                              const correctStatus = item.fiservStatus;

                              return (
                                <tr key={item.trnId || index} className="hover:bg-slate-50/40 transition-colors">
                                  <td className="px-6 py-4 space-y-1">
                                    <div className="flex items-center gap-1.5 font-mono font-black text-slate-900 tracking-tight">
                                      {item.trnId}
                                    </div>
                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                      <span>Cust: <strong className="font-mono">{item.merchantCustomerId}</strong></span>
                                      <span>•</span>
                                      <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                  </td>
                                  
                                  <td className="px-6 py-4 text-center">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                      item.fiservStatus === 'PD' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                      item.fiservStatus === 'IP' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                      item.fiservStatus === 'TC_CANCELLED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                                      'bg-slate-100 text-slate-700'
                                    }`}>
                                      {item.fiservStatus}
                                    </span>
                                  </td>

                                  <td className="px-6 py-4 text-center">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                      item.vaultStatus === 'PD' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                      item.vaultStatus === 'IP' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                      item.vaultStatus === 'TC_CANCELLED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                                      item.vaultStatus === 'MISSING' ? 'bg-slate-100 text-slate-400 border border-slate-200 italic' :
                                      'bg-slate-100 text-slate-700'
                                    }`}>
                                      {item.vaultStatus}
                                    </span>
                                  </td>

                                  <td className="px-6 py-4 text-right font-mono font-bold text-slate-900">
                                    ${item.amount.toFixed(2)}
                                  </td>

                                  <td className="px-6 py-4">
                                    <div className="flex items-center justify-center">
                                      {isMatch ? (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-emerald-50/50 px-2.5 py-1 rounded-full">
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> MATCHED
                                        </span>
                                      ) : isInc ? (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-600 bg-amber-50/50 px-2.5 py-1 rounded-full animate-pulse">
                                          <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" /> INCONCLUSIVE
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-rose-600 bg-rose-50/50 px-2.5 py-1 rounded-full">
                                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" /> DISCREPANCY
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => setSelectedRecord(item)}
                                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold rounded-lg transition-all"
                                      >
                                        Payload
                                      </button>
                                      
                                      {!isMatch && !isInc && (
                                        <button
                                          onClick={() => handleResolveDiscrepancy(item.trnId, correctStatus)}
                                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all shadow-sm"
                                        >
                                          Resolve
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>

              {/* Record Detail Side Modal / Details Box */}
              {selectedRecord && (
                <div className="bg-white border border-slate-200 shadow-md rounded-[2rem] p-6 space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                    <div>
                      <h4 className="text-sm font-black text-slate-900 uppercase">Transaction Payload Audit Viewer</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{selectedRecord.trnId}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedRecord(null)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-600"
                    >
                      Close [x]
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">API Log Fields</span>
                      <div className="bg-slate-50 p-4 rounded-xl text-[11px] space-y-1 font-mono text-slate-600 border border-slate-100">
                        <p><strong>Path:</strong> {selectedRecord.fiservRecord?.path || '/ddp/payments'}</p>
                        <p><strong>Timestamp:</strong> {new Date(selectedRecord.timestamp).toISOString()}</p>
                        <p><strong>Fiserv Status:</strong> <span className="text-slate-900 font-bold">{selectedRecord.fiservStatus}</span></p>
                        <p><strong>Vault Status:</strong> <span className="text-slate-900 font-bold">{selectedRecord.vaultStatus}</span></p>
                        <p><strong>Local Parity check:</strong> {selectedRecord.vaultStatus === selectedRecord.fiservStatus ? 'PASS (Perfect Match)' : 'FAIL (Audit Error / Status Gap)'}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Raw Response Payload</span>
                      <pre className="bg-slate-950 text-indigo-400 p-4 rounded-xl text-[10px] font-mono overflow-auto max-h-48 select-all">
                        {JSON.stringify(selectedRecord.fiservRecord?.responsePayload || { message: 'No payload captured' }, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 11: ALLDATA */}
              {guideSubTab === 'alldata' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      AllData Next-Gen Widgets & Instant Verification
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Simulate the Add Account Widget, Alert Resolution Widget, and Instant Verification API (VerifyNow).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                    {/* API List */}
                    <div className="lg:col-span-3 space-y-2">
                      {[
                        { id: 'add_account_widget', name: 'Add Account Widget' },
                        { id: 'alert_resolution_widget', name: 'Alert Resolution Widget' },
                        { id: 'instant_verification', name: 'VerifyNow Instant Verification' }
                      ].map((api) => (
                        <button
                          key={api.id}
                          onClick={() => setAllDataTab(api.id as any)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                            allDataTab === api.id
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                          }`}
                        >
                          {api.name}
                        </button>
                      ))}
                    </div>

                    {/* API Playground */}
                    <div className="lg:col-span-9 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[600px]">
                      {/* Header */}
                      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded tracking-widest border border-emerald-500/20">
                              {allDataSchemas[allDataTab]?.method || 'POST'}
                            </span>
                            <span className="text-xs font-mono text-slate-300">
                              {allDataSchemas[allDataTab]?.endpoint || '/alldata'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToast(`${allDataTab.replace('_', ' ').toUpperCase()} Triggered`);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                          <Send size={14} /> Simulate Request
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        {/* Request Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Request Payload (JSON)</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-slate-300 font-mono">
                              {allDataSchemas[allDataTab]?.request ? JSON.stringify(allDataSchemas[allDataTab].request, null, 2) : '// No Request Body Required'}
                            </pre>
                          </div>
                        </div>

                        {/* Response Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mock Response</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-emerald-400/90 font-mono">
                              {JSON.stringify(allDataSchemas[allDataTab]?.response || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 12: SIGNATURE INTL */}
              {guideSubTab === 'signature' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      Signature International Service Domains
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Explore key features like Party Data Management, Current Account, Deposit & Savings, and Loan Origination.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                    {/* API List */}
                    <div className="lg:col-span-3 space-y-2">
                      {[
                        { id: 'ping', name: 'VerifyNow Ping' },
                        { id: 'verify_v1', name: 'VerifyNow V1' },
                        { id: 'verify_v3', name: 'VerifyNow V3' },
                        { id: 'outcome', name: 'VerifyNow Outcome' }
                      ].map((api) => (
                        <button
                          key={api.id}
                          onClick={() => setSignatureTab(api.id as any)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                            signatureTab === api.id
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                          }`}
                        >
                          {api.name}
                        </button>
                      ))}
                    </div>

                    {/* API Playground */}
                    <div className="lg:col-span-9 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[600px]">
                      {/* Header */}
                      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded tracking-widest border border-emerald-500/20">
                              {allDataSchemas[signatureTab]?.method || 'GET'}
                            </span>
                            <span className="text-xs font-mono text-slate-300">
                              {allDataSchemas[signatureTab]?.endpoint || '/signature/v1/domains'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToast(`${signatureTab.replace('_', ' ').toUpperCase()} Triggered`);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                          <Send size={14} /> Simulate Request
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        {/* Request Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Request Payload (JSON)</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-slate-300 font-mono">
                              {allDataSchemas[signatureTab]?.request ? JSON.stringify(allDataSchemas[signatureTab].request, null, 2) : '// No Request Body Required'}
                            </pre>
                          </div>
                        </div>

                        {/* Response Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mock Response</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-emerald-400/90 font-mono">
                              {JSON.stringify(allDataSchemas[signatureTab]?.response || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB 2: CERTIFICATION TEST CASES */}
          {activeTab === 'certification' && (
            <motion.div
              key="certification"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <div className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      Fiserv Sandbox Certification Console
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      As direct disbursement merchants, you must certify that your application handles timeouts and inconclusive responses perfectly.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Test Amount Range ($):</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={tcAmount} 
                      onChange={(e) => setTcAmount(e.target.value)}
                      className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-mono font-bold w-24 text-center focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-3 leading-relaxed max-w-4xl border-t border-slate-100 pt-3">
                  ⚠️ <strong>Rule Book:</strong> Payments with amounts between <code>113.01</code> and <code>113.99</code> trigger inconclusive states. You must wait 5 minutes, then run status check retries up to 5 times.
                </p>

                {/* Grid of the 6 standard Test Cases */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                  
                  {/* Test Case 1 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #1</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Timeout on Initial Post {"→"} Duplicate Success</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Merchant sends disbursement, but connection drops. Merchant waits 5 minutes, retries same MTID/Amount, and receives conclusive 200 "PD" status instantly.
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(1, "Initial Post Timeout / Safe Retry")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #1 Simulation
                    </button>
                  </div>

                  {/* Test Case 2 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #2</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Continuous Server Errors {"→"} Operational Handoff</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        API returns repeated HTTP 5XX. Merchant executes back-off status check retries up to 5 times. Status remains unresolved and hands off to ops queue.
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(2, "Continuous 5XX Server Handshake Failures")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #2 Simulation
                    </button>
                  </div>

                  {/* Test Case 3 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #3</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Disbursement IP {"→"} Interrupted Cancel State</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Payment status returned as In-Process "IP". Merchant issues manual PATCH cancel command within daily window, resolving settlement state.
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(3, "In-Process IP status to manual cancellation")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #3 Simulation
                    </button>
                  </div>

                  {/* Test Case 4 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #4</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Disbursement IP {"→"} Retry 503 {"→"} Final Success</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Initial IP response. First retry encounters 503 Service Unavailable. Second retry succeeds perfectly and returns "PD" (Disbursed).
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(4, "IP to 503 to Final Conclusive Success")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #4 Simulation
                    </button>
                  </div>

                  {/* Test Case 5 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #5</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Real-time Duplicate Block {"→"} Conflict</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Merchant sends same MTID but alters payment payload (e.g., amount mismatch). Idempotency engine returns HTTP 409 Conflict.
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(5, "Idempotent Parameter Mismatch Blocking")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #5 Simulation
                    </button>
                  </div>

                  {/* Test Case 6 */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded">Case #6</span>
                      <h4 className="text-xs font-black text-slate-900 uppercase mt-2">Security/Auth Expiry {"→"} Retry Failure</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        API key or Auth token expires during request window. DDP returns HTTP 401 Unauthorized block.
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunTestCase(6, "Authentication Expiry and Rejection")}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      Run Case #6 Simulation
                    </button>
                  </div>

                </div>

                {/* Interactive Simulator Screen / Terminal Logger */}
                {activeTestCase !== null && (
                  <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
                    <div className="flex justify-between items-center bg-slate-900 text-slate-200 p-4 rounded-t-2xl font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                        <span>TESTCASE-RUNNER // ACTIVE EXECUTOR</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400">Status: <strong className={`font-black ${
                          tcProgress === 'SUCCESS' ? 'text-emerald-400' :
                          tcProgress === 'FAILED' ? 'text-rose-400' :
                          'text-amber-400'
                        }`}>{tcProgress}</strong></span>
                        <button 
                          onClick={() => setActiveTestCase(null)}
                          className="text-slate-400 hover:text-white"
                        >
                          Reset
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-6 rounded-b-2xl border border-slate-800 font-mono text-[11px] text-indigo-300 space-y-2 max-h-64 overflow-y-auto custom-scrollbar select-all">
                      {tcLog.map((log, i) => (
                        <div key={i} className="leading-relaxed">
                          {log}
                        </div>
                      ))}
                      {tcProgress === 'RETRIES' && (
                        <div className="text-amber-400 animate-pulse flex items-center gap-2 mt-2">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Simulating back-off delay intervals... retry index {tcRetryIndex} in execution</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: SLA INTEGRATION & OFFICIAL DOCUMENTATION GUIDE */}
          {activeTab === 'guide' && (
            <motion.div
              key="guide"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Documentation Header */}
              <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm">
                <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-[9px] font-black uppercase rounded-full tracking-widest">Carat Digital Disbursements (DDP)</span>
                <h3 className="text-2xl font-black text-slate-900 uppercase mt-2 tracking-tight">Fiserv Developer Integration Hub</h3>
                <p className="text-xs text-slate-500 mt-2 max-w-3xl leading-relaxed">
                  Implement best practices for idempotency, verify payment schemas, generate HMAC authorization signatures in real-time, or execute bulk payout files via Commerce Control Center (CCC).
                </p>

                {/* Sub-tab navigation */}
                <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-slate-100">
                  <button
                    onClick={() => setGuideSubTab('connectivity')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'connectivity'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Connectivity & HMAC Signatures
                  </button>
                  <button
                    onClick={() => setGuideSubTab('schemas')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'schemas'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    API Payout Schemas
                  </button>
                  <button
                    onClick={() => setGuideSubTab('bulk')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'bulk'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Bulk CCC Payouts
                  </button>
                  <button
                    onClick={() => setGuideSubTab('encryption')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'encryption'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Tokenization & Encryption
                  </button>
                  <button
                    onClick={() => setGuideSubTab('advanced')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'advanced'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Advanced (RTP / A2A / DFA)
                  </button>
                  <button
                    onClick={() => setGuideSubTab('webhooks')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'webhooks'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Notifications & Webhooks
                  </button>
                  <button
                    onClick={() => setGuideSubTab('faq')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'faq'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Interactive FAQ
                  </button>
                  <button
                    onClick={() => setGuideSubTab('poscloud')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'poscloud'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    POS Cloud Integration
                  </button>
                  <button
                    onClick={() => setGuideSubTab('networktokens')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'networktokens'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    Network Tokens
                  </button>
                  <button
                    onClick={() => setGuideSubTab('alldata')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'alldata'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    AllData Widgets
                  </button>
                  <button
                    onClick={() => setGuideSubTab('signature')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                      guideSubTab === 'signature'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60'
                    }`}
                  >
                    SubtleCrypto HMAC
                  </button>
                </div>
              </div>

              {/* Sub-tab 1: CONNECTIVITY & HMAC */}
              {guideSubTab === 'connectivity' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Requirements */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div>
                        <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Establishing Connectivity</h4>
                        <p className="text-xs text-slate-500 mt-1">DDP API requests communicate over HTTPS and require custom headers.</p>
                      </div>

                      {/* Environments Table */}
                      <div className="border border-slate-100 rounded-2xl overflow-hidden text-[11px]">
                        <div className="bg-slate-50 border-b border-slate-100 px-4 py-2.5 font-bold text-slate-700 uppercase tracking-wider">
                          Official Gateway Endpoints
                        </div>
                        <div className="p-4 space-y-3 bg-white">
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="font-black text-slate-600">Integration (CAT)</span>
                            <code className="text-indigo-600 bg-indigo-50/50 px-2 py-0.5 rounded">https://int.api.firstdata.com/ddp</code>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-black text-slate-600">Production (PROD)</span>
                            <code className="text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded">https://prod.api.firstdata.com/ddp</code>
                          </div>
                        </div>
                      </div>

                      {/* HTTP Headers */}
                      <div className="space-y-3">
                        <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">Required HTTP Custom Headers</h5>
                        <div className="space-y-2">
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-start text-xs">
                            <div>
                              <code className="font-bold text-slate-900">Api-Key</code>
                              <p className="text-[10px] text-slate-500 mt-0.5">Merchant API key provided in CC portal.</p>
                            </div>
                            <span className="text-[9px] font-black text-red-500 bg-red-50 px-1.5 py-0.5 rounded uppercase">Required</span>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-start text-xs">
                            <div>
                              <code className="font-bold text-slate-900">Timestamp</code>
                              <p className="text-[10px] text-slate-500 mt-0.5">Epoch time in milliseconds (UTC timestamp).</p>
                            </div>
                            <span className="text-[9px] font-black text-red-500 bg-red-50 px-1.5 py-0.5 rounded uppercase">Required</span>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-start text-xs">
                            <div>
                              <code className="font-bold text-slate-900">Client-Request-Id</code>
                              <p className="text-[10px] text-slate-500 mt-0.5">Unique UUID generated by client for idempotency control.</p>
                            </div>
                            <span className="text-[9px] font-black text-red-500 bg-red-50 px-1.5 py-0.5 rounded uppercase">Required</span>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-start text-xs">
                            <div>
                              <code className="font-bold text-slate-900">Authorization</code>
                              <p className="text-[10px] text-slate-500 mt-0.5">Contains string <code className="text-indigo-600 bg-indigo-50 px-1 rounded">HMAC</code> followed by a space and the generated signature.</p>
                            </div>
                            <span className="text-[9px] font-black text-red-500 bg-red-50 px-1.5 py-0.5 rounded uppercase">Required</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Live HMAC Calculator */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-md font-black text-white uppercase tracking-tight">Interactive HMAC Playground</h4>
                          <p className="text-[11px] text-slate-400 mt-1">Calculates SHA-256 digests & HMAC signatures on the fly.</p>
                        </div>
                        <Terminal className="w-5 h-5 text-indigo-400" />
                      </div>

                      {/* Inputs */}
                      <div className="space-y-4 text-xs">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Api-Key (Client Key)</label>
                            <input
                              type="text"
                              value={hmacKey}
                              onChange={(e) => setHmacKey(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Client Secret</label>
                            <input
                              type="password"
                              value={hmacSecret}
                              onChange={(e) => setHmacSecret(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Method</label>
                            <select
                              value={hmacMethod}
                              onChange={(e) => setHmacMethod(e.target.value as any)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                            >
                              <option value="GET">GET</option>
                              <option value="POST">POST</option>
                              <option value="PATCH">PATCH</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Timestamp (Epoch ms)</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={hmacTime}
                                onChange={(e) => setHmacTime(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                              />
                              <button
                                onClick={() => setHmacTime(Date.now().toString())}
                                className="px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-indigo-400"
                                title="Update to Current Time"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {hmacMethod !== 'GET' && (
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Request Body (JSON format)</label>
                            <textarea
                              rows={4}
                              value={hmacBody}
                              onChange={(e) => setHmacBody(e.target.value)}
                              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono text-[10px]"
                            />
                          </div>
                        )}

                        {/* Calculated output */}
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-3 mt-4">
                          <div>
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Step 4 // Compiled Raw Signature</span>
                            <div className="text-[10px] font-mono text-indigo-300 mt-1 break-all bg-slate-900/50 p-2 rounded border border-slate-800">
                              {generatedRawSig || 'Calculating...'}
                            </div>
                          </div>

                          <div>
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Step 11 // Calculated HMAC Signature (Base64)</span>
                            <div className="text-[10.5px] font-mono text-emerald-400 mt-1 break-all bg-slate-900/50 p-2 rounded border border-slate-800 font-black">
                              {generatedHmac || 'Calculating...'}
                            </div>
                          </div>

                          <div>
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Authorization Header Preview</span>
                            <div className="text-[10.5px] font-mono text-slate-300 mt-1 break-all bg-slate-900/50 p-2 rounded border border-slate-800">
                              HMAC {generatedHmac}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 2: PAYOUT SCHEMAS */}
              {guideSubTab === 'schemas' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">API Request & Response Schemas</h4>
                    <p className="text-xs text-slate-500 mt-1">Select an integration option to view structural payloads required by the Digital Payout platform.</p>
                  </div>

                  {/* Schema Toggles */}
                  <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                    <button
                      onClick={() => setSchemaSelector('1a')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        schemaSelector === '1a' ? 'bg-indigo-50 text-indigo-700 font-black' : 'hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      Option 1a: Single Consumer Payout
                    </button>
                    <button
                      onClick={() => setSchemaSelector('1b')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        schemaSelector === '1b' ? 'bg-indigo-50 text-indigo-700 font-black' : 'hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      Option 1b: Single Company Payout
                    </button>
                    <button
                      onClick={() => setSchemaSelector('1c')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        schemaSelector === '1c' ? 'bg-indigo-50 text-indigo-700 font-black' : 'hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      Option 1c: Multi Consumer Payout
                    </button>
                    <button
                      onClick={() => setSchemaSelector('1d')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        schemaSelector === '1d' ? 'bg-indigo-50 text-indigo-700 font-black' : 'hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      Option 1d: Multi Company Payout
                    </button>
                  </div>

                  {/* Schema Content */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                    {/* Request Payload */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sample HTTP POST Request Body</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(JSON.stringify(payoutSchemas[schemaSelector].request, null, 2));
                            addToast('Request Schema copied!', 'success');
                          }}
                          className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
                        >
                          Copy Payload
                        </button>
                      </div>
                      <pre className="p-4 bg-slate-900 text-slate-100 rounded-2xl text-[10px] font-mono overflow-auto max-h-[400px] border border-slate-800">
                        {JSON.stringify(payoutSchemas[schemaSelector].request, null, 2)}
                      </pre>
                    </div>

                    {/* Response Payload */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sample HTTP Response Payload</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(JSON.stringify(payoutSchemas[schemaSelector].response, null, 2));
                            addToast('Response Schema copied!', 'success');
                          }}
                          className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
                        >
                          Copy Response
                        </button>
                      </div>
                      <pre className="p-4 bg-slate-950 text-indigo-400 rounded-2xl text-[10px] font-mono overflow-auto max-h-[400px] border border-slate-800">
                        {JSON.stringify(payoutSchemas[schemaSelector].response, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 3: CCC BULK PAYOUTS */}
              {guideSubTab === 'bulk' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: CCC Workflow */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div>
                        <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Commerce Control Center (CCC) Bulk Flow</h4>
                        <p className="text-xs text-slate-500 mt-1">CCC enables clients to initiate and manage a large volume of payments effortlessly via Comma Separated Values (.csv) uploads.</p>
                      </div>

                      <div className="p-4 bg-amber-50 border border-amber-200/60 rounded-2xl text-xs text-slate-700 space-y-1.5">
                        <div className="flex items-center gap-2 font-black text-amber-800">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>Important Bulk Specifications</span>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-[11px] pl-1 text-slate-600 leading-relaxed">
                          <li>Each bulk file can contain up to <strong>1,000 line items</strong>.</li>
                          <li>Each bulk template can only target a <strong>single Merchant ID (MID)</strong>. Files containing multiple MIDs will reject.</li>
                          <li>All Bulk templates are placed into a FIFO queue on arrival and processed sequentially.</li>
                        </ul>
                      </div>

                      <div className="space-y-4">
                        <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">Step-by-Step Submission Guide</h5>
                        <div className="relative pl-6 border-l-2 border-slate-100 space-y-6 text-xs text-slate-600">
                          <div className="relative">
                            <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">1</div>
                            <h6 className="font-bold text-slate-900">Access CCC Link</h6>
                            <p className="text-[11px] text-slate-500 mt-0.5">Open CAT URL: <code className="text-indigo-600">https://cat-cl.businesstrack.com/ccc/</code></p>
                          </div>

                          <div className="relative">
                            <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">2</div>
                            <h6 className="font-bold text-slate-900">Sign In and MFA Challenge</h6>
                            <p className="text-[11px] text-slate-500 mt-0.5">Enter Business Track credentials, then enter the security code emailed to your registered address.</p>
                          </div>

                          <div className="relative">
                            <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">3</div>
                            <h6 className="font-bold text-slate-900">Navigate to Disbursements</h6>
                            <p className="text-[11px] text-slate-500 mt-0.5">Select <span className="font-black text-slate-700">"Payment then Disbursements"</span> from the left Action Bar to bring up the overview panel.</p>
                          </div>

                          <div className="relative">
                            <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">4</div>
                            <h6 className="font-bold text-slate-900">Select Merchant Profile (MID)</h6>
                            <p className="text-[11px] text-slate-500 mt-0.5">Choose the corresponding MID from the dropdown to start the pay and create workflow.</p>
                          </div>

                          <div className="relative">
                            <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center text-[9px] font-black">5</div>
                            <h6 className="font-bold text-slate-900">Configure Bulk CSV Upload</h6>
                            <p className="text-[11px] text-slate-500 mt-0.5">Toggle from single payout to <span className="font-black text-slate-700">"Multiple"</span>. Select your CSV, verify fields, and click <span className="font-black text-slate-700">"Confirm & Process"</span>.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: CSV Builder & Actions */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Permitted Actions */}
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-4">
                      <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Bulk Action Schema</h4>
                      <p className="text-xs text-slate-500">The dropdown list of valid actions inside the CSV structure includes:</p>

                      <div className="space-y-2 text-xs">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <code className="font-black text-slate-800">Pay&Create</code>
                          <p className="text-[10px] text-slate-500 mt-0.5">Creates a recipient profile and dispatches payment in one cohesive step.</p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <code className="font-black text-slate-800">Initiate Payment</code>
                          <p className="text-[10px] text-slate-500 mt-0.5">Launches a new payout request targeting an existing system recipient.</p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <code className="font-black text-slate-800">Cancel Payment</code>
                          <p className="text-[10px] text-slate-500 mt-0.5">Cancels a pending transaction ledger line prior to execution.</p>
                        </div>
                      </div>
                    </div>

                    {/* CSV Template Download preview */}
                    <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">CSV Bulk Headers & Values</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText("Action,MID,Amount,Currency,MerchantCustomerId,FirstName,LastName,EmailAddress,Street,City,State,PostalCode,Country,PaymentType,MerchantTransactionId\nPay&Create,MID77103,60.10,USD,CUST-991,Tester,Testing,testeremail@fiserv.com,1255 Corporate Dr,Irving,CA,91608,USA,Claims,txNum311404");
                            addToast('Sample CSV template copied to clipboard!', 'success');
                          }}
                          className="text-[10px] text-indigo-400 font-bold hover:underline"
                        >
                          Copy CSV
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">Comma-separated structure ready for upload to CCC portal:</p>
                      <pre className="p-3 bg-slate-950 text-slate-200 rounded-xl text-[9px] font-mono overflow-x-auto leading-relaxed border border-slate-800">
                        Action,MID,Amount,Currency,MerchantCustomerId,FirstName,LastName,EmailAddress,Street,City,State,PostalCode,Country,PaymentType,MerchantTransactionId{"\n"}
                        Pay&Create,MID77103,60.10,USD,CUST-991,Tester,Testing,testeremail@fiserv.com,1255 Corporate Dr,Irving,CA,91608,USA,Claims,txNum311404{"\n"}
                        Initiate Payment,MID77103,120.00,USD,CUST-992,Chris,Coder,coder@fiserv.com,100 Infinite Loop,Silicon,CA,94025,USA,Claims,txNum311405
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 4: TOKENIZATION & ENCRYPTION */}
              {guideSubTab === 'encryption' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Parameter Configuration */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div>
                        <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">RSA Account Encryption Playground</h4>
                        <p className="text-xs text-slate-500 mt-1">Simulate RSA/NONE/PKCS1Padding Voltage format encryption for PCI data prior to dispatching payments.</p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Key Categorization</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                setEncKeyType('single');
                                setEncPublicKey('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmshdChcfr8Xy9y7dzRUQoXbP4PfhnT1CU00mBFLo0Gc14mh6We+Np9GHFZJGRyaNjhYS6Ngckrf1N8dqw1YE2PHXkoOksTszFtOoHzGrsMZy03YQb/Sv/UJYCcSWDozDd1VSnTNH8A3+4l2bZaaGARBevi8jGIlaBGAi9IkABBIdG8UA4E4iafdZLkWZtmtsn0TUCJ2ZyaF/7cWTWN/vVmQYR5dz3owG+G5t9FFvqA2ng9rNZMJmE/fFNIbdR9kTe3mIxWaUzeXZbXrUB2GQDcMLmY6xRe5XXwHIDbzTsgp2bKhni72zbAE4KmkoKcFmKBerTZ4Dv0P4dpZ58T0iLQIDAQAB');
                              }}
                              className={`py-2 text-[11px] font-bold rounded-xl transition-all border ${
                                encKeyType === 'single'
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-black'
                                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              Single Use (Generates on-demand)
                            </button>
                            <button
                              onClick={() => {
                                setEncKeyType('multi');
                                setEncPublicKey('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAonboardingkeyprovidedbymerechantonboardingenviroment...');
                              }}
                              className={`py-2 text-[11px] font-bold rounded-xl transition-all border ${
                                encKeyType === 'multi'
                                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-black'
                                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              Multi Use (Onboarding key)
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Account Type</label>
                            <select
                              value={encFieldToEncrypt}
                              onChange={(e) => {
                                const val = e.target.value as any;
                                setEncFieldToEncrypt(val);
                                if (val === 'debit') setEncInputData('4111222233334444');
                                else if (val === 'ach') setEncInputData('122000248-10022931102');
                                else setEncInputData('coinbase-wallet-address-or-email');
                              }}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium"
                            >
                              <option value="debit">Debit (Card Number)</option>
                              <option value="ach">ACH (Account Number)</option>
                              <option value="coinbase">Coinbase Address</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">fdCustomerId</label>
                            <input
                              type="text"
                              value={encFdCustomerId}
                              onChange={(e) => setEncFdCustomerId(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">PCI Input data to encrypt</label>
                          <input
                            type="text"
                            value={encInputData}
                            onChange={(e) => setEncInputData(e.target.value)}
                            placeholder="Data to encrypt"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-mono text-xs font-bold"
                          />
                          <span className="text-[9px] text-slate-400 mt-1 block italic">
                            {encFieldToEncrypt === 'debit' && 'Card Number, Exp Month and Year must be encrypted.'}
                            {encFieldToEncrypt === 'ach' && 'Only Bank Routing / Account number is required.'}
                            {encFieldToEncrypt === 'coinbase' && 'Coinbase Account Identification string.'}
                          </span>
                        </div>

                        {encKeyType === 'single' && (
                          <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[10.5px] text-indigo-800 space-y-1.5">
                            <div className="flex justify-between items-center font-bold">
                              <span>Token Details (expires in 20 mins)</span>
                              <button
                                onClick={handleGenerateSingleUseKey}
                                className="text-[9px] px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded uppercase"
                              >
                                Request Fresh Key
                              </button>
                            </div>
                            <div className="font-mono text-[9.5px] space-y-0.5">
                              <div><strong className="text-slate-500">tokenId:</strong> {encTokenId}</div>
                              <div><strong className="text-slate-500">algorithm:</strong> RSA/NONE/PKCS1Padding</div>
                              <div><strong className="text-slate-500">status:</strong> ACTIVE</div>
                            </div>
                          </div>
                        )}

                        <button
                          onClick={handleSimulateEncryption}
                          disabled={isEncrypting}
                          className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isEncrypting ? 'animate-spin' : ''}`} />
                          {isEncrypting ? 'Encrypting with public key...' : 'Encrypt Account Data'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Encrypted Output & Official Code Snip */}
                  <div className="lg:col-span-6 space-y-6">
                    {/* Encrypted payload display */}
                    <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div className="flex justify-between items-center">
                        <h4 className="text-md font-black text-white uppercase tracking-tight">Encryption Output</h4>
                        <Terminal className="w-5 h-5 text-indigo-400" />
                      </div>

                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Active Public Key (Base64)</span>
                          <textarea
                            rows={3}
                            readOnly
                            value={encPublicKey}
                            className="w-full bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-[9px] font-mono text-slate-300 outline-none resize-none mt-1.5 leading-relaxed"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Encrypted ciphertext wrapped in ENC[ ]</span>
                            {encCiphertext && (
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(encCiphertext);
                                  addToast('Copied encrypted payload!', 'success');
                                }}
                                className="text-[10px] text-indigo-400 font-bold hover:underline"
                              >
                                Copy Payload
                              </button>
                            )}
                          </div>
                          <div className="w-full bg-slate-950 border border-slate-800/80 rounded-xl p-3 min-h-[80px] text-[10px] font-mono text-emerald-400 font-bold select-all break-all whitespace-pre-wrap mt-1.5 flex items-center justify-center">
                            {encCiphertext ? encCiphertext : <span className="text-slate-500 italic">Click "Encrypt Account Data" to generate payload</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Official Java Implementation Code */}
                    <div className="bg-slate-950 text-slate-300 border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Official Java RSA Cipher Loader</span>
                        <code className="text-[9px] text-slate-500">RSA/NONE/PKCS1Padding</code>
                      </div>
                      <pre className="p-3 bg-slate-900 rounded-xl text-[9px] font-mono text-indigo-300 overflow-x-auto leading-relaxed border border-slate-800/50">
{`/* 1. Load public key from base64EncodedPublicKey */
KeyFactory keyFactory = KeyFactory.getInstance("RSA");
X509EncodedKeySpec keySpec = new X509EncodedKeySpec(Base64.getDecoder()
  .decode(base64EncodedPublicKey.getBytes(StandardCharsets.UTF_8)));
PublicKey publicKey = keyFactory.generatePublic(keySpec);
        
/* 2. Initialize RSA PKCS1Padding Cipher */
Cipher encryptCipher = Cipher.getInstance("RSA");
encryptCipher.init(Cipher.ENCRYPT_MODE, publicKey);
byte[] cipherTextBytes = encryptCipher.doFinal(dataAsPlainText.getBytes());
String encryptedData = Base64.getEncoder().encodeToString(cipherTextBytes);`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 5: ADVANCED PAYOUT FEATURES */}
              {guideSubTab === 'advanced' && (
                <div className="space-y-8">
                  {/* Internal Sub Selector */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex gap-3">
                    <button
                      onClick={() => setAdvancedSelector('rtp')}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                        advancedSelector === 'rtp'
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Real Time Payments (RTP)
                    </button>
                    <button
                      onClick={() => setAdvancedSelector('a2a')}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                        advancedSelector === 'a2a'
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Account-to-Account (A2A) & Cashout
                    </button>
                    <button
                      onClick={() => setAdvancedSelector('dfapull')}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                        advancedSelector === 'dfapull'
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      DFA Funding Pull
                    </button>
                  </div>

                  {/* Section 1: Real-Time Payments */}
                  {advancedSelector === 'rtp' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                          <div>
                            <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase">Instant Transfers</span>
                            <h4 className="text-md font-black text-slate-900 uppercase tracking-tight mt-3">Real-Time Payout Validation (RTP)</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              DDP allows direct instant settlement to bank accounts. Credit validation is run via Early Warning System (EWS) to verify account ownership, status, and fraud risk.
                            </p>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Simulated Early Warning System (EWS) Response</label>
                              <div className="grid grid-cols-3 gap-2 text-xs">
                                <button
                                  onClick={() => setRtpEwsResponse('PASS')}
                                  className={`p-3 border rounded-xl font-bold flex flex-col items-center gap-1.5 transition-all ${
                                    rtpEwsResponse === 'PASS'
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                  <span className="font-black">PASS</span>
                                  <span className="text-[9px] text-emerald-600 font-semibold uppercase">Proceed Payout</span>
                                </button>

                                <button
                                  onClick={() => setRtpEwsResponse('FAIL')}
                                  className={`p-3 border rounded-xl font-bold flex flex-col items-center gap-1.5 transition-all ${
                                    rtpEwsResponse === 'FAIL'
                                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <AlertTriangle className="w-5 h-5 text-rose-500" />
                                  <span className="font-black">FAIL</span>
                                  <span className="text-[9px] text-rose-600 font-semibold uppercase">Prevent Payout</span>
                                </button>

                                <button
                                  onClick={() => setRtpEwsResponse('INCONCLUSIVE')}
                                  className={`p-3 border rounded-xl font-bold flex flex-col items-center gap-1.5 transition-all ${
                                    rtpEwsResponse === 'INCONCLUSIVE'
                                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <Clock className="w-5 h-5 text-amber-500" />
                                  <span className="font-black">INCONCLUSIVE</span>
                                  <span className="text-[9px] text-amber-600 font-semibold uppercase">Fallback Choice</span>
                                </button>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                setRtpPayoutStatus('VALIDATING');
                                setTimeout(() => {
                                  if (rtpEwsResponse === 'PASS') {
                                    setRtpPayoutStatus('SUCCESS: Funds dispersed in real-time to payee.');
                                    addToast('RTP Payout succeeded via EWS PASS', 'success');
                                  } else if (rtpEwsResponse === 'FAIL') {
                                    setRtpPayoutStatus('DECLINED: Prevented payout to account. Prompt payee for alternative method.');
                                    addToast('RTP Payout declined via EWS FAIL', 'error');
                                  } else {
                                    setRtpPayoutStatus('SUCCESS: Inconclusive fallback resolved to Pass (Default behavior). Payout processed.');
                                    addToast('RTP Payout accepted via fallback PASS', 'info');
                                  }
                                }, 800);
                              }}
                              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm"
                            >
                              Dispatch RTP Payment Check
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-5 space-y-6">
                        <div className="bg-slate-900 text-white border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-4">
                          <h4 className="text-sm font-black uppercase tracking-wider text-indigo-400">RTP Validation Outcome Terminal</h4>
                          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl min-h-[140px] font-mono text-[11px] leading-relaxed flex flex-col justify-between">
                            <div>
                              <div className="text-slate-500">[SYSTEM] Initializing instant bank check...</div>
                              {rtpPayoutStatus === 'VALIDATING' && (
                                <div className="text-indigo-400 animate-pulse mt-2">Checking with Early Warning System (EWS) registrar...</div>
                              )}
                              {rtpPayoutStatus !== 'Ready' && rtpPayoutStatus !== 'VALIDATING' && (
                                <div className={`mt-2 font-bold ${
                                  rtpPayoutStatus.startsWith('SUCCESS') ? 'text-emerald-400' : 'text-rose-400'
                                }`}>
                                  {rtpPayoutStatus}
                                </div>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 mt-4 flex items-center justify-between">
                              <span>MID Level check</span>
                              <span className="font-bold">STATUS: {rtpPayoutStatus === 'VALIDATING' ? 'VERIFYING' : 'IDLE'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 2: Account to Account */}
                  {advancedSelector === 'a2a' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                          <div>
                            <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Account-to-Account (A2A) & Cashout</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              Enables direct fund transfers between cards, bank accounts, or wallets. To qualify, <strong>the sender’s and recipient’s first and last names must match identically</strong>.
                            </p>
                          </div>

                          {/* Dynamic Name Inputs */}
                          <div className="space-y-4">
                            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl grid grid-cols-2 gap-4">
                              <div>
                                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sender (Source)</h5>
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={a2aSenderFirst}
                                    onChange={(e) => setA2aSenderFirst(e.target.value)}
                                    placeholder="First Name"
                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-indigo-50"
                                  />
                                  <input
                                    type="text"
                                    value={a2aSenderLast}
                                    onChange={(e) => setA2aSenderLast(e.target.value)}
                                    placeholder="Last Name"
                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-indigo-50"
                                  />
                                </div>
                              </div>

                              <div>
                                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Recipient (Target)</h5>
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={a2aRecipFirst}
                                    onChange={(e) => setA2aRecipFirst(e.target.value)}
                                    placeholder="First Name"
                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-indigo-50"
                                  />
                                  <input
                                    type="text"
                                    value={a2aRecipLast}
                                    onChange={(e) => setA2aRecipLast(e.target.value)}
                                    placeholder="Last Name"
                                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:border-indigo-50"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Name match validation pill */}
                            {a2aSenderFirst.toLowerCase().trim() === a2aRecipFirst.toLowerCase().trim() &&
                             a2aSenderLast.toLowerCase().trim() === a2aRecipLast.toLowerCase().trim() ? (
                              <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-[11px] text-emerald-800 flex items-center gap-2 font-bold">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>Constraint Passed: Names match identically. A2A payout is permitted!</span>
                              </div>
                            ) : (
                              <div className="p-3 bg-rose-50 border border-rose-150 rounded-xl text-[11px] text-rose-800 flex items-center gap-2 font-semibold">
                                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 animate-bounce" />
                                <span>Constraint Failed: First and last names must match exactly for standard A2A transfers!</span>
                              </div>
                            )}

                            {/* Settings */}
                            <div className="grid grid-cols-3 gap-3 text-xs">
                              <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Payment Type</label>
                                <select
                                  value={a2aPaymentType}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setA2aPaymentType(val);
                                    if (val === 'Crypto Cashout') {
                                      setA2aFundingSource('Wallet');
                                    } else {
                                      setA2aFundingSource('TA Token');
                                    }
                                  }}
                                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                >
                                  <option value="Fiat Transfer">Fiat Transfer</option>
                                  <option value="Crypto Cashout">Crypto Cashout</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Funding Source</label>
                                <select
                                  value={a2aFundingSource}
                                  onChange={(e) => setA2aFundingSource(e.target.value as any)}
                                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                  disabled={a2aPaymentType === 'Crypto Cashout'}
                                >
                                  <option value="TA Token">TA Token</option>
                                  <option value="Bank Account">Bank Account</option>
                                  <option value="Card">Card</option>
                                  <option value="Wallet">Wallet</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Purpose</label>
                                <select
                                  value={a2aPurpose}
                                  onChange={(e) => setA2aPurpose(e.target.value)}
                                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                >
                                  <option value="SAVINGS">SAVINGS</option>
                                  <option value="FAMILY_SUPPORT">FAMILY_SUPPORT</option>
                                  <option value="EDUCATION">EDUCATION</option>
                                  <option value="GIFTS">GIFTS</option>
                                  <option value="CRYPTO_CURRENCY">CRYPTO_CURRENCY</option>
                                </select>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                const namesMatch = a2aSenderFirst.toLowerCase().trim() === a2aRecipFirst.toLowerCase().trim() &&
                                                   a2aSenderLast.toLowerCase().trim() === a2aRecipLast.toLowerCase().trim();
                                if (!namesMatch) {
                                  addToast('Cannot trigger A2A: Names do not match!', 'error');
                                  setA2aStatus('DECLINED: Recipient first/last names must be identical to sender.');
                                  return;
                                }

                                setA2aStatus('PROCESSING');
                                setTimeout(() => {
                                  if (a2aPaymentType === 'Crypto Cashout') {
                                    setA2aStatus('SUCCESS: Wallet balance converted & fiat funds transferred directly to target debit account!');
                                    addToast('Crypto Cashout completed!', 'success');
                                  } else {
                                    setA2aStatus('SUCCESS: A2A transfer dispatched. Settled via DDP pipeline.');
                                    addToast('A2A Transfer Dispatched!', 'success');
                                  }
                                }, 1200);
                              }}
                              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm"
                            >
                              Dispatch A2A Request
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-5 space-y-6">
                        <div className="bg-slate-900 text-white border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-4">
                          <h4 className="text-sm font-black uppercase tracking-wider text-indigo-400">A2A Dispatch logs</h4>
                          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl min-h-[140px] font-mono text-[11px] leading-relaxed flex flex-col justify-between">
                            <div>
                              <div className="text-slate-500">[SYSTEM] Awaiting input credentials...</div>
                              {a2aStatus === 'PROCESSING' && (
                                <div className="text-indigo-400 animate-pulse mt-2">
                                  {a2aPaymentType === 'Crypto Cashout' ? (
                                    <>
                                      1. Verifying crypto wallet ownership...<br />
                                      2. Performing automated Conversion to Fiat USD...<br />
                                      3. Preparing direct card credit route...
                                    </>
                                  ) : (
                                    <>
                                      1. Loading funding account ({a2aFundingSource})...<br />
                                      2. Checking name match validation...
                                    </>
                                  )}
                                </div>
                              )}
                              {a2aStatus !== 'Idle' && a2aStatus !== 'PROCESSING' && (
                                <div className={`mt-2 font-bold ${
                                  a2aStatus.startsWith('SUCCESS') ? 'text-emerald-400' : 'text-rose-400'
                                }`}>
                                  {a2aStatus}
                                </div>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 mt-4 flex items-center justify-between">
                              <span>A2A Endpoint</span>
                              <span className="font-bold">FLOW: {a2aPaymentType}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 3: DFA Pull */}
                  {advancedSelector === 'dfapull' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                          <div>
                            <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase">Funding Automation</span>
                            <h4 className="text-md font-black text-slate-900 uppercase tracking-tight mt-3">ACH DFA Funding Pull</h4>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              Simulate how DDP generates ACH NACHA files to pull funds automatically from your merchant bank account to maintain your Disbursement Funding Account (DFA) balance.
                            </p>
                          </div>

                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Merchant Funding Model</label>
                                <select
                                  value={dfaPullMerchantType}
                                  onChange={(e) => setDfaPullMerchantType(e.target.value as any)}
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                >
                                  <option value="Good Funds">Good Funds (Keeps Balance Positive)</option>
                                  <option value="NextDay">NextDay Reimbursement (Settles Negative Balance)</option>
                                </select>
                              </div>

                              <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 block">Day Type</label>
                                <select
                                  value={dfaPullDayType}
                                  onChange={(e) => setDfaPullDayType(e.target.value as any)}
                                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                                >
                                  <option value="weekday">Weekday</option>
                                  <option value="weekend">Weekend / Non-Business Day</option>
                                  <option value="holiday">Official Holiday</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs font-semibold mb-1">
                                <span>Current Simulated DFA Balance:</span>
                                <span className={dfaPullBalance <= 1000 ? 'text-red-500 font-bold' : 'text-slate-800'}>
                                  ${dfaPullBalance}
                                </span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="5000"
                                step="100"
                                value={dfaPullBalance}
                                onChange={(e) => setDfaPullBalance(parseInt(e.target.value))}
                                className="w-full accent-indigo-600"
                              />
                              <div className="flex justify-between text-[9px] text-slate-400 mt-1 font-mono">
                                <span>$0 (Critical)</span>
                                <span>$1,000 (Trigger Threshold)</span>
                                <span>$5,000 (Sufficient)</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-5 space-y-6">
                        <div className="bg-slate-900 text-white border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-4">
                          <h4 className="text-sm font-black uppercase tracking-wider text-indigo-400">Automated DFA Engine Outcome</h4>
                          
                          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl min-h-[140px] font-mono text-[11px] leading-relaxed flex flex-col justify-between">
                            {dfaPullMerchantType === 'Good Funds' ? (
                              <div>
                                <div className="text-slate-400">GOOD FUNDS LOGIC:</div>
                                <div className="text-[10.5px] text-slate-500 mt-1">Minimum Balance Threshold: $1,000</div>
                                {dfaPullBalance <= 1000 ? (
                                  <div className="text-emerald-400 font-bold mt-3">
                                    ⚠️ TRIGGERED DETECTED!<br />
                                    Balance reached below $1,000.<br />
                                    DDP is pulling <span className="underline">${dfaPullDayType === 'weekday' ? '1,500' : dfaPullDayType === 'weekend' ? '2,000' : '1,200'}</span> from merchant's bank account automatically for {dfaPullDayType} replenishment.
                                  </div>
                                ) : (
                                  <div className="text-indigo-300 mt-3">Status: Normal. Balance above threshold. No automatic pulling is scheduled.</div>
                                )}
                              </div>
                            ) : (
                              <div>
                                <div className="text-slate-400 font-bold">NEXTDAY REIMBURSEMENT LOGIC:</div>
                                <div className="text-indigo-300 mt-2">
                                  Balance allowed to go negative.<br />
                                  Settled tomorrow by pulling actual negative expenditures.
                                </div>
                                {dfaPullBalance < 1000 && (
                                  <div className="text-amber-400 mt-2">
                                    Next day ACH pull file will settle the difference of ${1000 - dfaPullBalance} USD to reset to baseline.
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 mt-4 flex items-center justify-between">
                              <span>Automatic NACHA File</span>
                              <span className="font-bold">STATE: ACTIVE</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 6: NOTIFICATIONS & WEBHOOKS */}
              {guideSubTab === 'webhooks' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Webhook Configuration and dispatcher */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                      <div>
                        <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Real Webhook Notification Dispatcher</h4>
                        <p className="text-xs text-slate-500 mt-1">Select an official Fiserv payment status event and simulate a live HTTP POST call to your server.</p>
                      </div>

                      <div className="space-y-4 text-xs">
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Suggested endpoint URL</label>
                          <input
                            type="text"
                            value={webhookUrl}
                            onChange={(e) => setWebhookUrl(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white font-mono"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">Official Webhook Event Name</label>
                          <select
                            value={webhookEventSelector}
                            onChange={(e) => setWebhookEventSelector(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white font-medium"
                          >
                            <option value="Payment Disbursed">Payment Disbursed (DI)</option>
                            <option value="Disbursement Failed">Disbursement Failed (DD)</option>
                            <option value="Fraud Hold">Fraud Hold (DH)</option>
                          </select>
                        </div>

                        <button
                          onClick={handleDispatchMockWebhook}
                          disabled={isSendingWebhook}
                          className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isSendingWebhook ? 'animate-spin' : ''}`} />
                          {isSendingWebhook ? 'Dispatching HTTP POST...' : 'Dispatch Event Notification'}
                        </button>
                      </div>
                    </div>

                    {/* Dispatch Logs */}
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-4">
                      <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Delivery Logs</h4>
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl font-mono text-[10px] leading-relaxed max-h-48 overflow-y-auto space-y-1.5">
                        {webhookDispatchLog.length === 0 ? (
                          <div className="text-slate-400 italic">No webhook dispatch has been simulated yet.</div>
                        ) : (
                          webhookDispatchLog.map((log, i) => (
                            <div key={i} className="text-slate-600 font-semibold">{log}</div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Webhook payload editor */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-[2rem] p-8 shadow-sm space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">HTTP POST Request Body (JSON Payload)</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(webhookBody);
                            addToast('Webhook Payload copied!', 'success');
                          }}
                          className="text-[10px] text-indigo-400 font-bold hover:underline"
                        >
                          Copy Body
                        </button>
                      </div>
                      <pre className="p-4 bg-slate-950 text-slate-200 rounded-2xl text-[10px] font-mono overflow-auto max-h-[480px] border border-slate-800">
                        {webhookBody}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 7: INTERACTIVE FAQ */}
              {guideSubTab === 'faq' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  {/* FAQ Header & Filter */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-md font-black text-slate-900 uppercase tracking-tight">Integration FAQ Search Hub</h4>
                      <p className="text-xs text-slate-500 mt-1">Instant searchable developer answers loaded directly from Carat documentation.</p>
                    </div>

                    <div className="relative w-full md:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search integration questions..."
                        value={faqSearch}
                        onChange={(e) => {
                          setFaqSearch(e.target.value);
                          setFaqExpandedIndex(null);
                        }}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 focus:bg-white transition-all outline-none"
                      />
                    </div>
                  </div>

                  {/* FAQ Categories Selection */}
                  <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-4">
                    {['All', 'General', 'API Flow', 'Portal', 'Tokens', 'Security', 'A2A / P2P'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setFaqActiveCategory(cat);
                          setFaqExpandedIndex(null);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                          faqActiveCategory === cat
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Accordion List */}
                  <div className="divide-y divide-slate-100">
                    {officialFaqItems
                      .filter((item) => {
                        const matchesCategory = faqActiveCategory === 'All' || item.category === faqActiveCategory;
                        const matchesSearch = item.q.toLowerCase().includes(faqSearch.toLowerCase()) || 
                                              item.a.toLowerCase().includes(faqSearch.toLowerCase());
                        return matchesCategory && matchesSearch;
                      })
                      .map((item, index) => {
                        const isExpanded = faqExpandedIndex === index;
                        return (
                          <div key={index} className="py-4">
                            <button
                              onClick={() => setFaqExpandedIndex(isExpanded ? null : index)}
                              className="w-full flex items-center justify-between text-left focus:outline-none"
                            >
                              <div className="pr-4">
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-black uppercase tracking-wider mr-2">
                                  {item.category}
                                </span>
                                <span className="text-xs font-black text-slate-900 hover:text-indigo-600 transition-colors">
                                  {item.q}
                                </span>
                              </div>
                              <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-indigo-500' : ''}`} />
                            </button>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="text-[11.5px] text-slate-600 mt-2.5 leading-relaxed pl-2 border-l border-indigo-200 bg-slate-50/50 p-3 rounded-r-xl"
                              >
                                {item.a}
                              </motion.div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Sub-tab 8: POS CLOUD INTEGRATION */}
              {guideSubTab === 'poscloud' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      Fiserv Cloud Based Integration (POS API)
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Simulate Point of Sale transactions via the Cloud POS API. Generate session tokens via Login and process transactions including Sale, Pre-Authorization, Inquiry, Installments, and Void.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                    {/* API List */}
                    <div className="lg:col-span-3 space-y-2">
                      {[
                        { id: 'login', name: 'Login (Token)' },
                        { id: 'sale_local', name: 'Sale (LPM)' },
                        { id: 'sale_card', name: 'Sale (Card)' },
                        { id: 'pre_auth', name: 'Pre-Auth Sale' },
                        { id: 'pre_auth_comp', name: 'Pre-Auth Complete' },
                        { id: 'installment', name: 'Installment / EMI' },
                        { id: 'inquiry', name: 'Transaction Inquiry' }
                      ].map((api) => (
                        <button
                          key={api.id}
                          onClick={() => setPosApiTab(api.id as any)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                            posApiTab === api.id
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                          }`}
                        >
                          {api.name}
                        </button>
                      ))}
                    </div>

                    {/* API Playground */}
                    <div className="lg:col-span-9 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[600px]">
                      {/* Header */}
                      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded tracking-widest border border-emerald-500/20">
                              {posCloudSchemas[posApiTab]?.method || 'POST'}
                            </span>
                            <span className="text-xs font-mono text-slate-300">
                              {posCloudSchemas[posApiTab]?.endpoint || 'https://www.uat.fdmerchantservices.com/...'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (posApiTab === 'login') {
                              setPosSessionToken(posCloudSchemas['login'].response.data.token);
                              addToast("Session Token Generated via Login");
                            } else {
                              addToast(`${posApiTab.replace('_', ' ').toUpperCase()} Processed`);
                            }
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                          <Send size={14} /> Simulate Request
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        {/* Request Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Request Payload (JSON)</span>
                            {posApiTab !== 'login' && posSessionToken && (
                              <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 truncate max-w-[150px]">
                                Bearer {posSessionToken}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-slate-300 font-mono">
                              {JSON.stringify(posCloudSchemas[posApiTab]?.request || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>

                        {/* Response Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mock Response (200 OK)</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-emerald-400/90 font-mono">
                              {JSON.stringify(posCloudSchemas[posApiTab]?.response || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 9: NETWORK TOKENS */}
              {guideSubTab === 'networktokens' && (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 shadow-sm space-y-6">
                  <div>
                    <h4 className="text-md font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-indigo-500" />
                      Fiserv Network Tokens API
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Simulate network token provisioning, lifecycle management, and cryptogram generation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                    {/* API List */}
                    <div className="lg:col-span-3 space-y-2">
                      {[
                        { id: 'token_lifecycle', name: 'Token Lifecycle' },
                        { id: 'token_detail', name: 'Token Detail' },
                        { id: 'push_notification', name: 'Push Notification' },
                        { id: 'provision_token_status', name: 'Provision Status' },
                        { id: 'get_card', name: 'Get Card' },
                        { id: 'encryption_key', name: 'Encryption Key' },
                        { id: 'cryptogram', name: 'Cryptogram' }
                      ].map((api) => (
                        <button
                          key={api.id}
                          onClick={() => setNetworkTokenTab(api.id as any)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                            networkTokenTab === api.id
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50 hover:border-slate-200'
                          }`}
                        >
                          {api.name}
                        </button>
                      ))}
                    </div>

                    {/* API Playground */}
                    <div className="lg:col-span-9 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[600px]">
                      {/* Header */}
                      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded tracking-widest border border-emerald-500/20">
                              {networkTokenSchemas[networkTokenTab]?.method || 'GET'}
                            </span>
                            <span className="text-xs font-mono text-slate-300">
                              {networkTokenSchemas[networkTokenTab]?.endpoint || '/network-tokens/...'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToast(`${networkTokenTab.replace('_', ' ').toUpperCase()} Triggered`);
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                        >
                          <Send size={14} /> Simulate Request
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 flex-1 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                        {/* Request Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Request Payload (JSON)</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-slate-300 font-mono">
                              {networkTokenSchemas[networkTokenTab]?.request ? JSON.stringify(networkTokenSchemas[networkTokenTab].request, null, 2) : '// No Request Body Required'}
                            </pre>
                          </div>
                        </div>

                        {/* Response Pane */}
                        <div className="flex flex-col h-full bg-[#0d1117]">
                          <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mock Response</span>
                          </div>
                          <div className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-[11px] text-emerald-400/90 font-mono">
                              {JSON.stringify(networkTokenSchemas[networkTokenTab]?.response || { error: 'Schema not found' }, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// Official Fiserv Carat FAQ Items list
const officialFaqItems = [
  {
    category: 'General',
    q: 'Do we receive an API response and a webhook notification at the same time?',
    a: 'No. The API response returns immediately (synchronously) after validating and queueing the payment request. Webhook notifications are dispatched asynchronously as soon as the ledger payment status transitions (e.g. to "DI" or "DD").'
  },
  {
    category: 'General',
    q: 'Can we stop/cancel a payment once it has been sent to a customer?',
    a: 'Merchants cannot cancel a payment after funds have been cleared or disbursed. A pending payment ("IP" or "Pending") can be canceled before execution by invoking the manual PATCH Cancel API or through the Commerce Control Center.'
  },
  {
    category: 'General',
    q: 'Is a mobile number mandatory when creating a recipient?',
    a: 'No. Email address is the mandatory unique identifier when creating a recipient profile. If you do not have the user’s email, you can generate a unique random string (e.g., test-recipient@merchant.com) to populate the field.'
  },
  {
    category: 'General',
    q: 'Do we have a DDP web console or monitoring portal to check transaction history?',
    a: 'Currently, a web console is not available for lower/non-production environments. For production environments, Fiserv provides the CLX Reporting Tool, which allows full settlement transaction viewing.'
  },
  {
    category: 'API Flow',
    q: 'Why is the Consumer recipient GUEST value passed as True when creating a recipient?',
    a: 'If GUEST is set to false for a Consumer recipient, the profile acts as INACTIVE and cannot receive payouts. Setting GUEST = true triggers automatic profile activation, permitting immediate payment processing.'
  },
  {
    category: 'Portal',
    q: 'What causes a customer to be locked out of the payment portal, and how long does it last?',
    a: 'A user will be locked out for 30 minutes if they fail the One-Time Passcode (OTP) validation three times. Upon lockout, the associated transaction is automatically canceled, and an email notification is sent explaining the cause.'
  },
  {
    category: 'Tokens',
    q: 'What is the difference between an Enrollment Vault (EV) and TransArmor (TA) Token?',
    a: 'Enrollment Vault tokenizes recipient instrument information using Voltage encryption with a 5-minute authentication token. TransArmor utilizes dual-layered asymmetric (RSA 2048-bit) public/private key pairs at the front-end to protect card numbers.'
  },
  {
    category: 'Security',
    q: 'What IPs must be whitelisted to receive DDP Webhook notifications?',
    a: 'To receive notifications successfully, you must whitelist the following subnets: 204.194.141.0/24 and 204.194.143.0/24. Alternative single IP options include: 204.194.141.29, 204.194.141.30, 204.194.143.29, and 204.194.143.30.'
  },
  {
    category: 'Security',
    q: 'What kind of automated fraud checks exist?',
    a: 'The platform has a Vigilance Fraud Check mechanism enabled. Any suspicious cards, account profiles, or transaction volumes are automatically flagged, and the system transitions the status to "DH" (Fraud Hold).'
  },
  {
    category: 'A2A / P2P',
    q: 'What information is required to process a P2P and A2A merchant payout?',
    a: 'Sender info must match receiver info. For P2P (Person-to-Person) transactions: First & last names must be different. For A2A (Account-to-Account): First & last names can be identical. Sources can include TA Token, Card, Bank, or Wallets.'
  }
];

// Official Payout Schemas based on Carat documentation
const payoutSchemas: Record<string, { request: any; response: any }> = {
  "1a": {
    request: {
      amount: {
        total: 60.1,
        currency: "USD"
      },
      merchantTransactionId: "txNum3114049042530031",
      recipient: [
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust77103",
            recipientType: "Consumer",
            firstName: "Tester",
            lastName: "Testing",
            emailAddress: {
              value: "testeremail@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            }
          },
          payments: {
            paymentType: "Claims"
          }
        }
      ]
    },
    response: {
      transactionId: "TID-5ba99855-d836-42f2-934b-ad695212c58d",
      created: 1743711939,
      merchantTransactionId: "txNum3114049042530031",
      recipient: [
        {
          merchantCustomerId: "TestCust77103",
          recipientId: "8a7f8afc95ad186a0195fd54aad100f5",
          payments: {
            paymentId: "1d4e0ea1-2a3a-4510-8e9b-40b2f62455d6",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/MWQ0ZTBlYTEtMmEzYS00NTEwLThlOWItNDBiMmY2MjQ1NWQ2I1RJRC01YmE5OTg1NS1kODM2LTQyZjItOTM0Yi1hZDY5NTIxMmM1OGQrOGE3ZjhhZmM5NWFkMTg2YTAxOTVmZDU0YWFkMTAwZjUrNTI2MTY5NjM5ODgx"
        }
      ],
      transactionStatus: "PD",
      totalTransactionAmount: {
        total: 60.1,
        currency: "USD"
      }
    }
  },
  "1b": {
    request: {
      amount: {
        total: 60.1,
        currency: "USD"
      },
      merchantTransactionId: "txNum8116026263354512",
      recipient: [
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust22630",
            recipientType: "Company",
            tin: "123456789",
            emailAddress: {
              value: "testeremail@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            },
            doingBusinessAs: "Test Business"
          },
          payments: {
            paymentType: "Claims"
          }
        }
      ]
    },
    response: {
      transactionId: "TID-3ef5b2a7-db2e-4ded-acda-449421b333c6",
      created: 1743713462,
      merchantTransactionId: "txNum8116026263354512",
      recipient: [
        {
          merchantCustomerId: "TestCust22630",
          recipientId: "8a7f8afc95ad186a0195fd6be6d600f6",
          payments: {
            paymentId: "c0c7a67c-a14d-4aad-8e06-874b6b23f045",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/YzBjN2E2N2MtYTE0ZC00YWFkLThlMDYtODc0YjZiMjNmMDQ1I1RJRC0zZWY1YjJhNy1kYjJlLTRkZWQtYWNkYS00NDk0MjFiMzMzYzYrOGE3ZjhhZmM5NWFkMTg2YTAxOTVmZDZiZTZkNjAwZjYrNTI2MTY5NjM5ODgx"
        }
      ],
      transactionStatus: "PD",
      totalTransactionAmount: {
        total: 60.1,
        currency: "USD"
      }
    }
  },
  "1c": {
    request: {
      amount: {
        total: 10.1,
        currency: "USD"
      },
      merchantTransactionId: "2508b1-7490q-9181-313-a1234567",
      recipient: [
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust22631",
            recipientType: "Consumer",
            firstName: "Tester",
            lastName: "Testing",
            emailAddress: {
              value: "testeremail@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            }
          },
          payments: {
            paymentType: "Claims"
          }
        },
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust22632",
            recipientType: "Consumer",
            firstName: "Tester",
            lastName: "Testing",
            emailAddress: {
              value: "testeremail2@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            }
          },
          payments: {
            paymentType: "Claims"
          }
        }
      ]
    },
    response: {
      transactionId: "TID-345r3fw-280a-4d41-845f-7c3rwff9c69",
      created: 17464644635,
      merchantTransactionId: "2508b1-7490q-9181-313-a1234567",
      recipient: [
        {
          merchantCustomerId: "TestCust22631",
          recipientId: "8a7faa0a95ad186464t33f58b800f3",
          payments: {
            paymentId: "9aab69b9-3r3r-484d-b046-564td7e29a0a",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/OWFhYjY5YjktYjg0OC00ODRkLWIwNDYtNTZhM2Q3ZTI5YTBhI1RJRC0yODYwNzFkMS0yODBhLTRkNDEtODQ1Zi03Y2I4MTExZjljNjkrOGE3ZmFhMGE5NWFkMTg2MDAxOTVmZDZmNThiODAwZjMrNTI2MTY5NjM5ODgx"
        },
        {
          merchantCustomerId: "TestCust22632",
          recipientId: "8a7fe4e495ad18634g3t45e6f59ef00ed",
          payments: {
            paymentId: "1ff15580-234f-4e42-ba8e-80a5a43rtc68a",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/MWZmMTU1ODAtYjhjYy00ZTQyLWJhOGUtODBhNWFiYjhjNjhhI1RJRC0yODYwNzFkMS0yODBhLTRkNDEtODQ1Zi03Y2I4MTExZjljNjkrOGE3ZmU0ZTQ5NWFkMTg2MzAxOTVmZDZmNTllZjAwZWQrNTI2MTY5NjM5ODgx"
        }
      ],
      transactionStatus: "PD",
      totalTransactionAmount: {
        total: 10.1,
        currency: "USD"
      }
    }
  },
  "1d": {
    request: {
      amount: {
        total: 60.1,
        currency: "USD"
      },
      merchantTransactionId: "txNum3084827172784700",
      recipient: [
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust43211",
            recipientType: "Company",
            tin: "123456789",
            emailAddress: {
              value: "testeremail@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            },
            doingBusinessAs: "Test Business"
          },
          payments: {
            paymentType: "Claims"
          }
        },
        {
          recipientProfileInfo: {
            merchantCustomerId: "TestCust37945",
            recipientType: "Company",
            tin: "123456789",
            emailAddress: {
              value: "testeremail2@fiserv.com"
            },
            address: {
              street: "1255 Corporate Drive",
              city: "Irving",
              stateOrProvince: "CA",
              postalCode: "91608",
              country: "USA"
            },
            doingBusinessAs: "Test Business"
          },
          payments: {
            paymentType: "Claims"
          }
        }
      ]
    },
    response: {
      transactionId: "TID-286071d1-280a-4d41-845f-7cb8111f9c69",
      created: 1743713688,
      merchantTransactionId: "txNum3084827172784700",
      recipient: [
        {
          merchantCustomerId: "TestCust43211",
          recipientId: "8a7faa0a95ad18600195fd6f58b800f3",
          payments: {
            paymentId: "9aab69b9-b848-484d-b046-56a3d7e29a0a",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/OWFhYjY5YjktYjg0OC00ODRkLWIwNDYtNTZhM2Q3ZTI5YTBhI1RJRC0yODYwNzFkMS0yODBhLTRkNDEtODQ1Zi03Y2I4MTExZjljNjkrOGE3ZmFhMGE5NWFkMTg2MDAxOTVmZDZmNThiODAwZjMrNTI2MTY5NjM5ODgx"
        },
        {
          merchantCustomerId: "TestCust37945",
          recipientId: "8a7fe4e495ad18630195fd6f59ef00ed",
          payments: {
            paymentId: "1ff15580-b8cc-4e42-ba8e-80a5abb8c68a",
            paymentType: "Claims",
            paymentStatus: "DP"
          },
          portalUrl: "https://cat.digitalpayouts.com/#/authentication/guest/MWZmMTU1ODAtYjhjYy00ZTQyLWJhOGUtODBhNWFiYjhjNjhhI1RJRC0yODYwNzFkMS0yODBhLTRkNDEtODQ1Zi03Y2I4MTExZjljNjkrOGE3ZmU0ZTQ5NWFkMTg2MzAxOTVmZDZmNTllZjAwZWQrNTI2MTY5NjM5ODgx"
        }
      ],
      transactionStatus: "PD",
      totalTransactionAmount: {
        total: 60.1,
        currency: "USD"
      }
    }
  }
};
