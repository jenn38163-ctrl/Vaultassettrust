import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Activity, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  AlertCircle, 
  Cpu, 
  Lock, 
  Server, 
  BarChart3,
  Search,
  Workflow,
  ShieldAlert,
  Braces,
  BrainCircuit,
  Binary,
  GitBranch,
  Settings2,
  Wallet,
  CheckCircle2,
  RefreshCcw,
  Plus,
  LineChart,
  Clock,
  Eye,
  Layers,
  ShoppingBag,
  Fingerprint,
  Database,
  MoreVertical,
  Settings
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';
import TrustAssuranceCenter from './TrustAssuranceCenter';
import EnterpriseAIStudio from './EnterpriseAIStudio';
import InstitutionalNetwork from './InstitutionalNetwork';
import CloudControlPlane from './CloudControlPlane';
import TrustMarketplace from './TrustMarketplace';
import IdentityNetwork from './IdentityNetwork';
import EnterpriseDataPlatform from './EnterpriseDataPlatform';
import AutonomousTreasury from './AutonomousTreasury';
import QuantumSecurity from './QuantumSecurity';
import UniversalTrustAPI from './UniversalTrustAPI';
import FederatedIntelligence from './FederatedIntelligence';
import ExecutiveDigitalTwin from './ExecutiveDigitalTwin';
import OperationalExcellence from './OperationalExcellence';
import SovereignWallet from './SovereignWallet';
import AssetTimeline from './AssetTimeline';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const GlobalOperationsCenter: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'COMMAND' | 'ZERO_TRUST' | 'AI_GOV' | 'ANALYTICS' | 'MISSION_CONTROL' | 'BOARD' | 'ASSURANCE' | 'AI_STUDIO' | 'NETWORK' | 'CLOUD_CONTROL' | 'MARKETPLACE' | 'IDENTITY_NET' | 'DATA_PLATFORM' | 'AUTONOMOUS_TREASURY' | 'QUANTUM_SAFE' | 'TRUST_API' | 'FEDERATED_AI' | 'TWIN' | 'EXCELLENCE' | 'SOVEREIGN_WALLET'>('MISSION_CONTROL');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); 
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [
        zt, ops, ai, analytics, board, mission, assurance, aiStudio, twin, excellence, 
        network, cloud, marketplace, identity, dataPlatform,
        treasury, quantum, trustApi, federated, wallet
      ] = await Promise.all([
        sprint4Api.getZeroTrustSecurity(),
        sprint4Api.getGlobalOperationsHealth(),
        sprint4Api.getAIGovernance(),
        sprint4Api.getPredictiveAnalytics(),
        sprint4Api.getBoardIntelligence(),
        sprint4Api.getMissionControl(),
        sprint4Api.getAssuranceStatus(),
        sprint4Api.getAIStudioAssistants(),
        sprint4Api.getDigitalTwinState(),
        sprint4Api.getOperationalExcellence(),
        sprint4Api.getExchangeStatus().then(ex => 
          Promise.all([
            sprint4Api.getAPIGatewayStats(),
            sprint4Api.getRegulatoryPacks(),
            sprint4Api.getDataGovernanceAudit()
          ]).then(([gateway, regulatory, governance]) => ({ exchange: ex, gateway, regulatory, governance }))
        ),
        sprint4Api.getCloudControlPlane(),
        sprint4Api.getTrustMarketplace(),
        sprint4Api.getIdentityNetwork(),
        sprint4Api.getEnterpriseDataPlatform(),
        sprint4Api.getAutonomousTreasury(),
        sprint4Api.getQuantumSecurity(),
        sprint4Api.getUniversalTrustAPI(),
        sprint4Api.getFederatedIntelligence(),
        sprint4Api.getWalletDashboard()
      ]);
      setData({ 
        zt, ops, ai, analytics, board, mission, assurance, aiStudio, twin, excellence, 
        network, cloud, marketplace, identity, data: dataPlatform,
        treasury, quantum, trustApi, federated, wallet
      });
    } catch (error) {
      console.error('GOC data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950">
        <div className="flex flex-col items-center gap-6">
          <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
          <p className="text-indigo-400 font-black uppercase tracking-[0.5em] animate-pulse">Initializing GOC v5.0</p>
        </div>
      </div>
    );
  }

  if (!loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-white">
        <p className="text-red-500 font-black">Error loading data. Please refresh.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 font-sans selection:bg-indigo-500 selection:text-white pb-20">
      {/* GOC Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-indigo-600/40">
             <Globe size={32} className="text-white animate-[pulse_4s_ease-in-out_infinite]" />
          </div>
          <div>
            <div className="flex items-center gap-3">
               <h1 className="text-4xl font-black tracking-tighter uppercase italic">Global <span className="text-indigo-500">Operations</span> Center</h1>
               <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black tracking-widest text-emerald-400 uppercase">Mission-Critical</span>
            </div>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em] mt-2">Sovereign Trust OS v5.0 • Autonomous Institutional Engine</p>
          </div>
        </div>

        <div className="flex gap-2 p-1.5 bg-white/5 border border-white/10 rounded-2xl overflow-x-auto no-scrollbar max-w-full">
          {[
            // v5.0
            { id: 'AUTONOMOUS_TREASURY', label: 'Treasury', icon: <Workflow size={14} />, section: 'v5.0' },
            { id: 'QUANTUM_SAFE', label: 'Quantum', icon: <ShieldAlert size={14} />, section: 'v5.0' },
            { id: 'TRUST_API', label: 'Trust API', icon: <Braces size={14} />, section: 'v5.0' },
            { id: 'FEDERATED_AI', label: 'Fed AI', icon: <BrainCircuit size={14} />, section: 'v5.0' },
            // v4.0
            { id: 'CLOUD_CONTROL', label: 'Cloud Plane', icon: <Layers size={14} />, section: 'v4.0' },
            { id: 'MARKETPLACE', label: 'Marketplace', icon: <ShoppingBag size={14} />, section: 'v4.0' },
            { id: 'IDENTITY_NET', label: 'Identity', icon: <Fingerprint size={14} />, section: 'v4.0' },
            { id: 'DATA_PLATFORM', label: 'Data', icon: <Database size={14} />, section: 'v4.0' },
            { id: 'SOVEREIGN_WALLET', label: 'Wallet', icon: <Wallet size={14} />, section: 'v5.0' },
            { id: 'ASSET_TIMELINE', label: 'Asset Timeline', icon: <Clock size={14} />, section: 'v5.0' },
            // Core & Validation
            { id: 'MISSION_CONTROL', label: 'Mission', icon: <Zap size={14} /> },
            { id: 'NETWORK', label: 'Network', icon: <Globe size={14} /> },
            { id: 'ASSURANCE', label: 'Assurance', icon: <ShieldCheck size={14} /> },
            { id: 'AI_STUDIO', label: 'AI Studio', icon: <Cpu size={14} /> },
            { id: 'TWIN', label: 'Twin', icon: <Binary size={14} /> },
            { id: 'EXCELLENCE', label: 'Excellence', icon: <Settings2 size={14} /> },
            { id: 'BOARD', label: 'Board', icon: <BarChart3 size={14} /> },
            { id: 'COMMAND', label: 'Executive', icon: <Activity size={14} /> },
            { id: 'ZERO_TRUST', label: 'Zero Trust', icon: <Lock size={14} /> },
            { id: 'AI_GOV', label: 'AI Gov', icon: <Settings2 size={14} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center justify-center gap-1 min-w-[100px] px-4 py-3 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all shrink-0 ${
                activeTab === tab.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {tab.icon}
                {tab.label}
              </div>
              {'section' in tab && (
                <span className={`text-[6px] opacity-60 ${activeTab === tab.id ? 'text-white' : 'text-slate-600'}`}>{tab.section}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'CLOUD_CONTROL' && (
          <motion.div
            key="cloud-control"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <CloudControlPlane data={data.cloud} />
          </motion.div>
        )}

        {activeTab === 'MARKETPLACE' && (
          <motion.div
            key="marketplace"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <TrustMarketplace data={data.marketplace} />
          </motion.div>
        )}

        {activeTab === 'FEDERATED_AI' && (
          <motion.div
            key="fed-ai"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <FederatedIntelligence data={data.federated} />
          </motion.div>
        )}

        {activeTab === 'AUTONOMOUS_TREASURY' && (
          <motion.div
            key="auton-treasury"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <AutonomousTreasury data={data.treasury} />
          </motion.div>
        )}

        {activeTab === 'QUANTUM_SAFE' && (
          <motion.div
            key="quantum-safe"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <QuantumSecurity data={data.quantum} />
          </motion.div>
        )}

        {activeTab === 'SOVEREIGN_WALLET' && (
          <motion.div
            key="sovereign-wallet"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <SovereignWallet data={data.wallet} />
          </motion.div>
        )}

        {activeTab === 'ASSET_TIMELINE' && (
          <motion.div
            key="asset-timeline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <AssetTimeline />
          </motion.div>
        )}

        {activeTab === 'TRUST_API' && (
          <motion.div
            key="trust-api"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <UniversalTrustAPI data={data.trustApi} />
          </motion.div>
        )}

        {activeTab === 'TWIN' && (
          <motion.div
            key="exec-twin"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <ExecutiveDigitalTwin data={data.twin} />
          </motion.div>
        )}

        {activeTab === 'EXCELLENCE' && (
          <motion.div
            key="ops-excellence"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <OperationalExcellence data={data.excellence} />
          </motion.div>
        )}

        {activeTab === 'IDENTITY_NET' && (
          <motion.div
            key="identity-net"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <IdentityNetwork data={data.identity} />
          </motion.div>
        )}

        {activeTab === 'DATA_PLATFORM' && (
          <motion.div
            key="data-platform"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <EnterpriseDataPlatform data={data.data} />
          </motion.div>
        )}

        {activeTab === 'ASSURANCE' && (
          <motion.div
            key="assurance"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <TrustAssuranceCenter data={data.assurance} />
          </motion.div>
        )}

        {activeTab === 'AI_STUDIO' && (
          <motion.div
            key="ai-studio"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <EnterpriseAIStudio data={data.aiStudio} />
          </motion.div>
        )}

        {activeTab === 'NETWORK' && (
          <motion.div
            key="network"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <InstitutionalNetwork data={data.network} />
          </motion.div>
        )}

        {activeTab === 'MISSION_CONTROL' && (
          <motion.div
            key="mission-control"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-12"
          >
             <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="p-10 bg-indigo-600 rounded-[3rem] text-white shadow-2xl shadow-indigo-600/40 relative overflow-hidden">
                      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                      <p className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-70">Enterprise Readiness</p>
                      <h2 className="text-6xl font-black italic tracking-tighter mb-4">{data.mission.readiness}%</h2>
                      <div className="flex items-center gap-2">
                         <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                         <span className="text-[9px] font-black uppercase tracking-[0.2em]">Mission Critical Target Achieved</span>
                      </div>
                   </div>
                   <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] flex flex-col justify-between">
                      <div>
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Cyber Risk Index</p>
                         <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">{data.mission.risk}</h2>
                      </div>
                      <div className="mt-8 pt-8 border-t border-white/5">
                         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Continuous Threat Monitoring ACTIVE</p>
                      </div>
                   </div>
                   <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] flex flex-col justify-between">
                      <div>
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Global Availability</p>
                         <h2 className="text-4xl font-black text-emerald-400 italic tracking-tighter">{data.mission.metrics.availability}</h2>
                      </div>
                      <div className="mt-8 pt-8 border-t border-white/5">
                         <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">SLO: 99.99% • Current: EXCEEDING</p>
                      </div>
                   </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 flex flex-col items-center justify-center text-center">
                   <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 mb-6 border border-emerald-500/20">
                      <CheckCircle2 size={40} />
                   </div>
                   <h3 className="text-lg font-black uppercase italic tracking-tighter mb-2">Institutional Health</h3>
                   <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{data.mission.health}% OPTIMAL</p>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-xl font-black uppercase tracking-tight italic mb-12 flex items-center gap-4">
                      <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Globe size={24} /></div>
                      Global Command Mesh
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                      {data.mission.globalStatus.regions.map((r: any, i: number) => (
                        <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                           <div className="flex justify-between items-center mb-6">
                              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{r.name}</span>
                              <div className={`w-2 h-2 rounded-full ${r.status === 'GREEN' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`}></div>
                           </div>
                           <p className="text-2xl font-black text-white italic tracking-tighter">{r.load}</p>
                           <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1">Operational Load</p>
                        </div>
                      ))}
                   </div>
                   
                   <div className="mt-12 p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-8">System Pillar Status</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                         {data.mission.globalStatus.pillars.map((p: any, i: number) => (
                           <div key={i} className="flex items-center gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-tight">{p.name}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Mission Metrics</h3>
                   <div className="space-y-8">
                      {[
                        { label: 'Settlement Success', val: data.mission.metrics.settlementSuccess, icon: <Zap size={16} /> },
                        { label: 'AI Decision Confidence', val: data.mission.metrics.aiConfidence, icon: <Cpu size={16} /> },
                        { label: 'Infrastructure Uptime', val: '99.999%', icon: <Server size={16} /> }
                      ].map((m, i) => (
                        <div key={i} className="flex items-center justify-between border-b border-white/5 pb-6">
                           <div className="flex items-center gap-4">
                              <div className="p-3 bg-white/5 rounded-xl text-slate-400">{m.icon}</div>
                              <span className="text-[11px] font-black text-white uppercase tracking-tight">{m.label}</span>
                           </div>
                           <span className="text-lg font-black text-indigo-400 italic tracking-tighter">{m.val}</span>
                        </div>
                      ))}
                   </div>
                   <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest mt-12 shadow-xl shadow-indigo-600/20">
                      Generate Mission Summary
                   </button>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
                      <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><TrendingUp size={24} /></div>
                      Operational Excellence (SRE Metrics)
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                      {data.excellence.metrics.map((m: any, i: number) => (
                        <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                           <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">{m.label}</p>
                           <h4 className="text-xl font-black text-white italic tracking-tighter mb-2">{m.value}</h4>
                           <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                              <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">{m.status}</span>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="bg-slate-900 border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Executive Digital Twin</h3>
                   <div className="space-y-6">
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                         <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Live Scenario Simulation</h4>
                         <div className="space-y-4">
                            {data.twin.scenarios.map((s: any) => (
                              <div key={s.id} className="flex justify-between items-center text-[10px] font-black">
                                 <span className="text-white uppercase tracking-tight italic">{s.name}</span>
                                 <span className="text-indigo-400">{(s.resilience === 'OPTIMAL' || s.resilience === 'VERIFIED') ? 'SECURE' : 'MONITOR'}</span>
                              </div>
                            ))}
                         </div>
                      </div>
                      <div className="flex items-center gap-4 p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-xl">
                         <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                         <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">Real-time Entity Syncing: ACTIVE</p>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'BOARD' && (
          <motion.div
            key="board"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-12"
          >
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {data.board.kpis.map((kpi: any) => (
                  <div key={kpi.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
                     <div className="flex justify-between items-center mb-6">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</span>
                        <span className="text-[10px] font-black text-emerald-400">{kpi.trend}</span>
                     </div>
                     <h2 className="text-3xl font-black text-white italic tracking-tighter mb-2">{kpi.value}</h2>
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{kpi.status}</span>
                     </div>
                  </div>
                ))}
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-xl font-black uppercase tracking-tight italic mb-12 flex items-center gap-4">
                      <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><BarChart3 size={24} /></div>
                      Strategic Objectives
                   </h3>
                   <div className="space-y-10">
                      {data.board.objectives.map((obj: any) => (
                        <div key={obj.id} className="space-y-4">
                           <div className="flex justify-between items-end">
                              <div>
                                 <h4 className="text-[13px] font-black text-white uppercase tracking-tight mb-1">{obj.title}</h4>
                                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{obj.status}</span>
                              </div>
                              <span className="text-lg font-black text-indigo-400 italic tracking-tighter">{obj.progress}%</span>
                           </div>
                           <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                              <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${obj.progress}%` }}
                                 transition={{ duration: 1.5, ease: "easeOut" }}
                                 className="h-full bg-indigo-500"
                              />
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="lg:col-span-5 bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-600/20">
                   <h3 className="text-sm font-black uppercase tracking-widest mb-10">Executive Verdict</h3>
                   <p className="text-lg font-bold leading-relaxed italic mb-10">
                      "Sovereign Trust OS v3.0 has achieved the Mission-Critical Financial Platform status. Strategic growth is accelerating as institutional trust providers migrate to the platform's Zero-Trust architecture."
                   </p>
                   <div className="space-y-6">
                      <div className="p-6 bg-white/10 rounded-2xl border border-white/20">
                         <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">Board Recommendation</p>
                         <p className="text-xs font-bold">Initiate Phase 10: Global Liquidity Network Expansion</p>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'COMMAND' && (
          <motion.div
            key="command"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            {/* Quick Status Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
               {data.ops.services.map((s: any) => (
                 <div key={s.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl group hover:border-indigo-500/50 transition-all">
                    <div className="flex justify-between items-center mb-4">
                       <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                       <Activity size={12} className="text-slate-600 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 truncate">{s.name}</p>
                    <p className="text-xs font-black text-white uppercase tracking-tight">{s.status}</p>
                    <p className="text-[8px] font-bold text-indigo-400 mt-2">{s.latency || s.uptime}</p>
                 </div>
               ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               {/* Main Visualizer - Global Mesh */}
               <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent)] pointer-events-none"></div>
                  <div className="relative z-10">
                     <div className="flex justify-between items-center mb-12">
                        <h3 className="text-xl font-black uppercase italic tracking-tighter flex items-center gap-4">
                           <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Globe size={20} /></div>
                           Operational Mesh Dashboard
                        </h3>
                        <div className="flex items-center gap-6">
                           <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Node Active</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Syncing</span>
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-10">
                           <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8">
                              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-8">Service Uptime Trend</h4>
                              <div className="h-48">
                                 <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data.analytics.forecasts.revenue}>
                                       <defs>
                                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                             <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                             <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                          </linearGradient>
                                       </defs>
                                       <Area type="monotone" dataKey="forecast" stroke="#6366f1" fillOpacity={1} fill="url(#colorRev)" />
                                    </AreaChart>
                                 </ResponsiveContainer>
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-6">
                              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center">
                                 <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Readiness Score</p>
                                 <p className="text-3xl font-black text-white italic tracking-tighter">99.2%</p>
                              </div>
                              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center">
                                 <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">Active Tenants</p>
                                 <p className="text-3xl font-black text-white italic tracking-tighter">1,248</p>
                              </div>
                           </div>
                        </div>

                        <div className="space-y-8">
                           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-white/10 pb-4">Real-time Infrastructure Logs</h4>
                           <div className="space-y-4 font-mono">
                              {[
                                { t: '12:45:01', m: 'AUTH_GATEWAY_TLS_VERIFIED', s: 'OK' },
                                { t: '12:45:05', m: 'HSM_KEY_ROTATION_SUCCESS', s: 'INFO' },
                                { t: '12:45:12', m: 'TREASURY_SYNC_BNY_MELLON', s: 'OK' },
                                { t: '12:45:20', m: 'AI_AGENT_PREDICTIVE_LOAD', s: 'INFO' },
                                { t: '12:45:30', m: 'MPC_WALLET_SIGNATURE_GEN', s: 'OK' }
                              ].map((log, i) => (
                                <div key={i} className="flex gap-4 text-[9px]">
                                   <span className="text-slate-600 shrink-0">{log.t}</span>
                                   <span className="text-indigo-400 shrink-0">[{log.s}]</span>
                                   <span className="text-slate-300 truncate">{log.m}</span>
                                </div>
                              ))}
                           </div>
                           <button className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                              Launch Telemetry Explorer
                           </button>
                        </div>
                     </div>
                  </div>
               </div>

               {/* AI Operations - Predictions */}
               <div className="lg:col-span-4 space-y-10">
                  <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                     <h3 className="text-sm font-black uppercase tracking-widest mb-10 flex items-center gap-3">
                        <Zap size={18} /> AI Predictive Intelligence
                     </h3>
                     <div className="space-y-6">
                        {data.ops.predictions.map((p: any) => (
                          <div key={p.id} className="p-6 bg-white/10 border border-white/20 rounded-[2rem]">
                             <div className="flex justify-between items-center mb-4">
                                <span className="text-[9px] font-black px-2 py-0.5 bg-white/20 rounded uppercase">{p.type}</span>
                                <span className="text-[9px] font-black text-indigo-200">{(p.confidence * 100).toFixed(0)}% Conf.</span>
                             </div>
                             <p className="text-[11px] font-bold leading-relaxed italic mb-8">{p.message}</p>
                             <button className="w-full py-3 bg-white text-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg">
                                Execute Recommendation
                             </button>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                     <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-emerald-400 flex items-center gap-2">
                        <Activity size={16} /> Performance SLAs
                     </h3>
                     <div className="space-y-6">
                        {[
                          { label: 'Global Latency', val: '42ms', target: '<50ms' },
                          { label: 'API Availability', val: '99.999%', target: '99.99%' },
                          { label: 'Data Durability', val: '11 Nines', target: 'Verified' }
                        ].map((sla, i) => (
                          <div key={i} className="flex justify-between items-end border-b border-white/5 pb-4">
                             <div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{sla.label}</p>
                                <p className="text-lg font-black text-white italic tracking-tighter">{sla.val}</p>
                             </div>
                             <div className="text-right">
                                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-[0.2em]">{sla.target}</span>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'ZERO_TRUST' && (
          <motion.div
            key="zero-trust"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <div className="flex justify-between items-center mb-12">
                      <h3 className="text-xl font-black uppercase tracking-tight italic flex items-center gap-4">
                        <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><ShieldCheck size={24} /></div>
                        Zero-Trust Security Fabric
                      </h3>
                      <div className="flex items-center gap-4">
                         <div className="text-right">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Security Posture</p>
                            <p className="text-2xl font-black text-emerald-400 tracking-tighter italic">{data.zt.score}% EXCELLENT</p>
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                      {[
                        { label: 'Trusted Devices', val: data.zt.metrics.trustedDevices, icon: <Lock size={16} />, color: 'indigo' },
                        { label: 'Blocked Sessions', val: data.zt.metrics.blockedSessions, icon: <AlertCircle size={16} />, color: 'rose' },
                        { label: 'Risky Logins', val: data.zt.metrics.riskyLogins, icon: <Search size={16} />, color: 'amber' },
                        { label: 'Compromised', val: data.zt.metrics.compromisedAccounts, icon: <ShieldCheck size={16} />, color: 'emerald' }
                      ].map((m, i) => (
                        <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center group hover:bg-white/10 transition-all cursor-default">
                           <div className={`w-10 h-10 rounded-xl bg-${m.color}-500/10 text-${m.color}-400 flex items-center justify-center mx-auto mb-4`}>
                              {m.icon}
                           </div>
                           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{m.label}</p>
                           <p className="text-2xl font-black text-white italic tracking-tighter">{m.val}</p>
                        </div>
                      ))}
                   </div>

                   <div className="space-y-6">
                      <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-white/10 pb-4">Active Security Capabilities</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {data.zt.capabilities.map((c: any) => (
                           <div key={c.id} className="p-6 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-between group">
                              <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                                    <ShieldCheck size={20} />
                                 </div>
                                 <div>
                                    <p className="text-[11px] font-black text-white uppercase tracking-tight">{c.name}</p>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Real-time enforcement</p>
                                 </div>
                              </div>
                              <span className="text-[8px] font-black px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded uppercase">{c.status}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="lg:col-span-4 space-y-10">
                   <div className="bg-slate-900 border border-white/10 rounded-[3rem] p-10">
                      <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Institutional Cryptography</h3>
                      <div className="space-y-8">
                         <div className="flex items-start gap-5">
                            <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white">
                               <Server size={20} />
                            </div>
                            <div>
                               <p className="text-[11px] font-black text-white uppercase mb-1">HSM Cluster v3.0</p>
                               <p className="text-[9px] text-slate-500 font-medium leading-relaxed">FIPS 140-2 Level 3 Hardware Security Modules active in 3 regions.</p>
                            </div>
                         </div>
                         <div className="flex items-start gap-5">
                            <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-white">
                               <RefreshCcw size={20} />
                            </div>
                            <div>
                               <p className="text-[11px] font-black text-white uppercase mb-1">Key Lifecycle Mgmt</p>
                               <p className="text-[9px] text-slate-500 font-medium leading-relaxed">Automated key rotation and threshold signing (m-of-n) policies enforced.</p>
                            </div>
                         </div>
                         <div className="p-6 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
                            <div className="flex justify-between items-center mb-3">
                               <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Signer Readiness</span>
                               <span className="text-[10px] font-black text-white">99.9%</span>
                            </div>
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                               <div className="h-full bg-indigo-500 w-[99.9%]"></div>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'AI_GOV' && (
          <motion.div
            key="ai-gov"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <div className="flex items-center justify-between mb-12">
                      <h3 className="text-xl font-black uppercase tracking-tight italic flex items-center gap-4">
                        <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Cpu size={24} /></div>
                        AI Model Registry & Governance
                      </h3>
                      <button className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-indigo-600/20 hover:scale-105 transition-transform">
                         <Plus size={14} /> New AI Capability
                      </button>
                   </div>

                   <div className="space-y-6">
                      {data.ai.registry.map((m: any) => (
                        <div key={m.id} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-500/50 transition-all">
                           <div className="flex items-center gap-6">
                              <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                                 <Cpu size={24} />
                              </div>
                              <div>
                                 <h4 className="text-[13px] font-black text-white uppercase tracking-tight">{m.name} <span className="text-slate-600 ml-2 font-mono">{m.version}</span></h4>
                                 <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Owner: {m.owner}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase ${
                                m.status === 'CERTIFIED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                              }`}>{m.status}</span>
                              <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mt-3">Ready for prod</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="lg:col-span-5 space-y-10">
                   <div className="bg-slate-900 border border-white/10 rounded-[3rem] p-10">
                      <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400 flex items-center gap-2">
                        <Activity size={16} /> Recommendation Audit Log
                      </h3>
                      <div className="space-y-6">
                         {data.ai.auditLog.map((log: any) => (
                           <div key={log.id} className="p-6 bg-white/5 border border-white/10 rounded-[2rem]">
                              <div className="flex justify-between items-center mb-4">
                                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{log.timestamp}</span>
                                 <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">{log.action}</span>
                              </div>
                              <p className="text-xs font-bold text-white italic leading-relaxed mb-6">"{log.recommendation}"</p>
                              <div className="flex justify-between items-center">
                                 <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center text-[8px] font-black text-indigo-400">AI</div>
                                    <span className="text-[9px] font-black text-slate-400 uppercase">Model {log.modelId}</span>
                                 </div>
                                 <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[8px] font-black text-slate-400">US</div>
                                    <span className="text-[9px] font-black text-slate-400 uppercase">{log.user}</span>
                                 </div>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>

                   <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                      <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-slate-400">AI Governance Policies</h3>
                      <div className="space-y-4">
                         {[
                           'Model lineage tracking enabled',
                           'Bias detection automated (Daily)',
                           'Human-in-the-loop for high-risk actions',
                           'Explainability documentation required'
                         ].map((policy, i) => (
                           <div key={i} className="flex items-center gap-4 py-3 border-b border-white/5">
                              <CheckCircle2 size={14} className="text-indigo-400" />
                              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tight">{policy}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </motion.div>
        )}

        {activeTab === 'ANALYTICS' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
                     <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><TrendingUp size={24} /></div>
                     AUM Growth Forecast (Institutional)
                   </h3>
                   <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={data.analytics.forecasts.aum}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                            <XAxis dataKey="month" stroke="#475569" fontSize={10} fontWeight={700} />
                            <YAxis stroke="#475569" fontSize={10} fontWeight={700} />
                            <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem' }} />
                            <Area type="monotone" dataKey="forecast" stroke="#6366f1" strokeWidth={4} fill="#6366f11a" />
                            <Area type="monotone" dataKey="actual" stroke="#10b981" strokeWidth={4} fill="#10b9811a" />
                         </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
                   <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
                     <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><LineChart size={24} /></div>
                     Institutional Revenue Prediction
                   </h3>
                   <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={data.analytics.forecasts.revenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                            <XAxis dataKey="month" stroke="#475569" fontSize={10} fontWeight={700} />
                            <YAxis stroke="#475569" fontSize={10} fontWeight={700} />
                            <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem' }} />
                            <Bar dataKey="forecast" fill="#6366f1" radius={[8, 8, 0, 0]} />
                            <Bar dataKey="actual" fill="#10b981" radius={[8, 8, 0, 0]} />
                         </BarChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 text-center">
                   <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-400">
                      <Activity size={32} />
                   </div>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Global Risk Index</p>
                   <p className="text-4xl font-black text-white italic tracking-tighter">0.12 <span className="text-sm font-black text-emerald-400 ml-2">LOW</span></p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 text-center">
                   <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-400">
                      <Server size={32} />
                   </div>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Capacity Headroom</p>
                   <p className="text-4xl font-black text-white italic tracking-tighter">35% <span className="text-sm font-black text-indigo-400 ml-2">OPTIMAL</span></p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 text-center">
                   <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-400">
                      <Search size={32} />
                   </div>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Prediction Confidence</p>
                   <p className="text-4xl font-black text-white italic tracking-tighter">94% <span className="text-sm font-black text-emerald-400 ml-2">HIGH</span></p>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer / Meta */}
      <div className="fixed bottom-0 left-0 right-0 p-8 flex justify-between items-center pointer-events-none">
         <div className="px-6 py-3 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl pointer-events-auto shadow-2xl">
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2">
                  <Clock size={14} className="text-slate-500" />
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Time: {new Date().toLocaleTimeString()} UTC</span>
               </div>
               <div className="w-px h-4 bg-white/10"></div>
               <div className="flex items-center gap-2">
                  <Eye size={14} className="text-slate-500" />
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Observers: 14</span>
               </div>
            </div>
         </div>
         <div className="px-6 py-3 bg-indigo-600 border border-indigo-500 rounded-2xl pointer-events-auto shadow-2xl shadow-indigo-600/20">
            <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
               <ShieldCheck size={14} /> GOC Secure Session
            </span>
         </div>
      </div>
    </div>
  );
};

export default GlobalOperationsCenter;
