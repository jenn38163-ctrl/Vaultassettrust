
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  Zap, 
  Activity, 
  CheckCircle2, 
  RefreshCcw, 
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  History,
  Cpu,
  Wrench
} from 'lucide-react';
import { selfHealingService, HealingSuggestion, Anomaly } from '../services/SelfHealingService';

const SelfHealingMonitor: React.FC = () => {
  const [suggestions, setSuggestions] = useState<HealingSuggestion[]>([]);
  const [activeAnomalies, setActiveAnomalies] = useState<Anomaly[]>([]);
  const [isHealing, setIsHealing] = useState<string | null>(null);

  useEffect(() => {
    const unsubAnomalies = selfHealingService.subscribeAnomalies(setActiveAnomalies);
    const unsubSuggestions = selfHealingService.subscribeSuggestions(setSuggestions);
    
    return () => {
      unsubAnomalies();
      unsubSuggestions();
    };
  }, []);

  const handleHeal = async (suggestionId: string) => {
    setIsHealing(suggestionId);
    await selfHealingService.resolveSuggestion(suggestionId);
    setIsHealing(null);
  };

  const handleHealAll = async () => {
    const pending = suggestions.filter(s => s.status === 'PENDING');
    if (pending.length === 0) return;
    
    setIsHealing('ALL');
    await Promise.all(pending.map(s => selfHealingService.resolveSuggestion(s.id)));
    setIsHealing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Sentinel Self-Healing</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 italic">Real-time Anomaly Rectification</p>
        </div>
        <div className="flex items-center gap-3">
          {activeAnomalies.length > 0 && (
            <button 
              onClick={handleHealAll}
              disabled={isHealing !== null}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <Wrench size={14} className={isHealing === 'ALL' ? 'animate-spin' : ''} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                {isHealing === 'ALL' ? 'Correcting All...' : 'Correct All Anomalies'}
              </span>
            </button>
          )}
           <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
             <Activity size={14} className="text-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Core Integrity: 99.98%</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Anomalies Queue */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-6 bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldAlert size={80} />
            </div>
            <h3 className="text-sm font-black text-rose-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldAlert size={16} /> Detection Queue
            </h3>
            
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {activeAnomalies.length > 0 ? (
                  activeAnomalies.map(anomaly => (
                    <motion.div
                      key={anomaly.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="p-4 bg-white/5 border border-white/10 rounded-2xl group hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                          anomaly.severity === 'CRITICAL' ? 'bg-rose-500 text-white' :
                          anomaly.severity === 'HIGH' ? 'bg-orange-500 text-white' : 'bg-slate-700 text-slate-300'
                        }`}>
                          {anomaly.severity}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">{anomaly.id}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-200 leading-tight">{anomaly.description}</p>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-10 text-center flex flex-col items-center gap-3">
                    <CheckCircle2 size={32} className="text-emerald-500/30" />
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">All systems nominal</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-[2rem] shadow-sm">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               <Cpu size={14} /> System Health Overview
             </h3>
             <div className="space-y-4">
                <HealthBar label="Network Layer" percentage={98} color="emerald" />
                <HealthBar label="Vault Storage" percentage={100} color="emerald" />
                <HealthBar label="Auth Bridge" percentage={95} color="amber" />
                <HealthBar label="TFX Pipeline" percentage={88} color="amber" />
             </div>
          </div>
        </div>

        {/* Healing Suggestions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm min-h-[400px]">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                 <Zap size={16} className="text-amber-500" /> Correction Engine
               </h3>
               <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <RefreshCcw size={12} /> Auto-Scan Active
               </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {suggestions.map(suggestion => (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`p-6 border rounded-[2rem] transition-all relative overflow-hidden ${
                      suggestion.status === 'RESOLVED' 
                        ? 'bg-emerald-50 border-emerald-100 opacity-60' 
                        : 'bg-slate-50 border-slate-100 hover:border-indigo-200 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                      <div className="space-y-2 max-w-md">
                        <div className="flex items-center gap-3">
                          <h4 className="font-black text-slate-900 uppercase tracking-tighter">{suggestion.title}</h4>
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase ${
                            suggestion.type === 'AUTOMATIC' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {suggestion.type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium capitalize italic">{suggestion.action}</p>
                        <div className="flex items-center gap-2 text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                          <CheckCircle2 size={12} /> Expected Result: {suggestion.impact}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {suggestion.status === 'RESOLVED' ? (
                          <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-widest text-[10px]">
                            <ShieldCheck size={20} /> Corrected
                          </div>
                        ) : (
                          <button
                            onClick={() => handleHeal(suggestion.id)}
                            disabled={isHealing !== null}
                            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${
                              suggestion.type === 'AUTOMATIC'
                                ? 'bg-[#0f172a] text-white hover:bg-slate-800'
                                : 'bg-white border border-slate-200 text-slate-900 hover:border-slate-300 shadow-sm'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {isHealing === suggestion.id ? (
                              <>
                                <RefreshCcw size={14} className="animate-spin" /> Rectifying...
                              </>
                            ) : (
                              <>
                                {suggestion.type === 'AUTOMATIC' ? 'Execute Correction' : 'Approve Fix'} <ArrowRight size={14} />
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {suggestions.length === 0 && (
                <div className="py-20 text-center flex flex-col items-center gap-6">
                   <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                     <ShieldCheck size={32} className="text-slate-200" />
                   </div>
                   <div className="space-y-1">
                     <p className="text-sm font-black text-slate-900 uppercase tracking-widest">Zero Threats Detected</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase italic tracking-widest">Continuous scan running at 5ms latency</p>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const HealthBar: React.FC<{ label: string; percentage: number; color: 'emerald' | 'amber' | 'rose' }> = ({ label, percentage, color }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
      <span className="text-slate-400">{label}</span>
      <span className={color === 'emerald' ? 'text-emerald-500' : color === 'amber' ? 'text-amber-500' : 'text-rose-500'}>{percentage}%</span>
    </div>
    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        className={`h-full ${
          color === 'emerald' ? 'bg-emerald-500' : 
          color === 'amber' ? 'bg-amber-500' : 'bg-rose-500'
        }`}
      />
    </div>
  </div>
);

export default SelfHealingMonitor;
