import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, AlertTriangle, TrendingUp, CheckCircle2, 
  Activity, Info, Filter, Search, Download, RefreshCcw,
  Layers, CheckSquare, Square, Zap, ChevronRight, BarChart3, Image as ImageIcon,
  Clock, History, Database as DbIcon
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import html2canvas from 'html2canvas';
import { sprint4Api } from '../lib/api';

interface RemicPool {
  id: string;
  name: string;
  auditScore: number;
  status: 'COMPLIANT' | 'WARNING' | 'CRITICAL';
  trajectory: { day: string, score: number }[];
  lastAudit: string;
  totalAssets: number;
}

const MOCK_POOLS: RemicPool[] = [
  {
    id: 'REMIC-NV-001',
    name: 'Nevada Residential Portfolio',
    auditScore: 94,
    status: 'COMPLIANT',
    totalAssets: 125000000,
    lastAudit: '2026-06-30',
    trajectory: Array.from({ length: 30 }).map((_, i) => ({
      day: `D-${29 - i}`,
      score: 90 + Math.random() * 8
    }))
  },
  {
    id: 'REMIC-TX-042',
    name: 'Texas Multi-Family Pool',
    auditScore: 78,
    status: 'WARNING',
    totalAssets: 85400000,
    lastAudit: '2026-07-02',
    trajectory: Array.from({ length: 30 }).map((_, i) => ({
      day: `D-${29 - i}`,
      score: 85 - (i * 0.3) + Math.random() * 5
    }))
  },
  {
    id: 'REMIC-FL-109',
    name: 'Florida Commercial MBS',
    auditScore: 42,
    status: 'CRITICAL',
    totalAssets: 210000000,
    lastAudit: '2026-07-05',
    trajectory: Array.from({ length: 30 }).map((_, i) => ({
      day: `D-${29 - i}`,
      score: 60 - (i * 0.8) + Math.random() * 10
    }))
  },
  {
    id: 'REMIC-CA-088',
    name: 'California Tech-Sector RE',
    auditScore: 88,
    status: 'COMPLIANT',
    totalAssets: 156000000,
    lastAudit: '2026-06-25',
    trajectory: Array.from({ length: 30 }).map((_, i) => ({
      day: `D-${29 - i}`,
      score: 82 + Math.random() * 10
    }))
  }
];

export const ComplianceHeatmap: React.FC<{
  pools: RemicPool[];
  selectedPoolIds: string[];
  onToggleSelect: (id: string) => void;
}> = ({ pools, selectedPoolIds, onToggleSelect }) => {
  const [hoveredPool, setHoveredPool] = useState<string | null>(null);

  const selectedPool = selectedPoolIds.length === 1 ? pools.find(p => p.id === selectedPoolIds[0]) : null;
  const industryAverageScore = 82; // Simulated average

  return (
    <div className="relative">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {pools.map((pool) => (
          <div 
            key={pool.id}
            className="relative group"
            onMouseEnter={() => setHoveredPool(pool.id)}
            onMouseLeave={() => setHoveredPool(null)}
          >
            <div 
              onClick={() => onToggleSelect(pool.id)}
              className={`cursor-pointer p-6 rounded-3xl border-2 transition-all duration-300 h-32 flex flex-col justify-between ${
                selectedPoolIds.includes(pool.id) 
                  ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]' 
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
            <div className="flex justify-between items-start">
              <div className={`p-2 rounded-xl ${
                pool.status === 'COMPLIANT' ? 'bg-emerald-500/20 text-emerald-400' :
                pool.status === 'WARNING' ? 'bg-amber-500/20 text-amber-400' :
                'bg-rose-500/20 text-rose-400'
              }`}>
                {pool.status === 'COMPLIANT' ? <ShieldCheck size={16} /> : <AlertTriangle size={16} />}
              </div>
              {selectedPoolIds.includes(pool.id) ? (
                <CheckSquare size={16} className="text-indigo-400" />
              ) : (
                <Square size={16} className="text-slate-600 group-hover:text-slate-400" />
              )}
            </div>
            
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest truncate">{pool.name}</p>
              <div className="flex items-end justify-between mt-1">
                <span className="text-xl font-black text-white italic tracking-tighter">{pool.auditScore}%</span>
                <span className={`text-[8px] font-bold uppercase tracking-widest ${
                  pool.status === 'COMPLIANT' ? 'text-emerald-500' :
                  pool.status === 'WARNING' ? 'text-amber-500' :
                  'text-rose-500'
                }`}>{pool.status}</span>
              </div>
            </div>
          </div>

          {/* Popover */}
          <AnimatePresence>
            {hoveredPool === pool.id && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="absolute z-50 bottom-full left-0 mb-4 w-64 bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-2xl pointer-events-none"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Audit Trajectory</p>
                      <h4 className="text-xs font-black text-white uppercase mt-1">{pool.id}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">30D Trend</p>
                      <TrendingUp size={12} className={pool.auditScore > pool.trajectory[0].score ? 'text-emerald-400' : 'text-rose-400'} />
                    </div>
                  </div>

                  <div className="h-16 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={pool.trajectory}>
                        <Line 
                          type="monotone" 
                          dataKey="score" 
                          stroke={pool.status === 'CRITICAL' ? '#f43f5e' : '#6366f1'} 
                          strokeWidth={2} 
                          dot={false} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                    <div>
                      <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Last Audit</p>
                      <p className="text-[10px] font-mono text-white">{pool.lastAudit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Net Assets</p>
                      <p className="text-[10px] font-mono text-white">${(pool.totalAssets / 1000000).toFixed(1)}M</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
      </div>

      {selectedPool && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div>
            <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-1">Benchmarking Overlay</h4>
            <p className="text-sm font-bold text-white">{selectedPool.name} vs. Sector Average</p>
          </div>
          <div className="flex gap-8 items-end">
            <div className="text-center">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-2">Pool Score</p>
              <span className={`text-2xl font-black italic ${selectedPool.auditScore >= industryAverageScore ? 'text-emerald-400' : 'text-rose-400'}`}>
                {selectedPool.auditScore}
              </span>
            </div>
            <div className="h-10 w-px bg-slate-700"></div>
            <div className="text-center">
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-2">Sector Avg</p>
              <span className="text-2xl font-black italic text-slate-300">{industryAverageScore}</span>
            </div>
            <div className="h-10 w-px bg-slate-700"></div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-2">Variance</p>
              <span className={`text-xl font-bold ${selectedPool.auditScore >= industryAverageScore ? 'text-emerald-400' : 'text-rose-400'}`}>
                {selectedPool.auditScore >= industryAverageScore ? '+' : ''}{selectedPool.auditScore - industryAverageScore} pts
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default function ComplianceHub() {
  const [selectedPoolIds, setSelectedPoolIds] = useState<string[]>([]);
  const [isRemediating, setIsRemediating] = useState(false);
  const [remediationStep, setRemediationStep] = useState(0);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const heatmapRef = useRef<HTMLDivElement>(null);
  
  const [filterAssetClass, setFilterAssetClass] = useState<string>('ALL');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoadingLogs(true);
      const data = await sprint4Api.getAuditLogs();
      setAuditLogs(data);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoadingLogs(false);
    }
  };

  const filteredPools = MOCK_POOLS.filter(pool => {
    if (filterAssetClass !== 'ALL' && !pool.name.includes(filterAssetClass)) return false;
    return true;
  });

  const exportAsPNG = async () => {
    if (heatmapRef.current) {
      const canvas = await html2canvas(heatmapRef.current, { backgroundColor: '#0f172a', scale: 2 });
      const image = canvas.toDataURL("image/png", 1.0);
      const link = document.createElement('a');
      link.download = 'compliance_heatmap_export.png';
      link.href = image;
      link.click();
    }
  };

  const togglePoolSelection = (id: string) => {
    setSelectedPoolIds(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleBatchRemediation = async () => {
    if (selectedPoolIds.length === 0) return;
    
    setIsRemediating(true);
    setRemediationStep(1);
    
    // Simulate multi-step batch remediation with "Runbook" style logs
    const logs = [
      `[RUNBOOK] Initializing batch remediation for ${selectedPoolIds.length} pools...`,
      `[RUNBOOK] Fetching latest audit signatures for ${selectedPoolIds.join(', ')}`,
      `[REMEDIATION] Pool ${selectedPoolIds[0]} requiring liquidity buffer reallocation.`,
      `[EXECUTOR] Executing 31 CFR § 202.6 compliant sweep...`,
      `[SUCCESS] Remediation anchored to Monad for batch 0x${Math.random().toString(16).slice(2, 10)}`
    ];

    for (let i = 0; i < logs.length; i++) {
      setRemediationStep(i + 1);
      await new Promise(r => setTimeout(r, 800));
    }
    
    setIsRemediating(false);
    setRemediationStep(0);
    setSelectedPoolIds([]);
    
    alert(`Batch automated remediation successful via RunbookExecutor protocol.`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Compliance Hub</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Multi-Pool Fiduciary Oversight & Automated Remediation</p>
        </div>
        
        <div className="flex gap-4">
          <button 
            disabled={selectedPoolIds.length === 0 || isRemediating}
            onClick={handleBatchRemediation}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-xl shadow-indigo-500/20 flex items-center gap-3 active:scale-95"
          >
            <Zap size={16} fill="currentColor" />
            {isRemediating ? `Step ${remediationStep}: Remediating...` : `Batch Remediation (${selectedPoolIds.length})`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Statistics Bar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-[2rem] p-6">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">Aggregated Health</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Weighted Score</p>
                  <span className="text-xl font-black text-white italic">75.5%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: '75.5%' }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Critical Pools</p>
                  <p className="text-lg font-black text-rose-500">1</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Assets</p>
                  <p className="text-lg font-black text-indigo-400">$576M</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-600 rounded-[2rem] p-6 text-white relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 right-0 p-4 opacity-20 rotate-12 group-hover:scale-110 transition-transform">
              <ShieldCheck size={60} />
            </div>
            <h4 className="text-xs font-black uppercase tracking-widest mb-2">Audit Status</h4>
            <p className="text-2xl font-black italic tracking-tighter">ALL CLEAR</p>
            <p className="text-[10px] font-bold opacity-80 mt-2">Policy Engine v2.4 Active</p>
          </div>
        </div>

        {/* Heatmap Section */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8" ref={heatmapRef}>
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-8">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Compliance Heatmap</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Select REMIC pools for batch operations</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-[9px] font-black uppercase tracking-widest text-slate-400">
                  <button onClick={() => setFilterAssetClass('ALL')} className={`px-3 py-1.5 rounded-lg ${filterAssetClass === 'ALL' ? 'bg-slate-800 text-white' : 'hover:text-slate-300'}`}>All Pools</button>
                  <button onClick={() => setFilterAssetClass('Residential')} className={`px-3 py-1.5 rounded-lg ${filterAssetClass === 'Residential' ? 'bg-slate-800 text-white' : 'hover:text-slate-300'}`}>Residential</button>
                  <button onClick={() => setFilterAssetClass('Commercial')} className={`px-3 py-1.5 rounded-lg ${filterAssetClass === 'Commercial' ? 'bg-slate-800 text-white' : 'hover:text-slate-300'}`}>Commercial</button>
                </div>
                <div className="w-px h-6 bg-slate-800 mx-2"></div>
                <button 
                  onClick={exportAsPNG}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <ImageIcon size={12} /> Export PNG
                </button>
                <button 
                  onClick={() => setSelectedPoolIds(filteredPools.map(p => p.id))}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  Select All
                </button>
                <button 
                  onClick={() => setSelectedPoolIds([])}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  Deselect
                </button>
              </div>
            </div>

            <ComplianceHeatmap 
              pools={filteredPools} 
              selectedPoolIds={selectedPoolIds} 
              onToggleSelect={togglePoolSelection} 
            />
          </div>

          {/* Runbook Preview */}
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                <BarChart3 size={24} />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Remediation Runbook Strategy</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Automated execution logic for selected tranches</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                {[
                  { step: 1, name: 'Covenant Verification', desc: 'Validating § 31 CFR compliance' },
                  { step: 2, name: 'Liquidity Rebalancing', desc: 'Executing T+0 buffer sweeps' },
                  { step: 3, name: 'Governance Sign-off', desc: 'Digital certificate anchoring' }
                ].map((step) => (
                  <div key={step.step} className="flex items-start gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-indigo-400 shrink-0">
                      {step.step}
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-white uppercase tracking-tight">{step.name}</p>
                      <p className="text-[9px] text-slate-500 font-medium">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 flex flex-col justify-center overflow-hidden">
                {isRemediating ? (
                  <div className="font-mono text-[9px] text-emerald-400 space-y-1">
                    <p>{`> [RUNBOOK] Initializing batch remediation...`}</p>
                    <p>{`> [POOL_SELECT] ${selectedPoolIds.length} pools targeting...`}</p>
                    {remediationStep >= 2 && <p>{`> [AUTH] Signatures verified.`}</p>}
                    {remediationStep >= 3 && <p className="animate-pulse">{`> [EXEC] Provisioning liquidity buffers...`}</p>}
                    {remediationStep >= 4 && <p>{`> [SETTLE] Rebalancing complete.`}</p>}
                    <div className="mt-4 flex items-center gap-2">
                      <RefreshCcw size={10} className="animate-spin" />
                      <span className="uppercase font-black tracking-widest text-[8px]">Protocol Syncing...</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-center items-center text-center">
                    <Activity size={32} className="text-slate-700 mb-4" />
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Executor Standby</h4>
                    <p className="text-[10px] text-slate-600 max-w-[200px]">Select pools above to configure automated batch remediation workflows via RunbookExecutor.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Audit Trail (Sprint 5 Extension) */}
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/20 rounded-2xl text-amber-400">
                  <History size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Live Audit Trail</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Enterprise-grade transaction observability</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={fetchLogs}
                  className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl transition-all"
                >
                  <RefreshCcw size={16} className={loadingLogs ? 'animate-spin' : ''} />
                </button>
                <button 
                  onClick={() => sprint4Api.exportAuditLogs()}
                  className="px-6 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[9px] font-black uppercase text-slate-500 tracking-widest border-b border-slate-800">
                    <th className="pb-4 px-2">Timestamp</th>
                    <th className="pb-4 px-2">Severity</th>
                    <th className="pb-4 px-2">Service</th>
                    <th className="pb-4 px-2">Correlation ID</th>
                    <th className="pb-4 px-2">Message</th>
                    <th className="pb-4 px-2">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {auditLogs.length > 0 ? auditLogs.map((log, i) => (
                    <tr key={i} className="text-[10px] font-mono hover:bg-slate-800/20 transition-colors">
                      <td className="py-3 px-2 text-slate-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                          log.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' :
                          log.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-400' :
                          log.severity === 'ERROR' ? 'bg-rose-500/10 text-rose-500' :
                          'bg-indigo-500/10 text-indigo-400'
                        }`}>
                          {log.severity}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-indigo-300">{log.service}</td>
                      <td className="py-3 px-2 text-slate-500">{log.correlationId?.slice(0, 8)}...</td>
                      <td className="py-3 px-2 text-slate-200">{log.message}</td>
                      <td className="py-3 px-2 text-slate-400 font-bold">{log.actor || 'SYSTEM'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                        No audit records found in secure ledger
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Insurance & Fiduciary Safeguards */}
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-8 mt-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest">Insurance & Fiduciary Safeguards</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">ERISA-Compliant Liability Protection</p>
              </div>
            </div>
            
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400 leading-relaxed italic">
                To arm plan sponsors with comprehensive protection, we bundle <span className="text-white font-bold">Cyber coverage</span> with <span className="text-white font-bold">Fiduciary Liability Insurance</span> and the <span className="text-white font-bold">ERISA bond</span>, ensuring all-around protection and compliance.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800">
                <div className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <p className="text-[10px] text-slate-500"><span className="text-slate-300 font-bold">Fiduciary Insurance:</span> Safeguards business owners providing pension plans on a personal level.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <p className="text-[10px] text-slate-500"><span className="text-slate-300 font-bold">Dual Cyber Coverage:</span> Uniquely covers both the pension plan and the owner's business.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
