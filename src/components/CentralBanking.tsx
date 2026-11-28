import React, { useState, useEffect } from 'react';
import { Building2, Landmark, RefreshCw, Activity, ShieldCheck, DollarSign, Database, TrendingUp, Cpu, Server, Lock, Fingerprint, History, Share2, Key } from 'lucide-react';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const FORECAST_DATA = [
    { day: 'Day 0', runway: 100, yield: 0 },
    { day: 'Day 30', runway: 98, yield: 4.3 },
    { day: 'Day 90', runway: 92, yield: 13.5 },
    { day: 'Day 180', runway: 85, yield: 28.1 },
    { day: 'Day 365', runway: 74, yield: 58.4 },
];

const COLLATERAL_ASSETS = [
    { id: 'AU-001', type: 'Physical Gold Eagle Coins (100oz)', weight: '100 oz', purity: '99.99%', serial: 'urn:epc:id:giai:0860000.AU001', spot: 245000, status: 'AUDITED' },
    { id: 'AG-048', type: '100 oz Silver Bar (BU)', weight: '100 oz', purity: '99.90%', serial: 'urn:epc:id:giai:0860000.AG048', spot: 3150, status: 'AUDITED' },
    { id: 'ASST-003', type: '500 oz Silver COMEX Bar', weight: '500 oz', purity: '99.90%', serial: 'urn:epc:id:giai:0860000.ASST-003SLV-CMX-994', spot: 15750, status: 'AUDITED' },
    { id: 'AG-MIX-01', type: 'Various Silver Bars/Coins (Target)', weight: '1900 oz', purity: '99.90%', serial: 'NRS.164.VAULT.001', spot: 59850, status: 'NRS_COMPLIANT' },
    { id: 'NUMIS-01', type: 'Historic Numismatic Collection', weight: 'N/A', purity: 'Various', serial: 'NRS.164.VAULT.002', spot: 125000, status: 'APPRAISED' }
];

export default function CentralBanking() {
    const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CBDC_ISSUANCE' | 'RESERVE_MANAGEMENT' | 'MONETARY_POLICY'>('OVERVIEW');
    const [isIssuing, setIsIssuing] = useState(false);
    const [baseRate, setBaseRate] = useState(5.25);
    const [isBroadcasting, setIsBroadcasting] = useState(false);
    
    // US Treasury Data API States
    const [treasuryRates, setTreasuryRates] = useState<any[]>([]);
    const [isLoadingRates, setIsLoadingRates] = useState(false);

    useEffect(() => {
        if (activeTab === 'MONETARY_POLICY') {
            setIsLoadingRates(true);
            // Using US Treasury Fiscal Data API for real-time benchmark context
            fetch('https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=4')
                .then(res => res.json())
                .then(data => {
                    setTreasuryRates(data.data || []);
                    setIsLoadingRates(false);
                })
                .catch(err => {
                    console.error("Failed to fetch Treasury rates:", err);
                    setIsLoadingRates(false);
                });
        }
    }, [activeTab]);
    
    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                        <Landmark className="w-8 h-8 text-emerald-400" />
                        Central Banking Infrastructure
                    </h1>
                    <p className="text-sm text-slate-400 mt-2 font-mono uppercase">
                        Sovereign Monetary Policy & Reserve Management Node
                    </p>
                </div>
                <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 p-3 rounded-lg">
                    <div className="text-right">
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Core Status</div>
                        <div className="text-xs text-emerald-400 font-mono font-bold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            ONLINE
                        </div>
                    </div>
                    <div className="w-px h-8 bg-slate-800" />
                    <div className="text-right">
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Base Rate</div>
                        <div className="text-xs text-white font-mono font-bold">5.25%</div>
                    </div>
                </div>
            </div>

            <div className="flex gap-2 border-b border-slate-800 pb-2">
                {(['OVERVIEW', 'CBDC_ISSUANCE', 'RESERVE_MANAGEMENT', 'MONETARY_POLICY'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors rounded ${
                            activeTab === tab ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'text-slate-500 hover:text-slate-300'
                        }`}
                    >
                        {tab.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {activeTab === 'OVERVIEW' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Database className="w-4 h-4 text-emerald-400" /> Total Reserves
                        </h3>
                        <div className="text-2xl font-black text-white font-mono">$4,852,109,000.00</div>
                        <div className="text-xs text-emerald-500 mt-2 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +$12M (24h)
                        </div>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-emerald-400" /> M1 Money Supply
                        </h3>
                        <div className="text-2xl font-black text-white font-mono">$1,204,550,000.00</div>
                        <div className="text-xs text-slate-400 mt-2 font-mono">Issued via Sovereign Ledger</div>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Server className="w-4 h-4 text-emerald-400" /> Active Nodes
                        </h3>
                        <div className="text-2xl font-black text-white font-mono">14 / 14</div>
                        <div className="text-xs text-emerald-500 mt-2 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Consensus Verified
                        </div>
                    </div>
                    
                    <div className="md:col-span-3 bg-slate-900 border border-slate-800 p-6 rounded-xl">
                        <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4">
                            Recent Network Settlements
                        </h3>
                        <div className="space-y-4">
                            {[
                                { id: 'SET-9921', from: 'Treasury Node A', to: 'Commercial Bank X', amount: 45000000, status: 'CLEARED' },
                                { id: 'SET-9922', from: 'Commercial Bank Y', to: 'Reserve Pool', amount: 12000000, status: 'CLEARED' },
                                { id: 'SET-9923', from: 'Central Issuer', to: 'Treasury Node B', amount: 85000000, status: 'PENDING' },
                            ].map(tx => (
                                <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800/50">
                                    <div className="flex items-center gap-4">
                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                                            <Building2 className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-white uppercase tracking-wider">{tx.from} <span className="text-slate-500 mx-2">→</span> {tx.to}</div>
                                            <div className="text-[10px] text-slate-500 font-mono mt-1">TXN: {tx.id}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-mono font-bold text-white">${tx.amount.toLocaleString()}.00</div>
                                        <div className={`text-[10px] font-black uppercase tracking-widest mt-1 ${tx.status === 'CLEARED' ? 'text-emerald-500' : 'text-amber-500'}`}>
                                            {tx.status}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'CBDC_ISSUANCE' && (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4 flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-emerald-400" /> Digital Currency Minting Console
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Target Ledger</label>
                                <select className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg p-3 font-mono">
                                    <option>Main Sovereign Ledger (M1)</option>
                                    <option>Interbank Settlement Pool</option>
                                    <option>Treasury General Account</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Issuance Amount (USD)</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                                    <input 
                                        type="text" 
                                        defaultValue="100,000,000"
                                        className="w-full bg-slate-950 border border-slate-800 text-white text-lg rounded-lg p-3 pl-10 font-mono"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Authorization Key</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                                    <input 
                                        type="password" 
                                        placeholder="••••••••••••••••"
                                        className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-lg p-3 pl-10 font-mono"
                                    />
                                </div>
                            </div>
                            
                            <button 
                                onClick={() => {
                                    setIsIssuing(true);
                                    setTimeout(() => setIsIssuing(false), 2000);
                                }}
                                disabled={isIssuing}
                                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest text-xs rounded-lg transition-colors flex items-center justify-center gap-2"
                            >
                                {isIssuing ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Authorize Minting'}
                            </button>
                        </div>
                        
                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-800 pb-2">Issuance Log</h4>
                            <div className="space-y-3 font-mono text-[10px] text-slate-400">
                                <p className="text-emerald-500">[10:04:12] SUCCESS: Minted $50,000,000.00 to Interbank Pool</p>
                                <p className="text-emerald-500">[09:12:45] SUCCESS: Minted $12,500,000.00 to Commercial Bank X</p>
                                <p className="text-slate-500">[08:00:00] SYSTEM: Daily ledger reconciliation complete.</p>
                                <p className="text-emerald-500">[Yesterday] SUCCESS: Minted $500,000,000.00 to Main Sovereign Ledger</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'RESERVE_MANAGEMENT' && (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
                        <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                            <Database className="w-5 h-5 text-emerald-400" /> Reserve Management Node
                        </h3>
                        <button 
                            onClick={() => {
                                setIsBroadcasting(true);
                                setTimeout(() => setIsBroadcasting(false), 2500);
                            }}
                            disabled={isBroadcasting}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-mono text-[10px] font-bold uppercase tracking-widest rounded transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            {isBroadcasting ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Share2 className="w-3 h-3" />}
                            {isBroadcasting ? 'Broadcasting Proof...' : 'Broadcast PoR Oracle'}
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Collateral Ledger Tracking</h4>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                            <th className="p-3 pl-0">Asset Type</th>
                                            <th className="p-3">Weight</th>
                                            <th className="p-3">Purity</th>
                                            <th className="p-3">Serial (GS1/GANP)</th>
                                            <th className="p-3 text-right">Spot Valuation</th>
                                            <th className="p-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-mono text-slate-300">
                                        {COLLATERAL_ASSETS.map(asset => (
                                            <tr key={asset.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                                                <td className="p-3 pl-0">
                                                    <div className="font-bold text-slate-200 text-xs">{asset.type}</div>
                                                    <div className="text-[10px] text-slate-500 mt-1">{asset.id}</div>
                                                </td>
                                                <td className="p-3">{asset.weight}</td>
                                                <td className="p-3 text-emerald-500">{asset.purity}</td>
                                                <td className="p-3 text-[10px] truncate max-w-[200px]">{asset.serial}</td>
                                                <td className="p-3 text-right font-bold">${asset.spot.toLocaleString()}</td>
                                                <td className="p-3 text-right">
                                                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                                                        asset.status === 'AUDITED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 
                                                        'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
                                                    }`}>
                                                        {asset.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-800 pb-2">Digital Twin & NRS Compliance Status</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm font-mono">
                                <div>
                                    <div className="text-slate-400 text-xs mb-1">Target Silver Inventory</div>
                                    <div className="text-xl font-bold text-white">2,500 <span className="text-sm text-slate-500">oz</span></div>
                                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
                                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '100%' }}></div>
                                    </div>
                                    <div className="text-[10px] text-emerald-500 mt-1 uppercase tracking-widest">Target Reached</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs mb-1">Regulatory Framework</div>
                                    <div className="text-emerald-400 font-bold flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4" /> NV Rev Stat § 164.010+
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-2 leading-relaxed font-sans">
                                        Fiduciary network constraints enforced. Physical reserves legally decoupled via corporate vaultings, perfectly mirroring the on-chain digital twin issuance.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-slate-800 pb-4">
                                Liquidity Buffers & Settlement Clearing
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Physical to Digital Ratio</div>
                                    <div className="text-lg font-mono font-bold text-white">1 : 1.05</div>
                                    <div className="text-[10px] text-emerald-500 mt-1 uppercase tracking-widest">Overcollateralized</div>
                                </div>
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Visa Direct Push Buffer</div>
                                    <div className="text-lg font-mono font-bold text-white">$1,500,000</div>
                                    <div className="text-[10px] text-blue-400 mt-1 uppercase tracking-widest">Available Cash Equiv.</div>
                                </div>
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Tokenized Treasury Vault</div>
                                    <div className="text-lg font-mono font-bold text-white">2.54M USDC</div>
                                    <div className="text-[10px] text-emerald-500 mt-1 uppercase tracking-widest">Yield Generating</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'MONETARY_POLICY' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4 flex items-center gap-2">
                                <Activity className="w-5 h-5 text-emerald-400" /> Rate Adjustment Panel
                            </h3>
                            
                            <div className="space-y-8">
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Target Rate</label>
                                        <div className="text-2xl font-black text-white font-mono">{baseRate.toFixed(2)}%</div>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="10" 
                                        step="0.05"
                                        value={baseRate}
                                        onChange={(e) => setBaseRate(parseFloat(e.target.value))}
                                        className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-2">
                                        <span>0.00%</span>
                                        <span>Current: 5.25%</span>
                                        <span>10.00%</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button className="py-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 text-slate-300 font-bold uppercase tracking-widest text-[10px] rounded transition-all flex items-center justify-center gap-2">
                                        <Fingerprint className="w-4 h-4 text-emerald-500" /> Sign via mTLS
                                    </button>
                                    <button className="py-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 text-slate-300 font-bold uppercase tracking-widest text-[10px] rounded transition-all flex items-center justify-center gap-2">
                                        <Key className="w-4 h-4 text-emerald-500" /> Sign via GPG
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4 flex items-center gap-2">
                                <History className="w-5 h-5 text-emerald-400" /> Simulation Sandbox (Forecast)
                            </h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={FORECAST_DATA}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                        <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickMargin={10} />
                                        <YAxis stroke="#64748b" fontSize={10} tickFormatter={(val) => `${val}%`} />
                                        <RechartsTooltip 
                                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace' }}
                                            itemStyle={{ color: '#10b981' }}
                                        />
                                        <Line type="monotone" dataKey="runway" name="Capital Runway (%)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#0f172a' }} />
                                        <Line type="monotone" dataKey="yield" name="Projected Yield (%)" stroke="#10b981" strokeWidth={2} dot={{ r: 4, fill: '#0f172a' }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-slate-800 pb-4">
                                Algorithmic Adjustments & Triggers
                            </h3>
                            <div className="space-y-3">
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                                    <div>
                                        <div className="text-sm font-bold text-white">Velocity-Based Supply Contraction</div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">If velocity drops &lt; 0.8, contract M1 by 2%</div>
                                    </div>
                                    <div className="relative inline-flex h-5 w-9 items-center rounded-full bg-emerald-500">
                                        <span className="inline-block h-3 w-3 translate-x-5 transform rounded-full bg-white" />
                                    </div>
                                </div>
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex justify-between items-center">
                                    <div>
                                        <div className="text-sm font-bold text-white">Yield Target Auto-Balancer</div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Increase Base Rate if yield deviates &gt; 100bps</div>
                                    </div>
                                    <div className="relative inline-flex h-5 w-9 items-center rounded-full bg-emerald-500">
                                        <span className="inline-block h-3 w-3 translate-x-5 transform rounded-full bg-white" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl h-fit">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4">
                                Distribution Allocations
                            </h3>
                            <p className="text-[10px] text-slate-400 mb-6 font-mono leading-relaxed">
                                Automated scheduling for fixed trust expenditures and beneficiary distributions based on liquidity targets.
                            </p>
                            
                            <div className="space-y-4">
                                {[
                                    { name: 'Corporate Legal Fees', amount: 1000, type: 'Retainer' },
                                    { name: 'Primary Beneficiary (Self)', amount: 25000, type: 'Living Expense' },
                                    { name: 'Gabriella', amount: 8000, type: 'Preferred Shareholder' },
                                    { name: 'Lillian', amount: 8000, type: 'Preferred Shareholder' },
                                ].map((dist, idx) => (
                                    <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col gap-2">
                                        <div className="flex justify-between items-start">
                                            <div className="text-sm font-bold text-white">{dist.name}</div>
                                            <div className="text-sm font-mono font-bold text-emerald-400">${dist.amount.toLocaleString()}/mo</div>
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{dist.type}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl h-fit">
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 border-b border-slate-800 pb-4 flex items-center gap-2">
                                <Landmark className="w-5 h-5 text-emerald-400" /> U.S. Treasury Benchmark Rates
                            </h3>
                            <p className="text-[10px] text-slate-400 mb-6 font-mono leading-relaxed">
                                Live macro-economic indicators sourced directly from the U.S. Fiscal Data API to calibrate internal lending velocity.
                            </p>
                            {isLoadingRates ? (
                                <div className="flex items-center justify-center p-8">
                                    <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {treasuryRates.map((rate, idx) => (
                                        <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex flex-col gap-2">
                                            <div className="flex justify-between items-start">
                                                <div className="text-xs font-bold text-slate-300 max-w-[70%] leading-tight">{rate.security_type_desc}</div>
                                                <div className="text-sm font-mono font-black text-emerald-400">{rate.avg_interest_rate_amt}%</div>
                                            </div>
                                            <div className="flex justify-between items-center mt-2">
                                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">As of</div>
                                                <div className="text-[10px] text-slate-400 font-mono">{rate.record_date}</div>
                                            </div>
                                        </div>
                                    ))}
                                    {treasuryRates.length === 0 && !isLoadingRates && (
                                        <div className="text-xs text-slate-500 text-center py-4">Data temporarily unavailable.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
