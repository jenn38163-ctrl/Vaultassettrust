import React, { useState, useRef, useMemo, useEffect } from 'react';
import { MemoryRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Database, 
  HandCoins, 
  ShieldCheck, 
  Wallet,
  Settings,
  Bell,
  Search,
  ChevronRight,
  Menu,
  X,
  Lock,
  List,
  Coins,
  FileSearch,
  Activity,
  Briefcase,
  BookOpen,
  Server,
  FileCode,
  Layers,
  CreditCard,
  Building,
  ShieldAlert,
  Zap,
  Shield
} from 'lucide-react';
import Dashboard from './Dashboard';
import { VaultManager } from './VaultManager';
import LoanFacility from './LoanFacility';
import PayoutManagement from './PayoutManagement';
import PoolManagement from './PoolManagement';
import AdminConsole from './AdminConsole';
import DebtLedger from './DebtLedger';
import AssetTokens from './AssetTokens';
import NoteDetail from './NoteDetail';
import AuditTrail from './AuditTrail';
import TransactionRegistry from './TransactionRegistry';
import Infrastructure from './Infrastructure';
import LegalDrafting from './LegalDrafting';
import RevocationAndAudit from './RevocationAndAudit';
import PaymentDashboard from './PaymentDashboard';
import { ShieldWallWebhookPanel } from './ShieldWallWebhookPanel';
import { UserState } from '../types';
import { CAF_AGENT_ID } from './mockData';
import CreditProducts from './CreditProducts';
import TrustManagement from './TrustManagement';
import RunbookExecutor from './RunbookExecutor';
import { VaultIndexProvider, useVaultIndex } from '../contexts/VaultIndexContext';
import { searchVaultIndex, VAULT_CATEGORY_META, VaultAssetCategory } from '../utils/vaultSearchIndex';

const CenturionAppContent: React.FC<{
  user: UserState;
  setUser: React.Dispatch<React.SetStateAction<UserState>>;
}> = ({ user, setUser }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { searchIndex } = useVaultIndex();

  const [headerQuery, setHeaderQuery] = useState('');
  const [headerCategory, setHeaderCategory] = useState<VaultAssetCategory>('ALL');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [activeHitIndex, setActiveHitIndex] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const headerSearchResults = useMemo(() => {
    return searchVaultIndex(searchIndex, {
      query: headerQuery,
      category: headerCategory,
      sortBy: 'relevance',
      limit: 10,
    });
  }, [searchIndex, headerQuery, headerCategory]);

  // Global Cmd/Ctrl+K shortcut & click-outside dismiss
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsLookupOpen(true);
      } else if (e.key === 'Escape' && isLookupOpen) {
        setIsLookupOpen(false);
        searchInputRef.current?.blur();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsLookupOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLookupOpen]);

  useEffect(() => {
    setActiveHitIndex(0);
  }, [headerQuery, headerCategory]);

  // Close mobile sidebar automatically on navigation
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsLookupOpen(false);
  }, [location.pathname]);

  // Touch gesture state for swipe-to-close (left swipe gesture on the menu)
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [touchEndY, setTouchEndY] = useState<number | null>(null);

  const minSwipeDistance = 45; // Minimum horizontal swipe delta in pixels

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchEndY(null);
    setTouchStart(e.targetTouches[0].clientX);
    setTouchStartY(e.targetTouches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
    setTouchEndY(e.targetTouches[0].clientY);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || !touchStartY || !touchEndY) return;
    const distanceX = touchStart - touchEnd;
    const distanceY = Math.abs(touchStartY - touchEndY);
    
    // We want swipe to the LEFT (distanceX > 0) to close the left sidebar
    const isLeftSwipe = distanceX > minSwipeDistance;
    
    // Verify swipe is mostly horizontal to avoid conflicts with vertical scrolling
    if (isLeftSwipe && distanceX > distanceY) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-x-hidden">
      {/* Mobile Sidebar Backdrop with Blur overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} 
          md:translate-x-0 fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transition-transform duration-300 ease-in-out border-r border-slate-800
        `}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="p-6 h-full flex flex-col relative">
          {/* Subtle Pull/Swipe closing visual handle for mobile/tablet */}
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center md:hidden pointer-events-none opacity-40 select-none">
            <div className="w-1.5 h-16 bg-slate-700 rounded-full mb-1"></div>
            <span className="text-[7px] text-slate-500 font-black uppercase tracking-widest [writing-mode:vertical-lr] scale-90">Swipe to Close</span>
          </div>

          <div className="flex items-center gap-3 mb-10 group cursor-pointer">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-500/20 group-hover:rotate-6 transition-transform italic">J</div>
            <div>
              <h1 className="font-black text-lg leading-tight uppercase tracking-tighter italic">JMG REMIC</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trust & Vault</p>
            </div>
          </div>

          <nav className="space-y-1 flex-1 overflow-y-auto no-scrollbar">
            <SidebarLink to="/" icon={<LayoutDashboard size={18} />} label="Overview" />
            
            <div className="pt-6 pb-2">
              <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Lock size={12} className="text-amber-500/50" /> Secured Depot
              </p>
              <SidebarLink to="/depot/ledger" icon={<List size={18} />} label="Debt Ledger" />
              <SidebarLink to="/depot/tokens" icon={<Coins size={18} />} label="Asset Tokens" />
              <SidebarLink to="/pools" icon={<Layers size={18} />} label="Pool Manager" />
            </div>

            <div className="pt-6 pb-2">
              <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Operations</p>
              <SidebarLink to="/payments" icon={<Zap size={18} />} label="Payment Ops" />
              <SidebarLink to="/vault" icon={<Database size={18} />} label="Vault Assets" />
              <SidebarLink to="/loans" icon={<HandCoins size={18} />} label="Facility Draw" />
              <SidebarLink to="/trust" icon={<Building size={18} />} label="Trust Accounts" />
              <SidebarLink to="/payouts" icon={<Briefcase size={18} />} label="Payout Engine" />
              <SidebarLink to="/revocation" icon={<ShieldAlert size={18} />} label="Revocation & Audit" />
              <SidebarLink to="/products" icon={<CreditCard size={18} />} label="Credit Products" />
            </div>

            <div className="pt-6 pb-2">
              <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Core System</p>
              <SidebarLink to="/infrastructure" icon={<Server size={18} />} label="Infrastructure" />
              <SidebarLink to="/shieldwall" icon={<Shield size={18} />} label="ShieldWall Webhook" />
              <SidebarLink to="/drafting" icon={<BookOpen size={18} />} label="Legal Drafting" />
              <SidebarLink to="/audit" icon={<FileSearch size={18} />} label="Audit Trail" />
              <SidebarLink to="/runbook" icon={<FileCode size={18} />} label="Runbook" />
            </div>

            <div className="pt-6 mt-4 border-t border-slate-800">
              <SidebarLink to="/admin" icon={<ShieldCheck size={18} />} label="Admin Controls" />
            </div>
          </nav>

          <div className="pt-6 border-t border-slate-800 mt-auto">
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
              <div className="w-10 h-10 rounded-xl bg-slate-600 flex items-center justify-center overflow-hidden border border-slate-700 shadow-inner">
                <img src="https://ui-avatars.com/api/?name=Jennifer+Garcia&background=6366f1&color=fff" alt="profile" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-[10px] font-black text-white uppercase tracking-widest truncate">JENNIFER GARCIA</p>
                <p className="text-[10px] text-slate-500 font-mono truncate">ID: {user.cafAgentId}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button 
              className="md:hidden p-2 text-slate-600 cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div ref={searchContainerRef} className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
              <input
                ref={searchInputRef}
                type="text"
                value={headerQuery}
                onFocus={() => setIsLookupOpen(true)}
                onChange={(e) => {
                  setHeaderQuery(e.target.value);
                  setIsLookupOpen(true);
                }}
                onKeyDown={(e) => {
                  const hits = headerSearchResults.hits;
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setIsLookupOpen(true);
                    setActiveHitIndex((prev) => (hits.length > 0 ? (prev + 1) % hits.length : 0));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveHitIndex((prev) => (hits.length > 0 ? (prev - 1 + hits.length) % hits.length : 0));
                  } else if (e.key === 'Enter' && isLookupOpen && hits[activeHitIndex]) {
                    e.preventDefault();
                    navigate(hits[activeHitIndex].item.route);
                    setIsLookupOpen(false);
                  } else if (e.key === 'Escape') {
                    setIsLookupOpen(false);
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder="Search vault assets, IDs, CUSIP, GIAI, or hashes..."
                aria-label="Global CenturionApp vault search"
                className="pl-10 pr-16 py-2.5 bg-slate-100/70 border border-slate-200 rounded-xl text-sm w-80 lg:w-96 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all outline-none font-semibold text-slate-900 placeholder:text-slate-400"
              />
              {headerQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setHeaderQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={14} />
                </button>
              ) : (
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-slate-400 pointer-events-none">
                  ⌘K
                </kbd>
              )}

              {isLookupOpen && (
                <div className="absolute left-0 mt-2 w-[34rem] max-w-[90vw] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Vault Quick Lookup
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {headerSearchResults.hits.length} of {headerSearchResults.totalIndexedCount} indexed · {headerSearchResults.durationMs} ms
                    </span>
                  </div>

                  <div className="px-3 py-2 border-b border-slate-100 flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(['ALL', 'DEBT_NOTES', 'COLLATERAL_LOANS', 'CARDS_RESERVES', 'TRUST_HOLDINGS', 'PHYSICAL_VAULT', 'TOKENS_POSITIONS', 'AUDIT_LEDGER'] as VaultAssetCategory[]).map((cat) => {
                      const count = headerSearchResults.categoryCounts[cat] ?? 0;
                      if (cat !== 'ALL' && count === 0 && headerCategory !== cat) return null;
                      const selected = headerCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setHeaderCategory(cat)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            selected
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {VAULT_CATEGORY_META[cat].shortLabel} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {headerSearchResults.hits.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-500">
                        No vault entries match "{headerQuery}".
                      </div>
                    ) : (
                      headerSearchResults.hits.map(({ item }, idx) => {
                        const isFocused = idx === activeHitIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveHitIndex(idx)}
                            onClick={() => {
                              navigate(item.route);
                              setIsLookupOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                              isFocused ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {item.categoryLabel} · <span className="font-mono">{item.identifier}</span>
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-mono font-bold text-slate-900 tabular-nums">{item.displayValue}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">{item.status}</p>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
              <Activity size={14} className="text-emerald-500" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">MONAD MAINNET LIVE</span>
            </div>
            <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-10 w-px bg-slate-200"></div>
            <button className={`
              flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all
              ${user.walletConnected ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm' : 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'}
            `}>
              <Wallet size={16} />
              {user.walletConnected ? '0xf785...5549' : 'Connect Wallet'}
            </button>
          </div>
        </header>

        <div className="p-4 md:p-8 overflow-y-auto custom-scrollbar">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/depot/ledger" element={<DebtLedger />} />
            <Route path="/depot/tokens" element={<AssetTokens />} />
            <Route path="/depot/note/:id" element={<NoteDetail />} />
            <Route path="/pools" element={<PoolManagement />} />
            <Route path="/payments" element={<PaymentDashboard />} />
            <Route path="/vault" element={<VaultManager />} />
            <Route path="/loans" element={<LoanFacility />} />
            <Route path="/trust" element={<TrustManagement />} />
            <Route path="/payouts" element={<PayoutManagement />} />
            <Route path="/revocation" element={<RevocationAndAudit />} />
            <Route path="/products" element={<CreditProducts />} />
            <Route path="/registry" element={<TransactionRegistry />} />
            <Route path="/infrastructure" element={<Infrastructure />} />
            <Route path="/shieldwall" element={<ShieldWallWebhookPanel />} />
            <Route path="/drafting" element={<LegalDrafting />} />
            <Route path="/audit" element={<AuditTrail />} />
            <Route path="/runbook" element={<RunbookExecutor />} />
            <Route path="/admin" element={<AdminConsole />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

const CenturionApp: React.FC = () => {
  const [user, setUser] = useState<UserState>({
    role: 'Admin',
    isVerified: true,
    walletConnected: true,
    walletAddress: '0xf785...5549',
    entityName: 'JENNIFER MARIE GARCIA REMIC INC',
    cafAgentId: CAF_AGENT_ID
  });

  return (
    <MemoryRouter>
      <VaultIndexProvider>
        <CenturionAppContent user={user} setUser={setUser} />
      </VaultIndexProvider>
    </MemoryRouter>
  );
};

const SidebarLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link 
      to={to} 
      className={`
        flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
        ${isActive ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-500/20 translate-x-1' : 'text-slate-400 hover:text-white hover:bg-white/5'}
      `}
    >
      <div className={`${isActive ? 'scale-110' : ''} transition-transform`}>{icon}</div>
      <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
      {isActive && <ChevronRight className="ml-auto opacity-50" size={14} />}
    </Link>
  );
};

export default CenturionApp;
