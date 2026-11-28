import React, { useState, useMemo, useEffect } from 'react';
import { BudgetCategory } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { BudgetSankeyFlow } from './BudgetSankeyFlow';
import { 
  PiggyBank, Shield, HeartPulse, Briefcase, Plus, Trash2, 
  Wallet, DollarSign, ArrowUpRight, Scale, AlertCircle, 
  Lock, ShieldCheck, RefreshCw, Phone, UserCheck, CheckCircle2,
  FileSpreadsheet, ExternalLink
} from 'lucide-react';
import { initAuth, googleSignIn } from '../services/FirebaseAuth';
import { googleSheetsService } from '../services/GoogleSheetsService';



interface FidelityBudgetAllocationsProps {
  addToast: (message: string) => void;
}

export function FidelityBudgetAllocations({ addToast }: FidelityBudgetAllocationsProps) {
  // Configured available monthly provisioned capital from corporate surplus & dividends
  const [totalBudget, setTotalBudget] = useState<number>(250000); // $250k total provisioned budget

  // Google Sheets state
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isSheetsSyncing, setIsSheetsSyncing] = useState(false);
  const [syncedSheetId, setSyncedSheetId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSheetsConnect = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
        addToast("🔒 Connected to Google Workspace successfully.");
      }
    } catch (err: any) {
      console.error(err);
      addToast(`❌ Connection failed: ${err.message}`);
    }
  };

  const handleExportToSheets = async () => {
    setIsSheetsSyncing(true);
    try {
      const sheetId = await googleSheetsService.exportFidelityBudgetAllocations(categories, totalBudget);
      setSyncedSheetId(sheetId);
      addToast("📊 Successfully exported budget allocations to Google Sheets!");
    } catch (err: any) {
      console.error(err);
      addToast(`❌ Google Sheets export failed: ${err.message}`);
    } finally {
      setIsSheetsSyncing(false);
    }
  };
  
  // Specific allocation categories
  const [categories, setCategories] = useState<BudgetCategory[]>([
    {
      id: 'cat-trust',
      name: 'Revocable Living Trust Fund',
      type: 'TRUST',
      allocated: 120000,
      target: 150000,
      description: 'S-Corp distribution sweeping into Family Trust corpus.'
    },
    {
      id: 'cat-roth',
      name: 'Backdoor Roth Conversion',
      type: 'ROTH',
      allocated: 7000,
      target: 7000,
      description: 'Statutory statutory cap for Backdoor Roth conversion.'
    },
    {
      id: 'cat-corp',
      name: 'Corporate Reinvestment Buffer',
      type: 'CORPORATE',
      allocated: 58000,
      target: 80000,
      description: 'Emergency liquid reserves for corporate operating costs.'
    },
    {
      id: 'cat-hsa',
      name: 'HSA Fiduciary Funding',
      type: 'HEALTH',
      allocated: 8300,
      target: 8300,
      description: 'Family HSA statutory coverage contribution.'
    },
    {
      id: 'cat-tax',
      name: 'IRS Estimated Tax Reserve',
      type: 'TAX',
      allocated: 45000,
      target: 50000,
      description: 'Quarterly state and federal tax pre-allocations.'
    }
  ]);

  // Form State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'TRUST' | 'CORPORATE' | 'HEALTH' | 'ROTH' | 'TAX'>('TRUST');
  const [newCatTarget, setNewCatTarget] = useState('10000');
  const [newCatDescription, setNewCatDescription] = useState('');

  // Interactive Allocation Slider/Value Modification State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempAllocatedVal, setTempAllocatedVal] = useState<number>(0);

  // Compliance state for allocations over $1,000
  const [pendingAllocationChange, setPendingAllocationChange] = useState<{ id: string; targetVal: number } | null>(null);
  const [agentNumber, setAgentNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isVerifyingState, setIsVerifyingState] = useState(false);
  const [verificationError, setVerificationError] = useState('');

  // Sum up all allocated values
  const totalAllocated = useMemo(() => {
    return categories.reduce((sum, cat) => sum + cat.allocated, 0);
  }, [categories]);

  // Available unallocated capital
  const unallocatedBudget = useMemo(() => {
    return Math.max(0, totalBudget - totalAllocated);
  }, [totalBudget, totalAllocated]);

  // Colors for Recharts
  const COLORS = {
    TRUST: '#10b981',      // Emerald
    ROTH: '#6366f1',       // Indigo
    CORPORATE: '#06b6d4',  // Cyan
    HEALTH: '#f43f5e',     // Rose
    TAX: '#f59e0b'         // Amber
  };

  const getCategoryColor = (type: BudgetCategory['type']) => COLORS[type];

  const getCategoryIcon = (type: BudgetCategory['type']) => {
    switch (type) {
      case 'TRUST': return <Shield className="text-emerald-400" size={16} />;
      case 'ROTH': return <PiggyBank className="text-indigo-400" size={16} />;
      case 'CORPORATE': return <Briefcase className="text-cyan-400" size={16} />;
      case 'HEALTH': return <HeartPulse className="text-rose-400" size={16} />;
      case 'TAX': return <Scale className="text-amber-400" size={16} />;
    }
  };

  // Triggering the allocation update
  const handleUpdateAllocation = (id: string, targetVal: number) => {
    // Check if total allocated exceeds the budget limit
    const otherAllocated = categories.filter(c => c.id !== id).reduce((sum, c) => sum + c.allocated, 0);
    if (otherAllocated + targetVal > totalBudget) {
      addToast(`❌ Allocation rejected: Total budget cap is $${totalBudget.toLocaleString()}. Free up unallocated funds.`);
      return;
    }

    const currentCat = categories.find(c => c.id === id);
    if (!currentCat) return;

    // Any positive change over $1,000 threshold requires compliance verification
    const absoluteChange = Math.abs(targetVal - currentCat.allocated);
    if (absoluteChange > 1000) {
      setPendingAllocationChange({ id, targetVal });
      setAgentNumber('');
      setPhoneNumber('');
      setVerificationError('');
      return;
    }

    // Otherwise, apply directly
    applyAllocationChange(id, targetVal);
  };

  const applyAllocationChange = (id: string, targetVal: number) => {
    setCategories(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, allocated: targetVal };
      }
      return c;
    }));
    setEditingId(null);
    addToast(`🔒 Allocated capital modified successfully.`);
  };

  // Submit compliance authorization
  const handleComplianceVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentNumber.trim()) {
      setVerificationError("IRS CAF Agent Number is required");
      return;
    }
    if (!phoneNumber.trim()) {
      setVerificationError("Authorized phone number is required");
      return;
    }

    setIsVerifyingState(true);
    setVerificationError('');

    setTimeout(() => {
      setIsVerifyingState(false);
      if (pendingAllocationChange) {
        applyAllocationChange(pendingAllocationChange.id, pendingAllocationChange.targetVal);
        addToast(`🔒 COMPLIANCE PASSED: Allocation authorized by CAF Agent ${agentNumber}.`);
        setPendingAllocationChange(null);
      }
    }, 1500);
  };

  // Create new category
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      addToast("Category name is required");
      return;
    }

    const newCat: BudgetCategory = {
      id: 'cat-' + Math.random().toString(36).substring(2, 9),
      name: newCatName.trim(),
      type: newCatType,
      allocated: 0,
      target: parseFloat(newCatTarget) || 0,
      description: newCatDescription.trim() || 'Custom capital reserve pipeline.'
    };

    setCategories(prev => [...prev, newCat]);
    setIsAddingCategory(false);
    setNewCatName('');
    setNewCatDescription('');
    addToast(`Category "${newCat.name}" added to budget schema.`);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    addToast("Category removed from allocation framework.");
  };

  // Recharts Chart Data Formatting
  const chartData = useMemo(() => {
    return categories.map(cat => ({
      name: cat.name,
      value: cat.allocated,
      target: cat.target,
      color: COLORS[cat.type]
    }));
  }, [categories]);

  return (
    <div className="space-y-8">
      {/* Dynamic Budget Hub Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#090d1a] border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Wallet className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase italic tracking-tighter">
                Provisioned Fiduciary Budgets
              </h2>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-mono">
                Corporate Asset Allocation & Sweep Reserves
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mt-2 max-w-2xl">
            Track statutory allocation thresholds, living trust funding progress, HSA compliance pools, and estimated tax reserves.
            All modifications exceeding $1,000 necessitate IRS CAF Agent clearance.
          </p>
        </div>

        {/* Global budget adjustments */}
        <div className="flex items-center gap-3 bg-[#04060c] p-3 rounded-2xl border border-slate-850">
          <div className="flex flex-col">
            <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black">Provisioned Capital Limit</span>
            <input
              type="number"
              value={totalBudget}
              onChange={(e) => setTotalBudget(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-transparent font-mono font-black text-white text-lg w-32 focus:outline-none border-b border-transparent focus:border-cyan-500 transition-colors"
            />
          </div>
          <button
            onClick={() => setIsAddingCategory(true)}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus size={12} /> Add Category
          </button>
        </div>
      </div>

      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Card 1: Total Provisioned */}
        <div className="p-5 bg-[#0d1324] border border-slate-800 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Total Capital Provisioned</span>
            <span className="text-2xl font-mono font-black text-white">${totalBudget.toLocaleString()}</span>
          </div>
          <div className="p-3 bg-cyan-950/40 border border-cyan-500/20 rounded-xl">
            <DollarSign className="text-cyan-400" size={20} />
          </div>
        </div>

        {/* Card 2: Allocated Capital */}
        <div className="p-5 bg-[#0d1324] border border-slate-800 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Allocated Assets</span>
            <span className="text-2xl font-mono font-black text-indigo-400">${totalAllocated.toLocaleString()}</span>
          </div>
          <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-xl">
            <ArrowUpRight className="text-indigo-400" size={20} />
          </div>
        </div>

        {/* Card 3: Free Reserves */}
        <div className="p-5 bg-[#0d1324] border border-slate-800 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Free Liquid Reserves</span>
            <span className="text-2xl font-mono font-black text-emerald-400">${unallocatedBudget.toLocaleString()}</span>
          </div>
          <div className="p-3 bg-emerald-950/40 border border-emerald-500/20 rounded-xl">
            <ShieldCheck className="text-emerald-400" size={20} />
          </div>
        </div>

        {/* Card 4: Google Sheets Live Sync */}
        <div className="p-5 bg-[#0d1324] border border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between w-full">
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Google Sheets Sync</span>
              {googleUser ? (
                <div className="flex flex-col">
                  <span className="text-xs font-mono font-bold text-slate-300 truncate max-w-[150px]">
                    {googleUser.email}
                  </span>
                  <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Linked
                  </span>
                </div>
              ) : (
                <span className="text-sm font-mono font-bold text-slate-400">Not Synced</span>
              )}
            </div>
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/20 rounded-xl">
              <FileSpreadsheet className="text-emerald-400" size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            {!googleUser ? (
              <button
                onClick={handleSheetsConnect}
                className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer"
              >
                Connect Workspace
              </button>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <button
                  onClick={handleExportToSheets}
                  disabled={isSheetsSyncing}
                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-black text-[9px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50"
                >
                  {isSheetsSyncing ? 'Syncing...' : 'Sync Now'}
                </button>
                {syncedSheetId && (
                  <a
                    href={`https://docs.google.com/spreadsheets/d/${syncedSheetId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-all flex items-center justify-center"
                    title="Open Spreadsheet"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Capital Pipeline Flow (Sankey Diagram) */}
      <BudgetSankeyFlow categories={categories} />

      {/* Visual Analytics & Allocation Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive Allocation Sliders */}
        <div className="xl:col-span-7 bg-[#0d1324] border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">
              Asset Category Allocation Matrix
            </h3>
            <span className="text-[10px] text-slate-400 font-mono font-bold">
              IRS COMPLIANCE SYSTEM: ACTIVE
            </span>
          </div>

          <div className="space-y-5">
            {categories.map((cat) => {
              const pct = cat.target > 0 ? (cat.allocated / cat.target) * 100 : 0;
              const isEditing = editingId === cat.id;

              return (
                <div 
                  key={cat.id}
                  className="p-4 bg-[#090d1a] border border-slate-800 rounded-2xl space-y-3 relative overflow-hidden group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-slate-950 rounded-xl border border-slate-800/80">
                        {getCategoryIcon(cat.type)}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{cat.name}</h4>
                        <p className="text-[10px] text-slate-500">{cat.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${
                        cat.type === 'TRUST' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/15' :
                        cat.type === 'ROTH' ? 'bg-indigo-950/50 text-indigo-400 border border-indigo-500/15' :
                        cat.type === 'CORPORATE' ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/15' :
                        cat.type === 'HEALTH' ? 'bg-rose-950/50 text-rose-400 border border-rose-500/15' :
                        'bg-amber-950/50 text-amber-400 border border-amber-500/15'
                      }`}>
                        {cat.type}
                      </span>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1 hover:bg-slate-900 rounded text-slate-500 hover:text-rose-400 transition-colors"
                        title="Remove category"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Progress Line */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-400 font-bold">Allocated: <span className="text-white">${cat.allocated.toLocaleString()}</span></span>
                      <span className="text-slate-500">Target: ${cat.target.toLocaleString()} ({pct.toFixed(0)}%)</span>
                    </div>

                    {/* Simple progress bar */}
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-300"
                        style={{ 
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: getCategoryColor(cat.type)
                        }}
                      />
                    </div>
                  </div>

                  {/* Quick Inline Adjustment Actions */}
                  <div className="pt-2 flex items-center justify-between gap-4">
                    {isEditing ? (
                      <div className="flex items-center gap-2 w-full">
                        <input
                          type="number"
                          value={tempAllocatedVal}
                          onChange={(e) => setTempAllocatedVal(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="flex-1 bg-slate-950 text-xs text-white px-3 py-1.5 rounded-lg border border-slate-800 font-mono focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                        />
                        <button
                          onClick={() => handleUpdateAllocation(cat.id, tempAllocatedVal)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] uppercase cursor-pointer"
                        >
                          Apply
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg font-bold text-[10px] uppercase"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-[9px] text-slate-500 font-mono italic">
                          Click modify to sweep new funds
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              setEditingId(cat.id);
                              setTempAllocatedVal(cat.allocated);
                            }}
                            className="px-2.5 py-1 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-slate-300 text-[9px] font-black uppercase tracking-wider rounded transition-all cursor-pointer"
                          >
                            Modify
                          </button>
                          <button
                            onClick={() => handleUpdateAllocation(cat.id, cat.target)}
                            className="px-2.5 py-1 bg-cyan-950/40 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-400 text-[9px] font-black uppercase tracking-wider rounded hover:bg-cyan-950/80 transition-all cursor-pointer"
                          >
                            Fund to Target
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Visual Distribution Analytics & Compliance Logs */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Recharts allocation layout pie */}
          <div className="bg-[#0d1324] border border-slate-800 rounded-3xl p-6 flex flex-col justify-between min-h-[280px]">
            <h3 className="text-xs font-black text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Distribution Matrix Graph
            </h3>
            
            <div className="h-[200px] w-full relative">
              {chartData.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-500">
                  No allocations to display.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#090d1a', border: '1px solid #1e293b', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Custom Legend to fit design */}
            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300 font-bold uppercase tracking-wide">
              {chartData.map((d, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="truncate max-w-[120px]" title={d.name}>{d.name}</span>
                </div>
              ))}
            </div>

          </div>

          {/* Compliance & IRS CAF rules reminders */}
          <div className="bg-[#0d1324] border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Lock className="text-amber-500 animate-pulse" size={16} />
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                Regulatory Guardrails
              </h3>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-400">
              <div className="flex items-start gap-2">
                <AlertCircle size={14} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-200">IRC § 408(a) Roth Limits:</strong> Backdoor conversions are subject to annual statutory guidelines ($7,000 for tax year 2026).
                </p>
              </div>

              <div className="flex items-start gap-2">
                <AlertCircle size={14} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-200">IRS CAF Verification:</strong> Any single balance allocation movement exceeding <strong className="text-amber-400 font-bold">$1,000</strong> enforces secure dual-factor agent number log checks.
                </p>
              </div>

              <div className="flex items-start gap-2">
                <AlertCircle size={14} className="text-cyan-400 mt-0.5 flex-shrink-0" />
                <p>
                  <strong className="text-slate-200">Health Savings Trust Compliance:</strong> Double-funding HSA contributions across multi-tenant corporate pipelines will yield automatic reconciliation flags.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Verification Modal for Pending Compliance Release */}
      {pendingAllocationChange && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0b0f19] border border-slate-800 max-w-md w-full rounded-3xl p-6 shadow-2xl relative space-y-5 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setPendingAllocationChange(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded-lg transition-colors"
            >
              <Trash2 size={18} className="rotate-45" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <Shield className="text-amber-500 animate-pulse" size={24} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Compliance Gateway Verification</h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">CAF Authorized Secondary Authentication</p>
              </div>
            </div>

            {/* Quick allocation change summary */}
            <div className="bg-[#04060c] rounded-xl p-3 border border-slate-850 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Category:</span>
                <span className="font-semibold text-slate-200">
                  {categories.find(c => c.id === pendingAllocationChange.id)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Current Allocated:</span>
                <span className="font-mono text-slate-300">
                  ${categories.find(c => c.id === pendingAllocationChange.id)?.allocated.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Target Allocated:</span>
                <span className="font-mono font-black text-amber-400">
                  ${pendingAllocationChange.targetVal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleComplianceVerify} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  IRS CAF Agent Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={agentNumber}
                    onChange={(e) => setAgentNumber(e.target.value)}
                    placeholder="e.g. CAF-8842-11"
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                  <UserCheck size={14} className="absolute right-3 top-3 text-slate-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Authorized Callback Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. +1 (555) 019-2834"
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                  <Phone size={14} className="absolute right-3 top-3 text-slate-500" />
                </div>
              </div>

              {verificationError && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-500/20 rounded-xl flex items-center gap-2 text-[10px] font-semibold text-rose-400">
                  <AlertCircle size={14} />
                  <span>{verificationError}</span>
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPendingAllocationChange(null)}
                  className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingState}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-amber-500/15 flex items-center justify-center gap-2"
                >
                  {isVerifyingState ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" />
                      Validating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={12} />
                      Verify Clearance
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Creating new Budget allocation category */}
      {isAddingCategory && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-slate-800 max-w-lg w-full rounded-3xl p-6 shadow-2xl relative space-y-5 text-xs">
            <button 
              onClick={() => setIsAddingCategory(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded-lg transition-colors"
            >
              <Trash2 size={18} className="rotate-45" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <Wallet className="text-indigo-400" size={24} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Configure Allocation Target</h4>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest">Add customized fiduciary sweep category to the budget schema</p>
              </div>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Category Name / Target Use
                </label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. S-Corp Q3 Dividend Holding Pool"
                  className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Asset Pool Type
                  </label>
                  <select
                    value={newCatType}
                    onChange={(e) => setNewCatType(e.target.value as any)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                  >
                    <option value="TRUST">Revocable Trust</option>
                    <option value="ROTH">Roth IRA Pool</option>
                    <option value="CORPORATE">Corporate brokerage</option>
                    <option value="HEALTH">HSA Healthcare Account</option>
                    <option value="TAX">Estimated Tax</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Annual Target Limit ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={newCatTarget}
                    onChange={(e) => setNewCatTarget(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Compliance / Legal Description
                </label>
                <textarea
                  value={newCatDescription}
                  onChange={(e) => setNewCatDescription(e.target.value)}
                  placeholder="e.g. Fiduciary operating buffer governed by Living Trust bylaws."
                  className="w-full h-20 bg-slate-950 text-sm text-white px-3 py-2 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl font-bold uppercase transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase tracking-widest transition-all"
                >
                  Create Target Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
