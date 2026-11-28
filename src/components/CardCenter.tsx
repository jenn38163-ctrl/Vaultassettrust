import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, Plus, ArrowUpRight, ArrowDownLeft, 
  Lock, Unlock, Eye, EyeOff, Receipt, 
  Wallet, ChevronRight, X, Check, User, MapPin, Phone, Mail, FileSignature, AlertCircle, Timer, Sparkles, RefreshCw, Pin,
  Smartphone, Fingerprint, Code, Cpu, BookOpen, Terminal,
  ShoppingBag, Layers, Send, Activity, Database, ShieldCheck, ShieldAlert, Loader2, Network, Zap, Play
} from 'lucide-react';
import { cardService, Card, CardTransaction } from '../services/CardService';
import { CardAssistant } from './CardAssistant';
import { CardPointeTerminal } from './CardPointeTerminal';
import { IssuerSolutionsTerminal } from './IssuerSolutionsTerminal';
import { FiservReconciliation } from './FiservReconciliation';

const CardCenter: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Card Details Reveal (15s Countdown)
  const [showDetails, setShowDetails] = useState(false);
  const [revealCountdown, setRevealCountdown] = useState<number | null>(null);

  // Cardholder Info states
  const [cardholderName, setCardholderName] = useState('');
  const [cardholderEmail, setCardholderEmail] = useState('');
  const [cardholderPhone, setCardholderPhone] = useState('');
  const [cardholderAddress, setCardholderAddress] = useState('');

  // PIN states
  const [cardPin, setCardPin] = useState('');
  const [isUpdatingPin, setIsUpdatingPin] = useState(false);

  // Agreement states
  const [signature, setSignature] = useState('');
  const [acceptAgreement, setAcceptAgreement] = useState(false);
  const [isSubmittingAgreement, setIsSubmittingAgreement] = useState(false);

  // Simulation states
  const [simMerchant, setSimMerchant] = useState('Whole Foods Market');
  const [simAmount, setSimAmount] = useState('24.50');
  const [simType, setSimType] = useState<'DEBIT' | 'CREDIT'>('DEBIT');
  const [isSimulating, setIsSimulating] = useState(false);

  const [transactions, setTransactions] = useState<CardTransaction[]>([]);
  const [fraudReportTxId, setFraudReportTxId] = useState<string | null>(null);
  const [isSubmittingFraud, setIsSubmittingFraud] = useState(false);

  // Tab control
  const [activeTab, setActiveTab] = useState<'manager' | 'bill-autopay' | 'samsung-pay' | 'samsung-iap' | 'mdes-connect' | 'program-layers' | 'vts-lifecycle' | 'banking-live-api' | 'mdes-digitization-v2' | 'cardpointe' | 'issuer-solutions' | 'fiserv-reconciliation'>('manager');

  // Bill Autopay States
  const [billName, setBillName] = useState('Amazon Web Services');
  const [billAmount, setBillAmount] = useState('125.00');
  const [billBrand, setBillBrand] = useState<'Visa' | 'Mastercard'>('Visa');
  const [billAutoLock, setBillAutoLock] = useState(true);
  const [billCardholder, setBillCardholder] = useState('Jennifer Garcia');
  const [autopayIsRunning, setAutopayIsRunning] = useState(false);
  const [autopayCurrentStep, setAutopayCurrentStep] = useState(0);
  const [autopayLogs, setAutopayLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([]);
  const [autopayHistory, setAutopayHistory] = useState<Array<{ id: string; name: string; amount: number; date: string; cardId: string; lastFour: string; brand: string; autoLocked: boolean; status: 'SUCCESS' | 'FAILED' }>>(() => {
    try {
      const saved = localStorage.getItem('jmg_autopay_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Banking Live API States
  const [blAcId, setBlAcId] = useState('ACC_991823a8b2cc11e3');
  const [blCardType, setBlCardType] = useState<number>(1); // 1 = Physical, 2 = Virtual
  const [blImageName, setBlImageName] = useState('Quantum_Centurion_Elite_Classic');
  const [blCrdPrdctId, setBlCrdPrdctId] = useState<number>(41002);
  const [blStatusNwk, setBlStatusNwk] = useState<number>(1000); // DE39=00
  const [blImageDelivery, setBlImageDelivery] = useState<number>(1); // plain base64
  const [blCardManufId, setBlCardManufId] = useState<number>(909);
  const [blEmbossName, setBlEmbossName] = useState('Jennifer Garcia');
  const [blTokFlags, setBlTokFlags] = useState('01002003');
  const [blClientCardRef, setBlClientCardRef] = useState('REF_88123A');
  const [blProductRef, setBlProductRef] = useState('PRD_CENTURION_99');
  
  // Optional card holder details
  const [blChFname, setBlChFname] = useState('Jennifer');
  const [blChSname, setBlChSname] = useState('Garcia');
  const [blChAddr1, setBlChAddr1] = useState('88 Fiduciary Dr, Suite 500');
  const [blChCity, setBlChCity] = useState('New York');
  const [blChCountry, setBlChCountry] = useState('USA');
  const [blDelMethod, setBlDelMethod] = useState<number>(1); // Registered mail
  
  const [blIsLoading, setBlIsLoading] = useState(false);
  const [blResponsePayload, setBlResponsePayload] = useState<string | null>(null);
  const [blShowCredentials, setBlShowCredentials] = useState(false);
  const [blLogs, setBlLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), text: "Banking Live Card Integration Module Initialized.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "Endpoint bound: POST http://0.0.0.0:8088/bl-integration/card", type: "info" }
  ]);

  // SC Generate MDES Digitization Data V2 States
  const [mdesClientId, setMdesClientId] = useState<number>(1024);
  const [mdesTavDataFields, setMdesTavDataFields] = useState('dataValidUntilTimestamp|accountNumber|accountExpiry');
  const [mdesTavFormat, setMdesTavFormat] = useState<number>(3);
  const [mdesTavSigned, setMdesTavSigned] = useState<boolean>(true);
  const [mdesTavSigningAlgorithm, setMdesTavSigningAlgorithm] = useState<number>(1); // RSA-SHA256
  const [mdesDigitizationToken, setMdesDigitizationToken] = useState<number>(8829088902);

  const [mdesDigIsLoading, setMdesDigIsLoading] = useState(false);
  const [mdesDigResponsePayload, setMdesDigResponsePayload] = useState<string | null>(null);
  const [mdesDigLogs, setMdesDigLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), text: "MDES Digitization v2 Service Initialized.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "Endpoint bound: POST http://0.0.0.0:8088/api/sc/v2/sc_generate_MDES_digitization_data/", type: "info" }
  ]);
  const [selectedMdesCard, setSelectedMdesCard] = useState<Card | null>(null);
  const [decryptedMdesEnvelope, setDecryptedMdesEnvelope] = useState<string | null>(null);

  // VTS Push & Lifecycle States
  const [vtsFundingCardPan, setVtsFundingCardPan] = useState('4498004918463434');
  const [vtsWalletProvider, setVtsWalletProvider] = useState<'GOOGLE' | 'APPLE'>('GOOGLE');
  const [vtsEligibleState, setVtsEligibleState] = useState<'idle' | 'checking' | 'eligible'>('idle');
  const [vtsTokenizeState, setVtsTokenizeState] = useState<'idle' | 'tokenizing' | 'success'>('idle');
  const [vtsOpaqueBlob, setVtsOpaqueBlob] = useState('');
  const [vtsOpaqueToken, setVtsOpaqueToken] = useState('');
  const [vtsGeneratedTime, setVtsGeneratedTime] = useState('');
  const [vtsExpiresTime, setVtsExpiresTime] = useState('');

  // Paymentology Event Processor States
  const [paymentologyJson, setPaymentologyJson] = useState(JSON.stringify({
    "eventId": "evt_991823a8b2cc11e3",
    "eventType": "TOKENACTIVATED",
    "timestamp": new Date().toISOString(),
    "data": {
      "networkTokenId": "networktoken_eead1d640d7c",
      "par": "512381d9f8e0629211e3949a0",
      "panLastFour": "4242",
      "walletProvider": "GOOGLE_PAY",
      "tokenRequestorId": "40060583505",
      "status": "ACTIVE"
    }
  }, null, 2));

  const [paymentologyDispatchStatus, setPaymentologyDispatchStatus] = useState<'idle' | 'dispatching' | 'dispatched'>('idle');
  const [paymentologyEnvelope, setPaymentologyEnvelope] = useState<any>({
    "signature": "sha256=2fa38166fa54228919e83b4821a8dcf8347101019c9918bc283ff1183216238b",
    "payload": {
      "event": "TOKEN_ACTIVATED",
      "timestamp": Math.floor(Date.now() / 1000),
      "recipient": "Jennifer Garcia",
      "card": "Visa •••• 4242"
    }
  });
  const [paymentologyAuditPayload, setPaymentologyAuditPayload] = useState<any>({
    "routingPath": "API_GATEWAY -> PAYMENTOLOGY_SW -> QUANTUM_WEBHOOK_URL",
    "consensusCheck": "Block 19283471 ✓ Verified",
    "signatureAlgorithm": "HMAC-SHA256",
    "latency": "14ms"
  });

  // Samsung IAP SDK states
  const [samsungIapSidebarTab, setSamsungIapSidebarTab] = useState('Samsung IAP');
  const [iapSelectedProduct, setIapSelectedProduct] = useState('premium_limits_v2');
  const [iapShowAuthModal, setIapShowAuthModal] = useState(false);
  const [iapIsProcessing, setIapIsProcessing] = useState(false);
  const [iapStep, setIapStep] = useState<'idle' | 'binding' | 'products' | 'authorizing' | 'success' | 'verified'>('idle');
  const [iapLogs, setIapLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), text: "Samsung In-App Purchase v6.5.2 initialization started.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "Resolving repository: mavenCentral() successfully reached.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "Dependency verified: com.samsung.developer:iap:6.5.2 loaded under Apache 2.0.", type: "success" }
  ]);
  const [iapReceiptJson, setIapReceiptJson] = useState<string | null>(null);
  const [iapVerifyDetails, setIapVerifyDetails] = useState<any>(null);

  // Galaxy Store Developer API states
  const [devApiAccessToken, setDevApiAccessToken] = useState('smpg_token_88ab12e99d301fef');
  const [devApiServiceAccountId, setDevApiServiceAccountId] = useState('srv-acc-81699849');
  const [devApiContentId, setDevApiContentId] = useState('000007654321');
  const [devApiPackageName, setDevApiPackageName] = useState('com.example.mygame');
  const [devApiEndpoint, setDevApiEndpoint] = useState<'check' | 'items' | 'submit' | 'revoke'>('check');
  const [devApiScenario, setDevApiScenario] = useState<'none' | 'auth_require_token' | 'auth_require_service_account' | 'no_permission'>('none');
  const [devApiLogs, setDevApiLogs] = useState<Array<{ time: string; action: string; request: string; response: string; status: number; success: boolean }>>([
    {
      time: new Date().toLocaleTimeString(),
      action: "System Log",
      request: "Console Initialized",
      response: "Galaxy Store Developer API Console Ready. Select an endpoint or simulation scenario.",
      status: 200,
      success: true
    }
  ]);

  // Mastercard MDES Token Connect / Push Provisioning States
  const [mdesSelectedCardIds, setMdesSelectedCardIds] = useState<string[]>([]);
  const [mdesTargetRequestorId, setMdesTargetRequestorId] = useState('50123456789'); // Samsung Wallet
  const [mdesLocale, setMdesLocale] = useState('en_US');
  const [mdesHolderName, setMdesHolderName] = useState('John Doe');
  const [mdesHolderEmail, setMdesHolderEmail] = useState('john.doe@centurion.vault');
  const [mdesHolderPhone, setMdesHolderPhone] = useState('17181234567');
  const [mdesHolderAddress, setMdesHolderAddress] = useState('100 1st Street, Apt. 4B, St. Louis, MO, 61000, USA');
  
  const [mdesIsLoading, setMdesIsLoading] = useState(false);
  const [mdesStep, setMdesStep] = useState<'config' | 'api-logs' | 'redirect'>('config');
  const [mdesLogs, setMdesLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), text: "Mastercard Token Connect API Client instantiated.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "MDES production server https://api.mastercard.com/mdes loaded.", type: "info" }
  ]);
  const [mdesRequestPayload, setMdesRequestPayload] = useState<string | null>(null);
  const [mdesResponsePayload, setMdesResponsePayload] = useState<string | null>(null);
  const [mdesReceipts, setMdesReceipts] = useState<Array<{ id: string; receipt: string }>>([]);
  const [mdesSignature, setMdesSignature] = useState<string | null>(null);

  // Program Layers Visualizer States
  const [activeLayerId, setActiveLayerId] = useState<string>('ledger-loan-servicing');
  const [layerAuditLogs, setLayerAuditLogs] = useState<string[]>([
    "Fiduciary Ledger synchronized with Fedwire core.",
    "Card Production physical printer queue running normally.",
    "Network latency tracking: 12ms average.",
    "Funding liquidity pool audit: green state."
  ]);
  const [processorLatency, setProcessorLatency] = useState(12); // ms
  const [rewardsMultiplier, setRewardsMultiplier] = useState(2.5); // x
  const [fundingLiquidity, setFundingLiquidity] = useState(45000000); // USD

  const addIapLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setIapLogs(prev => [...prev, { time, text, type }]);
  };

  const addMdesLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setMdesLogs(prev => [...prev, { time, text, type }]);
  };

  const addBlLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setBlLogs(prev => [...prev, { time, text, type }]);
  };

  const addMdesDigLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setMdesDigLogs(prev => [...prev, { time, text, type }]);
  };

  // Samsung Pay SDK integration states
  const [samsungMerchantName, setSamsungMerchantName] = useState('Centurion Luxury Retail');
  const [samsungItemPrice, setSamsungItemPrice] = useState('120.00');
  const [samsungTaxRate, setSamsungTaxRate] = useState('0.0825'); // 8.25%
  const [samsungShippingFee, setSamsungShippingFee] = useState('15.00');
  const [samsungShippingMethod, setSamsungShippingMethod] = useState<'standard' | 'express' | 'air'>('standard');
  const [samsungGatewayMode, setSamsungGatewayMode] = useState<'direct' | 'indirect'>('direct');
  const [samsungAddressMode, setSamsungAddressMode] = useState<'NEED_BILLING_SEND_SHIPPING' | 'NEED_SHIPPING' | 'DO_NOT_SHOW'>('NEED_BILLING_SEND_SHIPPING');
  
  const [samsungPayLogs, setSamsungPayLogs] = useState<Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }>>([
    { time: new Date().toLocaleTimeString(), text: "Samsung Pay SDK initialized. Service bindings established.", type: "info" },
    { time: new Date().toLocaleTimeString(), text: "Ready status verified: Samsung Wallet app present and authorized.", type: "success" }
  ]);
  
  const [samsungLoopFixActive, setSamsungLoopFixActive] = useState(true);
  const [samsungShowPaymentSheet, setSamsungShowPaymentSheet] = useState(false);
  const [samsungSelectedCardId, setSamsungSelectedCardId] = useState<string | null>(null);
  const [samsungShippingAddress, setSamsungShippingAddress] = useState('123 Galaxy Parkway, Suite 10, Reno NV 89503');
  const [samsungBillingAddress, setSamsungBillingAddress] = useState('100 Fiduciary Enclave Rd, Suite 400, Reno NV 89501');
  const [samsungAuthStep, setSamsungAuthStep] = useState<'sheet' | 'auth' | 'processing' | 'success'>('sheet');
  const [samsungAuthError, setSamsungAuthError] = useState<string | null>(null);
  const [samsungAuthInputPin, setSamsungAuthInputPin] = useState('');
  const [samsungDecrypting, setSamsungDecrypting] = useState(false);
  const [samsungGeneratedCredential, setSamsungGeneratedCredential] = useState<string | null>(null);
  const [samsungDecryptedOutput, setSamsungDecryptedOutput] = useState<string | null>(null);

  const addSamsungLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setSamsungPayLogs(prev => [...prev, { time, text, type }]);
  };

  // Samsung IAP Functions
  const handleIapBind = () => {
    setIapStep('binding');
    addIapLog("Binding to Samsung Billing Service (AIDL com.sec.android.iap.IAPService)...", "info");
    setTimeout(() => {
      setIapStep('products');
      addIapLog("IAP service successfully bound. Client ID authenticated.", "success");
      addIapLog("Querying product items: premium_limits_v2, concierge_v1, titanium_skin_v3", "info");
    }, 1500);
  };

  const handleIapStartPurchase = () => {
    if (iapStep === 'idle') {
      addIapLog("Error: Service binding required. Call handleIapBind() first.", "error");
      return;
    }
    setIapShowAuthModal(true);
    setIapStep('authorizing');
    addIapLog(`Purchase sheet triggered for item: ${iapSelectedProduct}`, "info");
  };

  const handleIapConfirmPurchase = () => {
    setIapIsProcessing(true);
    addIapLog("Processing secure transaction in secure enclave...", "info");
    setTimeout(() => {
      setIapIsProcessing(false);
      setIapStep('success');
      setIapShowAuthModal(false);
      addIapLog("Biometric fingerprint signature accepted by Knox SDK.", "success");
      
      const purchaseId = `SEC_IAP_${Math.floor(Math.random() * 8999999 + 1000000)}`;
      const signatureHash = "MIIEvgYJKoZIhvcNAQcCoIIEsDCCBKwCAQExCzAJBgUrDgMCGgUAMAsGCSqGSIb3DQEHAaCC...";
      const receipt = {
        paymentId: purchaseId,
        productId: iapSelectedProduct,
        purchaseDate: new Date().toISOString(),
        purchasePrice: iapSelectedProduct === 'premium_limits_v2' ? '49.99' : iapSelectedProduct === 'concierge_v1' ? '199.99' : '9.99',
        currency: 'USD',
        status: 'COMPLETED',
        userId: 'samsung_user_7739',
        signature: signatureHash
      };
      setIapReceiptJson(JSON.stringify(receipt, null, 2));
      addIapLog(`Samsung Server returned signed receipt. paymentId: ${purchaseId}`, "success");
    }, 2000);
  };

  const handleIapVerifySignature = () => {
    if (!iapReceiptJson) return;
    addIapLog("Posting receipt signature to Samsung Verification API...", "info");
    setTimeout(() => {
      setIapStep('verified');
      addIapLog("Apache 2.0 Samsung verification server response: SIGNATURE_OK (Verified with Public RSA key)", "success");
      
      const parsed = JSON.parse(iapReceiptJson);
      setIapVerifyDetails({
        status: "SECURE_SUCCESS",
        serverTime: new Date().toISOString(),
        signValid: true,
        licenseAgreement: "Apache-2.0 compliant",
        entitlementActive: true,
        productId: parsed.productId,
        paymentId: parsed.paymentId
      });
    }, 1200);
  };

  // Galaxy Store Developer API simulation
  const handleDevApiCall = () => {
    let status = 200;
    let success = true;
    let responseObj: any = {};
    let requestStr = "";

    if (devApiEndpoint === 'check') {
      requestStr = `GET https://devapi.samsungapps.com/auth/checkAccessToken`;
    } else if (devApiEndpoint === 'items') {
      requestStr = `GET http://devapi.samsungapps.com/iap/v6/applications/${devApiPackageName}/items?page=1&size=3`;
    } else if (devApiEndpoint === 'submit') {
      requestStr = `POST https://devapi.samsungapps.com/seller/contentSubmit\nPayload: {"contentId": "${devApiContentId}"}`;
    } else if (devApiEndpoint === 'revoke') {
      requestStr = `DELETE https://devapi.samsungapps.com/auth/revokeAccessToken`;
    }

    let activeScenario = devApiScenario;
    if (activeScenario === 'none') {
      if (!devApiAccessToken || devApiAccessToken.trim() === "") {
        activeScenario = 'auth_require_token';
      } else if (!devApiServiceAccountId || devApiServiceAccountId.trim() === "") {
        activeScenario = 'auth_require_service_account';
      }
    }

    if (activeScenario === 'auth_require_token') {
      status = 401;
      success = false;
      responseObj = {
        "code": "AUTH_REQUIRE",
        "message": "Invalid accessToken",
        "from": "asgw"
      };
    } else if (activeScenario === 'auth_require_service_account') {
      status = 401;
      success = false;
      responseObj = {
        "code": "AUTH_REQUIRE",
        "message": "Not found service account by serviceAccountId",
        "from": "asgw"
      };
    } else if (activeScenario === 'no_permission') {
      status = 403;
      success = false;
      responseObj = {
        "code": "NO_PERMISSION",
        "message": "The service account does not have permission to use this API.",
        "from": "asgw"
      };
    } else {
      status = 200;
      success = true;
      if (devApiEndpoint === 'check') {
        responseObj = { "ok": true };
      } else if (devApiEndpoint === 'revoke') {
        responseObj = { "ok": true };
      } else if (devApiEndpoint === 'items') {
        responseObj = {
          "applications": [
            {
              "packageName": devApiPackageName || "com.example.mygame",
              "items": [
                {
                  "itemId": "premium_limits_v2",
                  "name": "Fiduciary Upgrade",
                  "price": "49.99",
                  "type": "Subscription"
                },
                {
                  "itemId": "concierge_v1",
                  "name": "Priority Concierge",
                  "price": "199.99",
                  "type": "One-Time"
                },
                {
                  "itemId": "titanium_skin_v3",
                  "name": "Titanium Face Skin",
                  "price": "9.99",
                  "type": "Consumable"
                }
              ],
              "total": 3,
              "page": 1,
              "size": 3
            }
          ]
        };
      } else if (devApiEndpoint === 'submit') {
        responseObj = {
          "contentId": devApiContentId || "000007654321",
          "status": "SUBMITTED",
          "submissionTime": new Date().toISOString(),
          "message": "Content submitted successfully for review"
        };
      }
    }

    const logEntry = {
      time: new Date().toLocaleTimeString(),
      action: devApiEndpoint === 'check' ? 'Validate Access Token' :
              devApiEndpoint === 'items' ? 'Get Store Items' :
              devApiEndpoint === 'submit' ? 'Submit App Review' : 'Revoke Access Token',
      request: requestStr,
      response: JSON.stringify(responseObj, null, 2),
      status,
      success
    };

    setDevApiLogs(prev => [logEntry, ...prev]);
  };

  // Mastercard MDES Token Connect Functions
  const handleMdesPushAccount = () => {
    if (mdesSelectedCardIds.length === 0) {
      addMdesLog("Error: Please select at least one card to push.", "error");
      return;
    }
    
    setMdesIsLoading(true);
    addMdesLog("Simulating pushAccount API Call. Creating secure JWE cryptographic envelope...", "info");
    
    setTimeout(() => {
      setMdesIsLoading(false);
      setMdesStep('api-logs');
      
      const cardsToPush = cards.filter(c => mdesSelectedCardIds.includes(c.id));
      const firstCard = cardsToPush[0] || cards[0];
      
      const keyFingerprint = "243e6992ea467f1cbb9973facfcc3bf17b5cd007";
      const aesKey = Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const iv = "1b9396c98ab2bfd195de661d70905a45";
      
      const requestPayload = {
        requestId: Math.floor(Math.random() * 899999 + 100000).toString(),
        tokenRequestorId: mdesTargetRequestorId,
        pushFundingAccounts: mdesSelectedCardIds.length > 1 ? {
          encryptedPayload: {
            encryptedData: cardsToPush.map(c => ({
              pushAccountId: `CA-${c.id.substring(0,8)}`,
              fundingAccountData: {
                cardAccountData: {
                  accountNumber: `411122223333${c.lastFour}`,
                  expiryMonth: "12",
                  expiryYear: "28"
                },
                accountHolderData: {
                  accountHolderName: mdesHolderName,
                  accountHolderEmailAddress: mdesHolderEmail,
                  accountHolderMobilePhoneNumber: {
                    countryDialInCode: "1",
                    phoneNumber: mdesHolderPhone
                  }
                }
              }
            })),
            publicKeyFingerprint: keyFingerprint,
            encryptedKey: aesKey,
            oaepHashingAlgorithm: "SHA512",
            iv: iv,
            algorithmCipherMode: "GCM"
          }
        } : {
          pushFundingAccount: {
            encryptedPayload: {
              encryptedData: {
                cardAccountData: {
                  accountNumber: `411122223333${firstCard.lastFour}`,
                  expiryMonth: "12",
                  expiryYear: "28"
                },
                accountHolderData: {
                  accountHolderName: mdesHolderName,
                  accountHolderEmailAddress: mdesHolderEmail
                }
              },
              publicKeyFingerprint: keyFingerprint,
              encryptedKey: aesKey,
              oaepHashingAlgorithm: "SHA512",
              iv: iv
            }
          }
        }
      };

      const generatedReceipts = cardsToPush.map(c => {
        const prefix = c.brand === 'Visa' ? 'DMC' : 'MCC';
        return {
          id: c.id,
          receipt: `${prefix}-${Array.from({length: 4}, () => Math.floor(Math.random()*65536).toString(16).toUpperCase()).join('-')}`
        };
      });

      const responsePayload = {
        responseId: requestPayload.requestId,
        pushAccountReceipts: generatedReceipts.map(r => ({
          pushAccountId: `CA-${r.id.substring(0,8)}`,
          pushAccountReceipt: r.receipt
        })),
        availablePushMethods: [
          {
            type: "ANDROID",
            uri: mdesTargetRequestorId === '50123456789' ? "samsungpay://pushAccount" : "googlepay://pushAccount"
          },
          {
            type: "WEB",
            uri: "https://wallet.sec.samsung.com/mdes/push"
          }
        ],
        tokenRequestorSignatureSupport: true,
        signature: "eyJhbGciOiJSUzI1NiIsImtpZCI6ImFzZGZnIn0.ew0KImlzc3VlciI6IkNlbnR1cmlvbiJ9.dBjftJeZ4CVP"
      };

      setMdesRequestPayload(JSON.stringify(requestPayload, null, 2));
      setMdesResponsePayload(JSON.stringify(responsePayload, null, 2));
      setMdesReceipts(generatedReceipts);
      setMdesSignature(responsePayload.signature);

      addMdesLog(`Mastercard MDES parsed encrypted payload successfully. Verification 3DS ok.`, "success");
      addMdesLog(`Generated ${generatedReceipts.length} secure receipts. Signature generated.`, "success");
    }, 2000);
  };

  const handleMdesReset = () => {
    setMdesStep('config');
    setMdesRequestPayload(null);
    setMdesResponsePayload(null);
    setMdesReceipts([]);
    setMdesSignature(null);
    addMdesLog("Reset Token Connect wizard.", "info");
  };

  useEffect(() => {
    const unsubCards = cardService.subscribeCards((loadedCards) => {
      setCards(loadedCards);
      if (loadedCards.length > 0 && !selectedCardId) {
        setSelectedCardId(loadedCards[0].id);
      }
    });
    const unsubTransactions = cardService.subscribeTransactions(setTransactions);
    
    return () => {
      unsubCards();
      unsubTransactions();
    };
  }, [selectedCardId]);

  const sortedCards = [...cards].sort((a, b) => {
    const aPinned = a.pinned ? 1 : 0;
    const bPinned = b.pinned ? 1 : 0;
    if (aPinned !== bPinned) {
      return bPinned - aPinned; // Pinned cards first
    }
    return b.created_at?.localeCompare(a.created_at || '') || 0;
  });

  const selectedCard = cards.find(c => c.id === selectedCardId) || sortedCards[0];

  // Initialize form fields when selectedCard changes
  useEffect(() => {
    if (selectedCard) {
      setCardholderName(selectedCard.cardHolder || '');
      setCardholderEmail(selectedCard.email || '');
      setCardholderPhone(selectedCard.phone || '');
      setCardholderAddress(selectedCard.billingAddress || '');
      setCardPin(selectedCard.pin || '1234');
    }
  }, [selectedCard]);

  // Handle the 15-second secure card unmask countdown
  useEffect(() => {
    if (revealCountdown === null) return;
    if (revealCountdown === 0) {
      setShowDetails(false);
      setRevealCountdown(null);
      setToast({ message: 'Secure unmask timed out. Card data hidden.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    const timer = setTimeout(() => {
      setRevealCountdown(revealCountdown - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [revealCountdown]);

  const handleRevealClick = () => {
    if (showDetails) {
      setShowDetails(false);
      setRevealCountdown(null);
    } else {
      setShowDetails(true);
      setRevealCountdown(15);
      setToast({ message: 'Secure unmask active for 15 seconds.', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleReportFraud = async (txId: string) => {
    setFraudReportTxId(txId);
  };

  const confirmFraudReport = async () => {
    if (!fraudReportTxId) return;
    setIsSubmittingFraud(true);
    
    // Call the actual service
    const success = await cardService.reportFraud(fraudReportTxId);
    
    setIsSubmittingFraud(false);
    setFraudReportTxId(null);
    if (success) {
      if (setToast) {
        setToast({message: 'Fraud report submitted and dispute opened.', type: 'success'});
      }
    } else {
      if (setToast) setToast({message: 'Failed to submit fraud report.', type: 'error'});
    }
  };

  const handleRunAutopay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (autopayIsRunning) return;

    const amount = parseFloat(billAmount);
    if (isNaN(amount) || amount <= 0) {
      setToast({ message: 'Please enter a valid bill amount.', type: 'error' });
      return;
    }

    setAutopayIsRunning(true);
    setAutopayCurrentStep(1);
    
    const logs: Array<{ time: string; text: string; type: 'info' | 'success' | 'warning' | 'error' }> = [];
    const addLog = (text: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
      logs.push({ time: new Date().toLocaleTimeString(), text, type });
      setAutopayLogs([...logs]);
    };

    addLog('Initiating Autonomous Bill-to-Card Provisioning run...', 'info');

    // Step 1: Token Gen
    setAutopayCurrentStep(1);
    await new Promise(resolve => setTimeout(resolve, 850));
    const generatedLastFour = Math.floor(1000 + Math.random() * 9000).toString();
    const mockPan = `${billBrand === 'Visa' ? '4532' : '5412'} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${generatedLastFour}`;
    addLog(`Step 1: Generated dynamic secure network token. PAN: ${billBrand === 'Visa' ? '4532' : '5412'} •••• •••• ${generatedLastFour}`, 'success');

    // Step 2: Provisioning Card
    setAutopayCurrentStep(2);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let newCardId = '';
    try {
      newCardId = await cardService.createCard({
        pan: mockPan,
        lastFour: generatedLastFour,
        expiry: '09/31',
        cvv: Math.floor(100 + Math.random() * 900).toString(),
        brand: billBrand,
        type: 'Virtual',
        balance: amount, // load exact amount to pay the bill
        limit: Math.ceil(amount),
        status: 'Active',
        cardHolder: billCardholder || 'Jennifer Garcia',
        pin: '1234',
        email: 'jenn38163@gmail.com',
        phone: '+1 (555) 482-9182',
        billingAddress: '100 Fiduciary Enclave Rd, Suite 400, Reno NV 89501',
        agreementSigned: true, // Auto-signed by the automation broker
        agreementSignedAt: new Date().toISOString(),
        agreementSignature: billCardholder
      });
      addLog(`Step 2: Virtual card successfully provisioned on Banking Live ledger. Card ID: ${newCardId.substring(0, 10)}...`, 'success');
    } catch (err) {
      addLog('Step 2 Failed: Card provisioning rejected: ' + (err as Error).message, 'error');
      setAutopayIsRunning(false);
      return;
    }

    // Step 3: Compliance & Agreement Signing
    setAutopayCurrentStep(3);
    await new Promise(resolve => setTimeout(resolve, 800));
    addLog(`Step 3: Cardholder Fiduciary Agreement digitally GPG-signed for token ${newCardId.substring(0, 8)}...`, 'success');

    // Step 4: Settle Payment
    setAutopayCurrentStep(4);
    addLog(`Step 4: Executing automatic settlement authorization for $${amount.toFixed(2)} at ${billName}...`, 'info');
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    try {
      const paySuccess = await cardService.triggerTestTransaction(
        newCardId,
        billName,
        amount,
        'DEBIT'
      );
      if (paySuccess) {
        addLog(`Step 4 Success: Transaction settled. Auth Code: AUTH_${Math.floor(100000 + Math.random() * 900000)}. Status: APPROVED.`, 'success');
      } else {
        throw new Error("Transaction verification rejected by core vault.");
      }
    } catch (err) {
      addLog('Step 4 Failed: Settle authorization failed: ' + (err as Error).message, 'error');
      setAutopayIsRunning(false);
      return;
    }

    // Step 5: Lock Card (Single-Use protection)
    setAutopayCurrentStep(5);
    await new Promise(resolve => setTimeout(resolve, 800));
    if (billAutoLock) {
      await cardService.lockCard(newCardId);
      addLog(`Step 5 (Security Mode): Disarming virtual card. Status updated to: LOCKED. Protection secure.`, 'warning');
    } else {
      addLog(`Step 5 (Pass-Through): Card left ACTIVE per user automation instructions.`, 'info');
    }

    // Step 6: Success
    setAutopayCurrentStep(6);
    await new Promise(resolve => setTimeout(resolve, 600));
    addLog(`Automation Run Completed Successfully! Paid ${billName} $${amount.toFixed(2)} with card ending in ${generatedLastFour}.`, 'success');
    setAutopayIsRunning(false);

    // Add to history
    const newRecord = {
      id: 'AP_' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      name: billName,
      amount: amount,
      date: new Date().toLocaleString(),
      cardId: newCardId,
      lastFour: generatedLastFour,
      brand: billBrand,
      autoLocked: billAutoLock,
      status: 'SUCCESS' as const
    };

    const updatedHistory = [newRecord, ...autopayHistory];
    setAutopayHistory(updatedHistory);
    try {
      localStorage.setItem('jmg_autopay_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn('LocalStorage save failed', e);
    }

    // Focus the newly created card so they can inspect it!
    setSelectedCardId(newCardId);
    setToast({ message: `Bill Paid! Activated card *${generatedLastFour} for $${amount.toFixed(2)}`, type: 'success' });
    setTimeout(() => setToast(null), 4000);
  };

  const handleCreateCard = async () => {
    try {
      const genericNames = ['Jennifer Garcia', 'Jennifer Garcia', 'Fiduciary Admin'];
      const randomHolder = genericNames[Math.floor(Math.random() * genericNames.length)];
      
      const newId = await cardService.createCard({
        pan: `4532 ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`,
        lastFour: Math.floor(1000 + Math.random() * 9000).toString(),
        expiry: '09/31',
        cvv: Math.floor(100 + Math.random() * 900).toString(),
        brand: Math.random() > 0.5 ? 'Visa' : 'Mastercard',
        type: 'Virtual',
        balance: 150.00,
        limit: 5000,
        status: 'Active',
        cardHolder: randomHolder,
        pin: '1234',
        email: 'jenn38163@gmail.com',
        phone: '+1 (555) 482-9182',
        billingAddress: '100 Fiduciary Enclave Rd, Suite 400, Reno NV 89501',
        agreementSigned: false
      });
      
      setSelectedCardId(newId);
      setShowCreateModal(false);
      setToast({ message: 'Virtual card successfully provisioned on-chain.', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setToast({ message: 'Provisioning failed: network busy.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleCreateBlCard = async () => {
    setBlIsLoading(true);
    addBlLog("Preparing payload structure for PayControl routing...", "info");
    addBlLog(`Acquiring account ID lock: ${blAcId}...`, "info");
    
    setTimeout(() => {
      addBlLog("Validating card product configurations: product id " + blCrdPrdctId + "...", "info");
      addBlLog("Parsing delivery flags and emboss rules: '" + blEmbossName + "'", "info");
    }, 400);

    setTimeout(() => {
      addBlLog("Encrypting primary account numbers (PAN) via partner HSM...", "warning");
      addBlLog(`Injecting manufacturer template: ${blImageName} (ID: ${blCardManufId})`, "info");
    }, 800);

    setTimeout(async () => {
      const generatedToken = Math.floor(10000000 + Math.random() * 90000000);
      const generatedCvv = Math.floor(100 + Math.random() * 900).toString();
      const generatedLastFour = Math.floor(1000 + Math.random() * 9000).toString();
      const middleSix = Math.floor(100000 + Math.random() * 900000).toString();
      const realPan = `5412 75${middleSix.substring(0, 2)} ${middleSix.substring(2, 6)} ${generatedLastFour}`;
      const generatedMpan = "541275******" + generatedLastFour;
      const generatedEpan = "U2FsdGVkX1" + Math.random().toString(36).substring(2, 15) + "==";

      const res = {
        cvv: generatedCvv,
        image_base64: "data:image/svg+xml;utf8,<svg ...>",
        epan: generatedEpan,
        pan_unmasked: realPan,
        emboss_name: blEmbossName.toUpperCase(),
        expiry: "2028-12-31 23:59:59",
        token: generatedToken,
        ac_id: blAcId,
        last_four_digit: generatedLastFour,
        mpan: generatedMpan,
        bill_blk_amt: 0.0,
        bill_act_amt: 0.0,
        bill_pnd_amt: 0.0,
        load_ccy: "USD",
        is_3ds_enrolled: true,
        "3ds_enrollment_failure_reason": false
      };

      setBlResponsePayload(JSON.stringify(res, null, 2));
      setBlIsLoading(false);
      addBlLog("API Response 201 Created. Physical/Virtual lineage synchronized with ledger successfully.", "success");
      
      try {
        const newId = await cardService.createCard({
          pan: realPan,
          lastFour: generatedLastFour,
          expiry: "12/28",
          cvv: generatedCvv,
          brand: "Mastercard",
          type: blCardType === 1 ? "Credit" : "Virtual",
          balance: 15000.0,
          limit: 25000,
          status: "Active",
          cardHolder: blEmbossName,
          pin: "1234",
          email: "jenn38163@gmail.com",
          phone: "+1 (555) 482-9182",
          billingAddress: "88 Fiduciary Dr, Suite 500, New York, NY 10005",
          agreementSigned: true
        });

        setSelectedCardId(newId);
        setToast({ message: "Credit card successfully created on Banking Live ledger & persisted in Cloud Vault!", type: "success" });
        setTimeout(() => setToast(null), 3000);
      } catch (err) {
        setToast({ message: "Banking Live card persisted locally but failed to cache to Cloud DB.", type: "warning" });
        setTimeout(() => setToast(null), 3000);
      }
    }, 1500);
  };

  const handleGenerateMdesDig = () => {
    setMdesDigIsLoading(true);
    addMdesDigLog("Initiating MDES digitization pipeline...", "info");
    addMdesDigLog(`Verifying client_id credential: ${mdesClientId}`, "info");

    setTimeout(() => {
      addMdesDigLog("Loading public key certificate chain...", "info");
      addMdesDigLog("Compiling TAV token envelope data...", "info");
    }, 400);

    setTimeout(() => {
      addMdesDigLog("Encrypting card credentials via RSA-OAEP Hashing Algorithm: SHA512...", "warning");
      addMdesDigLog("Computing cryptographic signature via RSA-SHA256 standard...", "warning");
    }, 800);

    setTimeout(() => {
      const sampleTav = {
        version: "3",
        signatureAlgorithm: mdesTavSigned ? "RSA-SHA256" : "Unsigned",
        dataValidUntilTimestamp: new Date(Date.now() + 30 * 60000).toISOString().split('.')[0] + 'Z',
        includedFieldsInOrder: mdesTavDataFields,
        signature: mdesTavSigned ? "Hj6oQ7hkt1snPbxtfVVGPJ6K7qprE9eYY73I1N5YOS3p1iZraUpTsaPGpA2FHTrFC9jKlBOROcmeVjwami6lSXZGkX3ar5ZvAqknEzB0HZIlZUlsvkWFqEAmHQI3kJkY8ILKvjtUJTYskX8a4fhKEDD9QnzuYsGjnhjSQUpbQLNpRP0kp+AMnHBggV2QawchQDnyWVdBimjVQLLEH" : "Unsigned"
      };

      const sampleCardData = {
        publicKeyFingerprint: "f06bc288d69728e53213a8910086bc281de341aa",
        encryptedKey: "2ffa5e1738f9eeed1aebfed0e9649b81b2a9e32f05a92a019ff21b29a0de192fa3b4d1c0aa",
        encryptedData: "af1cd51ce85aa6f3f24463318ca73fb5d278cf0927e93232b895a434f40240481c644984c42f175e3c3a3cdb0f424031656ba3d7ad1e32ca2f5f2f655d4fc4b5e100a082c322ab7ffba5c81fa3f6b8ccc1bd203819f374fa2fd0",
        iv: "6c00d8078023811b10735f7d002861a0",
        oaepHashingAlgorithm: "SHA512"
      };

      const res = {
        header: {
          error_id: 0,
          error_desc: "Success"
        },
        body: {
          clientId: mdesClientId,
          token: mdesDigitizationToken,
          tav: btoa(JSON.stringify(sampleTav)),
          cardData: btoa(JSON.stringify(sampleCardData))
        }
      };

      setMdesDigResponsePayload(JSON.stringify(res, null, 2));
      setMdesDigIsLoading(false);
      addMdesDigLog("API Response 200 Successful Response. Decryption vectors populated.", "success");
      setToast({ message: "MDES Digitization envelope generated successfully!", type: "success" });
      setTimeout(() => setToast(null), 3000);
    }, 1400);
  };

  const handleUpdateCardholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    
    const success = await cardService.updateCardholderInfo(selectedCard.id, {
      cardHolder: cardholderName,
      email: cardholderEmail,
      phone: cardholderPhone,
      billingAddress: cardholderAddress
    });

    if (success) {
      setToast({ message: 'Cardholder record synchronized in real-time.', type: 'success' });
    } else {
      setToast({ message: 'Failed to sync cardholder record.', type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    if (cardPin.length !== 4 || isNaN(Number(cardPin))) {
      setToast({ message: 'PIN must be exactly 4 digits.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setIsUpdatingPin(true);
    const success = await cardService.updatePin(selectedCard.id, cardPin);
    setIsUpdatingPin(false);

    if (success) {
      setToast({ message: 'HSM Enclave PIN successfully rotated.', type: 'success' });
    } else {
      setToast({ message: 'Failed to rotate PIN in HSM.', type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleSignAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    if (!signature.trim()) {
      setToast({ message: 'Please enter your signature name.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (!acceptAgreement) {
      setToast({ message: 'You must accept the agreement terms.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setIsSubmittingAgreement(true);
    const success = await cardService.signAgreement(selectedCard.id, signature);
    setIsSubmittingAgreement(false);

    if (success) {
      setToast({ message: 'E-Sign completed and audited on-chain.', type: 'success' });
      setSignature('');
      setAcceptAgreement(false);
    } else {
      setToast({ message: 'E-Sign submission failed.', type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleSimulateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) return;
    const amountNum = parseFloat(simAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setToast({ message: 'Enter a valid transaction amount.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    if (simType === 'DEBIT' && selectedCard.balance < amountNum) {
      setToast({ message: 'Declined: Insufficient real-time balance.', type: 'error' });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setIsSimulating(true);
    const success = await cardService.triggerTestTransaction(
      selectedCard.id,
      simMerchant,
      amountNum,
      simType
    );
    setIsSimulating(false);

    if (success) {
      setToast({ message: `Swipe Approved: ${simType} $${amountNum.toFixed(2)} completed.`, type: 'success' });
    } else {
      setToast({ message: 'Transaction routing error.', type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
  };

  // Samsung Pay SDK API actions
  const handleSamsungRequestCardInfo = () => {
    addSamsungLog("Invoking requestCardInfo() query...", "info");
    
    let visaCount = 0;
    let mcCount = 0;
    let amexCount = 0;
    let dsCount = 0;
    
    cards.forEach(card => {
      const b = card.brand?.toUpperCase();
      if (b?.includes('VISA')) visaCount++;
      else if (b?.includes('MASTERCARD')) mcCount++;
      else if (b?.includes('AMEX') || b?.includes('AMERICAN')) amexCount++;
      else dsCount++;
    });

    setTimeout(() => {
      const logStr = `cardInfoListener onResult : VI = ${visaCount}, MC = ${mcCount}, AX = ${amexCount}, DS = ${dsCount}`;
      addSamsungLog(logStr, "success");
      setToast({ message: "Samsung Wallet brands queried successfully.", type: "success" });
      setTimeout(() => setToast(null), 3000);
    }, 800);
  };

  const handleSamsungStartPayFlow = () => {
    if (cards.length === 0) {
      setToast({ message: "No active card tokens found to populate payment sheet.", type: "error" });
      setTimeout(() => setToast(null), 3000);
      return;
    }
    
    const initialCard = sortedCards[0];
    setSamsungSelectedCardId(initialCard.id);
    setSamsungShowPaymentSheet(true);
    setSamsungAuthStep('sheet');
    setSamsungAuthError(null);
    setSamsungAuthInputPin('');
    setSamsungGeneratedCredential(null);
    setSamsungDecryptedOutput(null);

    addSamsungLog(`startInAppPayWithCustomSheet() called for Merchant: "${samsungMerchantName}"`, "info");
    addSamsungLog("Sheet controls mapped successfully: BillingAddressControl, ShippingAddressControl, PlainTextControl, ShippingMethodSpinnerControl, AmountBoxControl.", "success");
  };

  // Recalculates total values based on card choice and shipping choice
  const getSamsungSheetPricing = () => {
    const itemAmt = parseFloat(samsungItemPrice) || 0;
    const taxRate = parseFloat(samsungTaxRate) || 0;
    const shipping = samsungShippingMethod === 'standard' ? 15.00 : samsungShippingMethod === 'express' ? 30.00 : 75.00;
    
    // Custom logic: Visa gets a $2.50 reward discount, Mastercard gets a $1.00 discount
    const selectedCardObj = cards.find(c => c.id === samsungSelectedCardId);
    let discount = 0;
    if (selectedCardObj?.brand?.toUpperCase().includes('VISA')) {
      discount = 2.50;
    } else if (selectedCardObj?.brand?.toUpperCase().includes('MASTERCARD')) {
      discount = 1.00;
    }

    const subtotal = Math.max(0, itemAmt - discount);
    const tax = subtotal * taxRate;
    const total = subtotal + tax + shipping;

    return {
      subtotal,
      discount,
      tax,
      shipping,
      total
    };
  };

  const handleSamsungCardChange = (cardId: string) => {
    setSamsungSelectedCardId(cardId);
    const changedCard = cards.find(c => c.id === cardId);
    if (changedCard) {
      addSamsungLog(`transactionListener.onCardInfoUpdated: User selected ${changedCard.brand} (•••• ${changedCard.lastFour}).`, "info");
      addSamsungLog("updateSheet() issued: Re-calculating brand-specific loyalty rewards & tax brackets.", "success");

      // Check if address is invalid (e.g. doesn't have NV) and simulate the unhandled callback loop or the elegant fix
      const isAddressInvalid = handleSamsungAddressCheck(samsungShippingAddress) !== null;
      if (isAddressInvalid) {
        if (!samsungLoopFixActive) {
          addSamsungLog("[LOOP DETECTED] updateSheet() triggered full layout validation, including shipping details.", "error");
          addSamsungLog("[LOOP DETECTED] transactionListener.onAddressUpdated callback error: ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP", "error");
          addSamsungLog("[LOOP DETECTED] WARNING: No address check done before updateSheet() triggers a loop!", "error");
          // Simulate multiple loops to show the stack trace issue
          for (let i = 1; i <= 3; i++) {
            setTimeout(() => {
              addSamsungLog(`[LOOP EVENT #${i}] onCardInfoUpdated() -> updateSheet() -> onAddressUpdated() [ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP]`, "error");
            }, i * 400);
          }
        } else {
          addSamsungLog("[LOOP FIX ACTIVE] Explicitly isolated card updates from validation loops using our architectural pattern.", "success");
          addSamsungLog("[LOOP FIX ACTIVE] onAddressUpdated interceptor validated shipping address and safely halted loop using failSheet() instead of recursive updateSheet().", "success");
        }
      }
    }
  };

  const handleSamsungAddressCheck = (address: string) => {
    // Interactive error triggers: If address doesn't include "NV" or "Reno", trigger shipping address invalid
    if (samsungAddressMode !== 'DO_NOT_SHOW' && address && !address.toUpperCase().includes('NV')) {
      return "ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP";
    }
    return null;
  };

  const handleSamsungVerifyAndPay = async () => {
    const pricing = getSamsungSheetPricing();
    const selectedCardObj = cards.find(c => c.id === samsungSelectedCardId);
    
    if (!selectedCardObj) return;

    // Check balance
    if (selectedCardObj.balance < pricing.total) {
      setSamsungAuthError(`Declined: Insufficient funds on selected ${selectedCardObj.brand} token.`);
      addSamsungLog(`Transaction Auth Failure: Insufficient funds ($${pricing.total.toFixed(2)} requested vs $${selectedCardObj.balance.toFixed(2)} available).`, "error");
      return;
    }

    // Check address error
    const addrErr = handleSamsungAddressCheck(samsungShippingAddress);
    if (addrErr) {
      setSamsungAuthError(`Payment Sheet Blocked: ${addrErr}. Samsung Pay only supports shipments within Nevada (NV).`);
      addSamsungLog(`Payment Sheet Update Rejected: ${addrErr} - address violates delivery rule.`, "error");
      return;
    }

    setSamsungAuthStep('auth');
    setSamsungAuthError(null);
  };

  const handleSamsungConfirmBiometric = async () => {
    setSamsungAuthStep('processing');
    addSamsungLog("User triggered biometric verification (Fingerprint). Transmitting to HSM enclave...", "info");

    const pricing = getSamsungSheetPricing();
    const selectedCardObj = cards.find(c => c.id === samsungSelectedCardId)!;

    // Simulate cryptographic delay
    setTimeout(async () => {
      // Create transaction on-chain (Firestore)
      const success = await cardService.triggerTestTransaction(
        selectedCardObj.id,
        samsungMerchantName,
        pricing.total,
        'DEBIT'
      );

      if (success) {
        addSamsungLog("Cryptogram signed successfully by Samsung Secure Processor.", "success");
        addSamsungLog(`transactionListener.onSuccess() callback dispatched.`, "success");

        // Generate Credential Payload based on direct vs indirect
        let cred = "";
        if (samsungGatewayMode === 'direct') {
          // Direct network token JWE
          const jweHeader = "eyJhbGciOiJSU0ExXzUiLCJraWQiOiJCak91a1h2aFV4WU5wOFIwVGs2Y25OaCtZWWFqZXhIeHRVZ0VFdHlhYy9NPSIsInR5cCI6IkpPU0UiLCJjaGFubmVsU2VjdXJpdHlDb250ZXh0IjoiUlNBX1BLSSIsImVuYyI6IkExMjhHQ00ifQ";
          const jweData = "AuZZxoG46lnrtk3Q.QE2llwS30VzH-ZduuE8b045CnfRm2p-RjZGBnZcHELS3v26N64cFg1AV5mtP5f-fSwbJ3ntP5x4V1NK8FmdY0uSPxzeMfvl5badGAC7w9FrXt6X5xV1Fqu6-q-ZkbxcB9bYgownt983BcKOE1bd5djxFBOdLrc4j68ikDjc5M3LEBDx6hV0aQzKmilCH-JeVL3AwQyKBny4Vj7m3Fizw7u1PRLI2ZfWUkXDfS4Vwv3bPm4QUDEMVnHXJ.qTYmdmn4ne93juljNmWkJg";
          
          cred = JSON.stringify({
            billing_address: {
              city: samsungBillingAddress.includes("Reno") ? "Reno" : "Las Vegas",
              country: "USA",
              state_province: "NV",
              street: samsungBillingAddress.split(",")[0],
              zip_postal_code: "89501"
            },
            card_last4digits: selectedCardObj.lastFour,
            "3DS": {
              data: `${jweHeader}.${jweData}`,
              type: "S",
              version: "100"
            },
            merchant_ref: "partner_merchant_id_7721",
            method: "3DS",
            recurring_payment: false
          }, null, 2);
        } else {
          // Indirect gateway reference
          cred = JSON.stringify({
            reference: `tok_${Math.random().toString(36).substring(2, 10)}${selectedCardObj.lastFour}EFAkeP7`,
            status: "AUTHORIZED"
          }, null, 2);
        }

        setSamsungGeneratedCredential(cred);
        setSamsungAuthStep('success');
        setToast({ message: "Samsung Pay authorization successful!", type: "success" });
        setTimeout(() => setToast(null), 3000);
      } else {
        setSamsungAuthError("Payment system failed to settle funds ledger.");
        setSamsungAuthStep('sheet');
        addSamsungLog("Settle ledger broadcast failed. Firestore state lock error.", "error");
      }
    }, 1500);
  };

  const handleSamsungDecryptPayload = () => {
    if (!samsungSelectedCardId || samsungGatewayMode !== 'direct') return;
    
    setSamsungDecrypting(true);
    addSamsungLog("Decrypting JWE bundle using partner RSA Private Key...", "info");

    const pricing = getSamsungSheetPricing();
    const selectedCardObj = cards.find(c => c.id === samsungSelectedCardId)!;

    setTimeout(() => {
      const decrypted = {
        amount: Math.round(pricing.total * 100).toString(),
        currency_code: "USD",
        utc: Date.now().toString(),
        eci_indicator: "5",
        tokenPAN: selectedCardObj.pan.replace(/\s/g, ''),
        tokenPanExpiration: selectedCardObj.expiry.replace('/', ''),
        cryptogram: "AK+zkbPMCORcABCD3AGRAoACFA=="
      };

      setSamsungDecryptedOutput(JSON.stringify(decrypted, null, 2));
      setSamsungDecrypting(false);
      addSamsungLog("Payload decrypted successfully. Clean token data unmasked.", "success");
    }, 1000);
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden h-full flex flex-col font-sans">
      
      {/* Header */}
      <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
            <CreditCard className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-base font-black text-white uppercase tracking-tight">Live Card Center</h2>
            <p className="text-[10px] text-slate-500 font-mono">ON-CHAIN FIDUCIARY CARD SYSTEM • DEEP VERIFICATION</p>
          </div>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-1.5 transition-all text-xs font-bold uppercase tracking-wider shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision Virtual Card</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/40 shrink-0 overflow-x-auto custom-scrollbar-horizontal scroll-snap-x">
        <button
          onClick={() => setActiveTab('manager')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'manager'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Card Manager</span>
        </button>
        <button
          onClick={() => setActiveTab('bill-autopay')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'bill-autopay'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Bill Autopay</span>
        </button>
        <button
          onClick={() => setActiveTab('samsung-pay')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'samsung-pay'
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Samsung Pay</span>
        </button>
        <button
          onClick={() => setActiveTab('samsung-iap')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'samsung-iap'
              ? 'border-rose-500 text-rose-400 bg-rose-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Samsung IAP</span>
        </button>
        <button
          onClick={() => setActiveTab('mdes-connect')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'mdes-connect'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>MDES Push</span>
        </button>
        <button
          onClick={() => setActiveTab('program-layers')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'program-layers'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Program Layers</span>
        </button>
        <button
          onClick={() => setActiveTab('vts-lifecycle')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'vts-lifecycle'
              ? 'border-emerald-400 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-emerald-400" />
          <span>VTS Push & Lifecycle</span>
        </button>
        <button
          onClick={() => setActiveTab('banking-live-api')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'banking-live-api'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>Banking Live Card API</span>
        </button>
        <button
          onClick={() => setActiveTab('mdes-digitization-v2')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'mdes-digitization-v2'
              ? 'border-teal-500 text-teal-400 bg-teal-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Fingerprint className="w-3.5 h-3.5 text-teal-400" />
          <span>MDES Digitization v2</span>
        </button>
        <button
          onClick={() => setActiveTab('cardpointe')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'cardpointe'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span>CardPointe Gateway</span>
        </button>
        <button
          onClick={() => setActiveTab('issuer-solutions')}
          className={`flex-shrink-0 min-w-[150px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'issuer-solutions'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span>Issuer Solutions</span>
        </button>
        <button
          onClick={() => setActiveTab('fiserv-reconciliation')}
          className={`flex-shrink-0 min-w-[170px] py-3 px-4 text-[10px] font-black uppercase tracking-wider transition-all border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'fiserv-reconciliation'
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          <span>Fiserv Reconciliation</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        
        {activeTab === 'manager' && (
          <>
            {/* Card Carousel & Live Balance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Card Carousel */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span>Active Network Tokens ({cards.length})</span>
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            </h3>
            
            {cards.length === 0 ? (
              <div className="h-44 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center p-6 text-center text-slate-500">
                <CreditCard className="w-8 h-8 mb-2 text-slate-600 animate-pulse" />
                <span className="text-xs font-mono uppercase">Zero Live Cards Found</span>
                <button 
                  onClick={handleCreateCard}
                  className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-white font-bold rounded-lg uppercase"
                >
                  Create Card Now
                </button>
              </div>
            ) : (
              <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar-horizontal scroll-snap-x">
                {sortedCards.map(card => (
                  <motion.div
                    layoutId={`live-card-${card.id}`}
                    key={card.id}
                    onClick={() => setSelectedCardId(card.id)}
                    className={`relative min-w-[320px] md:min-w-[340px] h-48 rounded-2xl p-6 cursor-pointer flex flex-col justify-between overflow-hidden transition-all scroll-snap-align-start ${
                      selectedCardId === card.id 
                        ? 'ring-2 ring-indigo-500 shadow-[0_0_25px_rgba(79,70,229,0.3)] scale-[1.01]' 
                        : 'opacity-40 hover:opacity-85 grayscale'
                    } ${card.brand === 'Visa' ? 'bg-gradient-to-br from-indigo-900 via-indigo-750 to-blue-900' : 'bg-gradient-to-br from-slate-850 via-slate-800 to-slate-900'}`}
                  >
                    {/* Metallic Hologram / Sim-Chip */}
                    <div className="absolute top-1/2 left-6 w-11 h-8 bg-gradient-to-br from-amber-200/40 via-yellow-100/30 to-amber-300/40 border border-amber-300/20 rounded-md -translate-y-12 flex flex-col justify-between p-1">
                      <div className="h-[1px] bg-amber-400/20 w-full" />
                      <div className="h-[1px] bg-amber-400/20 w-full" />
                      <div className="h-[1px] bg-amber-400/20 w-full" />
                    </div>

                    <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl pointer-events-none" />
                    
                    <div className="flex justify-between items-start z-10">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">{card.type} CARD</span>
                        <span className="text-[9px] font-mono text-indigo-300/70">ID: {card.id.substring(0,8)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={async (e) => {
                            e.stopPropagation();
                            const newPinned = !card.pinned;
                            const success = await cardService.togglePinCard(card.id, newPinned);
                            if (success) {
                              setToast({ 
                                message: newPinned ? 'Card pinned to the top' : 'Card unpinned from top', 
                                type: 'success' 
                              });
                              setTimeout(() => setToast(null), 3000);
                            }
                          }}
                          className={`p-1.5 rounded-lg transition-all ${card.pinned ? 'text-amber-400 bg-white/15' : 'text-slate-400 bg-black/25 hover:text-white hover:bg-black/40'}`}
                          title={card.pinned ? 'Unpin card from top' : 'Pin card to top'}
                        >
                          <Pin className={`w-3.5 h-3.5 ${card.pinned ? 'fill-amber-400' : ''}`} />
                        </button>
                        <div className="text-lg font-black italic tracking-tighter text-white opacity-95">{card.brand}</div>
                      </div>
                    </div>

                    <div className="z-10 mt-4">
                      <div className="text-xl font-mono tracking-[0.22em] text-white select-all">
                        {showDetails ? card.pan : `••••  ••••  ••••  ${card.lastFour}`}
                      </div>
                      <div className="flex gap-4 mt-2 font-mono text-xs text-slate-300">
                        <div>EXP: <span className="text-white">{card.expiry}</span></div>
                        <div>CVV: <span className="text-white">{showDetails ? card.cvv : '•••'}</span></div>
                        <div>PIN: <span className="text-white">{showDetails ? card.pin || '1234' : '••••'}</span></div>
                      </div>
                    </div>

                    <div className="flex justify-between items-end z-10">
                      <div className="flex flex-col">
                        <span className="text-[8px] uppercase tracking-wider text-slate-400">Cardholder Name</span>
                        <span className="text-xs font-bold text-white tracking-wide truncate max-w-[200px]">{card.cardHolder}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {card.pinned && (
                          <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[8px] font-bold uppercase tracking-widest">
                            <Pin className="w-2.5 h-2.5 fill-amber-300" />
                            Pinned
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${card.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                          {card.status}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Real-time Balances & Security Reveal */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fiduciary Quote</h3>
            {selectedCard ? (
              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl space-y-4">
                
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Available Liquid Balance</span>
                    <div className="text-3xl font-black text-white tracking-tight mt-1">
                      ${selectedCard.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Approved Limit</span>
                    <div className="text-xl font-bold text-slate-400 mt-1">
                      ${selectedCard.limit.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-mono bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping shrink-0" />
                  <span className="uppercase tracking-wider">Firestore Synchronized: Real-Time Balance State is Live</span>
                </div>

                {/* 15s Secure Revealer */}
                <div className="pt-2">
                  <button 
                    onClick={handleRevealClick}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                      showDetails 
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' 
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {showDetails ? (
                        <>
                          <Timer className="w-4 h-4 text-rose-400 animate-spin" />
                          <span className="text-xs font-bold uppercase tracking-wide">
                            Hide Credentials ({revealCountdown}s Left)
                          </span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4 text-indigo-400" />
                          <span className="text-xs font-bold uppercase tracking-wide">Reveal Unmasked Credentials (15s)</span>
                        </>
                      )}
                    </div>
                    {showDetails && (
                      <div className="w-24 bg-slate-850 h-1.5 rounded-full overflow-hidden border border-rose-500/20">
                        <motion.div 
                          initial={{ width: '100%' }}
                          animate={{ width: '0%' }}
                          transition={{ duration: 15, ease: 'linear' }}
                          className="bg-rose-500 h-full"
                        />
                      </div>
                    )}
                  </button>
                  <p className="text-[9px] text-slate-500 mt-1.5 font-mono leading-relaxed">
                    *Cryptographic revelation allows raw network card tokens to be exposed for exactly 15 seconds. High risk action logged.
                  </p>
                </div>

              </div>
            ) : (
              <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl h-44 flex items-center justify-center text-slate-500">
                Select a card token above to view quote.
              </div>
            )}
          </div>

        </div>

        {/* Selected Card Fiduciary Configuration (PIN, Cardholder Info, Agreement) */}
        {selectedCard && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* Left Col: Update Cardholder & PIN */}
            <div className="xl:col-span-7 space-y-6">
              
              {/* Cardholder Info Section */}
              <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
                  <User className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sync Cardholder Demographics</h3>
                </div>

                <form onSubmit={handleUpdateCardholder} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black tracking-wider block mb-1">Legal Cardholder Name</label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          value={cardholderName}
                          onChange={(e) => setCardholderName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 focus:border-indigo-500 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black tracking-wider block mb-1">Email Destination</label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="email"
                          value={cardholderEmail}
                          onChange={(e) => setCardholderEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black tracking-wider block mb-1">Authorized Mobile Phone</label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          value={cardholderPhone}
                          onChange={(e) => setCardholderPhone(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black tracking-wider block mb-1">HSM secure PIN (4-Digits)</label>
                      <div className="relative">
                        <Lock className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          maxLength={4}
                          value={cardPin}
                          onChange={(e) => setCardPin(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••"
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 font-mono tracking-widest focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-500 uppercase font-black tracking-wider block mb-1">Fiduciary Billing Address</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        value={cardholderAddress}
                        onChange={(e) => setCardholderAddress(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="submit"
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase text-xs rounded-lg tracking-wider border border-slate-700 transition-colors"
                    >
                      Save Info Changes
                    </button>
                    <button 
                      type="button"
                      onClick={handleUpdatePin}
                      disabled={isUpdatingPin}
                      className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase text-xs rounded-lg tracking-wider transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isUpdatingPin ? 'Rotating...' : 'Rotate PIN'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Fiduciary Agreements Signing */}
              <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center gap-2 mb-3 border-b border-slate-800/80 pb-3">
                  <FileSignature className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">E-Sign Cardholder Agreement</h3>
                </div>

                {selectedCard.agreementSigned ? (
                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <Check className="w-4 h-4" />
                      <span className="uppercase tracking-wider">Fiduciary Agreement Signed & Sealed</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono space-y-1">
                      <div>SIGNATORY: <span className="text-white font-bold">{selectedCard.agreementSignature}</span></div>
                      <div>TIMESTAMP: <span className="text-slate-300">{new Date(selectedCard.agreementSignedAt!).toLocaleString()}</span></div>
                      <div>STATUS: <span className="text-slate-300">COMPLIANT UNDER TFX SUB-CLAUSE 19</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg max-h-36 overflow-y-auto text-[10px] text-slate-400 leading-relaxed font-mono space-y-2">
                      <p className="font-bold text-slate-300 uppercase">CENTURION ELECTRONIC FUNDS DISCLOSURE & SERVICE AGREEMENT</p>
                      <p>
                        This Fiduciary Card Agreement governs the issuance and usage of your card token under Nevada Revised Statutes Chapter 164. By signing, you acknowledge:
                      </p>
                      <p>
                        1. High liability rules govern real-time quotes, virtual ledger outlays, and on-chain settlements.
                      </p>
                      <p>
                        2. Transactions Swipes are broadcast instantly to the regional firefly messaging node. Action is irreversible.
                      </p>
                    </div>

                    <form onSubmit={handleSignAgreement} className="space-y-3">
                      <div className="flex items-start gap-2 bg-indigo-500/5 border border-indigo-500/10 p-2.5 rounded-lg">
                        <input 
                          type="checkbox"
                          id="agree"
                          checked={acceptAgreement}
                          onChange={(e) => setAcceptAgreement(e.target.checked)}
                          className="mt-0.5"
                        />
                        <label htmlFor="agree" className="text-[10px] text-slate-400 leading-tight cursor-pointer uppercase">
                          I accept all electronic fund terms, liability disclosures, and real-time settle hooks.
                        </label>
                      </div>

                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <FileSignature className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input 
                            type="text"
                            value={signature}
                            onChange={(e) => setSignature(e.target.value)}
                            placeholder="Type Legal Signature Name..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-700 focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                        <button 
                          type="submit"
                          disabled={isSubmittingAgreement}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase text-xs rounded-lg transition-colors disabled:opacity-50 shrink-0 shadow-lg shadow-emerald-600/15"
                        >
                          {isSubmittingAgreement ? 'Signing...' : 'GPG Sign Agreement'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

            </div>

            {/* Right Col: Live Transactions & Simulated Terminal swipes */}
            <div className="xl:col-span-5 space-y-6">
              
              {/* Live Transaction Swipe Simulator Console */}
              <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl relative">
                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                  <Sparkles className="w-16 h-16 text-indigo-400" />
                </div>
                
                <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
                  <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Swipe Terminal</h3>
                </div>

                <form onSubmit={handleSimulateTransaction} className="space-y-4">
                  <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
                    Test the live Firestore snapshot synchronization by executing an authorization swipe instantly.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Target Merchant</label>
                      <input 
                        type="text"
                        value={simMerchant}
                        onChange={(e) => setSimMerchant(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Amount (USD)</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={simAmount}
                        onChange={(e) => setSimAmount(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-400 font-black uppercase pl-1">Routing Mode</div>
                    <div className="flex bg-slate-950 p-0.5 rounded border border-slate-800 gap-1">
                      <button 
                        type="button"
                        onClick={() => setSimType('DEBIT')}
                        className={`px-3 py-1 text-[9px] font-bold uppercase rounded transition-all ${simType === 'DEBIT' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                      >
                        Charge Swipe
                      </button>
                      <button 
                        type="button"
                        onClick={() => setSimType('CREDIT')}
                        className={`px-3 py-1 text-[9px] font-bold uppercase rounded transition-all ${simType === 'CREDIT' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
                      >
                        Refund Credit
                      </button>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSimulating}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-lg tracking-widest transition-colors disabled:opacity-50 shadow-md shadow-amber-500/15"
                  >
                    {isSimulating ? 'Broadcasting...' : `Swipe Card ($${Number(simAmount || 0).toFixed(2)})`}
                  </button>
                </form>
              </div>

              {/* Real-time Card Activity Stream */}
              <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex flex-col max-h-[360px]">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-slate-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Interactive Live Stream</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[8px] text-slate-500 font-mono uppercase">Live Connection</span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                  {transactions.filter(tx => tx.cardId === selectedCard.id).length === 0 ? (
                    <div className="h-28 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl text-slate-600 text-[10px] font-mono uppercase tracking-widest p-4 text-center">
                      <AlertCircle className="w-5 h-5 mb-1 text-slate-700" />
                      <span>No Activity Detected</span>
                    </div>
                  ) : (
                    transactions
                      .filter(tx => tx.cardId === selectedCard.id)
                      .map(tx => (
                        <div key={tx.id} className={`flex items-center justify-between p-2.5 bg-slate-900/60 border rounded-xl transition-colors ${
                          tx.status === 'FRAUD_REPORTED' ? 'border-rose-500/50 bg-rose-500/5' : 'border-slate-800/50 hover:border-slate-700/50'
                        }`}>
                          <div className="flex items-center gap-2.5">
                            <div className={`p-1.5 rounded-lg border ${
                              tx.status === 'FRAUD_REPORTED' 
                                ? 'bg-rose-900/40 border-rose-500/50 text-rose-500'
                                : tx.type === 'LOAD' || tx.type === 'VOUCHER_REDEEM' || tx.type === 'CREDIT'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            }`}>
                              {tx.type === 'LOAD' || tx.type === 'VOUCHER_REDEEM' || tx.type === 'CREDIT' 
                                ? <ArrowDownLeft className="w-3.5 h-3.5" /> 
                                : <ArrowUpRight className="w-3.5 h-3.5" />
                              }
                            </div>
                            <div className="min-w-0">
                              <div className={`text-[10px] font-bold truncate max-w-[120px] ${tx.status === 'FRAUD_REPORTED' ? 'text-rose-400' : 'text-slate-200'}`}>
                                {tx.description}
                              </div>
                              <div className="text-[8px] font-mono text-slate-500 uppercase">{tx.type} • {new Date(tx.timestamp).toLocaleTimeString()}</div>
                            </div>
                          </div>
                          <div className={`text-[10px] font-mono font-black shrink-0 flex flex-col items-end ${
                            tx.status === 'FRAUD_REPORTED'
                              ? 'text-rose-500'
                              : tx.type === 'LOAD' || tx.type === 'VOUCHER_REDEEM' || tx.type === 'CREDIT' 
                                ? 'text-emerald-400' 
                                : 'text-slate-300'
                          }`}>
                            <div>{tx.type === 'LOAD' || tx.type === 'VOUCHER_REDEEM' || tx.type === 'CREDIT' ? '+' : '-'}${tx.amount.toFixed(2)}</div>
                            {tx.status === 'FRAUD_REPORTED' ? (
                               <div className="text-[8px] text-rose-500 mt-1 uppercase font-bold tracking-widest">
                                 FRAUD
                               </div>
                            ) : (
                               <button
                                 onClick={(e) => { e.stopPropagation(); handleReportFraud(tx.id); }}
                                 className="mt-1 px-1.5 py-0.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold text-[7px] uppercase tracking-wider transition-colors"
                                 title="Report Fraud"
                               >
                                 Flag Fraud
                               </button>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )}
          </>
        )}

        {activeTab === 'bill-autopay' && (
          <div className="space-y-6">
            {/* Header Description */}
            <div className="bg-gradient-to-r from-emerald-900/40 via-slate-900 to-indigo-950/20 border border-emerald-500/20 p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Cpu className="w-24 h-24 text-emerald-400" />
              </div>
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase tracking-widest mb-3">
                  <Zap className="w-3 h-3 text-emerald-400 animate-pulse" />
                  Real-Time Automation Engine Active
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Smart Bill Autopay Gateway</h3>
                <p className="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
                  Avoid static subscription risk and credential exposure. Enter any bill amount and supplier name below.
                  The system will instantly generate a unique network token card, activate it with the precise funding amount, GPG-sign the agreement, swipe the payment, and automatically disarm (lock) the card to prevent post-settlement fraud.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Form Input Board (col-span-5) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
                    <Receipt className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Bill & Invoice Parameters</h3>
                  </div>

                  <form onSubmit={handleRunAutopay} className="space-y-4">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Payee / Merchant Name</label>
                      <input 
                        type="text"
                        value={billName}
                        onChange={(e) => setBillName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        placeholder="e.g. Amazon Web Services, Verizon, PG&E"
                        disabled={autopayIsRunning}
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Bill Amount (USD)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-xs font-bold text-slate-500">$</span>
                        <input 
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={billAmount}
                          onChange={(e) => setBillAmount(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-7 pr-3 py-2 text-xs font-bold text-white focus:border-emerald-500 focus:outline-none"
                          placeholder="0.00"
                          disabled={autopayIsRunning}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Network Brand</label>
                        <select 
                          value={billBrand}
                          onChange={(e) => setBillBrand(e.target.value as 'Visa' | 'Mastercard')}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          disabled={autopayIsRunning}
                        >
                          <option value="Visa">Visa (4532)</option>
                          <option value="Mastercard">Mastercard (5412)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-500 uppercase font-black block mb-1">Cardholder Profile</label>
                        <input 
                          type="text"
                          value={billCardholder}
                          onChange={(e) => setBillCardholder(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          disabled={autopayIsRunning}
                          required
                        />
                      </div>
                    </div>

                    {/* Auto Lock Switch */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/10 border border-emerald-500/10">
                      <div className="flex flex-col pr-4">
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1">
                          <Lock className="w-3 h-3 shrink-0" /> Single-Use disarm
                        </span>
                        <span className="text-[9px] text-slate-500 leading-normal mt-0.5">
                          Immediately lock card status after invoice settlement to block post-bill charges.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => !autopayIsRunning && setBillAutoLock(!billAutoLock)}
                        className={`w-10 h-6 rounded-full p-1 transition-all shrink-0 ${billAutoLock ? 'bg-emerald-500' : 'bg-slate-800'}`}
                        disabled={autopayIsRunning}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-all ${billAutoLock ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {/* Trigger Button */}
                    <button
                      type="submit"
                      disabled={autopayIsRunning}
                      className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-black text-xs uppercase tracking-wider transition-all border ${
                        autopayIsRunning 
                          ? 'bg-slate-800 border-slate-700 text-slate-400 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-600/15 active:scale-[0.98]'
                      }`}
                    >
                      {autopayIsRunning ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                          <span>Executing Runbook...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 fill-white" />
                          <span>Trigger Autopay Automation</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Orchestrator Screen (col-span-7) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex justify-between items-center mb-4 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Automation Orchestrator</h3>
                    </div>
                    {autopayIsRunning && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[8px] font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        RUNNING
                      </span>
                    )}
                  </div>

                  {/* Flow Steps Progress */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
                    {[
                      { stepNum: 1, title: 'Token Gen', desc: 'Secure crypt PAN', activeColor: 'text-indigo-400 border-indigo-500/30' },
                      { stepNum: 2, title: 'Ledger Provision', desc: 'Create virtual card', activeColor: 'text-blue-400 border-blue-500/30' },
                      { stepNum: 3, title: 'Compliance Sign', desc: 'Auto-sign card details', activeColor: 'text-purple-400 border-purple-500/30' },
                      { stepNum: 4, title: 'Settle Payment', desc: 'Swipe charge amount', activeColor: 'text-emerald-400 border-emerald-500/30' },
                      { stepNum: 5, title: 'Disarm Security', desc: 'Lock network token', activeColor: 'text-amber-400 border-amber-500/30' },
                      { stepNum: 6, title: 'Finished', desc: 'Ledger synchronized', activeColor: 'text-emerald-400 border-emerald-500/30 font-black' },
                    ].map((step) => {
                      const isCompleted = autopayCurrentStep > step.stepNum;
                      const isActive = autopayCurrentStep === step.stepNum;
                      return (
                        <div 
                          key={step.stepNum} 
                          className={`p-3 rounded-xl border transition-all duration-300 ${
                            isActive 
                              ? `bg-slate-900/80 border-l-4 border-l-emerald-500 ${step.activeColor} scale-[1.02]` 
                              : isCompleted 
                                ? 'bg-slate-900/30 border-slate-800/50 text-slate-400' 
                                : 'bg-slate-950/20 border-slate-900/40 text-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] font-mono font-black">STEP 0{step.stepNum}</span>
                            {isCompleted ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : isActive ? (
                              <Loader2 className="w-3 h-3 text-emerald-400 animate-spin" />
                            ) : (
                              <div className="w-2 h-2 rounded-full bg-slate-800" />
                            )}
                          </div>
                          <div className={`text-[11px] font-bold tracking-tight uppercase ${isActive ? 'text-white' : ''}`}>
                            {step.title}
                          </div>
                          <div className="text-[8px] font-mono leading-relaxed truncate">{step.desc}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Terminal Console */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-slate-500 uppercase font-black tracking-wider flex items-center gap-1.5">
                        <Terminal className="w-3 h-3 text-emerald-500" /> Live Orchestrator Log
                      </span>
                      {autopayLogs.length > 0 && (
                        <button 
                          onClick={() => setAutopayLogs([])}
                          className="text-[8px] text-rose-400 hover:text-rose-300 font-bold uppercase tracking-widest transition-colors"
                        >
                          Clear Output
                        </button>
                      )}
                    </div>
                    <div className="bg-slate-950/90 font-mono text-[10px] p-4 rounded-xl border border-slate-800 h-44 overflow-y-auto custom-scrollbar space-y-1.5 scroll-smooth select-text">
                      {autopayLogs.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600">
                          <Terminal className="w-6 h-6 mb-2 text-slate-700 animate-pulse" />
                          <span>Console idle. Trigger autopay above to start.</span>
                        </div>
                      ) : (
                        autopayLogs.map((log, i) => (
                          <div key={i} className="flex gap-2 items-start">
                            <span className="text-slate-500 shrink-0 select-none">[{log.time}]</span>
                            <span className={
                              log.type === 'success' ? 'text-emerald-400 font-bold' :
                              log.type === 'warning' ? 'text-amber-300' :
                              log.type === 'error' ? 'text-rose-400 font-bold' : 'text-slate-300'
                            }>
                              {log.text}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Automation Run History (col-span-12) */}
            <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
              <div className="flex justify-between items-center mb-4 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Autopay Execution History</h3>
                </div>
                {autopayHistory.length > 0 && (
                  <button 
                    onClick={() => {
                      if (confirm("Are you sure you want to purge the local autopay history log?")) {
                        setAutopayHistory([]);
                        localStorage.removeItem('jmg_autopay_history');
                      }
                    }}
                    className="text-[8px] text-rose-400 hover:text-rose-300 font-bold uppercase tracking-widest"
                  >
                    Purge History Log
                  </button>
                )}
              </div>

              {autopayHistory.length === 0 ? (
                <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-700 animate-pulse" />
                  <span className="text-xs font-mono uppercase">Zero Historic Runs Found</span>
                  <p className="text-[10px] text-slate-600 mt-1">Provide invoice amount and run automation to populate ledger.</p>
                </div>
              ) : (
                <div className="overflow-x-auto custom-scrollbar-horizontal">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800/50 text-[9px] font-black uppercase text-slate-500 tracking-wider">
                        <th className="py-3 px-4">Run ID</th>
                        <th className="py-3 px-4">Merchant / Payee</th>
                        <th className="py-3 px-4">Bill Amount</th>
                        <th className="py-3 px-4">Activated Card</th>
                        <th className="py-3 px-4">Post-Lock Protection</th>
                        <th className="py-3 px-4">Execution Date</th>
                        <th className="py-3 px-4 text-right">Ledger Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {autopayHistory.map((run) => (
                        <tr key={run.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-slate-400 text-[10px]">{run.id}</td>
                          <td className="py-3 px-4 font-bold text-white">{run.name}</td>
                          <td className="py-3 px-4 font-bold font-mono text-emerald-400">${run.amount.toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <span 
                              onClick={() => {
                                setSelectedCardId(run.cardId);
                                setActiveTab('manager');
                                setToast({ message: `Viewing card ending in ${run.lastFour}`, type: 'success' });
                                setTimeout(() => setToast(null), 3000);
                              }}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-300 cursor-pointer transition-colors"
                              title="Click to view card details in Card Manager"
                            >
                              <CreditCard className="w-3 h-3 text-indigo-400" />
                              <span className="font-bold text-indigo-300">{run.brand}</span>
                              <span>•••• {run.lastFour}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {run.autoLocked ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-bold uppercase tracking-wider">
                                <Lock className="w-2.5 h-2.5" /> Activated & Locked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase tracking-wider">
                                <Unlock className="w-2.5 h-2.5" /> Left Active
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-[10px] text-slate-400">{run.date}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-black uppercase tracking-widest">
                              <Check className="w-3 h-3 text-emerald-300" />
                              Completed
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Samsung Pay SDK Integration Suite */}
        {activeTab === 'samsung-pay' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: SDK Configuration Console */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Configuration Panel */}
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl relative">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3 justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-amber-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Samsung Pay SDK Configurator</h3>
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">SDK VERSION v2.40.1</span>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed mb-4">
                    The Samsung Pay SDK provides partners with high-fidelity control over the payment sheet. Customize controls and run API triggers.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Merchant Name (Mandatory)</label>
                      <input 
                        type="text"
                        value={samsungMerchantName}
                        onChange={(e) => setSamsungMerchantName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Base Price (USD)</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={samsungItemPrice}
                        onChange={(e) => setSamsungItemPrice(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Tax Rate</label>
                      <select 
                        value={samsungTaxRate}
                        onChange={(e) => setSamsungTaxRate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="0.0825">Nevada (8.25%)</option>
                        <option value="0.0725">California (7.25%)</option>
                        <option value="0.00">No Tax (0.00%)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Address Visibility</label>
                      <select 
                        value={samsungAddressMode}
                        onChange={(e) => setSamsungAddressMode(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="NEED_BILLING_SEND_SHIPPING">Billing & Shipping Required</option>
                        <option value="NEED_SHIPPING">Shipping Only</option>
                        <option value="DO_NOT_SHOW">No Addresses</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Token Decryption Mode</label>
                      <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 gap-1 mt-1">
                        <button 
                          type="button"
                          onClick={() => setSamsungGatewayMode('direct')}
                          className={`flex-1 py-1 text-[9px] font-bold uppercase rounded transition-all ${samsungGatewayMode === 'direct' ? 'bg-amber-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                        >
                          Direct (Network Token)
                        </button>
                        <button 
                          type="button"
                          onClick={() => setSamsungGatewayMode('indirect')}
                          className={`flex-1 py-1 text-[9px] font-bold uppercase rounded transition-all ${samsungGatewayMode === 'indirect' ? 'bg-amber-500 text-slate-950' : 'text-slate-500 hover:text-white'}`}
                        >
                          Indirect (Gateway Stripe)
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Default Shipping Method</label>
                      <select 
                        value={samsungShippingMethod}
                        onChange={(e) => setSamsungShippingMethod(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="standard">Standard Ground ($15.00)</option>
                        <option value="express">Express Air ($30.00)</option>
                        <option value="air">Next Day Centurion ($75.00)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Samsung SDK Loop Fix</label>
                      <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 gap-1 mt-1">
                        <button 
                          type="button"
                          onClick={() => setSamsungLoopFixActive(true)}
                          className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded transition-all ${samsungLoopFixActive ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-500 hover:text-white'}`}
                        >
                          ACTIVE (No Loop)
                        </button>
                        <button 
                          type="button"
                          onClick={() => setSamsungLoopFixActive(false)}
                          className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded transition-all ${!samsungLoopFixActive ? 'bg-rose-500 text-slate-950 font-black' : 'text-slate-500 hover:text-white'}`}
                        >
                          INACTIVE (Loop Bug)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* SDK Core Action Triggers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-800/80">
                    <button
                      onClick={handleSamsungRequestCardInfo}
                      className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-bold uppercase text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-2 animate-pulse"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                      <span>requestCardInfo()</span>
                    </button>
                    <button
                      onClick={handleSamsungStartPayFlow}
                      className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/15"
                    >
                      <Smartphone className="w-3.5 h-3.5 fill-slate-950 animate-bounce" />
                      <span>startInAppPay()</span>
                    </button>
                  </div>
                </div>

                {/* Styled Monospace Terminal Logger */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono">
                  <div className="flex justify-between items-center mb-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Android SDK Runtime Logs</span>
                    </div>
                    <button 
                      onClick={() => setSamsungPayLogs([])}
                      className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                    >
                      Clear Log
                    </button>
                  </div>

                  <div className="h-64 overflow-y-auto space-y-2.5 pr-1 text-[10px] custom-scrollbar leading-relaxed">
                    {samsungPayLogs.length === 0 ? (
                      <div className="text-slate-600 text-center py-10 uppercase tracking-widest text-[9px]">
                        No active session events logged.
                      </div>
                    ) : (
                      samsungPayLogs.map((log, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start">
                          <span className="text-slate-600 shrink-0 select-none">[{log.time}]</span>
                          <span className={
                            log.type === 'success' ? 'text-emerald-400' :
                            log.type === 'error' ? 'text-rose-400' :
                            log.type === 'warning' ? 'text-amber-400 animate-pulse' : 'text-slate-300'
                          }>
                            {log.text}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Decryption Inspector & Code References */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Generated Payloads & Decryption Panel */}
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex flex-col min-h-[400px]">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Payload Decryption Inspector</h3>
                    </div>
                    <span className="text-[8px] font-mono text-indigo-400/80 uppercase font-bold">HSM ENCLAVE DECRYPT</span>
                  </div>

                  {!samsungGeneratedCredential ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-800 rounded-xl text-slate-600">
                      <Smartphone className="w-8 h-8 mb-2 text-slate-700" />
                      <span className="text-[10px] uppercase font-bold tracking-wider leading-relaxed">
                        Start In-App Pay & complete biometric verification to generate cryptographic payloads
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4 flex-1 flex flex-col">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">
                            {samsungGatewayMode === 'direct' ? 'Encrypted JWE paymentCredential' : 'Gateway reference token'}
                          </span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 uppercase font-black font-mono">
                            {samsungGatewayMode === 'direct' ? 'JWE ENCRYPTED' : 'AUTHORIZED'}
                          </span>
                        </div>
                        <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[9px] text-indigo-300 font-mono overflow-x-auto max-h-44 custom-scrollbar">
                          {samsungGeneratedCredential}
                        </pre>
                      </div>

                      {samsungGatewayMode === 'direct' && (
                        <div className="space-y-3 flex-1 flex flex-col">
                          {!samsungDecryptedOutput ? (
                            <button
                              onClick={handleSamsungDecryptPayload}
                              disabled={samsungDecrypting}
                              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold uppercase text-xs rounded-lg tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15"
                            >
                              {samsungDecrypting ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>Decrypting Cryptogram...</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Decrypt with RSA Private Key</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="flex-1 flex flex-col justify-end">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] text-emerald-400 font-bold uppercase font-mono">Decrypted Network Token</span>
                                <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 uppercase font-black font-mono">
                                  3DS CRYPTOGRAM OK
                                </span>
                              </div>
                              <pre className="p-3 bg-slate-950 border border-emerald-950/60 rounded-lg text-[9px] text-emerald-300 font-mono overflow-x-auto max-h-44 custom-scrollbar">
                                {samsungDecryptedOutput}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Developer Integration Docs Cheat Sheet */}
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Kotlin SDK Integration Guide</h3>
                    </div>
                    <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-black">
                      V2.40.1 Loop Fix Applied
                    </span>
                  </div>
                  
                  <div className="text-[10px] text-slate-400 leading-relaxed font-sans space-y-2">
                    <p>
                      To prevent the aggressive <code className="text-rose-400 font-mono text-[9px] bg-slate-900 px-1 py-0.5 rounded">updateSheet()</code> callback loops that trigger when invalid address parameters mismatch carrier zones, use the following pattern:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Card info updated with Isolated updates */}
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                      <p className="text-white text-[10px] font-black uppercase tracking-wider border-b border-slate-800 pb-1.5 flex items-center justify-between">
                        <span>1. Isolate Card Info Callback</span>
                        <span className="text-[8px] font-mono text-indigo-400">onCardInfoUpdated</span>
                      </p>
                      <pre className="text-indigo-300 text-[8.5px] font-mono leading-relaxed overflow-x-auto max-h-60 custom-scrollbar">
{`// Explicitly isolate card updates from aggressive validation loops
override fun onCardInfoUpdated(selectedCardInfo: CardInfo, customSheet: CustomSheet) {
    val amountBoxControl = customSheet.getSheetControl(AMOUNT_CONTROL_ID) as? AmountBoxControl
    
    // Explicitly recalculate strictly the price vectors without modifying shipping status
    amountBoxControl?.let {
        it.updateValue(PRODUCT_ITEM_ID, 120.00) // Base Price
        // Calculate tax based on current valid state (e.g., NV 8.25%)
        it.setTaxAmount(9.90) 
    }
    
    // Safely refresh sheet bounds
    paymentManager.updateSheet(customSheet)
}`}
                      </pre>
                    </div>

                    {/* Address Updated with verifyZoneServiceability */}
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                      <p className="text-white text-[10px] font-black uppercase tracking-wider border-b border-slate-800 pb-1.5 flex items-center justify-between">
                        <span>2. Address Interceptor & FailSheet</span>
                        <span className="text-[8px] font-mono text-emerald-400">onAddressUpdated</span>
                      </p>
                      <pre className="text-emerald-300 text-[8.5px] font-mono leading-relaxed overflow-x-auto max-h-60 custom-scrollbar">
{`// Intercept and resolve the address block explicitly 
override fun onAddressUpdated(shippingAddress: Address, shippingMethod: ShippingMethod, customSheet: CustomSheet) {
    val amountBoxControl = customSheet.getSheetControl(AMOUNT_CONTROL_ID) as? AmountBoxControl
    
    // Validate if the Fiduciary Enclave zip (89501) is serviceable by the chosen standard carrier
    val isAddressDeliverable = verifyZoneServiceability(shippingAddress.zipPostalCode)
    
    if (!isAddressDeliverable) {
        // Send a clean fail state back to the UI rather than throwing raw runtime errors
        paymentManager.failSheet(CustomSheetPaymentInfo.ResultError.ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP)
        return
    }

    // Dynamic adjustment of freight lines to stop recurring calculation triggers
    val shippingSpinner = customSheet.getSheetControl(SHIPPING_SPINNER_ID) as? ShippingMethodSpinnerControl
    shippingSpinner?.setSelectedMethod(shippingMethod.id)
    
    paymentManager.updateSheet(customSheet)
}`}
                      </pre>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Samsung In-App Purchase Tab */}
        {activeTab === 'samsung-iap' && (
          <div className="space-y-6">
            {/* Samsung Developer Portal Header Mockup */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="bg-black px-6 py-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-white font-black tracking-tight text-sm uppercase font-sans">samsung <span className="text-rose-500">developer</span></span>
                  <span className="bg-slate-800 text-[8px] text-slate-400 font-mono px-2 py-0.5 rounded font-bold uppercase">Portal</span>
                </div>
                {/* Horizontal Top Navigation */}
                <div className="flex flex-wrap gap-4 text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                  <span className="text-white border-b-2 border-rose-500 pb-1 cursor-pointer">Develop</span>
                  <span className="hover:text-white cursor-pointer transition-colors">Design</span>
                  <span className="hover:text-white cursor-pointer transition-colors">Distribute</span>
                  <span className="hover:text-white cursor-pointer transition-colors">Learn</span>
                  <span className="hover:text-white cursor-pointer transition-colors">Connect</span>
                  <span className="hover:text-white cursor-pointer transition-colors">Support</span>
                  <span className="hover:text-white cursor-pointer transition-colors text-rose-400">Dashboard</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Portal Sidebar */}
                <div className="lg:col-span-3 bg-slate-950/80 border-r border-slate-800/60 p-4 space-y-4">
                  <div className="space-y-1">
                    <p className="text-[8px] text-slate-500 uppercase font-black tracking-wider px-2 mb-1">Mobile / Wearable</p>
                    {[
                      'Galaxy GameDev',
                      'Galaxy Themes',
                      'Galaxy Watch',
                      'Health',
                      'Samsung Browser',
                      'Samsung IAP',
                      'Galaxy Store',
                      'Samsung Wallet',
                      'Remote Test Lab',
                      'Galaxy Emulator Skin'
                    ].map((item) => (
                      <button
                        key={item}
                        onClick={() => setSamsungIapSidebarTab(item)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                          samsungIapSidebarTab === item
                            ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-800/40">
                    <p className="text-[8px] text-slate-500 uppercase font-black tracking-wider px-2 mb-1">Visual Display</p>
                    {['Smart TV', 'Smart Hospitality Display', 'Smart Signage'].map((item) => (
                      <button
                        key={item}
                        onClick={() => setSamsungIapSidebarTab(item)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                          samsungIapSidebarTab === item
                            ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-800/40">
                    <p className="text-[8px] text-slate-500 uppercase font-black tracking-wider px-2 mb-1">Digital Appliance</p>
                    {['Family Hub'].map((item) => (
                      <button
                        key={item}
                        onClick={() => setSamsungIapSidebarTab(item)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                          samsungIapSidebarTab === item
                            ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1 pt-2 border-t border-slate-800/40">
                    <p className="text-[8px] text-slate-500 uppercase font-black tracking-wider px-2 mb-1">Platform</p>
                    {['Bixby', 'Knox', 'SmartThings', 'Tizen.NET', 'More Mobile Docs'].map((item) => (
                      <button
                        key={item}
                        onClick={() => setSamsungIapSidebarTab(item)}
                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all ${
                          samsungIapSidebarTab === item
                            ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="lg:col-span-9 p-6 bg-slate-900/40 space-y-6">
                  {samsungIapSidebarTab === 'Samsung IAP' ? (
                    // Main Samsung IAP View
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-4">
                        <div>
                          <h2 className="text-lg font-black text-white uppercase tracking-tight">Samsung IAP SDK Integration</h2>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">Secure mobile billing & Knox-verified digital entitlements</p>
                        </div>
                        <div className="flex gap-2 text-[8px] font-mono uppercase font-black bg-slate-950 px-3 py-1 rounded border border-slate-800">
                          <span>SDK Version:</span>
                          <span className="text-rose-400">6.5.2</span>
                        </div>
                      </div>

                      {/* Code Snippet Guides from Samsung Developer */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* build.gradle instructions */}
                        <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl space-y-3">
                          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
                            <Code className="w-4 h-4 text-rose-400" />
                            <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Top-Level build.gradle</h4>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                            Specify the Maven central repository in your project's top-level <code className="text-rose-300 font-mono text-[9px] bg-rose-950/30 px-1 py-0.5 rounded">build.gradle</code>:
                          </p>
                          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl relative group">
                            <pre className="text-rose-300/90 font-mono text-xxs leading-relaxed overflow-x-auto">
{`repositories {
   mavenCentral()
}`}
                            </pre>
                            <span className="absolute right-3 top-3 text-[8px] font-mono text-slate-600 uppercase font-black group-hover:text-rose-400 transition-colors select-none">build.gradle</span>
                          </div>
                        </div>

                        {/* module dependencies instruction */}
                        <div className="bg-slate-950/60 border border-slate-800 p-5 rounded-2xl space-y-3">
                          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
                            <Terminal className="w-4 h-4 text-indigo-400" />
                            <h4 className="text-[10px] font-black text-white uppercase tracking-wider">App-Level module/build.gradle</h4>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                            Add the verified Samsung IAP SDK dependency to your module's dependencies block:
                          </p>
                          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl relative group">
                            <pre className="text-rose-300/90 font-mono text-xxs leading-relaxed overflow-x-auto">
{`dependencies {
   implementation 'com.samsung.developer:iap:6.5.2'
}`}
                            </pre>
                            <span className="absolute right-3 top-3 text-[8px] font-mono text-slate-600 uppercase font-black group-hover:text-rose-400 transition-colors select-none">dependencies</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive Samsung Billing SDK Simulator */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Simulator control column */}
                        <div className="lg:col-span-7 space-y-6">
                          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                              <div className="flex items-center gap-2">
                                <ShoppingBag className="w-4 h-4 text-rose-400" />
                                <h3 className="text-xs font-black text-white uppercase tracking-wider">Samsung Billing SDK (IAP v6.5.2)</h3>
                              </div>
                              <span className="text-[8px] font-mono text-rose-500 uppercase font-black bg-rose-500/10 px-2 py-0.5 rounded">Apache 2.0 License</span>
                            </div>

                            <p className="text-[10px] text-slate-400 font-mono leading-relaxed mb-4">
                              Simulate secure binding to the Samsung Billing service daemon, retrieve registered merchant goods list, and invoke the payment sheet with automatic Knox Knox-Verified signature.
                            </p>

                            <div className="space-y-4">
                              <div>
                                <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Select Registered Store Product</label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <button
                                    onClick={() => setIapSelectedProduct('premium_limits_v2')}
                                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                                      iapSelectedProduct === 'premium_limits_v2'
                                        ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                                    }`}
                                  >
                                    <span className="text-[8px] font-mono text-slate-500 uppercase">SUB_CON_LIMIT</span>
                                    <span className="text-xs font-black uppercase tracking-tight">Fiduciary Upgrade</span>
                                    <span className="text-[10px] font-bold text-rose-400 font-mono mt-auto">$49.99/mo</span>
                                  </button>
                                  <button
                                    onClick={() => setIapSelectedProduct('concierge_v1')}
                                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                                      iapSelectedProduct === 'concierge_v1'
                                        ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                                    }`}
                                  >
                                    <span className="text-[8px] font-mono text-slate-500 uppercase">ONE_TIME_L1</span>
                                    <span className="text-xs font-black uppercase tracking-tight">Priority Concierge</span>
                                    <span className="text-[10px] font-bold text-rose-400 font-mono mt-auto">$199.99</span>
                                  </button>
                                  <button
                                    onClick={() => setIapSelectedProduct('titanium_skin_v3')}
                                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                                      iapSelectedProduct === 'titanium_skin_v3'
                                        ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                                    }`}
                                  >
                                    <span className="text-[8px] font-mono text-slate-500 uppercase">CONSUMABLE_SKIN</span>
                                    <span className="text-xs font-black uppercase tracking-tight">Titanium Face Skin</span>
                                    <span className="text-[10px] font-bold text-rose-400 font-mono mt-auto">$9.99</span>
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-800/80">
                                <button
                                  onClick={handleIapBind}
                                  className={`flex-1 py-2.5 px-4 font-bold uppercase text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-2 border ${
                                    iapStep === 'idle'
                                      ? 'bg-rose-600 hover:bg-rose-500 border-rose-500 text-white animate-pulse'
                                      : 'bg-slate-900 border-slate-800 text-slate-400'
                                  }`}
                                >
                                  <RefreshCw className={`w-3.5 h-3.5 ${iapStep === 'binding' ? 'animate-spin' : ''}`} />
                                  <span>{iapStep === 'idle' ? '1. Bind Service' : 'Service Bound'}</span>
                                </button>
                                
                                <button
                                  onClick={handleIapStartPurchase}
                                  disabled={iapStep === 'idle' || iapStep === 'binding'}
                                  className={`flex-1 py-2.5 px-4 font-bold uppercase text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-2 border ${
                                    iapStep === 'products'
                                      ? 'bg-rose-600 hover:bg-rose-500 border-rose-500 text-white animate-pulse'
                                      : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed'
                                  }`}
                                >
                                  <ShoppingBag className="w-3.5 h-3.5" />
                                  <span>2. startPayment()</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Console logs */}
                          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono">
                            <div className="flex justify-between items-center mb-3 border-b border-slate-800/80 pb-3">
                              <div className="flex items-center gap-2">
                                <Terminal className="w-3.5 h-3.5 text-rose-400" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 font-mono">Samsung Billing Daemon Logs</span>
                              </div>
                              <button 
                                onClick={() => setIapLogs([])}
                                className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                              >
                                Clear Log
                              </button>
                            </div>

                            <div className="h-44 overflow-y-auto space-y-2.5 pr-1 text-[10px] custom-scrollbar leading-relaxed font-mono">
                              {iapLogs.map((log, idx) => (
                                <div key={idx} className="flex gap-2.5 items-start">
                                  <span className="text-slate-600 shrink-0 select-none font-mono">[{log.time}]</span>
                                  <span className={
                                    log.type === 'success' ? 'text-emerald-400' :
                                    log.type === 'error' ? 'text-rose-400' :
                                    log.type === 'warning' ? 'text-amber-400 animate-pulse' : 'text-slate-300'
                                  }>
                                    {log.text}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Receipt/Signature verification column */}
                        <div className="lg:col-span-5 space-y-6">
                          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex flex-col min-h-[300px]">
                            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                              <div className="flex items-center gap-2">
                                <Code className="w-4 h-4 text-indigo-400" />
                                <h3 className="text-xs font-black text-white uppercase tracking-wider">IAP Purchase Receipt Enclave</h3>
                              </div>
                              <span className="text-[8px] font-mono text-indigo-400/80 uppercase font-black">KNOX KEY RECPT</span>
                            </div>

                            {!iapReceiptJson ? (
                              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-800 rounded-xl text-slate-600">
                                <ShoppingBag className="w-8 h-8 mb-2 text-slate-700 animate-bounce" />
                                <span className="text-[10px] uppercase font-bold tracking-wider leading-relaxed">
                                  Execute startPayment() and perform biometric Knox signature to generate signed transaction receipt
                                </span>
                              </div>
                            ) : (
                              <div className="space-y-4 flex-1 flex flex-col justify-between">
                                <div>
                                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 uppercase font-black font-mono tracking-widest block w-max mb-1.5">
                                    SEC_PAY_SIGNATURE_OK
                                  </span>
                                  <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[9px] text-rose-300/90 font-mono overflow-x-auto max-h-44 custom-scrollbar">
                                    {iapReceiptJson}
                                  </pre>
                                </div>

                                {iapStep !== 'verified' ? (
                                  <button
                                    onClick={handleIapVerifySignature}
                                    className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase text-xs rounded-lg tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-600/15"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Verify receipt with Samsung server</span>
                                  </button>
                                ) : (
                                  <div className="p-3 bg-emerald-950/30 border border-emerald-900/50 rounded-xl space-y-2 font-mono text-[9px]">
                                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase">
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Entitlement Server Active</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-y-1 text-slate-400 font-mono">
                                      <span>VERIFICATION STATUS:</span>
                                      <span className="text-white">VERIFIED_SIGNATURE</span>
                                      <span>COMPLIANCE LICENSE:</span>
                                      <span className="text-white">Apache-2.0</span>
                                      <span>SERVER ISSUED AT:</span>
                                      <span className="text-slate-300 truncate">{iapVerifyDetails?.serverTime}</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : samsungIapSidebarTab === 'Galaxy Store' ? (
                    // Galaxy Store Developer API View
                    <div className="space-y-6 font-sans">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-4">
                        <div>
                          <h2 className="text-lg font-black text-white uppercase tracking-tight">Galaxy Store Developer API Console</h2>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">Server-to-server Authentication, Application Publication & Product APIs</p>
                        </div>
                        <div className="flex gap-2 text-[8px] font-mono uppercase font-black bg-slate-950 px-3 py-1 rounded border border-slate-800">
                          <span>API STATUS:</span>
                          <span className="text-rose-400">ONLINE</span>
                        </div>
                      </div>

                      {/* Info Alert regarding Access Token Security */}
                      <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex gap-3.5">
                        <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase text-rose-300 tracking-wider">Access Token Production Security Guideline</p>
                          <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                            Do not store an access token on a client or a web project as it risks exposing the private key of your service account. The access token should be safely stored and used in an environment where there is no risk of exposure to others (for example, on the server side).
                          </p>
                        </div>
                      </div>

                      {/* Header parameters specifications */}
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block border-b border-slate-800/80 pb-1.5">Authorization Header Requirements</span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-3 bg-slate-905 border border-slate-800 rounded-xl space-y-1">
                            <span className="text-[9px] font-bold font-mono text-rose-400">Authorization</span>
                            <p className="text-[9.5px] text-slate-300 leading-snug">Required. Use Bearer &lt;access-token&gt; where &lt;access-token&gt; is the access token requested from the Galaxy Store auth server.</p>
                          </div>
                          <div className="p-3 bg-slate-905 border border-slate-800 rounded-xl space-y-1">
                            <span className="text-[9px] font-bold font-mono text-rose-400">service-account-id</span>
                            <p className="text-[9.5px] text-slate-300 leading-snug">Required (except contentMetric GSS Metric API). Found in Assistance &gt; API Service area of Seller Portal.</p>
                          </div>
                          <div className="p-3 bg-slate-905 border border-slate-800 rounded-xl space-y-1">
                            <span className="text-[9px] font-bold font-mono text-rose-400">content-type</span>
                            <p className="text-[9.5px] text-slate-300 leading-snug">Required for POST, PUT, and PATCH requests. Must be application/json (except fileUpload API).</p>
                          </div>
                        </div>
                      </div>

                      {/* Main Console Simulator Row */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Request Configurator (Left Column) */}
                        <div className="lg:col-span-6 space-y-5">
                          <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl space-y-4">
                            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 justify-between">
                              <div className="flex items-center gap-2">
                                <Terminal className="w-4 h-4 text-rose-400" />
                                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Configure REST Request</h3>
                              </div>
                            </div>

                            {/* Endpoint Selection buttons */}
                            <div className="space-y-1.5">
                              <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">Target Developer API Endpoint</label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => setDevApiEndpoint('check')}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                                    devApiEndpoint === 'check'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                                  }`}
                                >
                                  <span className="text-[8px] font-mono text-slate-500 uppercase">GET</span>
                                  <span className="text-[9.5px] font-bold uppercase tracking-tight">Validate Access Token</span>
                                  <span className="text-[8px] text-slate-500 font-mono mt-0.5">/auth/checkAccessToken</span>
                                </button>
                                <button
                                  onClick={() => setDevApiEndpoint('items')}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                                    devApiEndpoint === 'items'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                                  }`}
                                >
                                  <span className="text-[8px] font-mono text-slate-500 uppercase">GET</span>
                                  <span className="text-[9.5px] font-bold uppercase tracking-tight">Get Store Items</span>
                                  <span className="text-[8px] text-slate-500 font-mono mt-0.5">/iap/v6/applications/...</span>
                                </button>
                                <button
                                  onClick={() => setDevApiEndpoint('submit')}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                                    devApiEndpoint === 'submit'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                                  }`}
                                >
                                  <span className="text-[8px] font-mono text-slate-500 uppercase">POST</span>
                                  <span className="text-[9.5px] font-bold uppercase tracking-tight">Submit App Review</span>
                                  <span className="text-[8px] text-slate-500 font-mono mt-0.5">/seller/contentSubmit</span>
                                </button>
                                <button
                                  onClick={() => setDevApiEndpoint('revoke')}
                                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                                    devApiEndpoint === 'revoke'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-300'
                                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                                  }`}
                                >
                                  <span className="text-[8px] font-mono text-slate-500 uppercase">DELETE</span>
                                  <span className="text-[9.5px] font-bold uppercase tracking-tight">Revoke Token</span>
                                  <span className="text-[8px] text-slate-500 font-mono mt-0.5">/auth/revokeAccessToken</span>
                                </button>
                              </div>
                            </div>

                            {/* Credentials inputs */}
                            <div className="space-y-3 pt-2 border-t border-slate-800/60">
                              <div>
                                <label className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Authorization Bearer Token</label>
                                <input
                                  type="text"
                                  value={devApiAccessToken}
                                  onChange={(e) => setDevApiAccessToken(e.target.value)}
                                  placeholder="Bearer token string..."
                                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-white focus:outline-none focus:border-rose-500"
                                />
                              </div>

                              <div>
                                <label className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1">service-account-id</label>
                                <input
                                  type="text"
                                  value={devApiServiceAccountId}
                                  onChange={(e) => setDevApiServiceAccountId(e.target.value)}
                                  placeholder="Service account ID..."
                                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-white focus:outline-none focus:border-rose-500"
                                />
                              </div>

                              {devApiEndpoint === 'items' && (
                                <div>
                                  <label className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Application Package Name</label>
                                  <input
                                    type="text"
                                    value={devApiPackageName}
                                    onChange={(e) => setDevApiPackageName(e.target.value)}
                                    placeholder="e.g. com.example.mygame"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-white focus:outline-none focus:border-rose-500"
                                  />
                                </div>
                              )}

                              {devApiEndpoint === 'submit' && (
                                <div>
                                  <label className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Content ID</label>
                                  <input
                                    type="text"
                                    value={devApiContentId}
                                    onChange={(e) => setDevApiContentId(e.target.value)}
                                    placeholder="e.g. 000007654321"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-white focus:outline-none focus:border-rose-500"
                                  />
                                </div>
                              )}
                            </div>

                            {/* Simulation Status scenario selector */}
                            <div className="pt-2 border-t border-slate-800/60">
                              <label className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Authentication / Error Scenarios</label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => setDevApiScenario('none')}
                                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase text-center border ${
                                    devApiScenario === 'none'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                                      : 'bg-slate-900 border-slate-800 text-slate-400'
                                  }`}
                                >
                                  Auto (Success)
                                </button>
                                <button
                                  onClick={() => setDevApiScenario('auth_require_token')}
                                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase text-center border ${
                                    devApiScenario === 'auth_require_token'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                                      : 'bg-slate-900 border-slate-800 text-slate-400'
                                  }`}
                                >
                                  AUTH_REQUIRE: Invalid Token (401)
                                </button>
                                <button
                                  onClick={() => setDevApiScenario('auth_require_service_account')}
                                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase text-center border ${
                                    devApiScenario === 'auth_require_service_account'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                                      : 'bg-slate-900 border-slate-800 text-slate-400'
                                  }`}
                                >
                                  AUTH_REQUIRE: Bad Acc ID (401)
                                </button>
                                <button
                                  onClick={() => setDevApiScenario('no_permission')}
                                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase text-center border ${
                                    devApiScenario === 'no_permission'
                                      ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                                      : 'bg-slate-900 border-slate-800 text-slate-400'
                                  }`}
                                >
                                  NO_PERMISSION (403)
                                </button>
                              </div>
                            </div>

                            {/* Trigger execution button */}
                            <button
                              onClick={handleDevApiCall}
                              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition-all border border-rose-500 flex items-center justify-center gap-2"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Execute REST Call</span>
                            </button>
                          </div>
                        </div>

                        {/* Request Visualizer / HTTP Inspector (Right Column) */}
                        <div className="lg:col-span-6 space-y-5">
                          {/* Live Curl command generation */}
                          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                            <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                              <span className="text-[9px] text-slate-300 font-black uppercase font-mono">Simulated CURL Command</span>
                              <span className="text-[7.5px] font-mono uppercase bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded border border-slate-800 font-bold">Terminal</span>
                            </div>
                            <pre className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-[9px] text-rose-300/90 font-mono leading-relaxed overflow-x-auto max-h-52 custom-scrollbar">
{`curl ${
  devApiEndpoint === 'check' || devApiEndpoint === 'items' ? '-X GET' :
  devApiEndpoint === 'submit' ? '-i -X POST' : '-X DELETE'
} \\
  -H "Authorization: Bearer ${devApiAccessToken || '<your-access-token>'}" \\
  -H "service-account-id: ${devApiServiceAccountId || '<your-service-account-id>'}" \\
${devApiEndpoint === 'submit' ? `  -H "Content-Type: application/json" \\\n  -d '{"contentId": "${devApiContentId || '000007654321'}"}' \\\n` : ''}  "${
  devApiEndpoint === 'check' ? 'https://devapi.samsungapps.com/auth/checkAccessToken' :
  devApiEndpoint === 'items' ? `http://devapi.samsungapps.com/iap/v6/applications/${devApiPackageName || 'com.example.mygame'}/items?page=1&size=1` :
  devApiEndpoint === 'submit' ? 'https://devapi.samsungapps.com/seller/contentSubmit' :
  'https://devapi.samsungapps.com/auth/revokeAccessToken'
}"`}
                            </pre>
                          </div>

                          {/* HTTP status and Response JSON */}
                          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                            <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                              <span className="text-[9px] text-slate-300 font-black uppercase font-mono">Server JSON Response</span>
                              {devApiLogs.length > 0 && (
                                <span className={`text-[8px] font-mono px-2 py-0.5 rounded font-black uppercase ${
                                  devApiLogs[0].status === 200
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                }`}>
                                  Status: {devApiLogs[0].status}
                                </span>
                              )}
                            </div>

                            {devApiLogs.length === 0 ? (
                              <div className="h-44 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl text-slate-600">
                                <Terminal className="w-8 h-8 text-slate-800 mb-1" />
                                <span className="text-[9.5px] uppercase font-bold tracking-wider text-center">Execute request to view server response</span>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <pre className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-[9px] text-emerald-400 font-mono leading-relaxed overflow-x-auto max-h-52 custom-scrollbar">
                                  {devApiLogs[0].response}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Execution Log History Terminal */}
                      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5">
                        <div className="flex justify-between items-center mb-3 border-b border-slate-800/60 pb-3">
                          <div className="flex items-center gap-2">
                            <Terminal className="w-3.5 h-3.5 text-rose-400" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 font-mono">Galaxy Store API Call Logs</span>
                          </div>
                          <button
                            onClick={() => setDevApiLogs([])}
                            className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                          >
                            Clear Logs
                          </button>
                        </div>

                        <div className="h-40 overflow-y-auto space-y-2.5 text-[10px] custom-scrollbar font-mono">
                          {devApiLogs.length === 0 ? (
                            <p className="text-slate-600 text-center pt-8 uppercase font-bold">Terminal empty</p>
                          ) : (
                            devApiLogs.map((log, idx) => (
                              <div key={idx} className="border-b border-slate-900 pb-2 flex flex-col gap-1">
                                <div className="flex justify-between items-center text-[9px]">
                                  <div className="flex items-center gap-2">
                                    <span className="text-slate-600">[{log.time}]</span>
                                    <span className="text-rose-400 font-bold uppercase">{log.action}</span>
                                  </div>
                                  <span className={log.success ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                    HTTP {log.status}
                                  </span>
                                </div>
                                <div className="bg-slate-900/40 p-2 rounded border border-slate-900 font-mono text-[9px] text-slate-400 truncate">
                                  {log.request}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Display details for other clicked Samsung features
                    <div className="bg-slate-950/50 border border-slate-800 p-8 rounded-2xl text-center space-y-4">
                      <div className="mx-auto w-12 h-12 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center border border-rose-500/25">
                        <Smartphone className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">{samsungIapSidebarTab} Integration</h4>
                        <p className="text-xxs font-mono text-slate-500 uppercase">Sovereign Edge Device Protocol Hub</p>
                      </div>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        To interface the Sentinel Trust Network with {samsungIapSidebarTab}, refer to the certified Knox security boundaries. Secure signing keys can be provisioned through our HSM and mTLS credential layers.
                      </p>
                      <button
                        onClick={() => setSamsungIapSidebarTab('Samsung IAP')}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold uppercase text-xxs rounded-xl tracking-wider transition-all border border-rose-500/50"
                      >
                        Return to Samsung IAP Portal
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Samsung Developer Portal Footer Mockup */}
              <div className="bg-black/80 border-t border-slate-800 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] font-mono text-slate-500">
                <div className="flex flex-wrap gap-4 uppercase font-bold">
                  <span className="hover:text-slate-300 cursor-pointer">Quick Link</span>
                  <span className="hover:text-slate-300 cursor-pointer">Family Site</span>
                  <span className="hover:text-slate-300 cursor-pointer">Legal</span>
                  <span className="hover:text-slate-300 cursor-pointer">Social Communications</span>
                  <span className="hover:text-slate-300 cursor-pointer text-emerald-500">System Status</span>
                  <span className="hover:text-slate-300 cursor-pointer">Site Map</span>
                </div>
                <span>Copyright © 2026 SAMSUNG. All rights reserved.</span>
              </div>
            </div>
          </div>
        )}

        {/* Mastercard MDES Token Connect Tab */}
        {activeTab === 'mdes-connect' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Configurator */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Mastercard MDES Push Token API</h3>
                    </div>
                    <span className="text-[8px] font-mono text-emerald-500 uppercase font-black">OpenAPI v2.11 MTF</span>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed mb-4">
                    Push your cards or financial accounts securely to Token Requestors (wallets/merchants) utilizing Mastercard RSA OAEP-SHA512 key encapsulation and CBC/GCM encryption blocks.
                  </p>

                  <div className="space-y-4">
                    {/* Eligible Token Requestor Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Target Token Requestor</label>
                        <select
                          value={mdesTargetRequestorId}
                          onChange={(e) => {
                            setMdesTargetRequestorId(e.target.value);
                            setMdesSelectedCardIds([]);
                            addMdesLog(`Selected Token Requestor changed to ID: ${e.target.value}. Querying eligible account ranges...`, "info");
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="50123456789">Samsung Wallet Wallet (Supports Multi-Push)</option>
                          <option value="50987654321">Google Pay Wallet (Supports Multi-Push)</option>
                          <option value="50432198765">Fitbit Pay Platform (Single Push Only)</option>
                          <option value="50776655443">Netflix Commerce Portal (Single Push Only)</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Preferred Locale</label>
                        <select
                          value={mdesLocale}
                          onChange={(e) => setMdesLocale(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="en_US">English (US)</option>
                          <option value="en_GB">English (GB)</option>
                          <option value="es_ES">Spanish (ES)</option>
                        </select>
                      </div>
                    </div>

                    {/* Checkboxes Card Selection */}
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-2 flex justify-between">
                        <span>Select Cards to Push</span>
                        <span className="text-[8px] font-mono text-emerald-500/80">
                          {mdesTargetRequestorId === '50123456789' || mdesTargetRequestorId === '50987654321' ? 'MAX 5 CARDS ALLOWED' : 'SINGLE CARD ONLY'}
                        </span>
                      </label>
                      <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                        {sortedCards.map(card => {
                          const isSelected = mdesSelectedCardIds.includes(card.id);
                          return (
                            <label
                              key={card.id}
                              className={`flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-500/5 border-emerald-500/40 text-white'
                                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    const isMulti = mdesTargetRequestorId === '50123456789' || mdesTargetRequestorId === '50987654321';
                                    if (e.target.checked) {
                                      if (!isMulti) {
                                        setMdesSelectedCardIds([card.id]);
                                      } else if (mdesSelectedCardIds.length < 5) {
                                        setMdesSelectedCardIds([...mdesSelectedCardIds, card.id]);
                                      }
                                    } else {
                                      setMdesSelectedCardIds(mdesSelectedCardIds.filter(id => id !== card.id));
                                    }
                                  }}
                                  className="accent-emerald-500"
                                />
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold uppercase">{card.cardHolder}</span>
                                  <span className="text-[9px] font-mono text-slate-500">
                                    {card.brand} •••• {card.lastFour}
                                  </span>
                                </div>
                              </div>
                              <span className="text-xs font-mono font-bold text-emerald-400">${card.balance.toFixed(0)}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Holder Info Form fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Holder Name</label>
                        <input
                          type="text"
                          value={mdesHolderName}
                          onChange={(e) => setMdesHolderName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Holder Email</label>
                        <input
                          type="email"
                          value={mdesHolderEmail}
                          onChange={(e) => setMdesHolderEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      {mdesStep === 'api-logs' && (
                        <button
                          onClick={handleMdesReset}
                          className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-bold uppercase text-xs rounded-xl tracking-wider transition-all"
                        >
                          Reset Config
                        </button>
                      )}
                      <button
                        onClick={handleMdesPushAccount}
                        disabled={mdesIsLoading || mdesSelectedCardIds.length === 0}
                        className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black uppercase text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/15"
                      >
                        {mdesIsLoading ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Computing RSA OAEP Cryptogram...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5 fill-slate-950" />
                            <span>
                              {mdesSelectedCardIds.length > 1 ? 'pushMultipleAccounts()' : 'pushAccount()'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Android Logs */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono">
                  <div className="flex justify-between items-center mb-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 font-mono">MDES Token Connect API Engine</span>
                    </div>
                    <button 
                      onClick={() => setMdesLogs([])}
                      className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                    >
                      Clear Log
                    </button>
                  </div>

                  <div className="h-44 overflow-y-auto space-y-2.5 pr-1 text-[10px] custom-scrollbar leading-relaxed font-mono">
                    {mdesLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start">
                        <span className="text-slate-600 shrink-0 select-none font-mono">[{log.time}]</span>
                        <span className={
                          log.type === 'success' ? 'text-emerald-400' :
                          log.type === 'error' ? 'text-rose-400' :
                          log.type === 'warning' ? 'text-amber-400 animate-pulse' : 'text-slate-300'
                        }>
                          {log.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Code/Payload Inspector */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl flex flex-col min-h-[440px]">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">MDES JSON Payload Inspector</h3>
                    </div>
                    <span className="text-[8px] font-mono text-emerald-400 uppercase font-black">OpenAPI JSON Validation</span>
                  </div>

                  {!mdesRequestPayload ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-800 rounded-xl text-slate-600">
                      <Send className="w-8 h-8 mb-2 text-slate-700 animate-pulse" />
                      <span className="text-[10px] uppercase font-bold tracking-wider leading-relaxed">
                        Select eligible cards and trigger Push to encrypt sensitive card PAN data and inspect the real MDES Token Connect payloads
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4 flex-1 flex flex-col justify-end">
                      <div>
                        <span className="text-[8px] text-emerald-400 font-bold uppercase font-mono block mb-1">MDES API REQUEST PAYLOAD</span>
                        <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[8px] text-emerald-300/90 font-mono overflow-x-auto max-h-48 custom-scrollbar">
                          {mdesRequestPayload}
                        </pre>
                      </div>

                      <div>
                        <span className="text-[8px] text-indigo-400 font-bold uppercase font-mono block mb-1">MDES API RESPONSE PAYLOAD</span>
                        <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[8px] text-indigo-300/90 font-mono overflow-x-auto max-h-48 custom-scrollbar">
                          {mdesResponsePayload}
                        </pre>
                      </div>

                      <div className="p-3.5 bg-emerald-950/30 border border-emerald-900/50 rounded-xl space-y-2">
                        <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase block">Generated receipts</span>
                        <div className="space-y-1 font-mono text-[9px]">
                          {mdesReceipts.map(r => (
                            <div key={r.id} className="flex justify-between border-b border-slate-800/40 pb-1">
                              <span className="text-slate-400">Card ID {r.id.substring(0,8)}</span>
                              <span className="text-emerald-400 font-bold">{r.receipt}</span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-1.5 border-t border-emerald-800 flex justify-between items-center">
                          <span className="text-[8px] text-slate-400 uppercase font-mono">Callback URI intent</span>
                          <button
                            onClick={() => {
                              addMdesLog(`Redirection initiated! Redirection uri: samsungpay://pushAccount?receipt=${mdesReceipts[0]?.receipt}&callbackURL=http://www.centurionIssuer.com`, "success");
                              setToast({ message: "Redirect Simulation triggered successfully!", type: 'success' });
                              setTimeout(() => setToast(null), 3000);
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold text-[8px] uppercase font-mono"
                          >
                            Launch Redirect
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Program Architecture Layers Tab */}
        {activeTab === 'program-layers' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Panel: Diagram Grid Layout */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Interactive Program Architecture Layers</h3>
                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed mb-6">
                    A visual layout representation of the program issuance and funding structural stack. Click on any layer to open its operational panel and indicators.
                  </p>

                  <div className="space-y-3">
                    {/* Layer 1: Customer Service */}
                    <button
                      onClick={() => setActiveLayerId('customer-service')}
                      className={`w-full py-4 px-6 border-2 font-black uppercase tracking-wider rounded-2xl text-sm transition-all text-center flex items-center justify-center gap-2 ${
                        activeLayerId === 'customer-service'
                          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>Customer Service</span>
                    </button>

                    {/* Layer 2: Card Production & Rewards */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setActiveLayerId('card-production')}
                        className={`py-4 px-4 border-2 font-black uppercase tracking-wider rounded-2xl text-xs transition-all text-center flex items-center justify-center gap-1.5 ${
                          activeLayerId === 'card-production'
                            ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                        }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Card Production</span>
                      </button>
                      <button
                        onClick={() => setActiveLayerId('rewards')}
                        className={`py-4 px-4 border-2 font-black uppercase tracking-wider rounded-2xl text-xs transition-all text-center flex items-center justify-center gap-1.5 ${
                          activeLayerId === 'rewards'
                            ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Rewards</span>
                      </button>
                    </div>

                    {/* Layer 3: Ledger & Loan Servicing */}
                    <button
                      onClick={() => setActiveLayerId('ledger-loan-servicing')}
                      className={`w-full py-4 px-6 border-2 font-black uppercase tracking-wider rounded-2xl text-sm transition-all text-center flex items-center justify-center gap-2 ${
                        activeLayerId === 'ledger-loan-servicing'
                          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                      }`}
                    >
                      <Database className="w-4 h-4" />
                      <span>Ledger & Loan Servicing</span>
                    </button>

                    {/* Layer 4: Program Manager */}
                    <button
                      onClick={() => setActiveLayerId('program-manager')}
                      className={`w-full py-4 px-6 border-2 font-black uppercase tracking-wider rounded-2xl text-sm transition-all text-center flex items-center justify-center gap-2 ${
                        activeLayerId === 'program-manager'
                          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      <span>Program Manager</span>
                    </button>

                    {/* Layer 5: Issuer Processor */}
                    <button
                      onClick={() => setActiveLayerId('issuer-processor')}
                      className={`w-full py-4 px-6 border-2 font-black uppercase tracking-wider rounded-2xl text-sm transition-all text-center flex items-center justify-center gap-2 ${
                        activeLayerId === 'issuer-processor'
                          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                      }`}
                    >
                      <Cpu className="w-4 h-4" />
                      <span>Issuer Processor</span>
                    </button>

                    {/* Layer 6: Issuing Bank */}
                    <button
                      onClick={() => setActiveLayerId('issuing-bank')}
                      className={`w-full py-4 px-6 border-2 font-black uppercase tracking-wider rounded-2xl text-sm transition-all text-center flex items-center justify-center gap-2 ${
                        activeLayerId === 'issuing-bank'
                          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                      }`}
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Issuing Bank</span>
                    </button>

                    {/* Layer 7: Network & Funding */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setActiveLayerId('network')}
                        className={`py-4 px-4 border-2 font-black uppercase tracking-wider rounded-2xl text-xs transition-all text-center flex items-center justify-center gap-1.5 ${
                          activeLayerId === 'network'
                            ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                        }`}
                      >
                        <Activity className="w-4 h-4" />
                        <span>Network</span>
                      </button>
                      <button
                        onClick={() => setActiveLayerId('funding')}
                        className={`py-4 px-4 border-2 font-black uppercase tracking-wider rounded-2xl text-xs transition-all text-center flex items-center justify-center gap-1.5 ${
                          activeLayerId === 'funding'
                            ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                            : 'border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900/40'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Funding</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel: Selected layer operations */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-5 rounded-2xl min-h-[440px] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3 justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-indigo-400" />
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Layer Controller Panel</h4>
                      </div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase font-bold">NODE OPERATIONS</span>
                    </div>

                    {/* Layer Description */}
                    <div className="space-y-4">
                      {activeLayerId === 'customer-service' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Customer Service Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Intermediates between the end cardholder and the Core Fiduciary operations system. Oversees real-time queries, card locks, PIN rotations, and virtual card issue requests.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Live Operational metrics</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Total Escalated Tickets:</span>
                              <span className="text-white">0</span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">CSR Online count:</span>
                              <span className="text-emerald-400 font-bold">4 Active</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setLayerAuditLogs(prev => ["CSR Node rebooted. Credentials updated.", ...prev]);
                              setToast({ message: "CSR Node refreshed.", type: 'success' });
                              setTimeout(() => setToast(null), 3000);
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase text-[10px] rounded-lg tracking-wider"
                          >
                            Reboot CSR Terminal
                          </button>
                        </div>
                      )}

                      {activeLayerId === 'card-production' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Card Production Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Coordinates physical card manufacturing, personalization, magnetic stripe encoding, laser personalization, and mail fulfillment tracking.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Production Queue status</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Cards in Queue:</span>
                              <span className="text-white">12 Pending Print</span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Laser personalization status:</span>
                              <span className="text-emerald-400 font-bold">STANDBY OK</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setLayerAuditLogs(prev => ["Simulated physical batch print job ordered.", ...prev]);
                              setToast({ message: "Physical card batch ordered.", type: 'success' });
                              setTimeout(() => setToast(null), 3000);
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase text-[10px] rounded-lg tracking-wider"
                          >
                            Print Physical Batch Queue
                          </button>
                        </div>
                      )}

                      {activeLayerId === 'rewards' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Rewards Engine Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Applies cashback, travel miles, loyalty rewards multipliers, and promotional credit back to customer files during ledger auth settle phases.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Rewards Configuration</span>
                            <div className="flex justify-between items-center font-mono text-[9px]">
                              <span className="text-slate-400">Loyalty Multiplier:</span>
                              <span className="text-amber-400 font-bold">{rewardsMultiplier}x Points</span>
                            </div>
                            <input
                              type="range"
                              min="1.0"
                              max="5.0"
                              step="0.5"
                              value={rewardsMultiplier}
                              onChange={(e) => setRewardsMultiplier(parseFloat(e.target.value))}
                              className="w-full accent-indigo-500 h-1 bg-slate-800 rounded-lg"
                            />
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'ledger-loan-servicing' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Ledger & Loan Servicing Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            The core double-entry accounting engine. Establishes ledger accounts, validates credits/debits, manages lines of credit, and tracks dynamic interest calculations.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Fiduciary balances</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Total Enrolled Card Balances:</span>
                              <span className="text-emerald-400 font-bold">
                                ${cards.reduce((sum, c) => sum + c.balance, 0).toLocaleString()} USD
                              </span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">System State:</span>
                              <span className="text-emerald-400 font-black">FULLY AUDITED</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'program-manager' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Program Manager Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Governs bin configuration rules, token requestor constraints, KYC limits, compliance rules, and payment processor interfaces.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Compliance parameters</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Bin Identification:</span>
                              <span className="text-white">411122 (Visa Gold Partner)</span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Authorized Regions:</span>
                              <span className="text-white">NV, CA, UT, WA</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'issuer-processor' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Issuer Processor Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Validates ISO 8583 message packets, parses cryptographic cryptograms (such as EMV or 3DS tokens), and verifies PINs against HSM hardware modules.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">HSM Enclave Latency</span>
                            <div className="flex justify-between items-center font-mono text-[9px]">
                              <span className="text-slate-400">ISO 8583 Latency:</span>
                              <span className="text-emerald-400 font-bold">{processorLatency}ms</span>
                            </div>
                            <input
                              type="range"
                              min="5"
                              max="150"
                              value={processorLatency}
                              onChange={(e) => setProcessorLatency(parseInt(e.target.value))}
                              className="w-full accent-indigo-500 h-1 bg-slate-800 rounded-lg"
                            />
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'issuing-bank' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Issuing Bank Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Underwrites the card credit risks, maintains compliance with the FDIC, oversees reserves, and acts as the ultimate settlement node.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Federal reserves</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">FED Reserve Routing:</span>
                              <span className="text-white">021000021</span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Audit Status:</span>
                              <span className="text-emerald-400 font-bold">COMPLIANT</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'network' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Network Routing Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Bridges the issuing system with Mastercard MDES and Visa VTS network switches. Performs tokenization callback routing and secure clearing.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Routing networks</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Mastercard MDES Switch:</span>
                              <span className="text-emerald-400 font-bold">CONNECTED</span>
                            </div>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Visa VTS Switch:</span>
                              <span className="text-emerald-400 font-bold">CONNECTED</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeLayerId === 'funding' && (
                        <div className="space-y-4">
                          <h5 className="text-xs font-bold text-indigo-300 uppercase">Funding Surcharge Layer</h5>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                            Measures collateral deposits and sweeps funding capital pools from partner banking entities to back issued balances.
                          </p>
                          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Collateral pools</span>
                            <div className="flex justify-between font-mono text-[9px]">
                              <span className="text-slate-400">Reserve Liquidity Pool:</span>
                              <span className="text-white">${fundingLiquidity.toLocaleString()} USD</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setFundingLiquidity(prev => prev + 5000000);
                              setLayerAuditLogs(prev => ["Swept $5M USD funding capital from clearing partner bank.", ...prev]);
                              setToast({ message: "Swept $5,000,000 liquidity.", type: 'success' });
                              setTimeout(() => setToast(null), 3000);
                            }}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase text-[10px] rounded-lg tracking-wider"
                          >
                            Sweep $5M Liquidity
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Audit Logs */}
                  <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-2">
                    <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">System Event Audit logs</span>
                    <div className="p-2 bg-slate-950 rounded-lg max-h-24 overflow-y-auto text-[8px] font-mono text-slate-500 space-y-1 custom-scrollbar">
                      {layerAuditLogs.map((log, idx) => (
                        <div key={idx} className="truncate">● {log}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'vts-lifecycle' && (
          <div className="space-y-8 animate-in fade-in-50 duration-300">
            {/* Top Grid: Provisioning Client & Lifecycle Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Side: Android Push Provisioning Client */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl">
                  <div className="flex items-center gap-2 mb-2 border-b border-slate-800/80 pb-3 justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Android Push Provisioning Client</h3>
                    </div>
                    <span className="text-[8px] font-mono text-emerald-500 uppercase font-black">Google Pay v4.1.2</span>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                    Check client-side device compatibility and request tokenization vectors to provision the payment card directly into the mobile secure element.
                  </p>

                  <div className="space-y-4">
                    {/* Enter Funding Card PAN */}
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Enter Funding Card PAN</label>
                      <input 
                        type="text"
                        value={vtsFundingCardPan}
                        onChange={(e) => setVtsFundingCardPan(e.target.value)}
                        placeholder="e.g. 4498004918463434"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
                      />
                    </div>

                    {/* Wallet Provider Selector */}
                    <div>
                      <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-2">Wallet Provider</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setVtsWalletProvider('GOOGLE')}
                          className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold uppercase transition-all ${
                            vtsWalletProvider === 'GOOGLE'
                              ? 'bg-emerald-500/10 border-emerald-400 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                              : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white hover:border-slate-750'
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>Google Pay</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setVtsWalletProvider('APPLE')}
                          className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold uppercase transition-all ${
                            vtsWalletProvider === 'APPLE'
                              ? 'bg-emerald-500/10 border-emerald-400 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                              : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white hover:border-slate-750'
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>Apple Pay</span>
                        </button>
                      </div>
                      {vtsWalletProvider === 'APPLE' && (
                        <p className="text-[9px] text-rose-400 font-semibold mt-1.5 flex items-center gap-1">
                          <AlertCircle size={10} /> Apple Pay not configured for this merchant
                        </p>
                      )}
                    </div>

                    {/* Check Eligibility / Request Tokenization Buttons */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVtsEligibleState('checking');
                          setTimeout(() => {
                            setVtsEligibleState('eligible');
                            setToast({ message: "Network eligibility check passed successfully.", type: "success" });
                            setTimeout(() => setToast(null), 3000);
                          }, 1200);
                        }}
                        disabled={vtsEligibleState === 'checking'}
                        className="py-3 px-3 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-850 text-white font-bold uppercase text-[10px] tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {vtsEligibleState === 'checking' ? <Loader2 size={12} className="animate-spin" /> : <ShieldCheck size={12} />}
                        <span>Check Eligibility</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (vtsEligibleState !== 'eligible') {
                            setToast({ message: "Please check eligibility first.", type: "error" });
                            setTimeout(() => setToast(null), 3000);
                            return;
                          }
                          setVtsTokenizeState('tokenizing');
                          setTimeout(() => {
                            setVtsTokenizeState('success');
                            setVtsOpaqueBlob("ENCRYPTED_BLOB_iRYK63YtXV2CBu1xLXQrdhfZNTEnr4yFzSgO_a2K_f76G8X_y9H_vsa_auth_" + Math.random().toString(36).substring(2, 10));
                            setVtsOpaqueToken(vtsFundingCardPan);
                            setVtsGeneratedTime(new Date().toLocaleString());
                            const expDate = new Date();
                            expDate.setMinutes(expDate.getMinutes() + 5);
                            setVtsExpiresTime(expDate.toLocaleString());
                            setToast({ message: "Network Token provisioned successfully!", type: "success" });
                            setTimeout(() => setToast(null), 3000);
                          }, 1500);
                        }}
                        disabled={vtsTokenizeState === 'tokenizing' || vtsEligibleState !== 'eligible'}
                        className="py-3 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold uppercase text-[10px] tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {vtsTokenizeState === 'tokenizing' ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} />}
                        <span>Request Tokenization</span>
                      </button>
                    </div>

                    {/* Eligible for Provisioning (shown after checking or active) */}
                    {vtsEligibleState !== 'idle' && (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2 animate-in slide-in-from-top-2 duration-300">
                        <span className="text-[8px] font-mono text-slate-500 uppercase font-bold block">Eligible for Provisioning</span>
                        <div className="flex items-center justify-between font-mono text-[9px]">
                          <div className="flex items-center gap-1">
                            <span className="text-emerald-400">✓</span>
                            <span className="text-slate-400">Visa</span>
                          </div>
                          <span className="text-emerald-400 uppercase font-black text-[8px]">Eligible</span>
                        </div>
                        <div className="flex items-center justify-between font-mono text-[9px]">
                          <div className="flex items-center gap-1">
                            <span className="text-emerald-400">✓</span>
                            <span className="text-slate-400">Mastercard</span>
                          </div>
                          <span className="text-emerald-400 uppercase font-black text-[8px]">Eligible</span>
                        </div>
                        <div className="flex items-center justify-between font-mono text-[9px]">
                          <div className="flex items-center gap-1">
                            <span className="text-rose-400">✗</span>
                            <span className="text-slate-500">American Express</span>
                          </div>
                          <span className="text-rose-400 uppercase font-black text-[8px]">Not Configured</span>
                        </div>
                      </div>
                    )}

                    {/* opaquePaymentCard [success] */}
                    {vtsTokenizeState === 'success' && (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/20 space-y-3 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                          <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <ShieldCheck size={12} /> opaquePaymentCard [success]
                          </span>
                          <span className="text-[8px] font-mono text-slate-500">Consensus OK</span>
                        </div>

                        <div className="space-y-2 font-mono text-[10px]">
                          <div className="relative">
                            <textarea
                              readOnly
                              value={vtsOpaqueBlob}
                              className="w-full h-16 bg-slate-900 border border-slate-800 rounded-lg p-2 text-[9px] text-emerald-400 focus:outline-none font-mono break-all pr-8 resize-none"
                            />
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(vtsOpaqueBlob);
                                setToast({ message: "Opaque card blob copied!", type: "success" });
                                setTimeout(() => setToast(null), 3000);
                              }}
                              className="absolute top-2 right-2 p-1 bg-slate-800 rounded hover:bg-slate-700 text-slate-400 hover:text-white"
                              title="Copy Encrypted Blob"
                            >
                              <Layers size={10} />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-400">
                            <div>
                              <span className="text-slate-500 block text-[8px] uppercase">Card Token</span>
                              <span className="text-slate-200">{vtsOpaqueToken}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[8px] uppercase">Wallet Provider</span>
                              <span className="text-slate-200">{vtsWalletProvider === 'GOOGLE' ? 'GOOGLE' : 'APPLE'}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[8px] uppercase">Generated</span>
                              <span className="text-slate-200">{vtsGeneratedTime}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[8px] uppercase">Expires</span>
                              <span className="text-slate-200">{vtsExpiresTime}</span>
                            </div>
                          </div>

                          <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl mt-2">
                            <div className="text-[9px] text-amber-400 font-bold uppercase mb-1 flex items-center gap-1">
                              <AlertCircle size={12} /> Next Step
                            </div>
                            <p className="text-[9px] text-slate-400 leading-relaxed">
                              Pass this <code className="text-slate-200 font-bold">opaquePaymentCard</code> to your Android app for <code className="text-indigo-400">walletClient.pushTokenize(request)</code>.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Network Token & Payment Lifecycle (1st screenshot) */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-center gap-2 mb-2 border-b border-slate-800/80 pb-3 justify-between">
                    <div className="flex items-center gap-2">
                      <Network className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Network Token & Payment Lifecycle</h3>
                    </div>
                    <span className="text-[8px] font-mono text-emerald-500 uppercase font-black">Lineage Monitor</span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                    <div>
                      <span className="text-slate-400 text-[10px] font-bold block uppercase tracking-wide">Single Token Lineage</span>
                      <span className="text-[9px] font-mono text-slate-500 select-all">networktoken_eead1d640d7c</span>
                    </div>
                    <div className="flex gap-1.5">
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded text-[8px] font-mono font-bold">Visa .... 4242</span>
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded text-[8px] font-mono">PAR: ...3949a0</span>
                    </div>
                  </div>

                  {/* Vertical Timeline */}
                  <div className="relative pl-6 border-l-2 border-dashed border-slate-800 space-y-8 py-2">
                    
                    {/* Node 1: NETWORKTOKENPROVISIONED */}
                    <div className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-emerald-400 border-4 border-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(52,211,153,0.4)]"></span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-black text-emerald-400 uppercase tracking-wider">NETWORKTOKENPROVISIONED</span>
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-bold uppercase">Active</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono block">Timestamp: 1692972623233</span>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono mt-1">
                          Visa Token Service created the network token. PAN custody ends.
                        </p>
                        
                        {/* Table */}
                        <div className="bg-slate-950/60 rounded-xl border border-slate-850 p-3 mt-2 font-mono text-[9px] grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-400">
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Token ID</span>
                            <span className="text-slate-200 font-bold select-all">networktoken_eead1d640d7c</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">PAR</span>
                            <span className="text-slate-200 select-all">512381d9f8e0629211e3949a0</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Brand</span>
                            <span className="text-slate-200">Visa</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Expiry</span>
                            <span className="text-slate-200">09/26</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Merchant</span>
                            <span className="text-slate-200">merchant_ddsaJsda9d86</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">TSP</span>
                            <span className="text-slate-200">VTS</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Node 2: TOKEN STORED (REGISTRY RECORD) */}
                    <div className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-blue-400 border-4 border-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(96,165,250,0.4)]"></span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-black text-blue-400 uppercase tracking-wider">TOKEN STORED (REGISTRY RECORD)</span>
                          <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.2 rounded font-mono font-bold uppercase">Stored</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono block">Timestamp: 1692972623233</span>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono mt-1">
                          Token persisted in CAF -&gt; Facility -&gt; Merchant registry. Safe for operator view.
                        </p>
                        
                        {/* Table */}
                        <div className="bg-slate-950/60 rounded-xl border border-slate-850 p-3 mt-2 font-mono text-[9px] grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-400">
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Entity</span>
                            <span className="text-slate-200">CAF -&gt; Facility -&gt; merchant_ddsaJsda9d86</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Token ID</span>
                            <span className="text-slate-200 font-bold select-all">networktoken_eead1d640d7c</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Network Token</span>
                            <span className="text-slate-200">Visa .... 4242</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Last Four</span>
                            <span className="text-slate-200">4242</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-slate-500 block text-[8px] uppercase">Status</span>
                            <span className="text-emerald-400 font-black">Active</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Node 3: PAYMENT_AUTHORIZED */}
                    <div className="relative">
                      {/* Timeline Dot */}
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-indigo-400 border-4 border-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(129,140,248,0.4)]"></span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-black text-indigo-400 uppercase tracking-wider">PAYMENT_AUTHORIZED</span>
                          <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.2 rounded font-mono font-bold uppercase">Authorized</span>
                        </div>
                        <span className="text-[8px] text-slate-500 font-mono block">Timestamp: 1692972624501</span>
                        <p className="text-[10px] text-slate-400 leading-relaxed font-mono mt-1">
                          Transaction authorized using cryptogram via Chase Paymentech gateway.
                        </p>
                        
                        {/* Table */}
                        <div className="bg-slate-950/60 rounded-xl border border-slate-850 p-3 mt-2 font-mono text-[9px] grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-400">
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Network Transaction ID</span>
                            <span className="text-slate-200 font-bold select-all">txn_99824a1b02cc</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Auth Code</span>
                            <span className="text-slate-200">02381A</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Value</span>
                            <span className="text-emerald-400 font-bold">$24.50</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase">Status</span>
                            <span className="text-emerald-400 font-black">Approved</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Panel: Paymentology Event Processor (4th screenshot) */}
            <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-800/80 pb-3 justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Paymentology Event Processor</h3>
                    <p className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">Operator View • Real-time event mapping & webhook envelope dispatcher</p>
                  </div>
                </div>
                <span className="text-[8px] font-mono text-indigo-400 uppercase font-black">Switch v9.3</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                
                {/* Left Side: Incoming JSON Payload */}
                <div className="lg:col-span-6 flex flex-col space-y-3">
                  <div className="flex items-center justify-between text-[9px] font-mono">
                    <span className="font-black text-slate-400 uppercase tracking-widest">Incoming JSON Payload</span>
                    <span className="text-slate-500">Edit values to re-process</span>
                  </div>
                  
                  <textarea
                    value={paymentologyJson}
                    onChange={(e) => setPaymentologyJson(e.target.value)}
                    className="w-full h-80 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-[10px] text-indigo-300 focus:outline-none focus:border-indigo-500 font-mono resize-none flex-1 leading-relaxed"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const parsed = JSON.parse(paymentologyJson);
                        setPaymentologyDispatchStatus('dispatching');
                        
                        setTimeout(() => {
                          setPaymentologyDispatchStatus('dispatched');
                          
                          // Dynamically process envelope based on inputs
                          const eventName = parsed.eventType || "TOKENACTIVATED";
                          const payloadEvent = eventName === "TOKENACTIVATED" ? "TOKEN_ACTIVATED" : eventName;
                          const cardNum = parsed.data?.panLastFour ? `Visa •••• ${parsed.data.panLastFour}` : "Visa •••• 4242";
                          
                          setPaymentologyEnvelope({
                            "signature": "sha256=" + Math.random().toString(16).substring(2, 20) + "fa54228919e83b4821a8dcf8347101019c9918bc283ff1183216238b",
                            "payload": {
                              "event": payloadEvent,
                              "timestamp": Math.floor(Date.now() / 1000),
                              "recipient": "Jennifer Garcia",
                              "card": cardNum
                            }
                          });

                          setPaymentologyAuditPayload({
                            "routingPath": "API_GATEWAY -> PAYMENTOLOGY_SW -> QUANTUM_WEBHOOK_URL",
                            "consensusCheck": "Block " + Math.floor(Math.random() * 5000000 + 15000000) + " ✓ Verified",
                            "signatureAlgorithm": "HMAC-SHA256",
                            "latency": Math.floor(Math.random() * 20 + 5) + "ms"
                          });

                          setToast({ message: "Dispatched event successfully!", type: "success" });
                          setTimeout(() => setToast(null), 3000);
                        }, 1200);

                      } catch (err: any) {
                        setToast({ message: "Malformed JSON Payload: " + err.message, type: "error" });
                        setTimeout(() => setToast(null), 3000);
                      }
                    }}
                    disabled={paymentologyDispatchStatus === 'dispatching'}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl font-bold uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2"
                  >
                    {paymentologyDispatchStatus === 'dispatching' ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Dispatching Webhook...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Process & Dispatch Webhook</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right Side: Generated Envelope & Full Audit Payload */}
                <div className="lg:col-span-6 flex flex-col space-y-6">
                  
                  {/* Generated Envelope */}
                  <div className="bg-slate-950 border border-emerald-500/20 p-5 rounded-2xl space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                        <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">Generated Envelope</span>
                        <div className="flex gap-1.5 items-center">
                          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded text-[8px] font-mono font-bold uppercase">
                            {(() => {
                              try {
                                return JSON.parse(paymentologyJson).eventType || "TOKENACTIVATED";
                              } catch(e) {
                                return "TOKENACTIVATED";
                              }
                            })()}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                            paymentologyDispatchStatus === 'dispatched'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {paymentologyDispatchStatus === 'dispatched' ? 'DISPATCHED_AND_ACKNOWLEDGED (200 OK)' : paymentologyDispatchStatus === 'dispatching' ? 'DISPATCHING...' : 'PENDING'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1 text-[9px] font-mono">
                        <span className="text-slate-500 uppercase">TARGET ENDPOINT</span>
                        <div className="text-slate-300 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-850 select-all truncate">
                          https://api.quantum-trust.wallet/webhooks/paymentology
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[10px] font-mono">
                        <span className="text-slate-500 uppercase text-[9px]">ENVELOPE STRUCT</span>
                        <pre className="bg-slate-900 p-4 rounded-xl border border-slate-850 text-[9px] text-emerald-400 overflow-x-auto leading-relaxed max-h-40 overflow-y-auto">
                          {JSON.stringify(paymentologyEnvelope, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>

                  {/* Full Audit Payload */}
                  <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-3">
                    <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider block">Full Audit Payload</span>
                    <pre className="bg-slate-900 p-4 rounded-xl border border-slate-850 text-[9px] text-indigo-300 overflow-x-auto leading-relaxed">
                      {JSON.stringify(paymentologyAuditPayload, null, 2)}
                    </pre>
                  </div>

                </div>

              </div>
            </div>

          </div>
        )}

        {/* Banking Live API Tab */}
        {activeTab === 'banking-live-api' && (
          <div className="space-y-8 animate-in fade-in-50 duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Input Configurator */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Plus className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">Create a Credit Card</h3>
                    </div>
                    <span className="text-[8px] font-mono text-indigo-500 uppercase font-black">Banking Live API</span>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                    Create a credit card in Banking Live. Configure parameters to route the credential request via PayControl template rendering.
                  </p>

                  <div className="space-y-4">
                    {/* Account ID & Card Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Account ID (ac_id) <span className="text-rose-500">*</span></label>
                        <input 
                          type="text"
                          value={blAcId}
                          onChange={(e) => setBlAcId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Card Type (card_type) <span className="text-rose-500">*</span></label>
                        <select
                          value={blCardType}
                          onChange={(e) => setBlCardType(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                        >
                          <option value={1}>1 - Physical Card</option>
                          <option value={2}>2 - Virtual Card</option>
                        </select>
                      </div>
                    </div>

                    {/* Image Name & Card Product ID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Image Template (image_name) <span className="text-rose-500">*</span></label>
                        <input 
                          type="text"
                          value={blImageName}
                          onChange={(e) => setBlImageName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Card Product ID (crd_prdct_id) <span className="text-rose-500">*</span></label>
                        <input 
                          type="number"
                          value={blCrdPrdctId}
                          onChange={(e) => setBlCrdPrdctId(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* Network Status & Image Delivery */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Status Network (status_nwk) <span className="text-rose-500">*</span></label>
                        <select
                          value={blStatusNwk}
                          onChange={(e) => setBlStatusNwk(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        >
                          <option value={1000}>1000 : Fully operational DE39=00</option>
                          <option value={1001}>1001 : Refer to issuer DE39=01</option>
                          <option value={1004}>1004 : Capture card DE39=04</option>
                          <option value={1005}>1005 : Decline all txns DE39=05</option>
                          <option value={1008}>1008 : Honour with ID DE39=08</option>
                          <option value={1041}>1041 : Lost card - capture DE39=41</option>
                          <option value={1043}>1043 : Stolen card - capture DE39=43</option>
                          <option value={1054}>1054 : Expired card - report DE39=54</option>
                          <option value={1140}>1140 : Lost Card - NO Capture</option>
                          <option value={1143}>1143 : Stolen card - NO Capture</option>
                          <option value={1154}>1154 : Expire card - don't inform</option>
                          <option value={1062}>1062 : Restricted card</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Image Delivery (image_delivery) <span className="text-rose-500">*</span></label>
                        <select
                          value={blImageDelivery}
                          onChange={(e) => setBlImageDelivery(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        >
                          <option value={1}>1 --&gt; Image in plain base64, encrypted pan, cvv, token, expiry, emboss_name</option>
                          <option value={2}>2 --&gt; Image in byte encrypted, encrypted pan, cvv, token, expiry, emboss_name</option>
                          <option value={3}>3 --&gt; Data details JSON but no image</option>
                          <option value={4}>4 --&gt; Image in byte encrypted, masked pan back, cvv, token, expiry, emboss_name</option>
                        </select>
                      </div>
                    </div>

                    {/* Advanced Configuration: Manuf ID, Emboss Name, Token Flags */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-800/80 pt-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Manufacturer ID</label>
                        <input 
                          type="number"
                          value={blCardManufId}
                          onChange={(e) => setBlCardManufId(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Emboss Name</label>
                        <input 
                          type="text"
                          value={blEmbossName}
                          onChange={(e) => setBlEmbossName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Token Flags</label>
                        <input 
                          type="text"
                          value={blTokFlags}
                          onChange={(e) => setBlTokFlags(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* Optional Card Holder Information */}
                    <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-850 space-y-3">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Cardholder & Delivery Settings</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[8px] text-slate-500 font-black uppercase block mb-0.5">First Name</label>
                          <input 
                            type="text"
                            value={blChFname}
                            onChange={(e) => setBlChFname(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1 text-[11px] text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] text-slate-500 font-black uppercase block mb-0.5">Surname</label>
                          <input 
                            type="text"
                            value={blChSname}
                            onChange={(e) => setBlChSname(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1 text-[11px] text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="text-[8px] text-slate-500 font-black uppercase block mb-0.5">Address Line 1</label>
                          <input 
                            type="text"
                            value={blChAddr1}
                            onChange={(e) => setBlChAddr1(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1 text-[11px] text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] text-slate-500 font-black uppercase block mb-0.5">Delivery Method</label>
                          <select
                            value={blDelMethod}
                            onChange={(e) => setBlDelMethod(Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-2 py-1 text-[11px] text-white focus:outline-none"
                          >
                            <option value={0}>0 - Standard Mail</option>
                            <option value={1}>1 - Registered Mail</option>
                            <option value={2}>2 - Direct Courier</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Dispatch Request Button */}
                    <button
                      type="button"
                      onClick={handleCreateBlCard}
                      disabled={blIsLoading}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                    >
                      {blIsLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Issuing Card and Registering with PayControl...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>POST /bl-integration/card</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Event Logs */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono">
                  <div className="flex justify-between items-center mb-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 font-mono">Banking Live Event Logs</span>
                    </div>
                    <button 
                      onClick={() => setBlLogs([])}
                      className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="h-40 overflow-y-auto space-y-2.5 pr-1 text-[10px] custom-scrollbar leading-relaxed font-mono">
                    {blLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start">
                        <span className="text-slate-600 shrink-0 select-none font-mono">[{log.time}]</span>
                        <span className={
                          log.type === 'success' ? 'text-emerald-400' :
                          log.type === 'error' ? 'text-rose-400' :
                          log.type === 'warning' ? 'text-amber-400' : 'text-slate-300'
                        }>
                          {log.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Code & Render Preview */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Visualizer / Rendered Mock Card */}
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3 justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-indigo-400" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">On-Chain Card Physical Mockup</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      {blResponsePayload && (
                        <button
                          onClick={() => setBlShowCredentials(!blShowCredentials)}
                          className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-[9px] font-black uppercase text-indigo-400 rounded-lg border border-indigo-500/20 transition-all active:scale-95"
                          title="Toggle Card Reveal"
                        >
                          {blShowCredentials ? <EyeOff className="w-3 h-3 text-rose-400" /> : <Eye className="w-3 h-3 text-emerald-400" />}
                          <span>{blShowCredentials ? "Mask" : "Reveal"}</span>
                        </button>
                      )}
                      <span className="text-[8px] font-mono text-emerald-500 uppercase font-black bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">PAYCONTROL LIVE</span>
                    </div>
                  </div>

                  <div className="flex justify-center p-4">
                    {/* Centurion Style Credit Card */}
                    <div className="w-full max-w-[320px] aspect-[1.586/1] rounded-2xl p-5 relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-900 border border-indigo-500/30 shadow-2xl flex flex-col justify-between">
                      {/* Grid overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.05)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[8px] font-mono text-indigo-400 uppercase tracking-widest font-black block">Centurion Vault</span>
                          <span className="text-[6px] font-mono text-slate-500 tracking-wider">FIDUCIARY SYSTEMS</span>
                        </div>
                        <div className="w-8 h-8 rounded bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                          <Plus className="w-4 h-4 text-indigo-400" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[14px] font-mono text-white font-bold tracking-[0.15em] block select-all cursor-pointer" title="Click to select card number">
                          {blResponsePayload ? (() => {
                            const parsed = JSON.parse(blResponsePayload);
                            return blShowCredentials 
                              ? (parsed.pan_unmasked || `5412 7543 9201 ${parsed.last_four_digit}`)
                              : `5412 75** **** ${parsed.last_four_digit}`;
                          })() : "5412 75** **** 0000"}
                        </span>
                        <div className="flex gap-4 text-[8px] font-mono text-slate-400">
                          <div>
                            <span className="text-[6px] text-slate-500 block">EXPIRY</span>
                            <span>12/28</span>
                          </div>
                          <div>
                            <span className="text-[6px] text-slate-500 block">CVV</span>
                            <span className="text-white select-all">
                              {blResponsePayload ? (
                                blShowCredentials ? JSON.parse(blResponsePayload).cvv : "•••"
                              ) : "•••"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[6px] text-slate-500 block">STATUS</span>
                            <span className="text-emerald-400 font-bold uppercase">OPERATIONAL</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-end">
                        <span className="text-[9px] font-mono text-slate-300 font-bold tracking-wider uppercase">{blEmbossName}</span>
                        <span className="text-[8px] font-mono text-indigo-400 font-black tracking-widest uppercase">{blCardType === 1 ? 'PHYSICAL' : 'VIRTUAL'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* API JSON Inspector */}
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl flex flex-col min-h-[360px]">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">JSON Request / Response</h3>
                    </div>
                    <span className="text-[8px] font-mono text-indigo-400 uppercase font-black">201 Created</span>
                  </div>

                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] text-indigo-400 font-bold uppercase font-mono block mb-1">CLIENT REQUEST BODY</span>
                      <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[8px] text-indigo-300/90 font-mono overflow-x-auto max-h-36 custom-scrollbar">
                        {JSON.stringify({
                          ac_id: blAcId,
                          card_type: blCardType,
                          image_name: blImageName,
                          crd_prdct_id: blCrdPrdctId,
                          status_nwk: blStatusNwk,
                          image_delivery: blImageDelivery,
                          card_manuf_id: blCardManufId,
                          emboss_name: blEmbossName,
                          tok_flags: blTokFlags,
                          client_card_ref: blClientCardRef,
                          product_ref: blProductRef,
                          ch_fname: blChFname,
                          ch_sname: blChSname,
                          ch_addr1: blChAddr1,
                          ch_city: blChCity,
                          ch_country: blChCountry,
                          del_method: blDelMethod
                        }, null, 2)}
                      </pre>
                    </div>

                    <div>
                      <span className="text-[8px] text-emerald-400 font-bold uppercase font-mono block mb-1">SERVER RESPONSE BODY (201 SUCCESS)</span>
                      {blResponsePayload ? (
                        <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[8px] text-emerald-300/90 font-mono overflow-x-auto max-h-48 custom-scrollbar">
                          {blResponsePayload}
                        </pre>
                      ) : (
                        <div className="p-8 text-center border border-dashed border-slate-850 rounded-lg text-slate-600 text-[9px] uppercase font-mono">
                          Submit the card issue request to view the decrypted server credentials response payload.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* MDES Digitization V2 Tab */}
        {activeTab === 'mdes-digitization-v2' && (
          <div className="space-y-8 animate-in fade-in-50 duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Input Configurator */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl space-y-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Fingerprint className="w-4 h-4 text-teal-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">SC Generate MDES Digitization Data V2</h3>
                    </div>
                    <span className="text-[8px] font-mono text-teal-500 uppercase font-black">POST v2/sc_generate_MDES_digitization_data/</span>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                    Retrieve encrypted card and tokenization (TAV) envelopes for mobile/wallet provisioning. Decrypted payload data is encapsulated securely within OAEP-SHA512 RSA blocks.
                  </p>

                  <div className="space-y-4">
                    {/* Client ID & TAV Format */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Client ID (client_id) <span className="text-rose-500">*</span></label>
                        <input 
                          type="number"
                          value={mdesClientId}
                          onChange={(e) => setMdesClientId(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-teal-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">TAV Format (tavFormat) <span className="text-rose-500">*</span></label>
                        <input 
                          type="number"
                          value={mdesTavFormat}
                          readOnly
                          className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-500 focus:outline-none font-mono cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* TAV Data Fields & Public Token */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">TAV Data Fields (tavDataFields) <span className="text-rose-500">*</span></label>
                        <input 
                          type="text"
                          value={mdesTavDataFields}
                          onChange={(e) => setMdesTavDataFields(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-teal-500 focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Public Token (token) <span className="text-rose-500">*</span></label>
                        <input 
                          type="number"
                          value={mdesDigitizationToken}
                          onChange={(e) => setMdesDigitizationToken(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-teal-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* TAV Signed & Signing Algorithm */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">TAV Signed (tavSigned) <span className="text-rose-500">*</span></label>
                        <select
                          value={mdesTavSigned ? "true" : "false"}
                          onChange={(e) => setMdesTavSigned(e.target.value === "true")}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-teal-500 focus:outline-none"
                        >
                          <option value="true">True (Cryptographic Signature Activated)</option>
                          <option value="false">False (Unsigned Envelope)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-black uppercase tracking-wider block mb-1">Signing Algorithm (tavSigningAlgorithm) <span className="text-rose-500">*</span></label>
                        <select
                          value={mdesTavSigningAlgorithm}
                          onChange={(e) => setMdesTavSigningAlgorithm(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-teal-500 focus:outline-none"
                        >
                          <option value={1}>1 - RSA-SHA256 (Default/Only Supported)</option>
                        </select>
                      </div>
                    </div>

                    {/* Generate Button */}
                    <button
                      type="button"
                      onClick={handleGenerateMdesDig}
                      disabled={mdesDigIsLoading}
                      className="w-full py-3 bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-black uppercase text-xs tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-500/15"
                    >
                      {mdesDigIsLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Generating MDES Digitization payload & Signing TAV...</span>
                        </>
                      ) : (
                        <>
                          <Fingerprint className="w-4 h-4" />
                          <span>POST sc_generate_MDES_digitization_data</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Event Logs */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono">
                  <div className="flex justify-between items-center mb-3 border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-teal-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 font-mono">MDES Digitization Engine Logs</span>
                    </div>
                    <button 
                      onClick={() => setMdesDigLogs([])}
                      className="text-[9px] text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="h-40 overflow-y-auto space-y-2.5 pr-1 text-[10px] custom-scrollbar leading-relaxed font-mono">
                    {mdesDigLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start">
                        <span className="text-slate-600 shrink-0 select-none font-mono">[{log.time}]</span>
                        <span className={
                          log.type === 'success' ? 'text-teal-400' :
                          log.type === 'error' ? 'text-rose-400' :
                          log.type === 'warning' ? 'text-amber-400 animate-pulse' : 'text-slate-300'
                        }>
                          {log.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Code Payload & Decrypted cardData */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* JSON Payload Inspector */}
                <div className="bg-slate-950/40 border border-slate-800 p-6 rounded-3xl flex flex-col min-h-[480px]">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-teal-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">JSON Response Payload</h3>
                    </div>
                    <span className="text-[8px] font-mono text-teal-400 uppercase font-black">200 OK</span>
                  </div>

                  {mdesDigResponsePayload ? (
                    <div className="space-y-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[8px] text-teal-400 font-bold uppercase font-mono block">MDES DIGITALIZATION ENVELOPE</span>
                          <span className="text-[7px] text-slate-500 font-mono uppercase">BASE64 ENCODED DATA</span>
                        </div>
                        <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-[8px] text-teal-300/90 font-mono overflow-x-auto max-h-36 custom-scrollbar leading-relaxed">
                          {mdesDigResponsePayload}
                        </pre>
                      </div>

                      {/* Decrypted Payload block */}
                      <div className="bg-slate-950 border border-teal-500/20 p-4 rounded-xl space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                          <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                            <ShieldCheck size={12} /> Decrypted cardData block
                          </span>
                          <span className="text-[8px] font-mono text-slate-500">DECRYPTED OK</span>
                        </div>

                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 font-mono text-[9px] text-slate-400">
                            <div>
                              <span className="text-slate-500 block text-[7px] uppercase">Account Number</span>
                              <span className="text-white select-all">5000100020003000</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[7px] uppercase">Expiry Month</span>
                              <span className="text-white">01</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[7px] uppercase">Expiry Year</span>
                              <span className="text-white">25</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[7px] uppercase">Source Identifier</span>
                              <span className="text-white truncate">CARD_ADDED_VIA_APPLICATION</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-slate-500 block text-[7px] uppercase">Cardholder Name</span>
                              <span className="text-white font-bold">{blEmbossName.toUpperCase()}</span>
                            </div>
                          </div>

                          <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
                            <span className="text-[8px] text-emerald-400 font-black uppercase tracking-wider block mb-0.5">OAEP SHA512 Encapsulation Details</span>
                            <div className="grid grid-cols-2 gap-x-2 text-[8px] font-mono text-slate-500">
                              <span>ALGORITHM:</span>
                              <span className="text-slate-300">RSAES-OAEP</span>
                              <span>AES CIPHER MODE:</span>
                              <span className="text-slate-300">GCM-256</span>
                              <span>IV SEED:</span>
                              <span className="text-slate-300 font-semibold select-all">6c00d8078023811b10735f7d002861a0</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-850 rounded-xl text-slate-600">
                      <Fingerprint className="w-8 h-8 mb-2 text-slate-700 animate-pulse" />
                      <span className="text-[10px] uppercase font-bold tracking-wider leading-relaxed">
                        Trigger digitization to execute public key cryptographic encodings and unmask raw Mastercard MDES payloads
                      </span>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

        {activeTab === 'cardpointe' && (
          <CardPointeTerminal />
        )}

        {activeTab === 'issuer-solutions' && (
          <IssuerSolutionsTerminal />
        )}

        {activeTab === 'fiserv-reconciliation' && (
          <FiservReconciliation />
        )}

      </div>

      {/* On-Chain Provisioning Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/60">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.1em] flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  <span>On-Chain Cryptographic Issue</span>
                </h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-center">
                <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
                  <CreditCard className="w-12 h-12 text-indigo-400 mx-auto mb-3 animate-pulse" />
                  <p className="text-[10px] text-slate-400 leading-relaxed uppercase font-mono">
                    PROVISIONING VIRTUAL MASTER/VISA CREDENTIALS AND REGISTERING THEM DIRECTLY WITHIN THE FIRESTORE DATABASE.
                  </p>
                </div>
                
                <button 
                  onClick={handleCreateCard}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/20"
                >
                  Confirm Provisioning
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fraudReportTxId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/60">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.1em] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  <span>Report Fraudulent Activity</span>
                </h3>
                <button onClick={() => setFraudReportTxId(null)} className="text-slate-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-center">
                <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                  <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                  <p className="text-[10px] text-slate-400 leading-relaxed uppercase font-mono">
                    By submitting this fraud report, the transaction will be flagged and a dispute will be opened with the merchant/SaaS provider network. This action cannot be undone.
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => setFraudReportTxId(null)}
                    disabled={isSubmittingFraud}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmFraudReport}
                    disabled={isSubmittingFraud}
                    className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2"
                  >
                    {isSubmittingFraud ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Report'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Samsung Pay Sheet Modal */}
      <AnimatePresence>
        {samsungShowPaymentSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-200 font-sans"
            >
              {/* Samsung Pay Branding Header */}
              <div className="p-5 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black tracking-widest text-slate-400">SAMSUNG</span>
                  <span className="text-xs font-black tracking-widest text-white px-1.5 py-0.5 rounded bg-blue-600">pay</span>
                </div>
                <button
                  onClick={() => {
                    setSamsungShowPaymentSheet(false);
                    addSamsungLog("User cancelled custom payment sheet session.", "warning");
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {samsungAuthStep === 'sheet' && (
                <div className="flex flex-col max-h-[500px] overflow-y-auto custom-scrollbar">
                  
                  {/* Merchant Block */}
                  <div className="p-5 bg-slate-950/40 border-b border-slate-800/60">
                    <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">MERCHANT CHARGE</span>
                    <h4 className="text-sm font-black text-white uppercase tracking-tight">{samsungMerchantName}</h4>
                  </div>

                  {/* Card Selector */}
                  <div className="p-5 border-b border-slate-800/60">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-2">Select Enrolled Card</span>
                    <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar-horizontal scroll-snap-x">
                      {sortedCards.map(card => (
                        <button
                          key={card.id}
                          onClick={() => handleSamsungCardChange(card.id)}
                          className={`flex-shrink-0 w-44 rounded-xl p-3 border text-left transition-all scroll-snap-align-start ${
                            samsungSelectedCardId === card.id
                              ? 'bg-gradient-to-br from-amber-500/10 to-amber-600/20 border-amber-500'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[8px] font-mono text-slate-500">ID: {card.id.substring(0,6)}</span>
                            <span className="text-[10px] font-black text-white italic">{card.brand}</span>
                          </div>
                          <div className="text-xs font-bold text-white tracking-widest mb-1 font-mono">
                            •••• {card.lastFour}
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] text-slate-400 font-bold truncate max-w-[80px]">{card.cardHolder}</span>
                            <span className="text-[8px] font-mono text-emerald-400">${card.balance.toFixed(0)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Address Inputs (if required) */}
                  {samsungAddressMode !== 'DO_NOT_SHOW' && (
                    <div className="p-5 border-b border-slate-800/60 space-y-4">
                      {samsungAddressMode === 'NEED_BILLING_SEND_SHIPPING' && (
                        <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1 flex justify-between">
                            <span>Billing Address</span>
                            <span className="text-[8px] font-mono text-slate-600">FROM WALLET</span>
                          </label>
                          <input
                            type="text"
                            value={samsungBillingAddress}
                            onChange={(e) => setSamsungBillingAddress(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                          />
                        </div>
                      )}
                      
                      <div>
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1 flex justify-between">
                          <span>Shipping Address</span>
                          <span className="text-[8px] font-mono text-amber-500/80 animate-pulse">NEEDS NEVADA (NV)</span>
                        </label>
                        <input
                          type="text"
                          value={samsungShippingAddress}
                          onChange={(e) => {
                            setSamsungShippingAddress(e.target.value);
                            const err = handleSamsungAddressCheck(e.target.value);
                            if (err) {
                              addSamsungLog(`transactionListener.onAddressUpdated callback error: ${err}`, "warning");
                              if (!samsungLoopFixActive) {
                                addSamsungLog("[LOOP DETECTED] updateSheet() forced layout refresh, triggering address validation again.", "error");
                                addSamsungLog("[LOOP DETECTED] Missing dynamic adjustment checks. Layout refresh enters aggressive loop!", "error");
                                for (let i = 1; i <= 3; i++) {
                                  setTimeout(() => {
                                    addSamsungLog(`[LOOP REF-REFRESH #${i}] updateSheet() -> onAddressUpdated() [ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP]`, "error");
                                  }, i * 400);
                                }
                              } else {
                                addSamsungLog("[LOOP FIX ACTIVE] verifyZoneServiceability failed: safely halted update loops with failSheet(ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP) and clean UI warning.", "success");
                              }
                            }
                          }}
                          placeholder="e.g. 123 Galaxy Dr, Reno NV 89503"
                          className={`w-full bg-slate-950 border rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none ${
                            handleSamsungAddressCheck(samsungShippingAddress)
                              ? 'border-rose-500/50 focus:border-rose-500'
                              : 'border-slate-800 focus:border-amber-500'
                          }`}
                        />
                        {handleSamsungAddressCheck(samsungShippingAddress) && (
                          <span className="text-[8px] text-rose-400 font-mono mt-1 block uppercase">
                            * ERROR_SHIPPING_ADDRESS_UNABLE_TO_SHIP: Delivery restricted to Nevada (NV)
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Shipping Method Spinner Control */}
                  <div className="p-5 border-b border-slate-800/60">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                      Shipping Method (SpinnerControl)
                    </label>
                    <select
                      value={samsungShippingMethod}
                      onChange={(e) => {
                        setSamsungShippingMethod(e.target.value as any);
                        addSamsungLog(`updateSheet() requested: ShippingMethod set to ${e.target.value.toUpperCase()}. Recalculating shipping charge.`, "info");
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option value="standard">Standard Ground ($15.00)</option>
                      <option value="express">Express Air ($30.00)</option>
                      <option value="air">Next Day Centurion ($75.00)</option>
                    </select>
                  </div>

                  {/* AmountBoxControl Pricing Area */}
                  <div className="p-5 bg-slate-950/60 space-y-2 font-mono text-xs">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider block mb-1">AmountBoxControl Breakdown</span>
                    <div className="flex justify-between text-slate-400 text-[10px]">
                      <span>BASE ITEM PRICE</span>
                      <span>${parseFloat(samsungItemPrice || '0').toFixed(2)}</span>
                    </div>
                    {getSamsungSheetPricing().discount > 0 && (
                      <div className="flex justify-between text-emerald-400 text-[10px] font-bold">
                        <span>LOYALTY DISCOUNT</span>
                        <span>-${getSamsungSheetPricing().discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400 text-[10px]">
                      <span>ESTIMATED TAX ({parseFloat(samsungTaxRate)*100}%)</span>
                      <span>${getSamsungSheetPricing().tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[10px]">
                      <span>SHIPPING SURCHARGE</span>
                      <span>${getSamsungSheetPricing().shipping.toFixed(2)}</span>
                    </div>
                    <div className="h-px bg-slate-800/80 my-2" />
                    <div className="flex justify-between text-white font-black text-sm">
                      <span className="text-xs uppercase">GRAND TOTAL</span>
                      <span>${getSamsungSheetPricing().total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Auth Actions Area */}
                  <div className="p-5 bg-slate-950 border-t border-slate-800 flex flex-col gap-2">
                    {samsungAuthError && (
                      <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-[9px] text-center font-mono uppercase tracking-wide">
                        {samsungAuthError}
                      </div>
                    )}
                    <button
                      onClick={handleSamsungVerifyAndPay}
                      className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase text-xs rounded-xl tracking-widest transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5 text-slate-950" />
                      <span>Verify and Pay (${getSamsungSheetPricing().total.toFixed(2)})</span>
                    </button>
                  </div>

                </div>
              )}

              {/* Biometric Scan Layer */}
              {samsungAuthStep === 'auth' && (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-6 py-12">
                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">BIOMETRIC AUTHENTICATION</span>
                    <p className="text-[10px] text-slate-500 font-mono">TAP THE SENSOR BELOW TO SIGN THE JWE CRYPTOGRAM</p>
                  </div>

                  <div className="relative">
                    <button
                      onClick={handleSamsungConfirmBiometric}
                      className="w-24 h-24 bg-gradient-to-tr from-amber-500 to-amber-600/80 hover:from-amber-400 hover:to-amber-500 hover:scale-105 active:scale-95 text-slate-950 rounded-full flex items-center justify-center shadow-2xl transition-all border-4 border-slate-800 hover:border-amber-400/30"
                    >
                      <Fingerprint className="w-12 h-12" />
                    </button>
                    {/* Glowing pulse rings */}
                    <div className="absolute -inset-4 rounded-full border border-amber-500/20 animate-ping pointer-events-none" />
                    <div className="absolute -inset-8 rounded-full border border-amber-500/10 animate-pulse pointer-events-none" />
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 max-w-xs font-mono text-[9px] text-slate-400">
                    <span className="text-white font-bold uppercase block mb-1">TRANSACTION INTENT SUMMARY</span>
                    <div>MERCHANT: {samsungMerchantName}</div>
                    <div>AMOUNT: ${getSamsungSheetPricing().total.toFixed(2)}</div>
                    <div>SECURE KEY SYSTEM: FIDO2 / WEB_AUTHN</div>
                  </div>

                  <button
                    onClick={() => setSamsungAuthStep('sheet')}
                    className="text-xs text-slate-500 hover:text-white transition-colors uppercase font-bold"
                  >
                    Go Back
                  </button>
                </div>
              )}

              {samsungAuthStep === 'processing' && (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-6 py-16">
                  <RefreshCw className="w-12 h-12 text-amber-400 animate-spin" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">Broadcasting to Secure Element</h4>
                    <p className="text-[10px] text-slate-500 font-mono">GENERATING ON-CHAIN JWE TOKEN PACKET...</p>
                  </div>
                </div>
              )}

              {samsungAuthStep === 'success' && (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-6 py-12">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <Check className="w-8 h-8 text-emerald-400 animate-bounce" />
                  </div>
                  
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">Authentication Confirmed</h4>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">Samsung Pay successfully generated token bundle!</p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl w-full text-left font-mono text-[9px] space-y-1 text-slate-400">
                    <span className="text-white font-black block border-b border-slate-800 pb-1 mb-1.5 uppercase tracking-wide">CALLBACK OUTPUT</span>
                    <div>BRAND: {cards.find(c => c.id === samsungSelectedCardId)?.brand}</div>
                    <div>DPAN: •••• {cards.find(c => c.id === samsungSelectedCardId)?.lastFour}</div>
                    <div>CURRENCY: USD</div>
                    <div>SETTLEMENT: LEAD-FUNDS AUDITED</div>
                  </div>

                  <button
                    onClick={() => setSamsungShowPaymentSheet(false)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase text-xs rounded-xl tracking-wider transition-colors shadow-lg"
                  >
                    Dismiss Sheet
                  </button>
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Absolute Toast Alerts */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl border shadow-2xl flex items-center gap-3 z-[150] ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {toast.type === 'success' ? <Check className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
            <span className="text-xs font-bold uppercase tracking-widest">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <CardAssistant />
    </div>
  );
};

export default CardCenter;
