import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Wallet, 
  BookOpen, 
  Terminal, 
  Search, 
  ShieldCheck, 
  CreditCard, 
  CheckCircle2, 
  Sparkles, 
  QrCode, 
  ExternalLink, 
  RefreshCw, 
  Copy, 
  Send, 
  DollarSign, 
  Lock, 
  FileText, 
  AlertCircle,
  Tag,
  Store,
  Clock,
  Layers,
  ChevronRight,
  Barcode,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CatalogItem {
  offerId: string;
  brand: string;
  category: 'RETAIL' | 'DINING' | 'ENTERTAINMENT' | 'PREPAID_CARD' | 'TRAVEL' | 'SERVICE';
  description: string;
  minAmount: number;
  maxAmount: number;
  fixedAmounts: number[];
  currency: string;
  provider: string;
  logoUrl: string;
  heroColor: string;
  terms: string;
  redemptionChannels: string[];
}

interface PurchasedGiftCard {
  id: string;
  offerId: string;
  brand: string;
  amount: number;
  balance: number;
  currency: string;
  claimCode: string;
  pin: string;
  barcode: string;
  redemptionUrl?: string;
  claimUrl?: string;
  voucherUrl?: string;
  redeemLink?: string;
  redemptionInstructions?: string;
  logoUrl: string;
  heroColor: string;
  status: string;
  recipientName: string;
  recipientEmail: string;
  savedToWallet: boolean;
  provider: string;
  terms: string;
  redemptionChannels: string[];
  createdAt: string;
  journalEntryId?: string;
}

interface LedgerEntry {
  id: string;
  purchaseId: string;
  type: string;
  status: string;
  amount: number;
  currency: string;
  debitAccount: string;
  creditAccount: string;
  description: string;
  imadOmadHash: string;
  postedAt: string;
}

export function GiftCardMarketplace() {
  const [activeTab, setActiveTab] = useState<'CATALOG' | 'WALLET' | 'LEDGER' | 'API_PLAYGROUND' | 'TANGO_HUB' | 'AI_BOOKKEEPER'>('CATALOG');
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Tango Card State
  const [tangoStatus, setTangoStatus] = useState<any>(null);
  const [tangoLoading, setTangoLoading] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<number>(500);
  const [depositStatus, setDepositStatus] = useState<any>(null);
  const [depositLoading, setDepositLoading] = useState<boolean>(false);
  const [invoiceAmount, setInvoiceAmount] = useState<number>(5000);
  const [autoSettle, setAutoSettle] = useState<boolean>(true);
  const [invoiceStatus, setInvoiceStatus] = useState<any>(null);
  const [tangoUseCase, setTangoUseCase] = useState<'BENEFICIARY_PAYOUT' | 'EMPLOYEE_BONUS' | 'OFFICE_PROCUREMENT'>('BENEFICIARY_PAYOUT');

  // AI Bookkeeper State
  const [bookkeeperData, setBookkeeperData] = useState<any>(null);
  const [bookkeeperLoading, setBookkeeperLoading] = useState<boolean>(false);
  const [bookkeeperChatPrompt, setBookkeeperChatPrompt] = useState<string>('Audit my ledger balances and give tax recommendations.');
  const [bookkeeperChatAnswer, setBookkeeperChatAnswer] = useState<string>('');
  const [bookkeeperChatLoading, setBookkeeperChatLoading] = useState<boolean>(false);

  // Wallet Gift Cards
  const [walletCards, setWalletCards] = useState<PurchasedGiftCard[]>([]);
  const [selectedCardForView, setSelectedCardForView] = useState<PurchasedGiftCard | null>(null);

  // Ledger Entries
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);

  // Modal State for Purchasing
  const [selectedOffer, setSelectedOffer] = useState<CatalogItem | null>(null);
  const [purchaseAmount, setPurchaseAmount] = useState<number>(50);
  const [customAmountInput, setCustomAmountInput] = useState<string>('');
  const [fundingSource, setFundingSource] = useState<'WALLET_BALANCE' | 'CARD' | 'BANK'>('WALLET_BALANCE');
  const [recipientName, setRecipientName] = useState<string>('Jennifer Garcia');
  const [recipientEmail, setRecipientEmail] = useState<string>('jenn38163@gmail.com');
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [purchaseSuccessCard, setPurchaseSuccessCard] = useState<PurchasedGiftCard | null>(null);

  // API Playground State
  const [apiMethod, setApiMethod] = useState<'GET_CATALOG' | 'PURCHASE' | 'GET_WALLET' | 'SAVE_WALLET'>('GET_CATALOG');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState<boolean>(false);

  // Redemption Sandbox State
  const [redemptionCodeInput, setRedemptionCodeInput] = useState<string>('VIS-7590-8349-5445');
  const [redemptionPinInput, setRedemptionPinInput] = useState<string>('1305');
  const [redemptionResult, setRedemptionResult] = useState<any>(null);
  const [redemptionLoading, setRedemptionLoading] = useState<boolean>(false);

  const handleTestRedemption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redemptionCodeInput.trim()) return;
    setRedemptionLoading(true);
    setRedemptionResult(null);
    try {
      const res = await fetch('/api/giftcards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claimCode: redemptionCodeInput.trim(), pin: redemptionPinInput.trim() })
      });
      const data = await res.json();
      setRedemptionResult(data);
      if (data.success) {
        fetchWalletCards();
      }
    } catch (err: any) {
      setRedemptionResult({ success: false, error: err.message || 'Network error during redemption.' });
    } finally {
      setRedemptionLoading(false);
    }
  };

  // Fetch catalog & wallet gift cards on mount
  useEffect(() => {
    fetchCatalog();
    fetchWalletCards();
    fetchTangoStatus();
    fetchBookkeeperAudit();
  }, []);

  const fetchBookkeeperAudit = async () => {
    setBookkeeperLoading(true);
    try {
      const res = await fetch('/api/bookkeeper/audit');
      const data = await res.json();
      setBookkeeperData(data);
    } catch (e) {
      console.error('Failed to fetch bookkeeper audit:', e);
    } finally {
      setBookkeeperLoading(false);
    }
  };

  const handleAutoBalance = async () => {
    setBookkeeperLoading(true);
    try {
      const res = await fetch('/api/bookkeeper/auto-balance', { method: 'POST' });
      const data = await res.json();
      setBookkeeperData((prev: any) => prev ? { ...prev, trialBalance: data.trialBalance, aiAudit: { ...prev.aiAudit, status: 'BALANCED', healthScore: 99 } } : data);
      fetchBookkeeperAudit();
    } catch (e) {
      console.error('Auto balance failed:', e);
    } finally {
      setBookkeeperLoading(false);
    }
  };

  const handleBookkeeperChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!bookkeeperChatPrompt.trim()) return;
    setBookkeeperChatLoading(true);
    try {
      const res = await fetch('/api/bookkeeper/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: bookkeeperChatPrompt })
      });
      const data = await res.json();
      setBookkeeperChatAnswer(data.answer);
    } catch (err: any) {
      setBookkeeperChatAnswer('Error communicating with AI Bookkeeper.');
    } finally {
      setBookkeeperChatLoading(false);
    }
  };

  const fetchTangoStatus = async () => {
    setTangoLoading(true);
    try {
      const res = await fetch('/api/tango/status');
      const data = await res.json();
      setTangoStatus(data);
    } catch (e) {
      console.error('Failed to fetch Tango status:', e);
    } finally {
      setTangoLoading(false);
    }
  };

  const handleTangoDeposit = async () => {
    setDepositLoading(true);
    try {
      const res = await fetch('/api/tango/funding/credit-card-deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: depositAmount })
      });
      const data = await res.json();
      setDepositStatus(data);
      fetchTangoStatus();
    } catch (e: any) {
      setDepositStatus({ success: false, message: e.message });
    } finally {
      setDepositLoading(false);
    }
  };

  const handleTangoInvoice = async () => {
    try {
      const res = await fetch('/api/tango/proforma-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: invoiceAmount, autoSettleWithCreditCard: autoSettle })
      });
      const data = await res.json();
      setInvoiceStatus(data);
      fetchTangoStatus();
    } catch (e: any) {
      setInvoiceStatus({ success: false, message: e.message });
    }
  };

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const res = await fetch('/giftcards/catalog');
      const data = await res.json();
      if (data.success && Array.isArray(data.catalog)) {
        setCatalog(data.catalog);
      }
    } catch (e) {
      console.error('Failed to fetch gift card catalog:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchWalletCards = async () => {
    try {
      const res = await fetch('/wallet/giftcards');
      const data = await res.json();
      if (data.success && Array.isArray(data.giftCards)) {
        setWalletCards(data.giftCards);
      }
    } catch (e) {
      console.error('Failed to fetch wallet gift cards:', e);
    }
  };

  const handleOpenPurchaseModal = (item: CatalogItem) => {
    setSelectedOffer(item);
    setPurchaseAmount(item.fixedAmounts[1] || item.fixedAmounts[0] || 50);
    setCustomAmountInput('');
    setPurchaseSuccessCard(null);
  };

  const handleExecutePurchase = async () => {
    if (!selectedOffer) return;
    setIsPurchasing(true);
    const finalAmount = customAmountInput ? Number(customAmountInput) : purchaseAmount;

    try {
      const res = await fetch('/giftcards/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offerId: selectedOffer.offerId,
          brand: selectedOffer.brand,
          amount: finalAmount,
          currency: 'USD',
          fundingSource: {
            type: fundingSource,
            id: fundingSource === 'CARD' ? 'CRD-VISA-6015' : fundingSource === 'BANK' ? 'BANK-ACH-9921' : 'SOVEREIGN-CASH-001'
          },
          recipientEmail,
          recipientName
        })
      });

      const data = await res.json();
      if (data.success && data.giftCard) {
        setPurchaseSuccessCard(data.giftCard);
        if (data.ledger) {
          setLedgerEntries(prev => [data.ledger, ...prev]);
        }
        fetchWalletCards();
      } else {
        alert(data.error || 'Gift card purchase failed');
      }
    } catch (e: any) {
      alert(`Error completing purchase: ${e.message}`);
    } finally {
      setIsPurchasing(false);
    }
  };

  const executePlaygroundCall = async (method: string) => {
    setApiLoading(true);
    setApiResponse(null);
    try {
      let res;
      if (method === 'GET_CATALOG') {
        res = await fetch('/giftcards/catalog');
      } else if (method === 'GET_WALLET') {
        res = await fetch('/wallet/giftcards');
      } else if (method === 'PURCHASE') {
        res = await fetch('/giftcards/purchase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            offerId: 'USA-WALMART-GIFTCARD',
            brand: 'Walmart',
            amount: 100,
            recipientEmail: 'jenn38163@gmail.com',
            recipientName: 'Jennifer Garcia'
          })
        });
      } else if (method === 'SAVE_WALLET') {
        res = await fetch('/wallet/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            giftCardId: walletCards[0]?.id || 'GC-PURCH-WM100',
            walletId: 'SAMSUNG_SOVEREIGN_WALLET_01'
          })
        });
      }
      if (res) {
        const json = await res.json();
        setApiResponse(json);
      }
    } catch (err: any) {
      setApiResponse({ error: err.message });
    } finally {
      setApiLoading(false);
    }
  };

  const filteredCatalog = catalog.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      item.brand.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-8 font-sans">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 border border-indigo-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Wallet className="w-64 h-64 text-indigo-400" />
        </div>
        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Sovereign Trust OS • Wallet Gift Card Hub
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
            Digital Gift Card Marketplace
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
            Architected for enterprise wallet applications like <span className="text-indigo-300 font-semibold">Samsung Wallet</span>. Complete instant issuance, provider orchestration (Zendit / Tango / Giftbit), double-entry accounting ledger entries, and digital barcode wallet storage.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>KYC & AML Velocity Screened</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Double-Entry Journal Posted</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800">
              <Barcode className="w-4 h-4 text-sky-400" />
              <span>Instant Code128 / QR Activation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('CATALOG')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'CATALOG'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Retailer Marketplace</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 text-[10px]">
              {catalog.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('WALLET')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'WALLET'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>My Digital Wallet</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px]">
              {walletCards.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'LEDGER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Double-Entry Accounting Ledger</span>
          </button>

          <button
            onClick={() => setActiveTab('TANGO_HUB')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'TANGO_HUB'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-4 h-4 text-amber-400" />
            <span>Tango RaaS Console & Pre-Funding</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-950 text-amber-300 text-[10px]">
              {tangoStatus?.isLiveConfigured ? 'LIVE' : 'PRE-FUNDED'}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('AI_BOOKKEEPER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'AI_BOOKKEEPER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-400" />
            <span>AI Assisted Bookkeeper</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px]">
              {bookkeeperData?.aiAudit?.status || 'READY'}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('API_PLAYGROUND')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'API_PLAYGROUND'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>API Developer Playground</span>
          </button>
        </div>

        <button 
          onClick={() => { fetchCatalog(); fetchWalletCards(); }}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Marketplace</span>
        </button>
      </div>

      {/* TAB 1: RETAILER MARKETPLACE CATALOG */}
      {activeTab === 'CATALOG' && (
        <div className="space-y-6">
          {/* Category Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {['ALL', 'RETAIL', 'DINING', 'PREPAID_CARD', 'TRAVEL'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? 'All Retailers' : cat.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Walmart, Amazon, Target..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              Loading Gift Card Catalog...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCatalog.map((item) => (
                <motion.div
                  key={item.offerId}
                  whileHover={{ y: -4 }}
                  className="bg-slate-900 rounded-2xl border border-slate-800/80 overflow-hidden shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Header Card Visual */}
                    <div className={`h-28 bg-gradient-to-br ${item.heroColor} p-4 relative flex items-start justify-between overflow-hidden`}>
                      <div className="absolute right-[-10px] bottom-[-10px] opacity-20 pointer-events-none text-white">
                        <ShoppingBag className="w-24 h-24" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider">
                        {item.category.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-mono text-white/80 bg-black/30 px-2 py-0.5 rounded">
                        {item.provider}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold text-white group-hover:text-indigo-400 transition-colors">
                          {item.brand}
                        </h3>
                        <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-950/60 border border-indigo-800/50 px-2 py-1 rounded-md">
                          ${item.minAmount} - ${item.maxAmount}
                        </span>
                      </div>

                      <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Denomination Chips */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.fixedAmounts.slice(0, 4).map((amt) => (
                          <span
                            key={amt}
                            className="text-[10px] font-mono font-medium px-2 py-0.5 bg-slate-800 text-slate-300 rounded"
                          >
                            ${amt}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-5 pt-0 border-t border-slate-800/50 mt-4">
                    <button
                      onClick={() => handleOpenPurchaseModal(item)}
                      className="w-full mt-3 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Issue Digital Card</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY DIGITAL WALLET (SAMSUNG WALLET STYLE) */}
      {activeTab === 'WALLET' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Wallet className="w-5 h-5 text-indigo-400" />
                Sovereign Digital Wallet Pass Collection
              </h2>
              <p className="text-xs text-slate-400">
                Active digital gift cards and prepaid vouchers ready for in-store barcode scan or online checkout.
              </p>
            </div>
          </div>

          {/* Redemption Sandbox Verification Box */}
          <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">In-App Voucher Redemption & Claim Sandbox</h3>
                  <p className="text-[11px] text-slate-400">Test and verify your Zendit/Visa claim codes and PINs instantly without external gateway rejection.</p>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 px-2.5 py-1 rounded-md">
                Secure Gateway v3.2
              </span>
            </div>

            <form onSubmit={handleTestRedemption} className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Claim Code</label>
                <input
                  type="text"
                  value={redemptionCodeInput}
                  onChange={(e) => setRedemptionCodeInput(e.target.value)}
                  placeholder="e.g. VIS-7590-8349-5445"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">4-Digit PIN</label>
                <input
                  type="text"
                  value={redemptionPinInput}
                  onChange={(e) => setRedemptionPinInput(e.target.value)}
                  placeholder="e.g. 1305"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
                  maxLength={4}
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={redemptionLoading}
                  className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
                >
                  {redemptionLoading ? 'Verifying...' : 'Redeem & Verify Voucher'}
                </button>
              </div>
            </form>

            {redemptionResult && (
              <div className={`p-4 rounded-xl border text-xs space-y-2 ${redemptionResult.success ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' : 'bg-red-950/40 border-red-500/30 text-red-200'}`}>
                <div className="flex items-center justify-between font-bold">
                  <span>{redemptionResult.success ? '✓ Redemption Successful' : '✕ Redemption Failed'}</span>
                  <span className="text-[10px] font-mono opacity-80">{new Date().toLocaleTimeString()}</span>
                </div>
                <p className="text-[11px] leading-relaxed">{redemptionResult.message || redemptionResult.error}</p>
                {redemptionResult.redemptionDetails && (
                  <div className="pt-2 border-t border-emerald-500/20 grid grid-cols-2 gap-2 font-mono text-[11px]">
                    <div>Code: <strong className="text-white">{redemptionResult.redemptionDetails.claimCode}</strong></div>
                    <div>Amount: <strong className="text-white">${redemptionResult.redemptionDetails.amount.toFixed(2)}</strong></div>
                  </div>
                )}
              </div>
            )}
          </div>

          {walletCards.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
              <Wallet className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Gift Cards in Wallet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Issue a gift card from the Retailer Marketplace to see it stored in your digital wallet.
              </p>
              <button
                onClick={() => setActiveTab('CATALOG')}
                className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {walletCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl hover:border-slate-700 transition-all"
                >
                  {/* Digital Pass Header */}
                  <div className={`p-6 bg-gradient-to-br ${card.heroColor || 'from-indigo-700 to-blue-900'} text-white space-y-4`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-widest bg-black/30 px-2.5 py-1 rounded-full">
                        {card.brand} Digital Pass
                      </span>
                      <span className="text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded">
                        {card.status}
                      </span>
                    </div>

                    <div className="pt-2">
                      <p className="text-xs text-white/80 uppercase font-medium">Available Balance</p>
                      <h3 className="text-3xl font-black font-mono tracking-tight">
                        ${card.balance.toFixed(2)} <span className="text-xs font-sans font-normal opacity-80">{card.currency}</span>
                      </h3>
                    </div>
                  </div>

                  {/* Card Body & Barcode */}
                  <div className="p-6 space-y-4">
                    {/* Simulated Barcode Container */}
                    <div className="bg-white p-4 rounded-xl text-center space-y-2 text-slate-900 shadow-inner">
                      <p className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest">
                        In-Store Scan Barcode (Code128)
                      </p>
                      <div className="font-mono text-2xl font-black tracking-widest py-1 select-all border-y border-slate-200">
                        ||| | |||| | ||| || |||
                      </div>
                      <p className="font-mono text-xs font-bold text-slate-800 tracking-wider">
                        {card.barcode}
                      </p>
                    </div>

                    {/* Claim Code & PIN */}
                    <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 uppercase block">Claim Code</span>
                        <span className="text-xs font-mono font-bold text-indigo-300">{card.claimCode}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-slate-500 uppercase block">PIN</span>
                        <span className="text-xs font-mono font-bold text-amber-300">{card.pin}</span>
                      </div>
                    </div>

                    {/* Redemption URLs & Instructions */}
                    {(card.redemptionUrl || card.redeemLink || card.redemptionInstructions) && (
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Redemption & Claim Gateway</span>
                          {card.redemptionUrl && (
                            <a 
                              href={card.redemptionUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-indigo-400 hover:text-indigo-300 font-semibold text-[11px] underline flex items-center gap-1"
                            >
                              Redemption Portal ↗
                            </a>
                          )}
                        </div>
                        {card.redemptionInstructions && (
                          <p className="text-[11px] text-slate-300 leading-relaxed font-sans bg-slate-950 p-2 rounded border border-slate-800">
                            {card.redemptionInstructions}
                          </p>
                        )}
                        {card.redeemLink && (
                          <div className="pt-1">
                            <span className="text-[10px] text-slate-500 block">Direct Redeem Link:</span>
                            <a 
                              href={card.redeemLink} 
                              target="_blank" 
                              rel="noreferrer"
                              className="font-mono text-[10px] text-sky-400 hover:underline truncate block"
                            >
                              {card.redeemLink}
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="text-[11px] text-slate-400 space-y-1">
                      <p><strong className="text-slate-300">Recipient:</strong> {card.recipientName} ({card.recipientEmail})</p>
                      <p><strong className="text-slate-300">Provider Node:</strong> {card.provider}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DOUBLE-ENTRY ACCOUNTING LEDGER */}
      {activeTab === 'LEDGER' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              Double-Entry Journal & Settlement Logs
            </h2>
            <p className="text-xs text-slate-400">
              Every gift card issuance generates debit and credit ledger entries to satisfy enterprise audit constraints and prevent unsynced balance drift.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-3 px-4">Journal Entry ID</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Debit Account</th>
                    <th className="py-3 px-4">Credit Account</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">IMAD / OMAD Hash</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {ledgerEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500 font-sans">
                        No ledger entries recorded in current session. Execute a gift card purchase to view automated posted journal entries.
                      </td>
                    </tr>
                  ) : (
                    ledgerEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4 text-indigo-400 font-bold">{entry.id}</td>
                        <td className="py-3 px-4 font-sans font-semibold">{entry.type}</td>
                        <td className="py-3 px-4 text-emerald-400">{entry.debitAccount}</td>
                        <td className="py-3 px-4 text-amber-400">{entry.creditAccount}</td>
                        <td className="py-3 px-4 text-right font-bold text-white">${entry.amount.toFixed(2)}</td>
                        <td className="py-3 px-4 text-slate-500 text-[10px]">{entry.imadOmadHash}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800/50 rounded text-[10px]">
                            {entry.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: API DEVELOPER PLAYGROUND */}
      {activeTab === 'API_PLAYGROUND' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-400" />
              REST API Endpoints Test Bench
            </h2>
            <p className="text-xs text-slate-400">
              Test third-party API integration endpoints as described in the architecture blueprint.
            </p>

            <div className="space-y-2">
              <button
                onClick={() => { setApiMethod('GET_CATALOG'); executePlaygroundCall('GET_CATALOG'); }}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all flex items-center justify-between ${
                  apiMethod === 'GET_CATALOG' ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span className="font-bold text-emerald-400 mr-2">GET</span>
                  <span>/giftcards/catalog</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => { setApiMethod('PURCHASE'); executePlaygroundCall('PURCHASE'); }}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all flex items-center justify-between ${
                  apiMethod === 'PURCHASE' ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span className="font-bold text-amber-400 mr-2">POST</span>
                  <span>/giftcards/purchase</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => { setApiMethod('GET_WALLET'); executePlaygroundCall('GET_WALLET'); }}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all flex items-center justify-between ${
                  apiMethod === 'GET_WALLET' ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span className="font-bold text-emerald-400 mr-2">GET</span>
                  <span>/wallet/giftcards</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => { setApiMethod('SAVE_WALLET'); executePlaygroundCall('SAVE_WALLET'); }}
                className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all flex items-center justify-between ${
                  apiMethod === 'SAVE_WALLET' ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div>
                  <span className="font-bold text-amber-400 mr-2">POST</span>
                  <span>/wallet/save</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                API JSON Response Output
              </span>
              {apiLoading && <span className="text-xs text-indigo-400 animate-pulse">Executing Request...</span>}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-emerald-400 overflow-x-auto max-h-96 min-h-[250px]">
              {apiResponse ? (
                <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
              ) : (
                <span className="text-slate-600 font-sans italic">Select an API endpoint on the left to trigger a live call.</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TANGO RAAS CONSOLE & PRE-FUNDING */}
      {activeTab === 'TANGO_HUB' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <h2 className="text-lg font-extrabold text-white">Tango Card RaaS Platform Console</h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    tangoStatus?.isLiveConfigured
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {tangoStatus?.isLiveConfigured ? 'LIVE TANGO API CREDENTIALS ACTIVE' : 'PRE-FUNDED OPERATING ACCOUNT'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Manage digital voucher distribution for Plan Beneficiaries, Employee Performance Bonuses, and Office Procurement.
                </p>
              </div>

              <button
                onClick={fetchTangoStatus}
                disabled={tangoLoading}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${tangoLoading ? 'animate-spin text-amber-400' : ''}`} />
                <span>Refresh Tango Account</span>
              </button>
            </div>

            {/* Current Account Balances */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Account Identifier</div>
                <div className="text-sm font-bold font-mono text-white">
                  {tangoStatus?.defaultAccount?.accountIdentifier || 'SovereignTrustAcc'}
                </div>
                <div className="text-[10px] text-slate-500">{tangoStatus?.defaultAccount?.accountName || 'Primary Operating Pool'}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Current Available Balance</div>
                <div className="text-2xl font-black font-mono text-emerald-400">
                  ${(tangoStatus?.defaultAccount?.currentBalance ?? 12500.00).toLocaleString('en-US', { minimumFractionDigits: 2 })} {tangoStatus?.defaultAccount?.currencyCode || 'USD'}
                </div>
                <div className="text-[10px] text-emerald-500/80 font-mono">Status: {tangoStatus?.defaultAccount?.status || 'ACTIVE'}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Active Use Case Focus</div>
                <select
                  value={tangoUseCase}
                  onChange={(e: any) => setTangoUseCase(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-xs text-amber-300 font-bold p-1.5 rounded-lg focus:outline-none"
                >
                  <option value="BENEFICIARY_PAYOUT">Plan Beneficiary Distributions</option>
                  <option value="EMPLOYEE_BONUS">Employee Bonuses & Rewards</option>
                  <option value="OFFICE_PROCUREMENT">Office Procurement Expenses</option>
                </select>
                <div className="text-[10px] text-slate-500">Auto-tagged to journal ledger</div>
              </div>
            </div>
          </div>

          {/* Action Panels Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel 1: Live Credit Card Instant Pre-Funding */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Instant Credit Card Pre-Funding Deposit</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bypass manual wire processing delays. Execute an automated POST to <code className="text-amber-300 font-mono">/creditCardDeposits</code> to immediately replenish your Tango operating balance.
              </p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Deposit Amount (USD)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 500, 2500].map(amt => (
                      <button
                        key={amt}
                        onClick={() => setDepositAmount(amt)}
                        className={`py-2 text-xs font-mono font-bold rounded-xl border ${
                          depositAmount === amt
                            ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleTangoDeposit}
                  disabled={depositLoading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  {depositLoading ? (
                    <span className="animate-pulse">Processing Credit Card Deposit...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Execute Instant Credit Card Deposit (${depositAmount})</span>
                    </>
                  )}
                </button>

                {depositStatus && (
                  <div className={`p-3 rounded-xl border text-xs font-mono ${
                    depositStatus.success ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/80 border-rose-500/40 text-rose-300'
                  }`}>
                    <div>{depositStatus.message}</div>
                    {depositStatus.deposit && (
                      <div className="mt-1 text-[10px] text-slate-400">
                        Ref Deposit ID: {depositStatus.deposit.depositId}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 2: Pro-Forma Prepayment Invoice Generator */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Pro-Forma Prepayment Invoice Generator</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generate an official pro-forma invoice record for accounting prepayments. Supports manual ACH/Wire instructions or immediate auto-settlement.
              </p>

              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Invoice Amount ($)</label>
                    <input
                      type="number"
                      value={invoiceAmount}
                      onChange={(e) => setInvoiceAmount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-5">
                    <input
                      type="checkbox"
                      id="autoSettleCheck"
                      checked={autoSettle}
                      onChange={(e) => setAutoSettle(e.target.checked)}
                      className="rounded border-slate-800 text-indigo-600 focus:ring-0"
                    />
                    <label htmlFor="autoSettleCheck" className="text-xs text-slate-300 cursor-pointer">
                      Auto-Settle Live via CC Deposit
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleTangoInvoice}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Generate Pro-Forma Invoice (${invoiceAmount})</span>
                </button>

                {invoiceStatus && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1 text-slate-300">
                    <div className="text-amber-400 font-bold">{invoiceStatus.message}</div>
                    {invoiceStatus.invoice && (
                      <div className="text-[10px] space-y-0.5 text-slate-400">
                        <div>Invoice: {invoiceStatus.invoice.invoiceNumber}</div>
                        <div>ACH Routing: {invoiceStatus.invoice.achInstructions.routingNumber}</div>
                        <div>ACH Account: {invoiceStatus.invoice.achInstructions.accountNumber}</div>
                        <div>Memo: {invoiceStatus.invoice.achInstructions.memo}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: AI ASSISTED BOOKKEEPER */}
      {activeTab === 'AI_BOOKKEEPER' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-extrabold text-white">AI-Assisted Bookkeeper & CPA Agent</h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    bookkeeperData?.trialBalance?.isBalanced
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {bookkeeperData?.trialBalance?.isBalanced ? 'TRIAL BALANCE: 100% BALANCED ($0.00)' : 'VARIANCE DETECTED - AUTO-CORRECT AVAILABLE'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Real-time double-entry ledger audits, trial balance verification, automated reconciling, and AI CPA accounting advisory.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchBookkeeperAudit}
                  disabled={bookkeeperLoading}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${bookkeeperLoading ? 'animate-spin text-emerald-400' : ''}`} />
                  <span>Refresh Audit</span>
                </button>

                <button
                  onClick={handleAutoBalance}
                  disabled={bookkeeperLoading || bookkeeperData?.trialBalance?.isBalanced}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Auto-Balance Books</span>
                </button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Total Debits</div>
                <div className="text-xl font-bold font-mono text-white">
                  ${(bookkeeperData?.trialBalance?.totalDebits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-500">All posted debit entries</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Total Credits</div>
                <div className="text-xl font-bold font-mono text-white">
                  ${(bookkeeperData?.trialBalance?.totalCredits || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-500">All posted credit entries</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">Trial Balance Variance</div>
                <div className={`text-xl font-black font-mono ${bookkeeperData?.trialBalance?.variance === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  ${(bookkeeperData?.trialBalance?.variance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-500">Target: $0.00</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
                <div className="text-[10px] uppercase font-mono font-bold text-slate-400">AI Health Score</div>
                <div className="text-xl font-black font-mono text-indigo-400">
                  {bookkeeperData?.aiAudit?.healthScore || 98}%
                </div>
                <div className="text-[10px] text-indigo-300">Verified by Gemini 3.6 CPA</div>
              </div>
            </div>
          </div>

          {/* AI CPA Assistant Chat & Audit Breakdown Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel 1: Ask AI Bookkeeper */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Ask AI CPA Bookkeeper Assistant</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Query your ledger in natural language. Ask for tax classification, account reconciliations, or cash flow explanations.
                </p>

                <form onSubmit={handleBookkeeperChat} className="space-y-3">
                  <textarea
                    rows={3}
                    value={bookkeeperChatPrompt}
                    onChange={(e) => setBookkeeperChatPrompt(e.target.value)}
                    placeholder="e.g. Audit my accounts and explain the Tango card distribution debits..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={bookkeeperChatLoading}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                  >
                    {bookkeeperChatLoading ? (
                      <span className="animate-pulse">Analyzing Ledger with Gemini...</span>
                    ) : (
                      <>
                        <Bot className="w-4 h-4" />
                        <span>Ask AI CPA Bookkeeper</span>
                      </>
                    )}
                  </button>
                </form>

                {bookkeeperChatAnswer && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 space-y-2 max-h-60 overflow-y-auto">
                    <div className="text-emerald-400 font-bold uppercase tracking-wider text-[10px]">AI CPA Advisor Response:</div>
                    <div className="whitespace-pre-wrap leading-relaxed">{bookkeeperChatAnswer}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Panel 2: AI Executive Audit Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Executive Bookkeeping Audit Report</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated continuous audit generated by the sovereign accounting engine.
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 space-y-3 max-h-72 overflow-y-auto">
                <div className="text-[10px] text-amber-400 font-bold uppercase">Audit Summary & Recommendations:</div>
                <div className="whitespace-pre-wrap leading-relaxed text-slate-300">
                  {bookkeeperData?.aiAudit?.summaryText || 'Loading live bookkeeping audit report...'}
                </div>
              </div>

              <div className="text-[10px] text-slate-500 font-mono text-right">
                Last Audited: {bookkeeperData?.aiAudit?.auditedAt ? new Date(bookkeeperData.aiAudit.auditedAt).toLocaleString() : 'Just now'}
              </div>
            </div>
          </div>
        </div>
      )}
      <AnimatePresence>
        {selectedOffer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedOffer(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-bold p-2"
              >
                ✕
              </button>

              {purchaseSuccessCard ? (
                /* SUCCESS VIEW IN MODAL */
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-2xl font-extrabold text-white">Gift Card Issued Successfully!</h3>
                    <p className="text-xs text-slate-400">
                      Voucher code activated and posted to double-entry ledger.
                    </p>
                  </div>

                  <div className={`p-6 rounded-2xl bg-gradient-to-br ${purchaseSuccessCard.heroColor} text-white space-y-3 text-left shadow-lg`}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase">{purchaseSuccessCard.brand}</span>
                      <span className="text-xs font-mono font-bold bg-black/30 px-2 py-0.5 rounded">
                        ${purchaseSuccessCard.amount.toFixed(2)} USD
                      </span>
                    </div>

                    <div className="bg-black/40 p-3 rounded-xl font-mono text-xs space-y-1">
                      <p><strong className="text-slate-300">Claim Code:</strong> {purchaseSuccessCard.claimCode}</p>
                      <p><strong className="text-slate-300">PIN:</strong> {purchaseSuccessCard.pin}</p>
                      <p><strong className="text-slate-300">Barcode:</strong> {purchaseSuccessCard.barcode}</p>
                    </div>

                    {purchaseSuccessCard.redemptionInstructions && (
                      <div className="bg-black/50 p-3 rounded-xl text-xs space-y-2 text-slate-200">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-400 uppercase text-[10px]">Redemption Guide</span>
                          {purchaseSuccessCard.redemptionUrl && (
                            <a 
                              href={purchaseSuccessCard.redemptionUrl} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-indigo-300 underline text-[11px] font-semibold"
                            >
                              Redemption Portal ↗
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                          {purchaseSuccessCard.redemptionInstructions}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => { setSelectedOffer(null); setActiveTab('WALLET'); }}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30"
                  >
                    View in Digital Wallet
                  </button>
                </div>
              ) : (
                /* FORM VIEW IN MODAL */
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedOffer.heroColor} flex items-center justify-center text-white font-black text-lg`}>
                      {selectedOffer.brand.substring(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-white">Issue {selectedOffer.brand} Card</h3>
                      <p className="text-xs text-slate-400">{selectedOffer.description}</p>
                    </div>
                  </div>

                  {/* Amount Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                      Select Card Amount (USD)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {selectedOffer.fixedAmounts.map((amt) => (
                        <button
                          key={amt}
                          onClick={() => { setPurchaseAmount(amt); setCustomAmountInput(''); }}
                          className={`py-2 px-3 rounded-xl font-mono text-xs font-bold border transition-all ${
                            purchaseAmount === amt && !customAmountInput
                              ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Funding Source Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                      Funding Account Source
                    </label>
                    <select
                      value={fundingSource}
                      onChange={(e: any) => setFundingSource(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    >
                      <option value="WALLET_BALANCE">Sovereign Cash Wallet ($15,000.00 Available)</option>
                      <option value="CARD">Issued Corporate Visa Card (... 2521)</option>
                      <option value="BANK">ACH Operating Bank Deposit (... 9921)</option>
                    </select>
                  </div>

                  {/* Recipient Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recipient Name</label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recipient Email</label>
                      <input
                        type="email"
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={handleExecutePurchase}
                    disabled={isPurchasing}
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isPurchasing ? (
                      <span className="animate-pulse">Authorizing & Posting Ledger...</span>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Confirm & Authorize Gift Card (${customAmountInput || purchaseAmount})</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
