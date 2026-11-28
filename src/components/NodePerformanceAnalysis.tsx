import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Server, ShieldAlert, Zap, Clock, AlertTriangle, 
  Lock, RefreshCw, Wrench, Search, Filter, ArrowRight, Eye, 
  CheckCircle2, ChevronRight, BarChart3, Cpu, Radio, ShieldCheck,
  Check, X
} from 'lucide-react';

export interface AlertRule {
  id: string;
  name: string;
  latency: number;
  load: number;
  condition: 'AND' | 'OR';
  enabled: boolean;
}

export interface NodeData {
  id: string;
  latency: string;
  load: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED' | 'FROZEN' | string;
  role: string;
  uptime: number;
  imad?: string;
  omad?: string;
  omid?: string;
  latencyHistory?: number[];
  maintenance?: boolean;
  frozen?: boolean;
  latencyThreshold?: number;
}

interface NodePerformanceAnalysisProps {
  nodes: NodeData[];
  selectedNodeId?: string | null;
  onSelectNode?: (id: string | null) => void;
  onUpdateThreshold?: (id: string, threshold: number) => void;
  onToggleFreeze?: (id: string) => void;
  onRebootNode?: (id: string) => void;
  onToggleMaintenance?: (id: string) => void;
  onSimulateOffline?: (id: string) => void;
  alertRules?: AlertRule[];
  onAddRule?: (rule: AlertRule) => void;
  onRemoveRule?: (id: string) => void;
  onToggleRule?: (id: string) => void;
}

export default function NodePerformanceAnalysis({
  nodes,
  selectedNodeId,
  onSelectNode,
  onUpdateThreshold,
  onToggleFreeze,
  onRebootNode,
  onToggleMaintenance,
  onSimulateOffline,
  alertRules = [],
  onAddRule,
  onRemoveRule,
  onToggleRule
}: NodePerformanceAnalysisProps) {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'OFFLINE' | 'FROZEN' | 'ONLINE' | 'HIGH_LATENCY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(selectedNodeId || null);
  const nodeRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    if (selectedNodeId) {
      setInternalSelectedId(selectedNodeId);
      // Auto-scroll to selected node if available
      setTimeout(() => {
        const el = nodeRefs.current[selectedNodeId];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [selectedNodeId]);

  const handleNodeClick = (id: string) => {
    const nextId = internalSelectedId === id ? null : id;
    setInternalSelectedId(nextId);
    if (onSelectNode) onSelectNode(nextId);
  };

  // Filtered nodes calculation
  const filteredNodes = nodes.filter(node => {
    const isOffline = node.status === 'OFFLINE';
    const isFrozen = node.frozen || node.status === 'FROZEN';
    const isOnline = node.status === 'ONLINE' && !isOffline && !isFrozen;
    const latencyVal = parseInt(node.latency) || 0;
    const threshold = node.latencyThreshold || 50;
    const isHighLatency = latencyVal > threshold && !isOffline && !isFrozen;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSearch = node.id.toLowerCase().includes(q) || 
                          node.role.toLowerCase().includes(q) || 
                          (node.imad && node.imad.toLowerCase().includes(q));
      if (!matchSearch) return false;
    }

    if (activeFilter === 'OFFLINE') return isOffline;
    if (activeFilter === 'FROZEN') return isFrozen;
    if (activeFilter === 'ONLINE') return isOnline;
    if (activeFilter === 'HIGH_LATENCY') return isHighLatency;
    return true;
  });

  const totalNodes = nodes.length;
  const offlineNodesCount = nodes.filter(n => n.status === 'OFFLINE').length;
  const frozenNodesCount = nodes.filter(n => n.frozen || n.status === 'FROZEN').length;
  const onlineNodesCount = nodes.filter(n => n.status === 'ONLINE' && !n.frozen).length;

  const activeFocusNode = nodes.find(n => n.id === internalSelectedId) || (selectedNodeId ? nodes.find(n => n.id === selectedNodeId) : null);

  return (
    <div className="space-y-6 font-mono">
      {/* Top Telemetry Metric Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div 
          onClick={() => setActiveFilter('ALL')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeFilter === 'ALL' ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-500/10' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Total Infrastructure</span>
            <Server className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2 italic">{totalNodes} <span className="text-xs text-slate-500 font-normal">NODES</span></div>
          <div className="text-[10px] text-slate-500 mt-1">Full Grid Coverage</div>
        </div>

        <div 
          onClick={() => setActiveFilter('ONLINE')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeFilter === 'ONLINE' ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-500/10' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Online Operational</span>
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2 italic">{onlineNodesCount}</div>
          <div className="text-[10px] text-emerald-500/70 mt-1">Optimal Latency Sync</div>
        </div>

        <div 
          onClick={() => setActiveFilter('OFFLINE')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeFilter === 'OFFLINE' ? 'bg-rose-950/60 border-rose-500 shadow-lg shadow-rose-500/20 ring-1 ring-rose-500/50' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400 text-[10px] uppercase font-bold tracking-wider">
            <span>Offline Emergencies</span>
            <AlertTriangle className="w-4 h-4 text-rose-500 animate-bounce" />
          </div>
          <div className="text-2xl font-black text-rose-400 mt-2 italic">{offlineNodesCount}</div>
          <div className="text-[10px] text-rose-400/80 mt-1">{offlineNodesCount > 0 ? 'Action Required' : 'All Links Clear'}</div>
        </div>

        <div 
          onClick={() => setActiveFilter('FROZEN')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeFilter === 'FROZEN' ? 'bg-rose-950/60 border-rose-600 shadow-lg shadow-rose-600/20 ring-1 ring-rose-600/50' : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-rose-300 text-[10px] uppercase font-bold tracking-wider">
            <span>Frozen Enclaves</span>
            <Lock className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-300 mt-2 italic">{frozenNodesCount}</div>
          <div className="text-[10px] text-rose-400/80 mt-1">Zero Fund Movement</div>
        </div>
      </div>

      {/* Target Focus Banner if Selected Node Active */}
      {activeFocusNode && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden ${
            activeFocusNode.frozen || activeFocusNode.status === 'FROZEN'
              ? 'bg-rose-950/50 border-rose-600 text-rose-200'
              : activeFocusNode.status === 'OFFLINE'
              ? 'bg-amber-950/50 border-amber-600 text-amber-200'
              : 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200'
          }`}
        >
          <div className="flex items-center gap-3 z-10">
            <div className={`p-2.5 rounded-xl border ${
              activeFocusNode.frozen || activeFocusNode.status === 'FROZEN'
                ? 'bg-rose-900/60 border-rose-500 text-rose-300'
                : activeFocusNode.status === 'OFFLINE'
                ? 'bg-amber-900/60 border-amber-500 text-amber-300'
                : 'bg-indigo-900/60 border-indigo-400 text-indigo-300'
            }`}>
              {activeFocusNode.frozen || activeFocusNode.status === 'FROZEN' ? (
                <Lock className="w-5 h-5 animate-pulse" />
              ) : activeFocusNode.status === 'OFFLINE' ? (
                <AlertTriangle className="w-5 h-5 animate-bounce" />
              ) : (
                <Cpu className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">TARGET INSPECTION NODE:</span>
                <span className="text-base font-black italic tracking-tight uppercase text-white">{activeFocusNode.id}</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                  activeFocusNode.frozen || activeFocusNode.status === 'FROZEN'
                    ? 'bg-rose-900/80 text-rose-300 border-rose-700'
                    : activeFocusNode.status === 'OFFLINE'
                    ? 'bg-amber-900/80 text-amber-300 border-amber-700'
                    : 'bg-emerald-900/80 text-emerald-300 border-emerald-700'
                }`}>
                  {activeFocusNode.frozen || activeFocusNode.status === 'FROZEN' ? 'FROZEN' : activeFocusNode.status}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-1">
                Role: <span className="text-white font-bold">{activeFocusNode.role}</span> • Latency: <span className="text-white font-bold">{activeFocusNode.latency}</span> • Load: <span className="text-white font-bold">{activeFocusNode.load}</span> • Uptime: <span className="text-white font-bold">{activeFocusNode.uptime}%</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 z-10">
            {onRebootNode && (
              <button 
                onClick={() => onRebootNode(activeFocusNode.id)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5 text-indigo-400" /> Reboot
              </button>
            )}
            {onToggleFreeze && (
              <button 
                onClick={() => onToggleFreeze(activeFocusNode.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-all ${
                  activeFocusNode.frozen || activeFocusNode.status === 'FROZEN'
                    ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300 hover:bg-emerald-900'
                    : 'bg-rose-950/80 border-rose-600 text-rose-300 hover:bg-rose-900'
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> 
                {activeFocusNode.frozen || activeFocusNode.status === 'FROZEN' ? 'Unfreeze' : 'Freeze'}
              </button>
            )}
            <button 
              onClick={() => handleNodeClick(activeFocusNode.id)}
              className="p-1.5 text-slate-400 hover:text-white"
              title="Close Focus"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {(['ALL', 'OFFLINE', 'FROZEN', 'ONLINE', 'HIGH_LATENCY'] as const).map(filterKey => (
            <button
              key={filterKey}
              onClick={() => setActiveFilter(filterKey)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border whitespace-nowrap ${
                activeFilter === filterKey
                  ? filterKey === 'OFFLINE' 
                    ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30'
                    : filterKey === 'FROZEN'
                    ? 'bg-rose-700 text-white border-rose-600 shadow-lg shadow-rose-700/30'
                    : 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/30'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {filterKey === 'HIGH_LATENCY' ? 'HIGH LATENCY (>50ms)' : filterKey}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text"
            placeholder="Search Node ID, Role, IMAD..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-64 bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/60 transition-colors font-mono"
          />
        </div>
      </div>

      {/* Node Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredNodes.map(node => {
          const isOffline = node.status === 'OFFLINE';
          const isFrozen = node.frozen || node.status === 'FROZEN';
          const isMaint = node.maintenance;
          const isSelected = internalSelectedId === node.id || selectedNodeId === node.id;
          const latencyInt = parseInt(node.latency) || 0;
          const threshold = node.latencyThreshold || 50;
          const isHighLatency = latencyInt > threshold && !isMaint && !isOffline && !isFrozen;

          return (
            <motion.div
              key={node.id}
              ref={el => { nodeRefs.current[node.id] = el; }}
              onClick={() => handleNodeClick(node.id)}
              whileHover={{ scale: 1.01 }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? isFrozen
                    ? 'bg-rose-950/80 border-rose-500 ring-2 ring-rose-500/80 shadow-xl shadow-rose-500/20'
                    : isOffline
                    ? 'bg-amber-950/80 border-amber-500 ring-2 ring-amber-500/80 shadow-xl shadow-amber-500/20'
                    : 'bg-indigo-950/80 border-indigo-400 ring-2 ring-indigo-400/80 shadow-xl shadow-indigo-500/20'
                  : isFrozen
                  ? 'bg-rose-950/30 border-rose-900/60 hover:border-rose-700/80'
                  : isOffline
                  ? 'bg-amber-950/30 border-amber-900/60 hover:border-amber-700/80'
                  : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    isFrozen ? 'bg-rose-500 animate-pulse' : isOffline ? 'bg-amber-500 animate-ping' : isMaint ? 'bg-amber-400' : isHighLatency ? 'bg-amber-300' : 'bg-emerald-500'
                  }`} />
                  <span className={`text-sm font-black italic tracking-tight ${
                    isFrozen ? 'text-rose-300' : isOffline ? 'text-amber-400' : 'text-white'
                  }`}>
                    {node.id}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                    isFrozen
                      ? 'bg-rose-900/80 text-rose-300 border-rose-700'
                      : isOffline
                      ? 'bg-amber-900/80 text-amber-300 border-amber-700'
                      : isMaint
                      ? 'bg-amber-900/50 text-amber-300 border-amber-800'
                      : 'bg-emerald-900/50 text-emerald-300 border-emerald-800'
                  }`}>
                    {isFrozen ? 'FROZEN' : isOffline ? 'OFFLINE' : isMaint ? 'MAINT' : 'ONLINE'}
                  </span>
                </div>
              </div>

              {/* Sub-details */}
              <div className="text-xs text-slate-400 space-y-1.5 mb-3 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Node Role:</span>
                  <span className="text-slate-200 font-bold">{node.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ping Latency:</span>
                  <span className={`font-bold ${isFrozen ? 'text-rose-400' : isOffline ? 'text-amber-400' : isHighLatency ? 'text-amber-300' : 'text-emerald-400'}`}>
                    {node.latency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">System Load:</span>
                  <span className="text-slate-200 font-bold">{node.load}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Uptime:</span>
                  <span className="text-slate-200 font-bold">{isFrozen ? '0.00%' : `${node.uptime || 99.9}%`}</span>
                </div>
              </div>

              {/* Latency History Sparkline */}
              {node.latencyHistory && node.latencyHistory.length > 0 && (
                <div className="mb-3 bg-slate-950 p-2 rounded-xl border border-slate-800/80">
                  <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase font-bold mb-1">
                    <span>Telemetry Ping Trend</span>
                    <span>Max: {Math.max(...node.latencyHistory)}ms</span>
                  </div>
                  <div className="flex items-end gap-0.5 h-8 pt-1">
                    {node.latencyHistory.slice(-20).map((val, idx) => {
                      const maxVal = Math.max(...node.latencyHistory!, 100);
                      const pct = Math.min(100, Math.max(10, (val / maxVal) * 100));
                      return (
                        <div
                          key={idx}
                          style={{ height: `${pct}%` }}
                          className={`flex-1 rounded-t-sm transition-all ${
                            isFrozen ? 'bg-rose-600' : isOffline ? 'bg-amber-600' : val > threshold ? 'bg-amber-400' : 'bg-emerald-500'
                          }`}
                          title={`${val}ms`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions & Simulation Trigger Toolbar */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-1.5">
                  {onToggleFreeze && (
                    <button
                      onClick={() => onToggleFreeze(node.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1 ${
                        isFrozen 
                          ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300 hover:bg-emerald-900'
                          : 'bg-rose-950/60 border-rose-800 text-rose-400 hover:bg-rose-900'
                      }`}
                      title={isFrozen ? 'Unfreeze Node' : 'Freeze Node'}
                    >
                      <Lock className="w-3 h-3" />
                      {isFrozen ? 'Unfreeze' : 'Freeze'}
                    </button>
                  )}

                  {onSimulateOffline && !isFrozen && (
                    <button
                      onClick={() => onSimulateOffline(node.id)}
                      className="px-2 py-1 bg-amber-950/60 border border-amber-800 text-amber-300 hover:bg-amber-900 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1"
                      title="Simulate Offline Status Change"
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {isOffline ? 'Online' : 'Offline'}
                    </button>
                  )}
                </div>

                <button
                  onClick={() => handleNodeClick(node.id)}
                  className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  {isSelected ? 'Focused' : 'Inspect'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredNodes.length === 0 && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 font-mono">
          <Server className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <p className="text-sm uppercase font-bold text-slate-400">No Nodes Found</p>
          <p className="text-xs mt-1">Try resetting search filters or filter categories above.</p>
        </div>
      )}
    </div>
  );
}
