
import React, { useState, useMemo, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import * as motion from 'motion/react-client';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Banknote, 
  Briefcase, 
  Activity,
  ShieldCheck,
  Zap,
  History,
  Lock,
  Wallet,
  Globe,
  Layers,
  CreditCard
} from 'lucide-react';
import { liveAssets, liveCircleBalances, SECURE_CONFIG } from '../liveData';
import { backendCore } from '../services/backendCore';
import WhitelistApprovalHub from './WhitelistApprovalHub';
import VaultSearchIndex from './VaultSearchIndex';

type Timeframe = 'Monthly' | 'Quarterly' | 'Yearly';

const Dashboard: React.FC = () => {
  const [timeframe, setTimeframe] = useState<Timeframe>('Monthly');
  const [systemState, setSystemState] = useState(backendCore.getState());

  useEffect(() => {
    setSystemState(backendCore.getState());
  }, []);

  const totalAssets = liveAssets.reduce((acc, curr) => acc + curr.value, 0);
  
  const performanceData = [
    { name: 'Jan', aum: 12.5, yield: 7.2 },
    { name: 'Feb', aum: 14.2, yield: 7.8 },
    { name: 'Mar', aum: 15.8, yield: 8.1 },
    { name: 'Apr', aum: 16.1, yield: 8.0 },
    { name: 'May', aum: 17.5, yield: 8.4 },
    { name: 'Jun', aum: 19.5, yield: 8.6 },
  ];

  const historicalAumData = useMemo(() => [
    { date: 'Feb 25', aum: 3.1, q: 'Q1', y: '2025' },
    { date: 'Mar 25', aum: 45.2, q: 'Q1', y: '2025' },
    { date: 'Apr 25', aum: 120.5, q: 'Q2', y: '2025' },
    { date: 'May 25', aum: 340.0, q: 'Q2', y: '2025' },
    { date: 'Jun 25', aum: 653.9, q: 'Q2', y: '2025' },
  ], []);

  const filteredData = useMemo(() => {
    if (timeframe === 'Monthly') return historicalAumData.map(d => ({ label: d.date, aum: d.aum }));
    if (timeframe === 'Quarterly') {
      const quarters: Record<string, number> = {};
      historicalAumData.forEach(d => {
        quarters[d.q] = d.aum; 
      });
      return Object.entries(quarters).map(([q, aum]) => ({ label: q, aum }));
    }
    return [{ label: '2025 Total', aum: 3.8 }];
  }, [timeframe, historicalAumData]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Forensic Overview</h2>
          <p className="text-slate-500 text-xs font-bold leading-none mt-1">Authoritative ledger for JENNIFER-MARIE GARCIA REMIC / SOVEREIGN TRUST OPERATING SYSTEM</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest rounded border border-slate-200">EIN: 33-1452373</span>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-widest rounded border border-slate-200">Form 1066 Filed</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] font-black bg-rose-50 text-rose-700 px-4 py-2 rounded-full border border-rose-100 shadow-sm uppercase tracking-widest">
            <Lock size={14} /> Kill-Switch: ARMED
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-100 shadow-sm uppercase tracking-widest">
            <ShieldCheck size={14} /> Network Synced
          </div>
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Consolidated NAV" 
          value="$653.9M" 
          change="+20,500%" 
          trend="up" 
          subtitle="Equity FMV @ $206.00"
          icon={<Briefcase className="text-blue-500" />} 
        />
        <StatCard 
          title="Fiduciary Wallets" 
          value={systemState.tokenHolders.length.toString()} 
          change="Verified" 
          trend="up" 
          subtitle="Lillian, Gabriella & Seian"
          icon={<Wallet className="text-amber-500" />} 
        />
        <StatCard 
          title="Active Notes" 
          value={systemState.debtInstruments.length.toString()} 
          change="Stable" 
          trend="up" 
          subtitle="Canonical Debt Ledger"
          icon={<Banknote className="text-emerald-500" />} 
        />
        <StatCard 
          title="Current Yield" 
          value="8.25%" 
          change="Fixed" 
          trend="up" 
          subtitle="Portfolio Weighted Avg"
          icon={<Zap className="text-indigo-500" />} 
        />
      </div>

      {/* Cross-Category Vault Searchable Index */}
      <VaultSearchIndex />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Cards with Pocket Badges */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#0f172a] text-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-800 relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-black uppercase italic tracking-tighter text-xl">Active Card Nodes</h3>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-[9px] font-black rounded-full uppercase tracking-widest border border-emerald-500/30">Live</span>
              </div>

              <div className="space-y-6">
                {systemState.payoutCards.map(card => (
                  <div key={card.id} className="p-6 bg-white/5 border border-white/10 rounded-3xl group/card relative overflow-hidden">
                    <div className="flex justify-between items-start mb-6">
                      <CreditCard className="text-indigo-400" size={32} />
                      <div className="flex flex-col items-end">
                         <div className="flex items-center gap-1 px-2 py-1 bg-indigo-500/20 text-indigo-400 text-[8px] font-black rounded-lg border border-indigo-500/30 uppercase">
                            <Layers size={10} /> {card.pockets.length} Pockets
                         </div>
                         <p className="text-[10px] font-black text-slate-500 mt-2 uppercase tracking-widest">Ending In {card.lastFour}</p>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-end">
                       <div>
                          <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Aggregated Ledger Sum</p>
                          <p className="text-2xl font-black text-white tracking-tighter font-mono italic">${card.balance.toLocaleString()}</p>
                       </div>
                       <div className="flex items-center gap-1 text-[8px] font-black text-emerald-400 uppercase tracking-widest">
                          <Activity size={10} /> Active
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Security Intelligence</h4>
             <div className="space-y-4">
                <RailItem index={0} label="Exclusion Protocol" status="REVOKED: S. YOUNGBLOOD" active />
                <RailItem index={1} label="Z-Medallion" status="RSA-4096 SIGNED" active />
                <RailItem index={2} label="Fiduciary Heartbeat" status="90-DAY STANDBY" active />
                <RailItem index={3} label="Monad RPC" status="Active" active />
                <RailItem index={4} label="Visa VTS JWE/JWS" status="RSA-OAEP-256 Active" active />
                <RailItem index={5} label="Evervault Enclave" status="Secure" active />
             </div>
          </div>
          <WhitelistApprovalHub />
        </div>

        {/* Growth Curve */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="font-black text-slate-900 text-xl tracking-tight uppercase italic">Portfolio Scaling</h3>
              <p className="text-sm text-slate-400 font-medium italic">Consolidated trust assets expansion</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl">
              {['Monthly', 'Quarterly'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t as Timeframe)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    timeframe === t ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData}>
                <defs>
                  <linearGradient id="colorAum" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} tickFormatter={v => `$${v}M`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 900, color: '#94a3b8', fontSize: '9px', textTransform: 'uppercase', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="aum" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorAum)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ 
  title: string; 
  value: string; 
  change: string; 
  trend: 'up' | 'down'; 
  subtitle: string;
  icon: React.ReactNode;
}> = ({ title, value, change, trend, subtitle, icon }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-500/20 transition-all group">
    <div className="flex items-center justify-between mb-4">
      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors shadow-inner">
        {icon}
      </div>
      <div className={`flex items-center gap-1 text-[10px] font-black uppercase ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
        {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {change}
      </div>
    </div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
    <p className="text-2xl font-black text-slate-900 italic tracking-tighter mb-1">{value}</p>
    <p className="text-[10px] text-slate-400 font-bold italic">{subtitle}</p>
  </div>
);

const RailItem: React.FC<{ label: string; status: string; active?: boolean; index: number }> = ({ label, status, active, index }) => (
  <motion.div 
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}
    whileHover={{ scale: 1.02 }}
    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-white transition-all"
  >
    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
    <span className={`text-[9px] font-black uppercase tracking-widest ${active ? 'text-emerald-600' : 'text-slate-400'}`}>{status}</span>
  </motion.div>
);

export default Dashboard;
