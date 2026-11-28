import React, { useState, useEffect } from 'react';
import { upiService } from '../services/UPIService';
import { motion, AnimatePresence } from 'motion/react';
import {
  Coins, Landmark, Shield, RefreshCw, Zap, TrendingUp, Cpu, ToggleLeft, ToggleRight,
  ArrowRight, Check, AlertTriangle, AlertCircle, Play, Sparkles, Sliders, Globe, Layers, Plus, 
  Trash2, ArrowDownUp, CheckCircle, ShieldAlert, QrCode, Phone, Paintbrush, Server, 
  Shuffle, Compass, DollarSign, Activity, FileText, CheckSquare, Layers3, Smartphone, X
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';

// Types and Schemas
interface AssetType {
  id: string;
  name: string;
  ticker: string;
  type: 'FIAT' | 'STABLECOIN' | 'TOKENIZED_DEPOSIT';
  issuer: string;
  balance: number;
  decimals: number;
  iconColor: string;
  borderColor: string;
  status: 'ACTIVE' | 'FROZEN';
  currency: 'USD' | 'EUR' | 'GBP' | 'SGD';
}

interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  type: 'VELOCITY' | 'SANCTION' | 'THRESHOLD' | 'GEOFENCE';
  param: string;
}

interface ProgrammableTrigger {
  id: string;
  name: string;
  sourceAsset: string;
  targetAsset: string;
  condition: 'GREATER_THAN' | 'LESS_THAN';
  threshold: number;
  action: 'SWEEP' | 'CONVERT';
  active: boolean;
}

interface TransactionHistory {
  id: string;
  timestamp: string;
  type: 'MINT' | 'BURN' | 'SWEEP' | 'CONVERT' | 'PAYMENT' | 'ROUTED_TRANSFER';
  asset: string;
  amount: number;
  complianceStatus: 'PASSED' | 'WARNING' | 'FAILED';
  details: string;
}

interface ConsortiumToken {
  id: string;
  name: string;
  symbol: string;
  network: 'Canton Network' | 'Hyperledger Besu' | 'JPM Onyx' | 'R3 Corda' | 'Avalanche Subnet';
  currency: 'USD' | 'EUR' | 'GBP' | 'SGD' | 'Multi-Asset Basket';
  issuers: string[];
  status: 'DEPLOYED' | 'PENDING';
  dateCreated: string;
}

interface RouteOption {
  id: string;
  name: string;
  type: 'Traditional Off-chain' | 'On-chain Smart Contract';
  speed: string;
  cost: number;
  sla: string;
  relevance: string;
  recommended: boolean;
  path: string[];
}

export default function TokenizedMoneyHub() {
  // 1. Core State
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'issuer' | 'router' | 'wallet' | 'automation' | 'upilite'>('overview');
  
  // UPI Lite State
  const [upiLiteBalance, setUpiLiteBalance] = useState(0);
  const [upiLiteTransactions, setUpiLiteTransactions] = useState<{id: string, type: 'LOAD' | 'PAY', amount: number, timestamp: string, merchant?: string}[]>([]);
  const [dailySpent, setDailySpent] = useState(0);
  const [lastSpentDate, setLastSpentDate] = useState(new Date().toDateString());
  const [isLiteSetup, setIsLiteSetup] = useState(false);
  const [selectedFundingAccount, setSelectedFundingAccount] = useState('1'); // Fed Reserve as default

  // Paytm & UPI AutoPay Tracker State
  const [paytmVpa, setPaytmVpa] = useState(() => upiService.getVpa());
  const [paytmBalance, setPaytmBalance] = useState(() => upiService.getBalance());
  const [paytmPhone, setPaytmPhone] = useState(() => upiService.getPhoneNumber());
  const [smsVerified, setSmsVerified] = useState(() => upiService.getSmsVerified());
  const [smsPayload, setSmsPayload] = useState(() => upiService.getSmsPayload());
  const [verificationInput, setVerificationInput] = useState('');
  const [isVerifyingSms, setIsVerifyingSms] = useState(false);
  const [isEditingVpa, setIsEditingVpa] = useState(false);
  const [editedVpa, setEditedVpa] = useState(() => upiService.getVpa());
  const [hookSystemPayments, setHookSystemPayments] = useState(true);
  
  const [autopayMandates, setAutopayMandates] = useState<any[]>(() => upiService.getMandates());
  const [autoPayLog, setAutoPayLog] = useState<any[]>(() => upiService.getTransactions());

  // Keep state synced with upiService singleton
  useEffect(() => {
    const handleSync = () => {
      setPaytmVpa(upiService.getVpa());
      setPaytmBalance(upiService.getBalance());
      setPaytmPhone(upiService.getPhoneNumber());
      setSmsVerified(upiService.getSmsVerified());
      setSmsPayload(upiService.getSmsPayload());
      setAutopayMandates(upiService.getMandates());
      setAutoPayLog(upiService.getTransactions());
    };
    handleSync();
    return upiService.subscribe(handleSync);
  }, []);

  const [newMandateService, setNewMandateService] = useState('');
  const [newMandateAmount, setNewMandateAmount] = useState('');
  const [newMandateFrequency, setNewMandateFrequency] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Quarterly'>('Monthly');
  const [newMandateCategory, setNewMandateCategory] = useState('Infrastructure');
  const [assets, setAssets] = useState<AssetType[]>([
    { id: '1', name: 'Federal Reserve Cash Reserves', ticker: 'USD_FED', type: 'FIAT', issuer: 'Federal Reserve Bank', balance: 40575280.40, decimals: 2, iconColor: 'text-emerald-400', borderColor: 'border-emerald-500/20', status: 'ACTIVE', currency: 'USD' },
    { id: '2', name: 'JPM Coin Tokenized Deposit', ticker: 'JPM_COIN', type: 'TOKENIZED_DEPOSIT', issuer: 'JPMorgan Chase & Co.', balance: 15000000.00, decimals: 2, iconColor: 'text-blue-400', borderColor: 'border-blue-500/20', status: 'ACTIVE', currency: 'USD' },
    { id: '3', name: 'BNY Mellon Tokenized Deposit', ticker: 'BNY_TD', type: 'TOKENIZED_DEPOSIT', issuer: 'BNY Mellon', balance: 10000000.00, decimals: 2, iconColor: 'text-sky-400', borderColor: 'border-sky-500/20', status: 'ACTIVE', currency: 'USD' },
    { id: '4', name: 'Circle USD Coin', ticker: 'USDC', type: 'STABLECOIN', issuer: 'Circle Internet Financial', balance: 32455010.00, decimals: 6, iconColor: 'text-indigo-400', borderColor: 'border-indigo-500/20', status: 'ACTIVE', currency: 'USD' },
    { id: '5', name: 'Paxos USD Digital', ticker: 'USDP', type: 'STABLECOIN', issuer: 'Paxos Trust Company', balance: 22450000.00, decimals: 18, iconColor: 'text-purple-400', borderColor: 'border-purple-500/20', status: 'ACTIVE', currency: 'USD' },
    { id: '6', name: 'Euro Reserve Ledger', ticker: 'EUR_FED', type: 'FIAT', issuer: 'European Central Bank', balance: 18450000.00, decimals: 2, iconColor: 'text-teal-400', borderColor: 'border-teal-500/20', status: 'ACTIVE', currency: 'EUR' },
    { id: '7', name: 'Tokenized EUR Deposit', ticker: 'EUR_TD', type: 'TOKENIZED_DEPOSIT', issuer: 'Société Générale', balance: 12000000.00, decimals: 2, iconColor: 'text-amber-400', borderColor: 'border-amber-500/20', status: 'ACTIVE', currency: 'EUR' },
  ]);

  // Unified calculations
  const totalLiquidity = assets.reduce((sum, asset) => sum + asset.balance, 0);
  const fiatTotal = assets.filter(a => a.type === 'FIAT').reduce((sum, a) => sum + a.balance, 0);
  const stablecoinTotal = assets.filter(a => a.type === 'STABLECOIN').reduce((sum, a) => sum + a.balance, 0);
  const depositTotal = assets.filter(a => a.type === 'TOKENIZED_DEPOSIT').reduce((sum, a) => sum + a.balance, 0);

  // Pie chart data
  const pieData = [
    { name: 'Fiat Liquidity', value: fiatTotal, color: '#10b981' },
    { name: 'Stablecoins', value: stablecoinTotal, color: '#6366f1' },
    { name: 'Tokenized Deposits', value: depositTotal, color: '#3b82f6' }
  ];

  // 2. Consortium Tokenized Deposit Issuance State
  const [consortiumTokens, setConsortiumTokens] = useState<ConsortiumToken[]>([
    { id: 'CT-1', name: 'Consortium USD Deposit', symbol: 'cUSD_DEP', network: 'Canton Network', currency: 'USD', issuers: ['JPMorgan Chase', 'BNY Mellon', 'State Street'], status: 'DEPLOYED', dateCreated: '2026-05-15' },
    { id: 'CT-2', name: 'Sovereign EUR Stable', symbol: 'sEUR_STB', network: 'Hyperledger Besu', currency: 'EUR', issuers: ['Société Générale', 'Deutsche Bank'], status: 'DEPLOYED', dateCreated: '2026-06-10' },
  ]);
  const [newCTName, setNewCTName] = useState('');
  const [newCTSymbol, setNewCTSymbol] = useState('');
  const [newCTNetwork, setNewCTNetwork] = useState<'Canton Network' | 'Hyperledger Besu' | 'JPM Onyx' | 'R3 Corda' | 'Avalanche Subnet'>('Canton Network');
  const [newCTCurrency, setNewCTCurrency] = useState<'USD' | 'EUR' | 'GBP' | 'SGD' | 'Multi-Asset Basket'>('USD');
  const [selectedIssuers, setSelectedIssuers] = useState<string[]>(['JPMorgan Chase']);
  const [isDeployingToken, setIsDeployingToken] = useState(false);
  const [deploymentLogs, setDeploymentLogs] = useState<string[]>([]);

  // 3. Agnostic Routing Path State
  const [routeAmount, setRouteAmount] = useState('2500000');
  const [routeCurrency, setRouteCurrency] = useState<'USD' | 'EUR'>('USD');
  const [routeRecipient, setRouteRecipient] = useState('Global Logistics Corp (Frankfurt)');
  const [routingResults, setRoutingResults] = useState<RouteOption[]>([]);
  const [isCalculatingRoutes, setIsCalculatingRoutes] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [routeLogs, setRouteLogs] = useState<string[]>([]);
  const [routingExecutionSuccess, setRoutingExecutionSuccess] = useState(false);

  // 4. White-Label Branded Wallet Customizer State
  const [brandName, setBrandName] = useState('Centurion Customer Wallet');
  const [brandColor, setBrandColor] = useState<'emerald' | 'blue' | 'indigo' | 'purple' | 'slate'>('indigo');
  const [brandLayout, setBrandLayout] = useState<'classic' | 'minimalist' | 'dashboard'>('minimalist');
  const [customerBalance, setCustomerBalance] = useState(1250000.00);
  const [customerWalletLogs, setCustomerWalletLogs] = useState<string[]>([]);
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false);
  const [paymentRecipient, setPaymentRecipient] = useState('Alpha Merchant Systems');
  const [paymentAmount, setPaymentAmount] = useState('45000');
  const [selectedWalletAsset, setSelectedWalletAsset] = useState('USDC');

  // 5. Wallet & Treasury Panel State
  const [operation, setOperation] = useState<'MINT' | 'BURN' | 'SWEEP' | 'CONVERT'>('MINT');
  const [selectedAssetId, setSelectedAssetId] = useState('4'); // USDC as default
  const [targetAssetId, setTargetAssetId] = useState('1'); // Fiat as default target
  const [inputAmount, setInputAmount] = useState('1000000');
  const [isProcessing, setIsProcessing] = useState(false);
  const [walletLogs, setWalletLogs] = useState<string[]>([]);

  // 6. Automation & Compliance Rules State
  const [triggers, setTriggers] = useState<ProgrammableTrigger[]>([
    { id: '1', name: 'Liquidity Max Yield Sweep', sourceAsset: 'JPM_COIN', targetAsset: 'USDC', condition: 'GREATER_THAN', threshold: 12000000, action: 'SWEEP', active: true },
    { id: '2', name: 'Emergency Fiat Buffer Refill', sourceAsset: 'USDC', targetAsset: 'USD_FED', condition: 'LESS_THAN', threshold: 5000000, action: 'CONVERT', active: true },
  ]);
  const [newTriggerName, setNewTriggerName] = useState('');
  const [newTriggerSource, setNewTriggerSource] = useState('JPM_COIN');
  const [newTriggerTarget, setNewTriggerTarget] = useState('USDC');
  const [newTriggerThreshold, setNewTriggerThreshold] = useState('10000000');

  const [complianceRules, setComplianceRules] = useState<ComplianceRule[]>([
    { id: 'CR-1', name: 'OFAC Sanction Screener', description: 'Real-time lookups on Counterparty wallet addresses and ultimate beneficial owners (UBO) against active OFAC/SDN registries.', enabled: true, type: 'SANCTION', param: 'Sync: Active 24/7' },
    { id: 'CR-2', name: 'Max Hourly Velocity CAP', description: 'Prevent outflows exceeding designated threshold value in a rolling 1-hour window without dual cryptographic approvals.', enabled: true, type: 'VELOCITY', param: '$50,000,000.00' },
    { id: 'CR-3', name: 'Travel Rule Messaging Trigger', description: 'Auto-embed FinCEN travel rule compliance payloads for payments exceeding $3,000.', enabled: true, type: 'THRESHOLD', param: '$3,000.00' },
    { id: 'CR-4', name: 'Geofenced AML Firewall', description: 'Block smart contract executions originating from non-vetted or embargoed jurisdictional IP subnets.', enabled: true, type: 'GEOFENCE', param: 'G7 Compliant' },
  ]);

  // Transaction history
  const [txHistory, setTxHistory] = useState<TransactionHistory[]>([
    { id: 'TX-9022', timestamp: '2026-06-30T00:15:00Z', type: 'MINT', asset: 'USDC', amount: 5000000, complianceStatus: 'PASSED', details: 'Minted 5M USDC against JPM treasury collateral deposits.' },
    { id: 'TX-9019', timestamp: '2026-06-30T00:08:44Z', type: 'CONVERT', asset: 'JPM_COIN', amount: 2000000, complianceStatus: 'PASSED', details: 'Converted 2M JPM Coin to Fedwire Cash reserves.' },
    { id: 'TX-8998', timestamp: '2026-06-29T23:44:12Z', type: 'SWEEP', asset: 'USDP', amount: 3500000, complianceStatus: 'PASSED', details: 'Automated sweep rule triggered. Balance exceeded threshold of 20M.' },
  ]);

  // Execute wallet transactions
  const handleExecuteWalletOperation = () => {
    const amountNum = Number(inputAmount);
    if (!amountNum || isNaN(amountNum) || amountNum <= 0) return;

    setIsProcessing(true);
    setWalletLogs([]);

    const selectedAsset = assets.find(a => a.id === selectedAssetId);
    const targetAsset = assets.find(a => a.id === targetAssetId);

    if (!selectedAsset) return;

    let currentLogs: string[] = [];
    const addLog = (msg: string) => {
      currentLogs.push(msg);
      setWalletLogs([...currentLogs]);
    };

    setTimeout(() => {
      addLog(`[COMPLIANCE] Initiating AML screen & regulatory checks...`);
    }, 200);

    setTimeout(() => {
      addLog(`[COMPLIANCE] OFAC list clear. Counterparty Address matches whitelist.`);
      addLog(`[COMPLIANCE] Transaction volume fits velocity cap tolerances.`);
    }, 800);

    setTimeout(() => {
      addLog(`[LEDGER] Routing balance adjustment instruction to secure FIPS 140-3 HSM Enclave...`);
      
      setAssets(prev => {
        return prev.map(asset => {
          if (operation === 'MINT' && asset.id === selectedAssetId) {
            return { ...asset, balance: asset.balance + amountNum };
          }
          if (operation === 'BURN' && asset.id === selectedAssetId) {
            return { ...asset, balance: Math.max(0, asset.balance - amountNum) };
          }
          if (operation === 'SWEEP' && asset.id === selectedAssetId) {
            if (asset.id === selectedAssetId) return { ...asset, balance: Math.max(0, asset.balance - amountNum) };
          }
          if (operation === 'CONVERT') {
            if (asset.id === selectedAssetId) return { ...asset, balance: Math.max(0, asset.balance - amountNum) };
            if (asset.id === targetAssetId) return { ...asset, balance: asset.balance + amountNum };
          }
          return asset;
        });
      });

      if (operation === 'SWEEP' && targetAsset) {
        setAssets(prev => prev.map(a => a.id === targetAssetId ? { ...a, balance: a.balance + amountNum } : a));
      }

      // Record transaction
      const newTx: TransactionHistory = {
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        type: operation,
        asset: selectedAsset.ticker,
        amount: amountNum,
        complianceStatus: 'PASSED',
        details: `Ledger ${operation} action completed successfully for ${selectedAsset.ticker}.`
      };

      setTxHistory(prev => [newTx, ...prev]);
      addLog(`[SETTLEMENT] 24/7 smart contract state synchronized. Real-time finality completed.`);
      setIsProcessing(false);
    }, 1800);
  };

  // Consortium Token Deployment Simulator
  const handleDeployConsortiumToken = () => {
    if (!newCTName || !newCTSymbol) return;
    setIsDeployingToken(true);
    setDeploymentLogs([]);

    let currentLogs: string[] = [];
    const addLog = (msg: string) => {
      currentLogs.push(msg);
      setDeploymentLogs([...currentLogs]);
    };

    setTimeout(() => {
      addLog(`[NETWORK] Connect to decentralized Consortium Ledger via ${newCTNetwork}...`);
    }, 200);

    setTimeout(() => {
      addLog(`[CONSENSUS] Initializing Multi-Issuer Node Setup: [${selectedIssuers.join(', ')}]...`);
    }, 600);

    setTimeout(() => {
      addLog(`[SMART-CONTRACT] Drafting Multi-Currency Safe-Backing ERC-20 compliant codebase...`);
      addLog(`[STANDARDS] Activating blockchain-agnostic routing hooks (No Vendor Lock-In).`);
    }, 1200);

    setTimeout(() => {
      addLog(`[DEPLOYMENT] Pushing bytecode to consortium validators. Mining genesis block...`);
    }, 1800);

    setTimeout(() => {
      const newToken: ConsortiumToken = {
        id: `CT-${Math.floor(100 + Math.random() * 900)}`,
        name: newCTName,
        symbol: newCTSymbol,
        network: newCTNetwork,
        currency: newCTCurrency,
        issuers: selectedIssuers,
        status: 'DEPLOYED',
        dateCreated: new Date().toISOString().split('T')[0]
      };

      setConsortiumTokens(prev => [...prev, newToken]);

      // Add to main asset list for overview
      const newAsset: AssetType = {
        id: `A-${Math.floor(100 + Math.random() * 900)}`,
        name: `${newCTName} Tokenized Deposit`,
        ticker: newCTSymbol.toUpperCase(),
        type: 'TOKENIZED_DEPOSIT',
        issuer: selectedIssuers[0],
        balance: 5000000.00, // Initial seed
        decimals: 2,
        iconColor: 'text-amber-400',
        borderColor: 'border-amber-500/20',
        status: 'ACTIVE',
        currency: newCTCurrency === 'Multi-Asset Basket' ? 'USD' : newCTCurrency
      };
      setAssets(prev => [...prev, newAsset]);

      addLog(`[SUCCESS] Consortium asset "${newCTSymbol}" is LIVE across the network with instant 24/7 liquidity capability.`);
      setIsDeployingToken(false);
      setNewCTName('');
      setNewCTSymbol('');
    }, 2500);
  };

  // Agnostic Settlement Routing Calculator
  const handleCalculateRoutes = () => {
    setIsCalculatingRoutes(true);
    setSelectedRouteId(null);
    setRouteLogs([]);
    setRoutingExecutionSuccess(false);

    let currentLogs: string[] = [];
    const addLog = (msg: string) => {
      currentLogs.push(msg);
      setRouteLogs([...currentLogs]);
    };

    setTimeout(() => {
      addLog(`[ROUTING] Analyzing counterparty capabilities for recipient: ${routeRecipient}...`);
    }, 200);

    setTimeout(() => {
      addLog(`[ROUTING] Scanning available transaction corridors for speed, SLA, and fee metrics...`);
    }, 600);

    setTimeout(() => {
      const isEur = routeCurrency === 'EUR';
      const amt = Number(routeAmount);

      const options: RouteOption[] = [
        {
          id: 'R-1',
          name: isEur ? 'Société Générale Tokenized EUR' : 'JPM Coin On-Chain Corridor',
          type: 'On-chain Smart Contract',
          speed: 'Real-time (< 2 seconds)',
          cost: 0.12,
          sla: '99.999% SLA Guaranteed',
          relevance: 'Direct instant liquidity swap with cross-border atomic finality.',
          recommended: true,
          path: ['Institutional Treasury', isEur ? 'EUR_TD Smart Contract' : 'JPM_COIN Ledger Pool', 'Interbank Mesh Node', 'Recipient Bank Account']
        },
        {
          id: 'R-2',
          name: 'Circle USDC Agnostic Route',
          type: 'On-chain Smart Contract',
          speed: 'Instant Finality (6 seconds)',
          cost: 1.50,
          sla: '99.99% Network Uptime',
          relevance: 'High volume decentralized rails. Blockchain-agnostic smart routing.',
          recommended: false,
          path: ['Institutional Treasury', 'USDC Mint Enclave', 'Decentralized Bridging Protocol', 'Recipient Wallet Address']
        },
        {
          id: 'R-3',
          name: isEur ? 'ECB TARGET2 Real-Time Gross Settlement' : 'FedNow / Fedwire Core Rails',
          type: 'Traditional Off-chain',
          speed: 'Within Business Hours (1-4 hours)',
          cost: 15.00,
          sla: 'Central Bank Backed (Standard hours)',
          relevance: 'Standard RTGS transfer. Dependent on central banking availability.',
          recommended: false,
          path: ['Commercial Banking Gateway', 'Central Bank Reserve Portal', 'RTGS Gross Settlement Network', 'Recipient Bank Account']
        }
      ];

      setRoutingResults(options);
      setSelectedRouteId('R-1'); // Default select recommended
      addLog(`[ROUTING] Found 3 matching payment corridors. Path optimization recommends ${options[0].name}.`);
      setIsCalculatingRoutes(false);
    }, 1500);
  };

  const handleExecuteRoutedTransfer = () => {
    if (!selectedRouteId) return;
    const selected = routingResults.find(r => r.id === selectedRouteId);
    if (!selected) return;

    setIsCalculatingRoutes(true);
    let currentLogs = [...routeLogs];
    const addLog = (msg: string) => {
      currentLogs.push(msg);
      setRouteLogs([...currentLogs]);
    };

    addLog(`[EXECUTION] Deploying transfer execution via path: [${selected.path.join(' ➔ ')}]...`);

    setTimeout(() => {
      addLog(`[COMPLIANCE] Auto-generating Travel Rule message container for $${Number(routeAmount).toLocaleString()} transaction...`);
    }, 400);

    setTimeout(() => {
      addLog(`[COMPLIANCE] Cryptographic proof container sealed and broadcasted.`);
      addLog(`[LEDGER] Disbursing funds. State changed in local ledger.`);

      // Deduct from assets
      const targetTicker = selectedRouteId === 'R-1' 
        ? (routeCurrency === 'EUR' ? 'EUR_TD' : 'JPM_COIN')
        : (selectedRouteId === 'R-2' ? 'USDC' : (routeCurrency === 'EUR' ? 'EUR_FED' : 'USD_FED'));

      setAssets(prev => prev.map(a => {
        if (a.ticker === targetTicker) {
          return { ...a, balance: Math.max(0, a.balance - Number(routeAmount)) };
        }
        return a;
      }));

      // Add to tx history
      const newTx: TransactionHistory = {
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        type: 'ROUTED_TRANSFER',
        asset: targetTicker,
        amount: Number(routeAmount),
        complianceStatus: 'PASSED',
        details: `Auto-routed cross-border payment to ${routeRecipient} via ${selected.name}. Path optimized successfully.`
      };
      setTxHistory(prev => [newTx, ...prev]);

      addLog(`[SUCCESS] Settlement successfully reached with instant finality on destination ledger.`);
      setIsCalculatingRoutes(false);
      setRoutingExecutionSuccess(true);
    }, 1800);
  };

  // Custom Branded Wallet Payment Simulation
  const handleSimulateBrandedPayment = () => {
    const amt = Number(paymentAmount);
    if (isNaN(amt) || amt <= 0 || amt > customerBalance) return;

    setIsSimulatingPayment(true);
    setCustomerWalletLogs([]);

    let logs: string[] = [];
    const addLog = (msg: string) => {
      logs.push(msg);
      setCustomerWalletLogs([...logs]);
    };

    setTimeout(() => {
      addLog(`[WALLET] Initializing instant checkout to merchant "${paymentRecipient}"...`);
    }, 200);

    setTimeout(() => {
      addLog(`[CRYPTOGRAPHY] Generating biometric secure keys. Handshaking with ${selectedWalletAsset} smart contract...`);
    }, 700);

    setTimeout(() => {
      addLog(`[COMPLIANCE] Background compliance screener: Sanction lists verified. No alerts triggered.`);
    }, 1300);

    setTimeout(() => {
      setCustomerBalance(prev => prev - amt);
      
      // Update global asset balances as well to show customer integration
      setAssets(prev => prev.map(a => {
        if (a.ticker === selectedWalletAsset) {
          return { ...a, balance: Math.max(0, a.balance - amt) };
        }
        return a;
      }));

      // Add transaction history
      const newTx: TransactionHistory = {
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        type: 'PAYMENT',
        asset: selectedWalletAsset,
        amount: amt,
        complianceStatus: 'PASSED',
        details: `Branded Customer Wallet transaction settled instantly. Merchant: ${paymentRecipient}.`
      };
      setTxHistory(prev => [newTx, ...prev]);

      addLog(`[COMPLETED] Paid $${amt.toLocaleString()} to ${paymentRecipient}. Status: Settled. ID: ${Math.floor(Math.random() * 1000000000)}`);
      setIsSimulatingPayment(false);
    }, 2000);
  };

  // Programmable triggers logic
  const handleAddTrigger = () => {
    if (!newTriggerName || isNaN(Number(newTriggerThreshold))) return;
    const newTrig: ProgrammableTrigger = {
      id: `TR-${Math.floor(100 + Math.random() * 900)}`,
      name: newTriggerName,
      sourceAsset: newTriggerSource,
      targetAsset: newTriggerTarget,
      condition: 'GREATER_THAN',
      threshold: Number(newTriggerThreshold),
      action: 'SWEEP',
      active: true
    };
    setTriggers([...triggers, newTrig]);
    setNewTriggerName('');
    setNewTriggerThreshold('10000000');
  };

  const toggleTrigger = (id: string) => {
    setTriggers(prev => prev.map(t => t.id === id ? { ...t, active: !t.active } : t));
  };

  const deleteTrigger = (id: string) => {
    setTriggers(prev => prev.filter(t => t.id !== id));
  };

  const toggleComplianceRule = (id: string) => {
    setComplianceRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const handleAssetFreeze = (id: string) => {
    setAssets(prev => prev.map(a => {
      if (a.id === id) {
        const nextStatus = a.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const toggleIssuerSelection = (issuer: string) => {
    if (selectedIssuers.includes(issuer)) {
      if (selectedIssuers.length > 1) {
        setSelectedIssuers(selectedIssuers.filter(i => i !== issuer));
      }
    } else {
      setSelectedIssuers([...selectedIssuers, issuer]);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-850 rounded-xl overflow-hidden shadow-2xl p-6 text-slate-100 max-w-7xl mx-auto my-6 font-sans">
      
      {/* Header with high fidelity layout */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-slate-800 pb-6 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Coins size={26} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white uppercase font-mono">Tokenized Money Hub</h1>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded font-black tracking-widest uppercase">
                  Consortium Core
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 max-w-2xl leading-relaxed">
                Issue multi-currency backed tokenized deposits, establish 24/7 client wallet rules, manage custom customer brands, and automatically route cross-border stablecoin corridors without vendor lock-in.
              </p>
            </div>
          </div>
        </div>

        {/* Unified Subtab Navigation */}
        <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-850">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'overview'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Activity size={13} />
            Overview
          </button>
          <button
            onClick={() => setActiveSubTab('issuer')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'issuer'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Server size={13} />
            Consortium Issuance
          </button>
          <button
            onClick={() => setActiveSubTab('router')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'router'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Shuffle size={13} />
            Agnostic Router
          </button>
          <button
            onClick={() => setActiveSubTab('wallet')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'wallet'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Paintbrush size={13} />
            Lite Wallet
          </button>
          <button
            onClick={() => setActiveSubTab('upilite')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'upilite'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Smartphone size={13} />
            UPI & Paytm AutoPay
          </button>
          <button
            onClick={() => setActiveSubTab('automation')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeSubTab === 'automation'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Sliders size={13} />
            Wallet & Rules
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUBTAB: OVERVIEW */}
        {activeSubTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Real-time statistics banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Unified Reserves</span>
                  <span className="text-xl font-black italic text-white font-mono">${totalLiquidity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <p className="text-[9px] text-indigo-400 mt-0.5">7 core assets integrated</p>
                </div>
                <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Coins size={18} />
                </div>
              </div>
              <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-mono tracking-wider text-emerald-400 block">Federal Reserves (USD/EUR)</span>
                  <span className="text-xl font-black italic text-emerald-400 font-mono">${fiatTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <p className="text-[9px] text-slate-400 mt-0.5">Off-chain gross settled pools</p>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Landmark size={18} />
                </div>
              </div>
              <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-mono tracking-wider text-blue-400 block">Tokenized Deposit Ledger</span>
                  <span className="text-xl font-black italic text-blue-400 font-mono">${depositTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <p className="text-[9px] text-slate-400 mt-0.5">Bank-specific consortium coins</p>
                </div>
                <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <Layers size={18} />
                </div>
              </div>
              <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] uppercase font-mono tracking-wider text-purple-400 block">Stablecoin Reserves</span>
                  <span className="text-xl font-black italic text-purple-400 font-mono">${stablecoinTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <p className="text-[9px] text-slate-400 mt-0.5">Agnostic multi-issuer dollar holdings</p>
                </div>
                <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
                  <Zap size={18} />
                </div>
              </div>
            </div>

            {/* Allocation Breakdown and Active assets */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Side: Distribution Pie Chart */}
              <div className="lg:col-span-4 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Liquidity Distribution</h3>
                  <p className="text-[11px] text-slate-400">Breakdown of on-chain deposits and central reserves</p>
                </div>

                <div className="h-52 my-4 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  {pieData.map((entry, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-slate-900/60 rounded border border-slate-850/60">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="font-semibold text-slate-300">{entry.name}</span>
                      </div>
                      <span className="font-mono text-white font-bold">{((entry.value / totalLiquidity) * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Side: Global Asset List & Emergency Lock toggle */}
              <div className="lg:col-span-8 bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                  <div>
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Available Reserve Contracts & Vaults</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Verify active cryptographic statuses and freeze levels</p>
                  </div>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-wider animate-pulse uppercase">
                    Consensus Node: Synced
                  </span>
                </div>

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {assets.map((asset) => (
                    <div
                      key={asset.id}
                      className={`p-3 rounded-xl border bg-slate-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-all hover:bg-slate-900/70 ${
                        asset.status === 'FROZEN' ? 'border-rose-500/30 opacity-70' : 'border-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-slate-950 border border-slate-800 ${asset.iconColor}`}>
                          <Coins size={16} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-xs">{asset.name}</span>
                            <span className="text-[9px] font-mono font-black text-slate-400 bg-slate-950 px-1.5 py-0.2 rounded border border-slate-800">
                              {asset.ticker}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                            <span>Issuer: {asset.issuer}</span>
                            <span className="text-slate-600">•</span>
                            <span className="uppercase text-slate-500 font-mono font-black">{asset.currency} Corridor</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-stretch sm:self-auto justify-between sm:justify-end border-t sm:border-0 border-slate-800/50 pt-2 sm:pt-0">
                        <div className="text-right">
                          <p className="text-xs font-bold font-mono text-white">
                            {asset.currency === 'EUR' ? '€' : '$'}
                            {asset.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </p>
                          <span className={`inline-block mt-0.5 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${
                            asset.status === 'ACTIVE' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {asset.status}
                          </span>
                        </div>

                        <button
                          onClick={() => handleAssetFreeze(asset.id)}
                          className={`p-1.5 rounded text-xs transition-all border ${
                            asset.status === 'ACTIVE'
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                          title={asset.status === 'ACTIVE' ? 'Emergency Lock Asset' : 'Unlock Asset'}
                        >
                          {asset.status === 'ACTIVE' ? <ShieldAlert size={13} /> : <CheckCircle size={13} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: CONSORTIUM DEPOSIT ISSUANCE */}
        {activeSubTab === 'issuer' && (
          <motion.div
            key="issuer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Form deployment */}
            <div className="lg:col-span-5 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Server size={18} className="text-blue-400" />
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Issue Tokenized Deposit / Stablecoin</h3>
                </div>
                <p className="text-[11px] text-slate-400 mb-4">
                  Deploy secure, multi-currency backed commercial cash-tokens onto decentralized consortium validator nodes with zero vendor lock-in.
                </p>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Asset Token Name</label>
                    <input
                      type="text"
                      value={newCTName}
                      onChange={(e) => setNewCTName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. Apex Consortium Dollar"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Ticker Symbol</label>
                      <input
                        type="text"
                        value={newCTSymbol}
                        onChange={(e) => setNewCTSymbol(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                        placeholder="e.g. ACD"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Reserve Currency</label>
                      <select
                        value={newCTCurrency}
                        onChange={(e) => setNewCTCurrency(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="SGD">SGD (S$)</option>
                        <option value="Multi-Asset Basket">Basket (Multi-backed)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Consortium Network Protocol</label>
                    <select
                      value={newCTNetwork}
                      onChange={(e) => setNewCTNetwork(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none"
                    >
                      <option value="Canton Network">Canton Network (Global Interbank)</option>
                      <option value="Hyperledger Besu">Hyperledger Besu (Ethereum Enterprise)</option>
                      <option value="JPM Onyx">JPMorgan Onyx Network</option>
                      <option value="R3 Corda">R3 Corda Financial Ledger</option>
                      <option value="Avalanche Subnet">Avalanche Custom Subnet (EVM)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Participating Issuer Nodes (Multi-Issuer Consortium)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['JPMorgan Chase', 'BNY Mellon', 'State Street', 'Wells Fargo', 'Société Générale', 'Deutsche Bank'].map((bank) => {
                        const active = selectedIssuers.includes(bank);
                        return (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => toggleIssuerSelection(bank)}
                            className={`p-1.5 rounded-lg border text-left text-[10px] transition-all flex items-center justify-between ${
                              active 
                                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' 
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}
                          >
                            <span className="truncate">{bank}</span>
                            {active && <Check size={10} className="shrink-0 text-indigo-400 ml-1" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDeployConsortiumToken}
                disabled={isDeployingToken}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isDeployingToken ? (
                  <>
                    <RefreshCw className="animate-spin text-white" size={14} />
                    Broadcasting Deployment Contract...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    Instantiate Consortium Token
                  </>
                )}
              </button>
            </div>

            {/* Logs console & Current deployed list */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Deployment Real-time Console */}
              <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-5">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Cpu size={15} className="text-blue-400" />
                    Decentralized Contract Deployment Terminal
                  </h3>
                  <span className="text-[8px] bg-slate-900 text-slate-400 border border-slate-800 px-1.5 py-0.5 rounded font-mono">
                    Zero Lock-In Standard
                  </span>
                </div>
                <div className="border border-slate-850 bg-slate-950 rounded-lg p-3 min-h-[120px] max-h-[150px] overflow-y-auto font-mono text-[10px] text-blue-300 space-y-1">
                  {deploymentLogs.length === 0 ? (
                    <span className="text-slate-500">Awaiting multi-issuer smart contract initialization...</span>
                  ) : (
                    deploymentLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
                        <span>{log}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Deployed Consortium Tokens List */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5">
                <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 mb-3">Active Consortium Token Registries</h3>
                <div className="space-y-3">
                  {consortiumTokens.map((t) => (
                    <div key={t.id} className="p-3.5 bg-slate-900/50 border border-slate-850 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{t.name}</span>
                          <span className="text-[9px] font-mono font-black bg-slate-950 text-indigo-400 px-2 py-0.2 rounded border border-slate-850">
                            {t.symbol}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] text-slate-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Globe size={11} className="text-blue-400" />
                            {t.network}
                          </span>
                          <span className="text-slate-700">•</span>
                          <span>Corridor: {t.currency}</span>
                          <span className="text-slate-700">•</span>
                          <span>Issuers: {t.issuers.length} Banks</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-stretch md:self-auto justify-between md:justify-end">
                        <div className="text-right">
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-wider uppercase">
                            {t.status}
                          </span>
                          <p className="text-[9px] text-slate-500 mt-0.5">Deployed {t.dateCreated}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: AGNOSTIC SETTLEMENT ROUTER */}
        {activeSubTab === 'router' && (
          <motion.div
            key="router"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Router Inputs */}
            <div className="lg:col-span-5 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Shuffle size={18} className="text-indigo-400" />
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Corridor Route & Path Optimizer</h3>
                </div>
                <p className="text-[11px] text-slate-400 mb-4">
                  Compare on-chain tokenized smart-contract deposits and traditional off-chain gross settlement clearing rails automatically based on velocity, compliance, and cost.
                </p>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Recipient Entity / Target Institution</label>
                    <input
                      type="text"
                      value={routeRecipient}
                      onChange={(e) => setRouteRecipient(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                      placeholder="Enter recipient name..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Corridor Currency</label>
                      <select
                        value={routeCurrency}
                        onChange={(e) => setRouteCurrency(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Send Amount</label>
                      <input
                        type="number"
                        value={routeAmount}
                        onChange={(e) => setRouteAmount(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                        placeholder="2,500,000"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-indigo-500/5 border border-indigo-500/15 rounded-lg space-y-1 text-[11px] text-slate-400">
                    <div className="flex gap-1.5 items-center text-indigo-400 font-bold text-[10px] uppercase">
                      <Compass size={12} />
                      Zero-friction Automations
                    </div>
                    <p>
                      The router monitors and routes cash transfers across instant multi-chain contracts, bypassing sluggish intermediaries without manual settlement overhead.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCalculateRoutes}
                disabled={isCalculatingRoutes}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                {isCalculatingRoutes ? (
                  <>
                    <RefreshCw className="animate-spin text-white" size={14} />
                    Calculating Corridor Feeds...
                  </>
                ) : (
                  <>
                    <Shuffle size={13} />
                    Find Optimal Settlement Path
                  </>
                )}
              </button>
            </div>

            {/* Results router */}
            <div className="lg:col-span-7 space-y-4">
              {routingResults.length > 0 && (
                <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-3.5">
                  <div className="flex justify-between items-center border-b border-slate-800/80 pb-2">
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Optimal Routes Calculated</h3>
                    <span className="text-[9px] text-slate-400 font-mono uppercase">Select path to execute</span>
                  </div>

                  <div className="space-y-3">
                    {routingResults.map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedRouteId(opt.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-3 ${
                          selectedRouteId === opt.id 
                            ? 'border-indigo-500 bg-indigo-500/5' 
                            : 'border-slate-800 bg-slate-900/30 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {opt.recommended && (
                              <span className="text-[8px] bg-indigo-500 text-white font-mono px-1.5 py-0.3 rounded-sm uppercase tracking-wider font-black">
                                RECOMMENDED
                              </span>
                            )}
                            <span className="font-bold text-xs text-white">{opt.name}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed max-w-md">{opt.relevance}</p>
                          
                          {/* Visual Route Path Node */}
                          <div className="flex flex-wrap items-center gap-1 pt-1.5">
                            {opt.path.map((node, i) => (
                              <React.Fragment key={node}>
                                <span className="text-[9px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.3 rounded">
                                  {node}
                                </span>
                                {i < opt.path.length - 1 && (
                                  <ArrowRight size={10} className="text-slate-600 shrink-0" />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>

                        <div className="text-left md:text-right border-t md:border-t-0 border-slate-800/80 pt-2 md:pt-0 self-stretch md:self-auto flex md:flex-col justify-between items-center md:items-end gap-1 font-mono text-xs">
                          <div>
                            <span className="text-slate-500 text-[9px] uppercase tracking-wider block">Est. Cost</span>
                            <span className="font-bold text-emerald-400">${opt.cost.toFixed(2)}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[9px] uppercase tracking-wider block">Settlement Time</span>
                            <span className="font-bold text-white text-[11px]">{opt.speed}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Execute Routing Action */}
                  <div className="border-t border-slate-850 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <div className="text-xs text-slate-400">
                      Amount: <span className="text-white font-mono font-bold">${Number(routeAmount).toLocaleString()}</span> Route Corp corridor.
                    </div>
                    <button
                      type="button"
                      onClick={handleExecuteRoutedTransfer}
                      disabled={isCalculatingRoutes || routingExecutionSuccess}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-5 rounded-lg text-xs uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {routingExecutionSuccess ? (
                        <>
                          <CheckCircle size={13} />
                          Transfer Disbursed Successfully
                        </>
                      ) : (
                        <>
                          <Zap size={12} />
                          Disburse Funds via Path
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Routing Enclave Logs */}
              <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-5">
                <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
                  <Activity size={15} className="text-emerald-400" />
                  Corridor Routing Audit Enclave Logs
                </h3>
                <div className="border border-slate-850 bg-slate-950 rounded-lg p-3 min-h-[120px] max-h-[160px] overflow-y-auto font-mono text-[10px] text-indigo-300 space-y-1">
                  {routeLogs.length === 0 ? (
                    <span className="text-slate-500">Awaiting optimal routing execution analysis trigger...</span>
                  ) : (
                    routeLogs.map((log, index) => (
                      <div key={index} className="flex gap-1.5">
                        <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>
                        <span>{log}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: UPI LITE WALLET */}
        {activeSubTab === 'upilite' && (
          <motion.div
            key="upilite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* UPI Lite Overview & Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Smartphone size={15} className="text-indigo-400" />
                      UPI Lite Engine
                    </h3>
                    <p className="text-[10px] text-slate-400">On-device PIN-less wallet</p>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${isLiteSetup ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                    {isLiteSetup ? 'ACTIVE' : 'NOT SETUP'}
                  </span>
                </div>

                {!isLiteSetup ? (
                  <div className="space-y-4 py-2">
                    <div className="p-3 bg-indigo-500/5 border border-indigo-500/15 rounded-lg space-y-2">
                      <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                        Setup UPI Lite for instant, PIN-less payments up to $1,000. 
                        No KYC required. Max balance $5,000.
                      </p>
                      <ul className="text-[9px] text-slate-500 space-y-1">
                        <li className="flex items-center gap-1.5"><Check size={10} className="text-indigo-400" /> No transaction fees</li>
                        <li className="flex items-center gap-1.5"><Check size={10} className="text-indigo-400" /> On-device cryptographic ledger</li>
                        <li className="flex items-center gap-1.5"><Check size={10} className="text-indigo-400" /> Secure bank linkage</li>
                      </ul>
                    </div>
                    <button
                      onClick={() => setIsLiteSetup(true)}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2.5 rounded-lg text-xs uppercase tracking-wider transition-all"
                    >
                      Get Started
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Lite Balance Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
                      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl" />
                      <div className="relative z-10 flex flex-col justify-between h-full">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Available Balance</span>
                          <h2 className="text-3xl font-black italic tracking-tighter text-white mt-1">
                            ${upiLiteBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </h2>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[9px] font-mono text-slate-500 uppercase">Sync Status: Live</span>
                          </div>
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Max $5,000</span>
                        </div>
                      </div>
                    </div>

                    {/* Add Money Form */}
                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Add Money from Bank</label>
                      <select
                        value={selectedFundingAccount}
                        onChange={(e) => setSelectedFundingAccount(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                      >
                        {assets.map(a => (
                          <option key={a.id} value={a.id}>{a.name} (${a.balance.toLocaleString()})</option>
                        ))}
                      </select>
                      <div className="grid grid-cols-3 gap-2">
                        {[100, 500, 1000].map(amt => (
                          <button
                            key={amt}
                            onClick={() => {
                              const fundingAsset = assets.find(a => a.id === selectedFundingAccount);
                              if (!fundingAsset || fundingAsset.balance < amt || upiLiteBalance + amt > 5000) return;
                              
                              setUpiLiteBalance(prev => prev + amt);
                              setAssets(prev => prev.map(a => a.id === selectedFundingAccount ? { ...a, balance: a.balance - amt } : a));
                              setUpiLiteTransactions(prev => [{
                                id: `UL-${Math.floor(Math.random() * 10000)}`,
                                type: 'LOAD',
                                amount: amt,
                                timestamp: new Date().toISOString()
                              }, ...prev]);
                            }}
                            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-black text-slate-400 py-1.5 rounded-lg transition-all"
                          >
                            +${amt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Limits & Usage */}
              {isLiteSetup && (
                <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-4">
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Daily Threshold Metrics</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Spend Limit ($10k/day)</span>
                        <span className="text-[10px] font-mono text-slate-300 font-bold">${dailySpent.toLocaleString()} / $10,000</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className="h-full bg-indigo-600 transition-all duration-1000" 
                          style={{ width: `${Math.min(100, (dailySpent / 10000) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2.5 bg-slate-900/60 rounded-lg border border-slate-850">
                      <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded">
                        <AlertCircle size={14} />
                      </div>
                      <p className="text-[9px] text-slate-500 leading-tight">
                        Payments above $1,000 or daily total above $10k require platform PIN/MFA authentication.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* UPI Lite Payment & History */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Zap size={15} className="text-amber-400" />
                      PIN-less Payment Gateway
                    </h3>
                    <p className="text-[10px] text-slate-400">Instant on-device settlement</p>
                  </div>
                  <div className="p-2 bg-indigo-500/5 rounded-xl">
                    <QrCode size={20} className="text-indigo-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                  {/* Payment Simulator */}
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Merchant / Recipient</label>
                        <div className="relative">
                          <Smartphone size={14} className="absolute left-3 top-2.5 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Scan QR or Enter ID..."
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Amount ($)</label>
                        <input
                          type="number"
                          id="lite-amount-input"
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono text-lg font-black italic tracking-tight"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const amtInput = document.getElementById('lite-amount-input') as HTMLInputElement;
                        const amt = Number(amtInput?.value || 0);
                        if (amt <= 0 || amt > upiLiteBalance) return;
                        if (amt > 1000) {
                          alert('UPI Lite is limited to $1,000 per transaction without PIN.');
                          return;
                        }
                        if (dailySpent + amt > 10000) {
                          alert('Daily UPI Lite spend limit reached ($10,000).');
                          return;
                        }

                        // Reset daily spend if date changed
                        const today = new Date().toDateString();
                        let currentDailySpent = dailySpent;
                        if (today !== lastSpentDate) {
                          currentDailySpent = 0;
                          setLastSpentDate(today);
                        }

                        setUpiLiteBalance(prev => prev - amt);
                        setDailySpent(currentDailySpent + amt);
                        setUpiLiteTransactions(prev => [{
                          id: `UL-${Math.floor(Math.random() * 10000)}`,
                          type: 'PAY',
                          amount: amt,
                          timestamp: new Date().toISOString(),
                          merchant: 'Local Enclave Merchant'
                        }, ...prev]);

                        if (hookSystemPayments) {
                          upiService.setBalance(Math.max(0, upiService.getBalance() - amt));
                          upiService.addTransaction({
                            id: `TX-PAYTM-${Math.floor(10000 + Math.random() * 90000)}`,
                            settlementId: `SET-UPI-${Math.random().toString(36).substring(2, 12)}`,
                            mandateId: 'GATEWAY-INTERCEPT',
                            serviceName: 'System Gate Debit: Local Enclave Merchant',
                            amount: amt,
                            vpa: paytmVpa,
                            timestamp: new Date().toISOString(),
                            status: 'SUCCESS',
                            source: 'SYSTEM_HOOK',
                            type: 'DEBIT',
                            assetId: 'UPI_LITE_SECURE'
                          });
                        }
                        
                        if (amtInput) amtInput.value = '';
                      }}
                      disabled={!isLiteSetup || upiLiteBalance === 0}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-xl text-sm uppercase tracking-widest transition-all disabled:opacity-30 flex items-center justify-center gap-2 shadow-xl shadow-emerald-900/20"
                    >
                      <Zap size={16} />
                      Pay Instantly (PIN-less)
                    </button>
                  </div>

                  {/* UPI Lite History */}
                  <div className="flex flex-col">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Lite Transaction History</h4>
                    <div className="flex-1 bg-slate-950/60 border border-slate-850 rounded-xl overflow-y-auto min-h-[200px] p-2 space-y-2">
                      {upiLiteTransactions.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-slate-600 text-[10px] italic">
                          No lite transactions found in local enclave
                        </div>
                      ) : (
                        upiLiteTransactions.map(tx => (
                          <div key={tx.id} className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg flex items-center justify-between group hover:bg-slate-900 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`p-1.5 rounded-lg ${tx.type === 'LOAD' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                {tx.type === 'LOAD' ? <Plus size={14} /> : <Zap size={14} />}
                              </div>
                              <div>
                                <p className="text-[11px] font-bold text-white uppercase tracking-tight">
                                  {tx.type === 'LOAD' ? 'Added Money' : `Paid: ${tx.merchant}`}
                                </p>
                                <p className="text-[9px] text-slate-500 font-mono">
                                  {new Date(tx.timestamp).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-xs font-black font-mono ${tx.type === 'LOAD' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {tx.type === 'LOAD' ? '+' : '-'}${tx.amount.toLocaleString()}
                              </p>
                              <p className="text-[8px] text-slate-600 font-mono uppercase tracking-wider">{tx.id}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Paytm & UPI AutoPay Command Center */}
            <div className="lg:col-span-12 mt-2">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-6 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <h3 className="text-sm font-mono font-black uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Smartphone size={16} className="text-cyan-400" />
                      Paytm & UPI AutoPay Command Center
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-sans">Configure recurring mandates, manage Paytm wallet reserves, and hook system-wide transfers into UPI ledger.</p>
                  </div>
                  
                  {/* System Hook Toggle */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${hookSystemPayments ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`} />
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider block text-slate-300">System Hook Status</span>
                        <span className="text-[9px] text-slate-500 font-mono">Intercept outgoing UPI gateway wires</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setHookSystemPayments(!hookSystemPayments)}
                      className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {hookSystemPayments ? (
                        <ToggleRight size={32} className="text-cyan-400" />
                      ) : (
                        <ToggleLeft size={32} className="text-slate-600" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Real HTTPS Webhook Sandbox and Endpoint details */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 font-sans">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[11px] font-mono font-black uppercase tracking-wider text-slate-200">Live HTTPS Webhook Gateway Enclave</span>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-mono bg-emerald-950/40 border border-emerald-900/50 px-2 py-0.5 rounded-full self-start sm:self-auto">ACTIVE RECEIVER</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    The platform has provisioned a real production-grade HTTPS Webhook Receiver. You can send external POST requests to this URL to execute mandates, refill wallet reserves, or process external system settlements in real-time.
                  </p>
                  
                  <div className="bg-slate-950 border border-slate-850 rounded-lg p-3 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">HTTPS Webhook Endpoint (LIVE URL):</span>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          readOnly
                          value={typeof window !== 'undefined' ? window.location.origin + "/api/webhooks/paytm" : "https://system-gateway/api/webhooks/paytm"}
                          className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[9px] font-mono text-cyan-400 outline-none w-full sm:w-64 text-ellipsis"
                        />
                        <button
                          onClick={() => {
                            if (typeof window !== 'undefined') {
                              navigator.clipboard.writeText(window.location.origin + "/api/webhooks/paytm");
                              alert("Copied to clipboard!");
                            }
                          }}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2 py-1 rounded text-[9px] uppercase cursor-pointer"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                    
                    <div className="border-t border-slate-900 pt-2 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="text-[9px] font-mono text-slate-500">
                        Payload structure: <code className="text-amber-400 font-bold">{`{ "amount": 150, "serviceName": "API Oracle", "mandateId": "MANDATE-01" }`}</code>
                      </div>
                      
                      {/* Live webhook testing sandbox tool */}
                      <button
                        onClick={async () => {
                          try {
                            const res = await fetch('/api/webhooks/paytm', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                amount: 120,
                                serviceName: "Live External API Settlement Trigger",
                                mandateId: "MANDATE-03",
                                source: "SYSTEM_HOOK"
                              })
                            });
                            if (res.ok) {
                              const d = await res.json();
                              alert(`Webhook successfully triggered & processed!\nAdjusted balance. Transaction ID: ${d.transactionId}`);
                            }
                          } catch (err) {
                            alert("Failed to fire sandbox webhook request.");
                          }
                        }}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white font-black px-3 py-1.5 rounded text-[9px] uppercase tracking-wider cursor-pointer"
                      >
                        ⚡ Fire Sandbox Test Webhook
                      </button>
                    </div>
                  </div>
                </div>

                {/* Command Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Paytm Secure Wallet Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3.5 relative overflow-hidden group">
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all" />
                    
                    <div className="flex items-center justify-between">
                      <div className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded text-[9px] font-black tracking-widest uppercase font-mono">Paytm Secure</div>
                      <span className="text-[9px] text-slate-500 font-mono">ID: PT-ENCLAVE-99</span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block font-sans">Wallet Balance</span>
                      <div className="text-2xl font-black italic tracking-tighter text-white font-mono">
                        ${paytmBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-850 flex items-center justify-between gap-4">
                      {isEditingVpa ? (
                        <div className="flex items-center gap-1.5 w-full">
                          <input 
                            type="text" 
                            value={editedVpa} 
                            onChange={(e) => setEditedVpa(e.target.value)}
                            className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px] font-mono text-white w-full outline-none focus:border-cyan-500"
                          />
                          <button 
                            onClick={() => {
                              if (editedVpa.includes('@')) {
                                upiService.setVpa(editedVpa);
                                setIsEditingVpa(false);
                              } else {
                                alert('Please enter a valid VPA (e.g. user@paytm)');
                              }
                            }}
                            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-2 py-1 rounded text-[9px] uppercase cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-col gap-0.5">
                            <div className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                              <span className="text-slate-500">VPA:</span>
                              <span className="text-cyan-400 font-bold underline">{paytmVpa}</span>
                            </div>
                            <div className="text-[9px] text-slate-500 flex items-center gap-1 font-mono">
                              <span>Phone:</span>
                              <span className={`font-mono text-[9px] font-bold ${smsVerified ? 'text-emerald-400' : 'text-slate-300'}`}>
                                {paytmPhone || '1-775-560-7088'}
                              </span>
                              {smsVerified && (
                                <span className="text-emerald-400 text-[10px] font-bold">✓</span>
                              )}
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              setEditedVpa(paytmVpa);
                              setIsEditingVpa(true);
                            }}
                            className="text-[9px] font-bold text-slate-400 hover:text-white uppercase tracking-wider cursor-pointer"
                          >
                            Edit
                          </button>
                        </>
                      )}
                    </div>

                    {/* SMS Verification Status & Action */}
                    <div className="pt-2.5 border-t border-slate-850 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 font-mono">SMS Verification Enclave</span>
                        {smsVerified ? (
                          <span className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 font-mono text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 animate-pulse">
                            ● VERIFIED
                          </span>
                        ) : (
                          <span className="bg-amber-950/50 border border-amber-500/30 text-amber-400 font-mono text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            ● UNVERIFIED
                          </span>
                        )}
                      </div>

                      {smsVerified ? (
                        <div className="bg-emerald-950/20 border border-emerald-900/40 rounded p-2 space-y-1 font-mono text-[9px] text-emerald-300">
                          <p className="flex justify-between">
                            <span className="text-emerald-500">Status:</span>
                            <span className="font-bold text-emerald-400">Cryptographically SECURE</span>
                          </p>
                          <p className="truncate">
                            <span className="text-emerald-500">Payload:</span>{" "}
                            <span className="text-slate-400 select-all font-semibold" title={smsPayload}>{smsPayload}</span>
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="text-[9px] text-slate-400 leading-tight">
                            To bind your mobile gateway with Paytm UPI, paste the secure SMS cryptographic token:
                          </p>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="Paste MTMwOT... Secure SMS Token"
                              value={verificationInput}
                              onChange={(e) => setVerificationInput(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[9px] font-mono text-slate-200 placeholder-slate-600 outline-none focus:border-cyan-500 w-full"
                            />
                            <button
                              onClick={async () => {
                                if (!verificationInput.trim()) return;
                                setIsVerifyingSms(true);
                                const ok = await upiService.verifySmsCode(verificationInput.trim());
                                setIsVerifyingSms(false);
                                if (ok) {
                                  alert("Phone number cryptographically linked & verified successfully via secure SMS payload!");
                                  setVerificationInput('');
                                } else {
                                  alert("Verification payload signature mismatch or rejected by gateway.");
                                }
                              }}
                              disabled={isVerifyingSms}
                              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-black px-2.5 py-1 rounded text-[9px] uppercase tracking-wider cursor-pointer whitespace-nowrap"
                            >
                              {isVerifyingSms ? "Verifying..." : "Verify"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-500 font-mono">Refill Wallet (From Reserves)</label>
                      <div className="flex gap-1.5">
                        {[250, 500, 1000].map(val => (
                          <button
                            key={val}
                            onClick={() => {
                              const fundingAsset = assets.find(a => a.id === selectedFundingAccount);
                              if (!fundingAsset || fundingAsset.balance < val) {
                                alert('Insufficient Federal Cash Reserves for transfer.');
                                return;
                              }
                              upiService.setBalance(upiService.getBalance() + val);
                              upiService.addTransaction({
                                id: `TX-PAYTM-${Math.floor(10000 + Math.random() * 90000)}`,
                                settlementId: `SET-UPI-${Math.random().toString(36).substring(2, 12)}`,
                                serviceName: `Funded Paytm secure wallet via ${fundingAsset?.name || 'Asset Reserve'}`,
                                amount: val,
                                vpa: paytmVpa,
                                timestamp: new Date().toISOString(),
                                status: 'SUCCESS',
                                source: 'MANUAL_RUN',
                                type: 'CREDIT',
                                assetId: fundingAsset?.ticker || 'USD_FED'
                              });
                              setAssets(prev => prev.map(a => a.id === selectedFundingAccount ? { ...a, balance: a.balance - val } : a));
                            }}
                            className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-[9px] font-bold text-slate-400 px-2 py-1.5 rounded transition-colors w-full cursor-pointer"
                          >
                            +${val}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Active Mandates Statistics Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4 relative overflow-hidden group">
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/15 transition-all" />
                    
                    <div className="flex items-center justify-between">
                      <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-[9px] font-black tracking-widest uppercase font-mono">UPI Mandates</div>
                      <span className="text-[9px] text-emerald-400 font-mono font-bold">MUTUAL DEBIT ON</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-slate-950/60 p-2 rounded border border-slate-850">
                        <span className="text-[8px] text-slate-500 uppercase font-black font-mono">Total</span>
                        <div className="text-lg font-black text-white font-mono mt-0.5">{autopayMandates.length}</div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded border border-slate-850">
                        <span className="text-[8px] text-emerald-500 uppercase font-black font-mono">Active</span>
                        <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">
                          {autopayMandates.filter(m => m.status === 'ACTIVE').length}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded border border-slate-850">
                        <span className="text-[8px] text-amber-500 uppercase font-black font-mono">Paused</span>
                        <div className="text-lg font-black text-amber-400 font-mono mt-0.5">
                          {autopayMandates.filter(m => m.status === 'PAUSED').length}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] text-slate-500 uppercase font-bold font-sans">Mandate Outflow Utilisation</span>
                        <span className="text-[9px] text-indigo-400 font-mono font-bold">
                          ${autopayMandates.filter(m => m.status === 'ACTIVE').reduce((acc, m) => acc + m.amount, 0).toLocaleString()} / month
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className="h-full bg-indigo-500 transition-all duration-1000" 
                          style={{ width: `${Math.min(100, (autopayMandates.filter(m => m.status === 'ACTIVE').reduce((acc, m) => acc + m.amount, 0) / 4000) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* System Hook Summary Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 relative overflow-hidden group">
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all" />
                    
                    <div className="flex items-center justify-between">
                      <div className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-black tracking-widest uppercase font-mono font-sans">Active Interceptors</div>
                      <span className="text-[9px] text-emerald-400 font-mono animate-pulse">MONITOR_OK</span>
                    </div>

                    <div className="space-y-2 text-[10px] text-slate-400 leading-relaxed font-sans">
                      <p className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Automated UPI Mandate Debits</p>
                      <p className="flex items-center gap-1.5"><Check size={11} className="text-emerald-400" /> Dual-ledger settlement matching</p>
                      <p className="flex items-center gap-1.5">
                        {hookSystemPayments ? (
                          <>
                            <Check size={11} className="text-emerald-400" /> 
                            <span className="text-cyan-400 font-semibold">System UPI Payment Link is active</span>
                          </>
                        ) : (
                          <>
                            <X size={11} className="text-slate-600" />
                            <span className="text-slate-500">System UPI Link is paused</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="pt-1.5 text-[8px] text-slate-500 font-mono leading-tight">
                      When the Link is active, any payment simulated inside the pinless wallet will automatically settle matching debits in Paytm ledger.
                    </div>
                  </div>
                </div>

                {/* Sub-section: Create Mandates & List Mandates */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-4 border-t border-slate-850">
                  
                  {/* Create Mandate Form */}
                  <div className="xl:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                    <div>
                      <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-200">Register AutoPay Mandate</h4>
                      <p className="text-[9px] text-slate-500 font-sans">Bind a recurring subscription to your VPA address.</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono">Service Name</label>
                        <input
                          type="text"
                          placeholder="e.g. AWS Oracle Sync Gateway"
                          value={newMandateService}
                          onChange={(e) => setNewMandateService(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono font-mono">Amount ($)</label>
                          <input
                            type="number"
                            placeholder="250"
                            value={newMandateAmount}
                            onChange={(e) => setNewMandateAmount(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono">Frequency</label>
                          <select
                            value={newMandateFrequency}
                            onChange={(e) => setNewMandateFrequency(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500 font-sans"
                          >
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Quarterly">Quarterly</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono">Service Category</label>
                        <select
                          value={newMandateCategory}
                          onChange={(e) => setNewMandateCategory(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500 font-sans"
                        >
                          <option value="Infrastructure">Infrastructure</option>
                          <option value="Security">Security</option>
                          <option value="Diagnostics">Diagnostics</option>
                          <option value="Finance">Finance</option>
                          <option value="SaaS Service">SaaS Service</option>
                        </select>
                      </div>

                      <button
                        onClick={async () => {
                          if (!newMandateService || !newMandateAmount) {
                            alert('Please fill out service name and amount.');
                            return;
                          }
                          const amt = Number(newMandateAmount);
                          if (isNaN(amt) || amt <= 0) {
                            alert('Please enter a valid positive number for amount.');
                            return;
                          }
                          const newMandateObj = {
                            id: `MANDATE-TEMP`,
                            vpa: paytmVpa,
                            serviceName: newMandateService,
                            amount: amt,
                            frequency: newMandateFrequency,
                            status: 'ACTIVE' as const,
                            nextDebit: '',
                            lastDebited: '',
                            category: newMandateCategory,
                            assetId: 'USD_FED'
                          };
                          await upiService.addMandate(newMandateObj);
                          setNewMandateService('');
                          setNewMandateAmount('');
                          alert(`AutoPay Mandate Authorized successfully!`);
                        }}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-2.5 rounded text-[10px] uppercase tracking-wider transition-all cursor-pointer font-sans"
                      >
                        Authorize AutoPay Mandate
                      </button>
                    </div>
                  </div>

                  {/* Active Mandates List */}
                  <div className="xl:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
                    <div className="mb-3">
                      <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-200">Linked AutoPay Mandates Ledger</h4>
                      <p className="text-[9px] text-slate-500 font-sans">Live configuration of recurring debits bound to virtual system entities.</p>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px] p-1">
                      {autopayMandates.map(mandate => (
                        <div key={mandate.id} className="p-3 bg-slate-950/50 border border-slate-850 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:border-cyan-500/20 transition-all">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-white tracking-tight font-sans">{mandate.serviceName}</span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">{mandate.category}</span>
                            </div>
                            <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                              Mandate: {mandate.id} • VPA: <span className="text-cyan-500 font-bold">{mandate.vpa}</span> • Freq: <span className="text-indigo-400 font-semibold">{mandate.frequency}</span>
                            </div>
                            <div className="text-[8px] text-slate-600 mt-1 font-mono">
                              Last debit: {mandate.lastDebited} | Next debit: {mandate.nextDebit}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <div className="text-right">
                              <span className="text-xs font-black text-white block font-mono">${mandate.amount.toFixed(2)}</span>
                              <span className={`text-[8px] font-black uppercase inline-block px-1.5 rounded-sm font-mono ${mandate.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-850 text-slate-500'}`}>
                                {mandate.status}
                              </span>
                              <div className="flex gap-1">
                              {/* Toggle Active/Paused */}
                              <button
                                onClick={() => {
                                  const newStatus = mandate.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                                  upiService.updateMandateStatus(mandate.id, newStatus);
                                }}
                                className="p-1 bg-slate-850 hover:bg-slate-800 rounded text-slate-400 hover:text-white text-[9px] font-bold uppercase transition-colors cursor-pointer font-sans"
                              >
                                {mandate.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                              </button>

                              {/* Manual Trigger */}
                              <button
                                onClick={async () => {
                                  if (mandate.status !== 'ACTIVE') {
                                    alert('Cannot execute paused or inactive mandates.');
                                    return;
                                  }
                                  if (paytmBalance < mandate.amount) {
                                    alert(`Insufficient Paytm Wallet Balance. Required: $${mandate.amount}, Available: $${paytmBalance}`);
                                    return;
                                  }
                                  const success = await upiService.executeMandate(mandate.id);
                                  if (success) {
                                    alert(`Mandate ${mandate.id} executed successfully! Debited $${mandate.amount} from Paytm Wallet.`);
                                  } else {
                                    alert(`Failed to execute mandate.`);
                                  }
                                }}
                                className="p-1 bg-cyan-950/50 hover:bg-cyan-900/50 border border-cyan-500/20 rounded text-cyan-400 text-[9px] font-bold uppercase transition-colors cursor-pointer font-mono"
                              >
                                Run
                              </button>
                            </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* AutoPay Transaction Audit Trail */}
                <div className="space-y-3 pt-4 border-t border-slate-850">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-black uppercase tracking-wider text-slate-200">Unified Paytm & AutoPay Ledger</h4>
                      <p className="text-[9px] text-slate-500 font-sans">Security-hardened trail of recurring operations, manual triggers, and system hooked transactions.</p>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono uppercase">Sync ID: UPI-ACTIVE-4491</span>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-855 rounded-xl overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-850 text-[9px] text-slate-500 uppercase font-black font-sans">
                          <th className="p-3">Transaction ID</th>
                          <th className="p-3">Mandate / Source ID</th>
                          <th className="p-3">Service Description</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Timestamp</th>
                          <th className="p-3">Trigger Method</th>
                          <th className="p-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-[10px] text-slate-300 font-mono">
                        {autoPayLog.map(log => (
                          <tr key={log.id} className="hover:bg-slate-900/40 transition-colors group">
                            <td className="p-3 font-bold text-slate-400">{log.id}</td>
                            <td className="p-3 text-slate-500">{log.mandateId}</td>
                            <td className="p-3 text-slate-200">{log.serviceName}</td>
                            <td className="p-3 font-bold text-slate-100">${log.amount.toFixed(2)}</td>
                            <td className="p-3 text-slate-500 text-[9px]">{new Date(log.timestamp).toLocaleString()}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase font-mono ${
                                log.source === 'AUTOPAY_ENGINE' 
                                  ? 'bg-indigo-500/10 text-indigo-400' 
                                  : log.source === 'MANUAL_RUN' 
                                    ? 'bg-cyan-500/10 text-cyan-400' 
                                    : 'bg-purple-500/10 text-purple-400'
                              }`}>
                                {log.source}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="inline-flex items-center gap-1 text-emerald-400 text-[9px] font-black bg-emerald-500/5 px-2 py-0.5 rounded font-mono">
                                <Check size={10} /> {log.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>
        )}

        {/* SUBTAB: BRANDED WALLET CUSTOMIZER */}
        {activeSubTab === 'wallet' && (
          <motion.div
            key="wallet"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Side: Brand Customizer Panel */}
            <div className="lg:col-span-5 bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-4.5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Paintbrush size={18} className="text-indigo-400" />
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">White-Label Customizer</h3>
                </div>
                <p className="text-[11px] text-slate-400">
                  Provision fully customized customer wallets with unique brand titles, theme metrics, and currencies directly backed by your platform.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Wallet Brand Title</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. Apex Private Wallet"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Primary Theme Color</label>
                  <div className="flex gap-3">
                    {(['indigo', 'emerald', 'blue', 'purple', 'slate'] as const).map((color) => {
                      const colorClasses = {
                        indigo: 'bg-indigo-600 border-indigo-400',
                        emerald: 'bg-emerald-600 border-emerald-400',
                        blue: 'bg-blue-600 border-blue-400',
                        purple: 'bg-purple-600 border-purple-400',
                        slate: 'bg-slate-600 border-slate-400',
                      };
                      return (
                        <button
                          key={color}
                          onClick={() => setBrandColor(color)}
                          className={`w-7 h-7 rounded-full border-2 transition-all ${colorClasses[color]} ${
                            brandColor === color ? 'scale-115 ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900' : 'opacity-80'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Interface Style</label>
                    <select
                      value={brandLayout}
                      onChange={(e) => setBrandLayout(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none"
                    >
                      <option value="minimalist">Minimalist Modern</option>
                      <option value="classic">Classic Corporate</option>
                      <option value="dashboard">Developer Console</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Reserve Asset Backbone</label>
                    <select
                      value={selectedWalletAsset}
                      onChange={(e) => setSelectedWalletAsset(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none font-mono"
                    >
                      {assets.filter(a => a.type !== 'FIAT').map((a) => (
                        <option key={a.id} value={a.ticker}>{a.ticker} ({a.name})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-3 bg-indigo-500/5 border border-indigo-500/15 rounded-lg space-y-1 text-[11px] text-slate-400">
                  <div className="flex gap-1.5 items-center text-indigo-400 font-bold text-[10px] uppercase">
                    <Shield size={12} />
                    Secure Sandbox Guard
                  </div>
                  <p>
                    All white-label wallets inherit full OFAC sanctions checker capabilities and velocity limit configurations automatically.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side: Smartphone Device Frame Mockup Preview */}
            <div className="lg:col-span-7 flex flex-col md:flex-row gap-6 items-stretch">
              
              {/* Smartphone Frame */}
              <div className="w-full sm:w-80 bg-slate-950 border-4 border-slate-800 rounded-[30px] p-4 flex flex-col justify-between shadow-2xl relative shrink-0 min-h-[460px]">
                {/* Speaker top detail */}
                <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto mb-3 flex items-center justify-center">
                  <span className="w-3 h-1 bg-slate-950 rounded-full" />
                </div>

                {/* Branded Screen Interface */}
                <div className="flex-1 bg-slate-900 rounded-[22px] p-3.5 flex flex-col justify-between text-xs overflow-hidden relative">
                  
                  {/* Customer Wallet Top brand bar */}
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className={`p-1 rounded bg-slate-950 border border-slate-850`}>
                        <Coins size={11} className={`text-indigo-400`} />
                      </span>
                      <span className="font-black text-[9px] uppercase tracking-wider text-white truncate max-w-[120px]">
                        {brandName}
                      </span>
                    </div>
                    <span className="text-[8px] text-slate-500 font-mono">24/7 Live</span>
                  </div>

                  {/* Core Balance card based on selected style */}
                  <div className={`p-3.5 rounded-xl text-white relative overflow-hidden flex flex-col justify-between min-h-[100px] bg-slate-950 border border-slate-850`}>
                    
                    {/* Glowing brand theme accent badge */}
                    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-15 filter blur-xl ${
                      brandColor === 'indigo' ? 'bg-indigo-500' :
                      brandColor === 'emerald' ? 'bg-emerald-500' :
                      brandColor === 'blue' ? 'bg-blue-500' :
                      brandColor === 'purple' ? 'bg-purple-500' : 'bg-slate-400'
                    }`} />

                    <div>
                      <span className="text-[8px] uppercase tracking-widest text-slate-400 font-bold block">Consolidated Balance</span>
                      <span className="text-lg font-black font-mono tracking-tight block mt-0.5">${customerBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>

                    <div className="flex justify-between items-end border-t border-slate-800/80 pt-1.5 mt-2 text-[8px] text-slate-400 font-mono">
                      <span>Backing: {selectedWalletAsset}</span>
                      <span className="text-emerald-400">100% Reserves</span>
                    </div>
                  </div>

                  {/* Client payment transaction mockup form inside smartphone */}
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-2.5 mt-3.5 space-y-2">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-black block">Simulate Client P2P/Payment</span>
                    
                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Recipient:</span>
                        <input
                          type="text"
                          value={paymentRecipient}
                          onChange={(e) => setPaymentRecipient(e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.3 text-[9px] text-white focus:outline-none focus:border-indigo-500 font-bold"
                        />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Amount ($):</span>
                        <input
                          type="number"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.3 text-[9px] text-white focus:outline-none focus:border-indigo-500 font-bold font-mono"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleSimulateBrandedPayment}
                      disabled={isSimulatingPayment}
                      className={`w-full py-1.5 rounded font-black uppercase text-[8px] tracking-wider text-white transition-all ${
                        brandColor === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-500' :
                        brandColor === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-500' :
                        brandColor === 'blue' ? 'bg-blue-600 hover:bg-blue-500' :
                        brandColor === 'purple' ? 'bg-purple-600 hover:bg-purple-500' : 'bg-slate-700 hover:bg-slate-650'
                      }`}
                    >
                      {isSimulatingPayment ? 'Verifying Compliance...' : 'Initiate Fast Transfer'}
                    </button>
                  </div>

                  {/* Home indicator device bar */}
                  <div className="w-16 h-1 bg-slate-800 rounded-full mx-auto mt-4" />
                </div>
              </div>

              {/* Console logs for client simulation */}
              <div className="flex-1 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 mb-2">Biometric Customer Event Log</h3>
                  <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
                    Observe active cryptographic audit trails for this customer brand as biometric payments and compliance validations resolve in real-time.
                  </p>

                  <div className="border border-slate-850 bg-slate-950 rounded-lg p-3 min-h-[160px] max-h-[220px] overflow-y-auto font-mono text-[10px] text-emerald-400 space-y-1">
                    {customerWalletLogs.length === 0 ? (
                      <span className="text-slate-500">Awaiting customer sandbox transaction trigger...</span>
                    ) : (
                      customerWalletLogs.map((log, index) => (
                        <div key={index} className="flex gap-1.5">
                          <span>➔</span>
                          <span>{log}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 bg-slate-950/60 p-2.5 rounded-lg border border-slate-850/50 mt-4 leading-relaxed">
                  <span className="font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Dual-Custody Compliance API</span>
                  Standardizes regulatory protocols such as the FinCEN Travel Rule and OFAC Screening directly within client-facing white-label deployments.
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBTAB: PROGRAMMABLE SWEEPS & COMPLIANCE RULES */}
        {activeSubTab === 'automation' && (
          <motion.div
            key="automation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Wallet Operation Panel: Mint/Burn/Sweep/Convert */}
            <div className="lg:col-span-4 bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-4">
              <h2 className="text-xs font-mono font-black uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                <Sliders size={15} className="text-indigo-400" />
                Ledger Mint / Burn Engine
              </h2>

              {/* Operations selectors */}
              <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
                {(['MINT', 'BURN', 'SWEEP', 'CONVERT'] as const).map((op) => (
                  <button
                    key={op}
                    onClick={() => setOperation(op)}
                    className={`py-1.5 rounded text-center transition-all text-[9px] font-black tracking-wider uppercase ${
                      operation === op
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>

              {/* Source Asset Selection */}
              <div>
                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  {operation === 'MINT' || operation === 'CONVERT' || operation === 'SWEEP' ? 'Primary Asset Source' : 'Target Asset to Burn'}
                </label>
                <select
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none font-mono"
                >
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.ticker}) - Balance: ${a.balance.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Selection for Sweep and Convert */}
              {(operation === 'CONVERT' || operation === 'SWEEP') && (
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Destination Money Vault / Ledger Target
                  </label>
                  <select
                    value={targetAssetId}
                    onChange={(e) => setTargetAssetId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 text-xs focus:outline-none font-mono"
                  >
                    {assets.filter(a => a.id !== selectedAssetId).map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.ticker}) - Balance: ${a.balance.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Amount input */}
              <div>
                <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Transaction Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-500 text-xs font-mono">$</span>
                  <input
                    type="number"
                    value={inputAmount}
                    onChange={(e) => setInputAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-7 pr-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="1,000,000"
                  />
                </div>
              </div>

              <button
                onClick={handleExecuteWalletOperation}
                disabled={isProcessing}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-2 px-4 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="animate-spin" size={13} />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play size={11} />
                    Execute {operation} Action
                  </>
                )}
              </button>

              <div className="border border-slate-850 bg-slate-950 rounded-lg p-2.5 min-h-[100px] max-h-[120px] overflow-y-auto font-mono text-[9px] text-slate-300 space-y-1">
                {walletLogs.length === 0 ? (
                  <span className="text-slate-500">Awaiting secure cryptographic ledger initiation...</span>
                ) : (
                  walletLogs.map((log, index) => (
                    <div key={index} className="flex gap-1">
                      <span className="text-slate-500">➔</span>
                      <span>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Side: Compliance Rules Config + Triggers */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Active Rules and Fences */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-3.5">
                <div>
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">Regulatory & AML Guardrails</h3>
                  <p className="text-[11px] text-slate-400">Establish and apply compliance rules uniformly across traditional and tokenized accounts.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {complianceRules.map((rule) => (
                    <div key={rule.id} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex justify-between items-start gap-3">
                      <div className="space-y-1 max-w-[200px]">
                        <div className="flex items-center gap-1.5">
                          <span className={`p-1 rounded bg-slate-950 border ${
                            rule.type === 'SANCTION' ? 'border-amber-500/20 text-amber-400' : 'border-indigo-500/20 text-indigo-400'
                          }`}>
                            {rule.type === 'SANCTION' ? <ShieldAlert size={12} /> : <Shield size={12} />}
                          </span>
                          <span className="font-bold text-[11px] text-white truncate block">{rule.name}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal pt-1">{rule.description}</p>
                      </div>

                      <button
                        onClick={() => toggleComplianceRule(rule.id)}
                        className="text-slate-400 hover:text-white transition-colors pt-0.5"
                      >
                        {rule.enabled ? (
                          <ToggleRight className="text-emerald-400" size={28} />
                        ) : (
                          <ToggleLeft className="text-slate-600" size={28} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Automatic Trigger Rules & New Rule Builder */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Rules List */}
                <div className="md:col-span-7 bg-slate-950/40 border border-slate-850 rounded-xl p-5 space-y-3.5">
                  <div>
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300">24/7 Liquidity Automations</h3>
                    <p className="text-[11px] text-slate-400">Sweeps triggered continuously in background</p>
                  </div>

                  <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
                    {triggers.map((trig) => (
                      <div key={trig.id} className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg flex justify-between items-center gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${trig.active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                            <span className="font-bold text-xs text-white">{trig.name}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            If <span className="font-semibold text-slate-200">{trig.sourceAsset}</span> balance is &gt; <span className="font-mono text-slate-200">${trig.threshold.toLocaleString()}</span>, automatically <span className="text-indigo-400 font-bold">{trig.action}</span> excess to <span className="font-semibold text-slate-200">{trig.targetAsset}</span>.
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => toggleTrigger(trig.id)}
                            className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border transition-all ${
                              trig.active
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}
                          >
                            {trig.active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={() => deleteTrigger(trig.id)}
                            className="p-1 rounded bg-slate-850 hover:bg-slate-800 text-rose-400"
                            title="Delete trigger"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rule Creator */}
                <div className="md:col-span-5 bg-slate-950/40 border border-slate-850 rounded-xl p-5 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 flex items-center gap-1">
                      <Plus size={14} className="text-indigo-400" />
                      Add Sweep Trigger
                    </h3>
                    <p className="text-[10px] text-slate-400">Instantiate programmatic rule</p>

                    <div className="space-y-2 mt-2">
                      <input
                        type="text"
                        value={newTriggerName}
                        onChange={(e) => setNewTriggerName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-[11px] text-white focus:outline-none"
                        placeholder="Trigger Name..."
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newTriggerSource}
                          onChange={(e) => setNewTriggerSource(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[10px] text-white font-mono"
                        >
                          {assets.map(a => <option key={a.id} value={a.ticker}>{a.ticker}</option>)}
                        </select>
                        <select
                          value={newTriggerTarget}
                          onChange={(e) => setNewTriggerTarget(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[10px] text-white font-mono"
                        >
                          {assets.map(a => <option key={a.id} value={a.ticker}>{a.ticker}</option>)}
                        </select>
                      </div>

                      <input
                        type="number"
                        value={newTriggerThreshold}
                        onChange={(e) => setNewTriggerThreshold(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-[11px] text-white focus:outline-none font-mono"
                        placeholder="Threshold ($)..."
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleAddTrigger}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1.5 rounded text-[10px] uppercase tracking-wider"
                  >
                    Register Sweep
                  </button>
                </div>

              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* Transaction Feed Log footer */}
      <div className="border-t border-slate-850 mt-6 pt-5">
        <h3 className="text-xs font-mono font-black uppercase tracking-wider text-slate-300 mb-3.5 flex items-center gap-1.5">
          <FileText size={15} className="text-blue-400" />
          Real-time Sovereign Ledger Audit Feed
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[140px] overflow-y-auto pr-1">
          {txHistory.map((tx) => (
            <div key={tx.id} className="p-3 rounded-lg bg-slate-950/60 border border-slate-850 flex justify-between items-center text-[11px]">
              <div className="space-y-0.5 truncate pr-2">
                <div className="flex items-center gap-1.5">
                  <span className={`px-1 rounded text-[8px] font-black uppercase ${
                    tx.type === 'MINT' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    tx.type === 'BURN' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                    tx.type === 'SWEEP' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    {tx.type}
                  </span>
                  <span className="font-bold text-white font-mono">{tx.asset}</span>
                  <span className="text-[9px] text-slate-500 font-mono">#{tx.id}</span>
                </div>
                <p className="text-[10px] text-slate-400 truncate">{tx.details}</p>
              </div>

              <div className="text-right shrink-0">
                <span className="font-bold text-white font-mono">${tx.amount.toLocaleString()}</span>
                <span className="block text-[8px] text-emerald-400 font-black flex items-center gap-0.5 justify-end mt-0.5 uppercase tracking-wider">
                  <Check size={9} /> PASS
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
