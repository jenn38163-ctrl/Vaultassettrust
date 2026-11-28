import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  ShieldAlert, 
  Cpu, 
  Database, 
  Terminal, 
  Zap, 
  History, 
  CheckCircle2, 
  ShieldCheck, 
  AlertTriangle,
  RefreshCcw,
  LayoutDashboard,
  BrainCircuit,
  Bot,
  Settings,
  ChevronRight,
  Network,
  GitBranch,
  Search,
  Scale,
  DollarSign,
  FileSearch,
  ClipboardCheck,
  Award,
  Leaf
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { agentPlatformService, SystemState, Incident, RemediationHistory, AssetFundingFlow } from '../services/AgentPlatformService';

import HEMSDashboard from './HEMSDashboard';

const DigitalTwinAgent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'INCIDENTS' | 'DECISIONS' | 'HEALTH' | 'TOPOLOGY' | 'FUNDING' | 'HEMS'>('OVERVIEW');
  const [states, setStates] = useState<SystemState[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [history, setHistory] = useState<RemediationHistory[]>([]);
  const [assets, setAssets] = useState<AssetFundingFlow[]>([]);

  useEffect(() => {
    const unsubState = agentPlatformService.subscribeSystemState(setStates);
    const unsubIncidents = agentPlatformService.subscribeIncidents(setIncidents);
    const unsubHistory = agentPlatformService.subscribeRemediationHistory(setHistory);
    const unsubAssets = agentPlatformService.subscribeAssetFlow(setAssets);

    return () => {
      unsubState();
      unsubIncidents();
      unsubHistory();
      unsubAssets();
    };
  }, []);

  const reverseStates = [...states].reverse();

  return (
    <div className="space-y-6">
      {/* Agent Platform Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <BrainCircuit size={120} className="text-emerald-500" />
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Bot className="text-emerald-500" size={24} />
              <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">SENTINEL_SELF_HEALING_PLATFORM</h2>
              <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                Autonomous Stack: ACTIVE
              </span>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest flex items-center gap-2">
              <RefreshCcw size={12} className="animate-spin-slow" /> Multi-Agent Orchestration & Digital Twin Sync
            </p>
          </div>
          
          <div className="flex bg-black/40 border border-slate-800 rounded-2xl p-1 gap-1 flex-wrap overflow-x-auto custom-scrollbar">
             <NavButton active={activeTab === 'OVERVIEW'} onClick={() => setActiveTab('OVERVIEW')} icon={<LayoutDashboard size={14}/>} title="Overview" />
             <NavButton active={activeTab === 'TOPOLOGY'} onClick={() => setActiveTab('TOPOLOGY')} icon={<Network size={14}/>} title="Topology" />
             <NavButton active={activeTab === 'INCIDENTS'} onClick={() => setActiveTab('INCIDENTS')} icon={<ShieldAlert size={14}/>} title="Incidents" count={incidents.filter(i => i.status !== 'RESOLVED').length} />
             <NavButton active={activeTab === 'DECISIONS'} onClick={() => setActiveTab('DECISIONS')} icon={<Terminal size={14}/>} title="Agent Logic" />
             <NavButton active={activeTab === 'HEALTH'} onClick={() => setActiveTab('HEALTH')} icon={<Activity size={14}/>} title="Digital Twin" />
             <NavButton active={activeTab === 'FUNDING'} onClick={() => setActiveTab('FUNDING')} icon={<DollarSign size={14}/>} title="Funding Readiness" />
             <NavButton active={activeTab === 'HEMS'} onClick={() => setActiveTab('HEMS')} icon={<Leaf size={14}/>} title="HEMS Environment" />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'OVERVIEW' && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 xl:grid-cols-3 gap-6"
          >
            {/* Real-time Telemetry */}
            <div className="xl:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                    <Activity className="text-emerald-500" size={14} /> Telemetry Drift & Anomaly
                  </h3>
                  <div className="flex gap-4">
                    <LegendItem label="Anomaly Score" color="#f59e0b" />
                    <LegendItem label="CPU Load" color="#10b981" />
                  </div>
                </div>
                
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reverseStates}>
                      <defs>
                        <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorAnomaly" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis hide />
                      <YAxis hide domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="cpu" stroke="#10b981" fillOpacity={1} fill="url(#colorCpu)" strokeWidth={3} dot={false} />
                      <Area type="monotone" dataKey={(d) => d.anomalyScore * 100} name="anomalyScore" stroke="#f59e0b" fillOpacity={1} fill="url(#colorAnomaly)" strokeWidth={3} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <MetricCard label="Current Drift" value={(states[0]?.anomalyScore || 0).toFixed(2)} trend="+0.02" status={states[0]?.anomalyScore > 0.5 ? 'WARNING' : 'STABLE'} />
                 <MetricCard label="ML Confidence" value="98.4%" trend="+0.5%" status="OPTIMAL" />
                 <MetricCard label="System Health" value={states[0]?.cpu > 70 ? 'FAILING' : 'HEALTHY'} trend="--" status={states[0]?.cpu > 70 ? 'CRITICAL' : 'STABLE'} />
              </div>
            </div>

            {/* Sub-Agent Status */}
            <div className="space-y-6">
               <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                 <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Agent Architecture Control</h3>
                 <div className="space-y-4">
                   <AgentRow name="collector.py" status="INGESTING" icon={<Database size={14}/>} color="emerald" />
                   <AgentRow name="anomaly.py" status="MONITORING" icon={<Search size={14}/>} color="amber" />
                   <AgentRow name="root_cause.py" status="IDLE" icon={<BrainCircuit size={14}/>} color="emerald" />
                   <AgentRow name="remediation.py" status="READY" icon={<Settings size={14}/>} color="emerald" />
                   <AgentRow name="simulator.py" status="ACTIVE" icon={<History size={14}/>} color="indigo" />
                 </div>
               </div>

               <div className="bg-emerald-600/10 border border-emerald-500/30 rounded-3xl p-6 relative group overflow-hidden">
                 <div className="relative z-10">
                   <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                     <Award size={14} /> Fiduciary Agent Ready
                   </h4>
                   <p className="text-xs text-slate-400 font-medium italic mb-6">
                     Collateral eligibility scoring is 100% compliant with institutional guidelines.
                   </p>
                   <div className="flex items-center gap-2 text-[10px] font-black text-white hover:text-emerald-400 cursor-pointer uppercase transition-colors">
                     Open Funding Flow <ChevronRight size={12} />
                   </div>
                 </div>
                 <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
                    <CheckCircle2 size={120} className="text-emerald-400" />
                 </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'TOPOLOGY' && (
          <motion.div 
            key="topology"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-10 min-h-[600px] flex items-center justify-center relative overflow-hidden"
          >
             <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #334155 1px, transparent 0)', backgroundSize: '40px 40px' }} />
             
             <div className="grid grid-cols-3 gap-x-32 gap-y-16 relative">
                <TopoNode icon={<Database />} label="Collector Service" sub="Prometheus / OTel" />
                <div />
                <TopoNode icon={<Bot />} label="Anomaly Engine" sub="ML Anomaly Detection" />
                
                <div className="col-span-3 flex justify-center">
                   <TopoNode icon={<BrainCircuit />} label="Digital Twin Engine" sub="State Modeling" main />
                </div>

                <TopoNode icon={<Search />} label="Root Cause Agent" sub="Event Correlation" />
                <div />
                <TopoNode icon={<Settings />} label="Remediation Agent" sub="Auto-Healing Actions" />
             </div>
             
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none opacity-30">
                <svg className="w-full h-full">
                   <line x1="30%" y1="30%" x2="50%" y2="50%" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
                   <line x1="70%" y1="30%" x2="50%" y2="50%" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
                   <line x1="30%" y1="70%" x2="50%" y2="50%" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
                   <line x1="70%" y1="70%" x2="50%" y2="50%" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
                </svg>
             </div>
          </motion.div>
        )}

        {activeTab === 'INCIDENTS' && (
          <motion.div 
            key="incidents"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {incidents.length > 0 ? (
              incidents.map(incident => (
                <div key={incident.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row gap-6 relative overflow-hidden group">
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                    incident.severity === 'CRITICAL' ? 'bg-rose-500' : 
                    incident.severity === 'HIGH' ? 'bg-amber-500' : 'bg-indigo-500'
                  }`} />
                  
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                       <span className={`text-[8px] font-black px-2 py-0.5 rounded text-white uppercase ${
                         incident.severity === 'CRITICAL' ? 'bg-rose-500' : 
                         incident.severity === 'HIGH' ? 'bg-amber-500' : 'bg-indigo-500'
                       }`}>
                         {incident.severity}
                       </span>
                       <h3 className="font-black text-white uppercase italic tracking-tighter text-lg">{incident.title}</h3>
                    </div>
                    <p className="text-slate-400 text-xs italic">{incident.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="bg-black/30 border border-white/5 p-4 rounded-xl">
                          <p className="text-[8px] font-black text-slate-550 uppercase mb-2">Root Cause Agent Prediction</p>
                          <p className="text-xs text-slate-300 font-mono">{incident.rootCause}</p>
                       </div>
                       <div className="bg-black/30 border border-white/5 p-4 rounded-xl">
                          <p className="text-[8px] font-black text-slate-550 uppercase mb-2">Remediation Recommendation</p>
                          <p className="text-xs text-indigo-400 font-mono italic underline">{incident.fix}</p>
                       </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col justify-center items-center gap-4 border-l border-slate-800 pl-6 min-w-[200px]">
                    <div className="text-center">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</p>
                       <p className={`text-sm font-black italic uppercase ${incident.status === 'RESOLVED' ? 'text-emerald-500' : 'text-amber-500'}`}>
                         {incident.status}
                       </p>
                    </div>
                    <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                      Approve Remediation
                    </button>
                    <p className="text-[8px] text-slate-600 font-mono">{new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-[3rem] py-20 text-center space-y-4">
                 <ShieldCheck size={48} className="mx-auto text-emerald-500/20" />
                 <p className="text-slate-500 uppercase font-black text-xs tracking-widest">Zero Incidents in Queue</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'FUNDING' && (
          <motion.div 
            key="funding"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
             <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Asset Funding Readiness flow</h3>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Institution-Grade Verification Pipeline</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="bg-emerald-500/10 text-emerald-500 text-[8px] font-black px-2 py-1 rounded uppercase border border-emerald-500/20">KYB Verified</span>
                    <span className="bg-indigo-500/10 text-indigo-500 text-[8px] font-black px-2 py-1 rounded uppercase border border-indigo-500/20">OIDC Ready</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {assets.map(asset => (
                    <div key={asset.id} className="bg-black/20 border border-white/5 rounded-2xl p-6 hover:border-indigo-500/40 transition-all group">
                       <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                                <Award size={20} />
                             </div>
                             <div>
                                <h4 className="text-sm font-black text-white uppercase italic">{asset.assetName}</h4>
                                <p className="text-[10px] text-slate-500 font-mono tracking-tighter">{asset.id}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-[8px] font-black text-slate-600 uppercase mb-1">Eligibility Score</p>
                             <p className="text-lg font-mono font-black text-emerald-400">{asset.score}%</p>
                          </div>
                       </div>

                       <div className="flex items-center justify-between gap-4 relative">
                          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-slate-800 -translate-y-1/2 z-0" />
                          <FlowStep stage="CLAIMED" active={asset.stage === 'CLAIMED'} completed={['INSTITUTION_VERIFICATION', 'STATEMENT_RETRIEVAL', 'OWNERSHIP_VERIFICATION', 'COLLATERAL_ELIGIBILITY', 'FUNDING_READINESS'].includes(asset.stage) || asset.status === 'COMPLETED'} />
                          <FlowStep stage="VERIFIED" active={asset.stage === 'INSTITUTION_VERIFICATION'} completed={['STATEMENT_RETRIEVAL', 'OWNERSHIP_VERIFICATION', 'COLLATERAL_ELIGIBILITY', 'FUNDING_READINESS'].includes(asset.stage)} />
                          <FlowStep stage="STATEMENT" active={asset.stage === 'STATEMENT_RETRIEVAL'} completed={['OWNERSHIP_VERIFICATION', 'COLLATERAL_ELIGIBILITY', 'FUNDING_READINESS'].includes(asset.stage)} />
                          <FlowStep stage="OWNERSHIP" active={asset.stage === 'OWNERSHIP_VERIFICATION'} completed={['COLLATERAL_ELIGIBILITY', 'FUNDING_READINESS'].includes(asset.stage)} />
                          <FlowStep stage="ELIGIBLE" active={asset.stage === 'COLLATERAL_ELIGIBILITY'} completed={['FUNDING_READINESS'].includes(asset.stage)} />
                          <FlowStep stage="FUNDING" active={asset.stage === 'FUNDING_READINESS'} completed={asset.stage === 'FUNDING_READINESS' && asset.status === 'COMPLETED'} />
                       </div>
                    </div>
                  ))}
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'DECISIONS' && (
          <motion.div 
            key="decisions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden"
          >
            <div className="px-8 py-6 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center">
              <h3 className="font-black text-white uppercase italic text-sm flex items-center gap-2">
                <Terminal size={16} className="text-emerald-500" /> Remediations & Logs
              </h3>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Decision Loop: ACTIVE</span>
              </div>
            </div>
            <div className="p-8 space-y-1 divide-y divide-slate-800">
               {history.map((log, i) => (
                 <div key={i} className="py-4 flex gap-6 group hover:bg-white/5 px-4 -mx-4 rounded-xl transition-all">
                    <span className="text-slate-600 font-mono text-[10px] shrink-0 w-24">[{new Date().toLocaleTimeString()}]</span>
                    <div className="flex-1 space-y-1">
                      <p className="text-xs text-slate-300 leading-relaxed italic">{log.action}</p>
                      <div className="flex items-center gap-3">
                         <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Agent: remediation.py</span>
                         <span className={`text-[8px] font-black px-1.5 py-0.5 rounded text-white uppercase ${log.result === 'SUCCESS' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                           {log.result}
                         </span>
                      </div>
                    </div>
                 </div>
               ))}
               {history.length === 0 && (
                 <div className="py-20 text-center italic text-slate-600">No agent actions recorded in this session.</div>
               )}
            </div>
          </motion.div>
        )}

        {activeTab === 'HEALTH' && (
          <motion.div 
            key="health"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 flex flex-col items-center justify-center space-y-8 min-h-[500px] relative overflow-hidden">
               <div className="relative w-64 h-64">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-4 border-emerald-500/10 border-t-emerald-500/40"
                  />
                  <div className="absolute inset-4 rounded-full border-2 border-indigo-500/5 flex items-center justify-center">
                     <div className="w-12 h-12 bg-emerald-500 rounded-2xl rotate-45 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                        <Cpu className="-rotate-45 text-slate-900" size={24} />
                     </div>
                  </div>
                  <TwinNode angle={0} color="#10b981" label="INGRESS" active={true} />
                  <TwinNode angle={72} color="#10b981" label="VAULT" active={true} />
                  <TwinNode angle={144} color="#6366f1" label="LOGS" active={true} />
                  <TwinNode angle={216} color="#f59e0b" label="OIDC" active={false} />
                  <TwinNode angle={288} color="#10b981" label="TFX" active={true} />
               </div>
               
               <div className="text-center space-y-2">
                 <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">Digital Twin Visualization</h3>
                 <p className="text-xs text-slate-500 max-w-sm">A real-time geometric representation of the infrastructure state and drift metrics.</p>
               </div>
            </div>

            <div className="space-y-6">
              <HealthMetric title="CPU Load" current={states[0]?.cpu || 0} target={30} unit="%" />
              <HealthMetric title="Memory Stability" current={states[0]?.memory || 0} target={50} unit="%" />
              <HealthMetric title="I/O Response" current={states[0]?.responseTime || 0} target={50} unit="ms" />
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4">
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Verification Layer</h3>
                 <p className="text-xs text-slate-400 leading-relaxed italic">The live verification agent runs all proposed fixes in a real-time validation environment before applying changes. Patch success rate: <span className="text-emerald-400 font-bold">99.2%</span></p>
                 <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-slate-700 transition-all">
                   Run Integrity Verification
                 </button>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'HEMS' && (
          <motion.div 
            key="hems"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
             <HEMSDashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; icon: React.ReactNode; title: string; count?: number; onClick: () => void }> = ({ active, icon, title, count, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${
      active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
    }`}
  >
    {icon} {title}
    {count !== undefined && count > 0 && <span className="ml-1 bg-rose-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{count}</span>}
  </button>
);

const LegendItem: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div className="flex items-center gap-2">
    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
    <span className="text-[10px] font-black text-slate-400 uppercase">{label}</span>
  </div>
);

const MetricCard: React.FC<{ label: string; value: string; trend: string; status: string }> = ({ label, value, trend, status }) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl group hover:border-emerald-500/30 transition-all">
    <div className="flex items-center justify-between mb-4">
       <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
       <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase ${
         ['NOMINAL', 'STABLE', 'OPTIMAL', 'HEALTHY'].includes(status) ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500 animate-pulse'
       }`}>
         {status}
       </span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black text-white italic tracking-tighter">{value}</span>
      <span className={`text-[10px] font-bold ${trend.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>{trend}</span>
    </div>
  </div>
);

const AgentRow: React.FC<{ name: string; status: string; icon: React.ReactNode; color: string }> = ({ name, status, icon, color }) => (
  <div className="flex items-center justify-between group">
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-xl bg-${color}-500/10 flex items-center justify-center text-${color}-500 border border-${color}-500/20 shadow-lg shadow-${color}-500/10`}>
        {icon}
      </div>
      <p className="text-xs font-mono font-bold text-slate-300 lowercase">{name}</p>
    </div>
    <span className={`text-[8px] font-black text-${color}-500 uppercase tracking-widest`}>{status}</span>
  </div>
);

const TopoNode: React.FC<{ icon: React.ReactNode; label: string; sub: string; main?: boolean }> = ({ icon, label, sub, main }) => (
   <motion.div 
     whileHover={{ scale: 1.05 }}
     className={`relative z-10 w-48 p-6 rounded-2xl border flex flex-col items-center text-center gap-3 transition-all ${
       main ? 'bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.1)]' : 'bg-slate-900 border-slate-800'
     }`}
   >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${main ? 'bg-emerald-500 text-slate-900' : 'bg-slate-800 text-indigo-400'}`}>
         {icon}
      </div>
      <div>
         <p className={`text-[10px] font-black uppercase tracking-tight ${main ? 'text-white' : 'text-slate-300'}`}>{label}</p>
         <p className="text-[8px] text-slate-500 font-mono uppercase">{sub}</p>
      </div>
   </motion.div>
);

const FlowStep: React.FC<{ stage: string; active: boolean; completed: boolean }> = ({ stage, active, completed }) => (
   <div className="relative z-10 flex flex-col items-center gap-3">
      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
        completed ? 'bg-emerald-500 border-emerald-500 text-slate-900 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 
        active ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse' : 'bg-slate-950 border-slate-800 text-slate-600'
      }`}>
         {completed ? <CheckCircle2 size={14} /> : active ? <RefreshCcw size={14} className="animate-spin-slow" /> : <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />}
      </div>
      <p className={`text-[8px] font-black uppercase tracking-tighter ${active ? 'text-white' : completed ? 'text-emerald-400' : 'text-slate-600'}`}>
         {stage}
      </p>
   </div>
);

const HealthMetric: React.FC<{ title: string; current: number; target: number; unit: string }> = ({ title, current, target, unit }) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
    <div className="flex items-center justify-between">
       <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</h4>
       <span className="text-[10px] font-black text-slate-300">{current.toFixed(1)}{unit} / {target}{unit} Target</span>
    </div>
    <div className="h-2 bg-black/40 rounded-full overflow-hidden">
       <motion.div 
         initial={{ width: 0 }}
         animate={{ width: `${Math.min(100, (current / target) * 50)}%` }}
         className={`h-full ${current > target * 1.5 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'bg-emerald-500'}`}
       />
    </div>
  </div>
);

const TwinNode: React.FC<{ angle: number; color: string; label: string; active: boolean }> = ({ angle, color, label, active }) => {
  const radius = 110;
  const rad = (angle * Math.PI) / 180;
  const top = radius * Math.sin(rad);
  const left = radius * Math.cos(rad);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute flex flex-col items-center gap-1"
      style={{ 
        top: `calc(50% + ${top}px)`, 
        left: `calc(50% + ${left}px)`,
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div 
        className={`w-3 h-3 rounded-full border border-white/20 shadow-md ${!active && 'animate-pulse'}`}
        style={{ backgroundColor: active ? color : '#f43f5e' }}
      />
      <span className="text-[8px] font-black text-slate-500 tracking-tighter uppercase">{label}</span>
    </motion.div>
  );
};

export default DigitalTwinAgent;
