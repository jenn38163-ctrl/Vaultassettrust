import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, 
  Sparkles, 
  Layers, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  FileText, 
  ShieldCheck, 
  ChevronRight, 
  Plus, 
  Search, 
  Filter, 
  ArrowRight, 
  Activity, 
  Lock, 
  Coins, 
  CreditCard, 
  FileBadge, 
  Scale, 
  Compass, 
  Database,
  Building,
  RefreshCw,
  Send,
  HelpCircle,
  Hash
} from 'lucide-react';

interface FinancialProduct {
  name: string;
  type: string;
  code: string;
  status: string;
  owner: string;
  currency: string;
  bitasLedgerMapping: string;
  approvalWorkflow: string;
  complianceProfile: string;
  riskRating: string;
  transactionLimits: string;
  fees: string;
  interestRules: string;
  settlementMethod: string;
  requiredDocuments: string;
  associatedGateway: string;
  reportingTemplate: string;
}

export default function FinancialProductsHub({ addToast }: { addToast?: (msg: string) => void }) {
  const [products, setProducts] = useState<FinancialProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<FinancialProduct | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Product Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'Deposit Products',
    code: '',
    status: 'Pending Approval',
    owner: 'Jennifer-Marie Garcia Remic Inc.',
    currency: 'USD',
    bitasLedgerMapping: 'Assets:Cash:Checking',
    approvalWorkflow: 'Two-Trustee-Approval-Workflow',
    complianceProfile: 'KYC-Fiduciary-AML',
    riskRating: 'Low',
    transactionLimits: '$5,000,000 / day',
    fees: '0.05% per settlement',
    interestRules: 'None',
    settlementMethod: 'Internal Book Transfer',
    requiredDocuments: 'Trust Agreement, Entity Resolution',
    associatedGateway: 'Fiserv OAuth2',
    reportingTemplate: 'Monthly Trustee Ledger'
  });

  // Created Product Workflow Output
  const [lastCreatedWorkflow, setLastCreatedWorkflow] = useState<any | null>(null);

  // AI Product Advisor State
  const [advisorInput, setAdvisorInput] = useState('');
  const [advisorLogs, setAdvisorLogs] = useState<Array<{ sender: 'user' | 'advisor'; text: string; time: string }>>([
    {
      sender: 'advisor',
      text: 'Greetings. I am your AI Executive Advisor for Sovereign Trust OS. I can assist you with optimizing yields, reviewing compliance rules, or analyzing adoption trends. Ask me anything, or select a quick query below.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [advisorLoading, setAdvisorLoading] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 33,
    active: 30,
    pending: 2,
    inactive: 1
  });

  const categories = [
    'All',
    'Deposit Products',
    'Investment Products',
    'Payment Products',
    'Card Products',
    'Digital Asset Products',
    'Trust Products'
  ];

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) {
      if (addToast) addToast("Please fill in Product Name and unique Product Code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        if (addToast) addToast(`Successfully deployed ${formData.name} to Fiduciary Catalog.`);
        setLastCreatedWorkflow(data.workflowCreated);
        setIsCreateModalOpen(false);
        fetchProducts(); // reload list
        // Reset form name & code
        setFormData(prev => ({ ...prev, name: '', code: '' }));
      } else {
        if (addToast) addToast(`Error: ${data.error || 'Failed to create product'}`);
      }
    } catch (err: any) {
      if (addToast) addToast(`Network error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const askAdvisor = async (promptText: string) => {
    if (!promptText.trim()) return;
    const userMsg = {
      sender: 'user' as const,
      text: promptText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setAdvisorLogs(prev => [...prev, userMsg]);
    setAdvisorInput('');
    setAdvisorLoading(true);

    try {
      const res = await fetch('/api/v1/products/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });
      const data = await res.json();
      if (data.success) {
        setAdvisorLogs(prev => [...prev, {
          sender: 'advisor',
          text: data.response,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        setAdvisorLogs(prev => [...prev, {
          sender: 'advisor',
          text: `Error calling AI Product Advisor: ${data.error || 'Unknown service fault'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err: any) {
      setAdvisorLogs(prev => [...prev, {
        sender: 'advisor',
        text: `Network failure: ${err.message}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setAdvisorLoading(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.owner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'Deposit Products': return <Building size={16} className="text-blue-400" />;
      case 'Investment Products': return <TrendingUp size={16} className="text-emerald-400" />;
      case 'Payment Products': return <Coins size={16} className="text-amber-400" />;
      case 'Card Products': return <CreditCard size={16} className="text-indigo-400" />;
      case 'Digital Asset Products': return <Lock size={16} className="text-teal-400" />;
      case 'Trust Products': return <Scale size={16} className="text-violet-400" />;
      default: return <Briefcase size={16} className="text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase rounded-full">Active</span>;
      case 'Pending Approval':
        return <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase rounded-full">Pending Approval</span>;
      case 'Inactive':
        return <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-bold uppercase rounded-full">Inactive</span>;
      default:
        return <span className="px-2 py-0.5 bg-slate-500/10 border border-slate-500/30 text-slate-400 text-[10px] font-bold uppercase rounded-full">{status}</span>;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'Low':
        return <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase rounded-md">Low Risk</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold uppercase rounded-md">Medium Risk</span>;
      case 'High':
        return <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold uppercase rounded-md">High Risk</span>;
      default:
        return <span className="px-2 py-0.5 bg-slate-500/10 border border-slate-500/20 text-slate-400 text-[10px] font-bold uppercase rounded-md">{risk}</span>;
    }
  };

  return (
    <div className="space-y-6" id="fiduciary-products-root">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full">Sprint 16.1</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">• Fiduciary Product Factory</span>
          </div>
          <h1 className="text-3xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
            <Layers className="text-indigo-400 animate-pulse" /> Financial Products Catalog
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Sovereign Trust OS's standardized ledger and product engine. Instantiating digital assets, card programs, treasury sweeps, and trust models on a configuration-driven ledger framework.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-2xl flex items-center gap-2 border border-indigo-500 shadow-lg shadow-indigo-600/10 hover:shadow-indigo-500/20 transition-all cursor-pointer select-none shrink-0"
        >
          <Plus size={16} /> Register New Product
        </button>
      </div>

      {/* Stats Counter Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Active Products</p>
            <h3 className="text-2xl font-black text-white mt-1">{stats.active}</h3>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
            <CheckCircle size={20} />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Pending Review</p>
            <h3 className="text-2xl font-black text-amber-400 mt-1">{stats.pending}</h3>
          </div>
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 border border-amber-500/20">
            <RefreshCw size={20} className="animate-spin" style={{ animationDuration: '4s' }} />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Inactive Products</p>
            <h3 className="text-2xl font-black text-rose-400 mt-1">{stats.inactive}</h3>
          </div>
          <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-400 border border-rose-500/20">
            <AlertCircle size={20} />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Total Catalog Volume</p>
            <h3 className="text-2xl font-black text-white mt-1">{stats.total}</h3>
          </div>
          <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
            <Layers size={20} />
          </div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Catalog Explorer */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Filters & Search Card */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-72">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search products, codes, owners..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 text-white rounded-xl pl-9 pr-4 py-2 text-xs font-semibold focus:outline-none transition-all placeholder:text-slate-600 placeholder:font-bold placeholder:uppercase placeholder:tracking-wider"
              />
            </div>
            
            {/* Category Filter Selector */}
            <div className="flex gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider focus:outline-none"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'All' ? 'ALL CATEGORIES' : cat.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Workflow Outcome Box (Alert Banner after new Product deployment) */}
          <AnimatePresence>
            {lastCreatedWorkflow && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-indigo-950/20 border border-indigo-500/30 p-6 rounded-2xl space-y-3 relative overflow-hidden"
              >
                <button 
                  onClick={() => setLastCreatedWorkflow(null)}
                  className="absolute top-4 right-4 text-indigo-400 hover:text-white"
                >
                  <X size={14} />
                </button>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-indigo-400 animate-pulse" />
                  <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest">Sovereign OS Product Provisioned Successfully</h4>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Every product registration triggers the Autonomous Platform engine to provision downstream systems. This newly instantiated product code has auto-generated:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="bg-black/20 p-3 rounded-lg border border-slate-800 flex items-start gap-2">
                    <Activity size={12} className="text-indigo-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Approval Workflow</p>
                      <p className="text-[11px] text-white font-mono mt-0.5">{lastCreatedWorkflow.approvalId} Registered</p>
                    </div>
                  </div>
                  <div className="bg-black/20 p-3 rounded-lg border border-slate-800 flex items-start gap-2">
                    <Scale size={12} className="text-indigo-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Compliance Checklist</p>
                      <p className="text-[11px] text-white font-mono mt-0.5">{lastCreatedWorkflow.complianceChecklistId} Initialized</p>
                    </div>
                  </div>
                  <div className="bg-black/20 p-3 rounded-lg border border-slate-800 flex items-start gap-2">
                    <Database size={12} className="text-indigo-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">BITAS Ledger Sync</p>
                      <p className="text-[11px] text-white font-mono mt-0.5">{lastCreatedWorkflow.bitasLedgerSync}</p>
                    </div>
                  </div>
                  <div className="bg-black/20 p-3 rounded-lg border border-slate-800 flex items-start gap-2">
                    <Hash size={12} className="text-indigo-400 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Evidence Vault record</p>
                      <p className="text-[11px] text-emerald-400 font-mono truncate mt-0.5">{lastCreatedWorkflow.digitalEvidenceVaultHash}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Catalog Products Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
              <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={14} className="text-indigo-400" /> Catalog Products (Showing {filteredProducts.length})
              </h3>
              <span className="text-[10px] text-slate-500 font-bold uppercase">Sovereign Ledger Synced</span>
            </div>
            
            {loading ? (
              <div className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest space-y-3">
                <RefreshCw size={24} className="animate-spin mx-auto text-indigo-500" />
                <p className="text-xs">Loading Financial Catalog...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-semibold italic text-xs">
                No matching financial products found in catalog.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] font-black uppercase text-slate-500 bg-slate-950">
                      <th className="px-6 py-3">Product Name & Code</th>
                      <th className="px-6 py-3">Type</th>
                      <th className="px-6 py-3">Fiduciary Owner</th>
                      <th className="px-6 py-3">Currency</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filteredProducts.map((p, i) => (
                      <tr 
                        key={i} 
                        className={`hover:bg-slate-800/20 cursor-pointer transition-all ${selectedProduct?.code === p.code ? 'bg-indigo-500/5' : ''}`}
                        onClick={() => setSelectedProduct(p)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-white text-sm">{p.name}</div>
                          <div className="font-mono text-[10px] text-slate-500 font-bold mt-0.5">{p.code}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-300">
                            {getCategoryIcon(p.type)}
                            <span>{p.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-slate-400 font-semibold">{p.owner}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-mono text-emerald-400 font-bold">{p.currency}</div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(p.status)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            className="p-1 text-slate-500 hover:text-white hover:bg-slate-800 rounded transition-all"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProduct(p);
                            }}
                          >
                            <ChevronRight size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Product Details or AI Product Advisor */}
        <div className="space-y-6">
          
          {/* Selected Product Inspector */}
          {selectedProduct ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Selected Product</span>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-tight">{selectedProduct.name}</h3>
                  <p className="font-mono text-[10px] text-indigo-400 font-bold">{selectedProduct.code}</p>
                </div>
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all"
                >
                  Clear
                </button>
              </div>

              {/* General details list */}
              <div className="space-y-3.5 pt-4 border-t border-slate-800 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Category</span>
                  <span className="text-slate-200 font-bold">{selectedProduct.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Fiduciary Owner</span>
                  <span className="text-slate-200 font-bold truncate max-w-[150px]">{selectedProduct.owner}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Status / Risk</span>
                  <div className="flex gap-2">
                    {getStatusBadge(selectedProduct.status)}
                    {getRiskBadge(selectedProduct.riskRating)}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Currency</span>
                  <span className="text-emerald-400 font-mono font-bold">{selectedProduct.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Limits</span>
                  <span className="text-slate-300 font-semibold">{selectedProduct.transactionLimits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Settle Method</span>
                  <span className="text-slate-300 font-semibold">{selectedProduct.settlementMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Required Documents</span>
                  <span className="text-slate-300 font-semibold truncate max-w-[150px]" title={selectedProduct.requiredDocuments}>{selectedProduct.requiredDocuments}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Associated Gateway</span>
                  <span className="text-indigo-400 font-bold">{selectedProduct.associatedGateway}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold uppercase">Interest / Rule</span>
                  <span className="text-amber-400 font-bold">{selectedProduct.interestRules}</span>
                </div>
              </div>

              {/* System integrations cards */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Ledger & Process Mapping</h4>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2">
                    <Database size={12} className="text-indigo-400" />
                    <div>
                      <p className="text-[9px] text-slate-500 font-bold uppercase">BITAS General Ledger</p>
                      <p className="text-[11px] text-emerald-400 font-mono font-bold">{selectedProduct.bitasLedgerMapping}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={12} className="text-violet-400" />
                    <div>
                      <p className="text-[9px] text-slate-500 font-bold uppercase">Compliance Profile</p>
                      <p className="text-[11px] text-slate-300 font-semibold">{selectedProduct.complianceProfile}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* AI Product Advisor Chat Card */
            <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[520px]">
              <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center shrink-0">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" /> AI Product Advisor
                </h3>
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[8px] font-black uppercase tracking-wider rounded border border-indigo-500/20">Gemini Online</span>
              </div>

              {/* Chat Messages */}
              <div className="p-4 flex-1 overflow-y-auto space-y-3.5 bg-slate-950/40">
                {advisorLogs.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <div className={`p-3 rounded-xl text-xs leading-relaxed ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800/80 text-slate-300 rounded-bl-none border border-slate-700/50'}`}>
                      {msg.text.split('\n').map((line, idx) => (
                        <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>{line}</p>
                      ))}
                    </div>
                    <span className="text-[9px] text-slate-600 font-bold mt-1 uppercase tracking-wider">{msg.sender === 'user' ? 'You' : 'Advisor'} • {msg.time}</span>
                  </div>
                ))}
                {advisorLoading && (
                  <div className="flex flex-col items-start max-w-[85%]">
                    <div className="p-3 bg-slate-800/80 text-slate-400 rounded-xl rounded-bl-none border border-slate-700/50 flex items-center gap-2">
                      <RefreshCw size={12} className="animate-spin text-indigo-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Analyzing portfolio vectors...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Preset Advisor Queries Footer */}
              <div className="p-3 bg-slate-900/80 border-t border-slate-800 space-y-2 shrink-0">
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1">
                  <HelpCircle size={10} /> Suggested Advisor Queries
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button 
                    disabled={advisorLoading}
                    onClick={() => askAdvisor("Which products are generating the most revenue?")}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-bold uppercase tracking-wide rounded border border-slate-700/30 transition-all cursor-pointer"
                  >
                    Yield Performance
                  </button>
                  <button 
                    disabled={advisorLoading}
                    onClick={() => askAdvisor("Which products need compliance review?")}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-bold uppercase tracking-wide rounded border border-slate-700/30 transition-all cursor-pointer"
                  >
                    Compliance Exceptions
                  </button>
                  <button 
                    disabled={advisorLoading}
                    onClick={() => askAdvisor("Recommend products for a new revocable trust client.")}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-bold uppercase tracking-wide rounded border border-slate-700/30 transition-all cursor-pointer"
                  >
                    New client setup
                  </button>
                </div>

                {/* Input form */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    askAdvisor(advisorInput);
                  }}
                  className="flex gap-2 pt-2 border-t border-slate-800/50"
                >
                  <input
                    type="text"
                    disabled={advisorLoading}
                    placeholder="Ask Advisor prompt..."
                    value={advisorInput}
                    onChange={(e) => setAdvisorInput(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-3 focus:outline-none transition-all placeholder:text-slate-600"
                  />
                  <button
                    type="submit"
                    disabled={advisorLoading || !advisorInput.trim()}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <Send size={12} />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CREATE NEW PRODUCT DIALOG MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic tracking-tight flex items-center gap-2">
                    <Plus className="text-indigo-400" /> New Fiduciary Product Registration
                  </h3>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">Automated Workflow Setup Triggered</p>
                </div>
                <button 
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateProduct} className="space-y-4">
                
                {/* Name & Code */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Special Trust Yield Deposit"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Product Code (Unique ID)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. DEP-STYD-008"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-mono font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Type & Owner */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Product Type Group</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-bold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    >
                      <option value="Deposit Products">Deposit Products</option>
                      <option value="Investment Products">Investment Products</option>
                      <option value="Payment Products">Payment Products</option>
                      <option value="Card Products">Card Products</option>
                      <option value="Digital Asset Products">Digital Asset Products</option>
                      <option value="Trust Products">Trust Products</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Fiduciary Owner Node</label>
                    <input
                      type="text"
                      required
                      placeholder="Jennifer-Marie Garcia Remic Inc."
                      value={formData.owner}
                      onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Ledger Mapping & Associated Gateway */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">BITAS Ledger Mapping path</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Assets:Cash:TrustSavings"
                      value={formData.bitasLedgerMapping}
                      onChange={(e) => setFormData({ ...formData, bitasLedgerMapping: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-mono font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Associated Routing Gateway</label>
                    <select
                      value={formData.associatedGateway}
                      onChange={(e) => setFormData({ ...formData, associatedGateway: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-bold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    >
                      <option value="Fiserv OAuth2">Fiserv OAuth2 Gateway (CAS)</option>
                      <option value="TFX Gateway">TFX Institutional Wire</option>
                      <option value="CGW Digital Gateway">CGW Wallet & Stablecoins</option>
                      <option value="Internal Ledger">Sovereign Internal Ledger</option>
                    </select>
                  </div>
                </div>

                {/* Limits & Fees */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Transaction Limits</label>
                    <input
                      type="text"
                      value={formData.transactionLimits}
                      onChange={(e) => setFormData({ ...formData, transactionLimits: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Fee Structure schedule</label>
                    <input
                      type="text"
                      value={formData.fees}
                      onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Interest and Settlement rules */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Interest Rules (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 4.5% APY compounding"
                      value={formData.interestRules}
                      onChange={(e) => setFormData({ ...formData, interestRules: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Settlement Protocol</label>
                    <input
                      type="text"
                      value={formData.settlementMethod}
                      onChange={(e) => setFormData({ ...formData, settlementMethod: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-semibold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Risk & Workflow */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Risk Level Profile</label>
                    <select
                      value={formData.riskRating}
                      onChange={(e) => setFormData({ ...formData, riskRating: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-bold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    >
                      <option value="Low">Low Risk</option>
                      <option value="Medium">Medium Risk</option>
                      <option value="High">High Risk</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Governance Approval Policy</label>
                    <select
                      value={formData.approvalWorkflow}
                      onChange={(e) => setFormData({ ...formData, approvalWorkflow: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white text-xs font-bold rounded-xl px-4 py-2.5 focus:outline-none transition-all"
                    >
                      <option value="Two-Trustee-Approval-Workflow">Double-Signed Trustee Protocol</option>
                      <option value="Treasury-Officer-Authorization">Treasury Single Signoff</option>
                      <option value="Compliance-Watchdog-Trigger">Automatic with Watchdog AML</option>
                    </select>
                  </div>
                </div>

                {/* Submit button */}
                <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl border border-indigo-500 transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" /> Deploying...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={14} /> Deploy Product
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple X icon declaration
function X({ size }: { size: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}
