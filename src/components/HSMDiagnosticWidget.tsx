import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Activity, RefreshCw, AlertCircle, Cpu, Zap } from 'lucide-react';
import { hsmService, HSMStatus } from '../services/HSMService';

const HSMDiagnosticWidget: React.FC = () => {
  const [status, setStatus] = useState<HSMStatus>('OPERATIONAL');
  const [health, setHealth] = useState(100);
  const [lastHeartbeat, setLastHeartbeat] = useState<Date>(new Date());
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const unsubscribe = hsmService.subscribe((newStatus, newHealth) => {
      setStatus(newStatus);
      setHealth(newHealth);
      setLastHeartbeat(new Date());
      if (newStatus === 'RESETTING') {
        setIsResetting(true);
      } else {
        setIsResetting(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleReset = async () => {
    await hsmService.resetHSM();
  };

  const getStatusColor = () => {
    switch (status) {
      case 'OPERATIONAL': return 'text-emerald-400';
      case 'DEGRADED': return 'text-amber-400';
      case 'DISCONNECTED': return 'text-rose-400';
      case 'RESETTING': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  const getStatusBg = () => {
    switch (status) {
      case 'OPERATIONAL': return 'bg-emerald-500/10';
      case 'DEGRADED': return 'bg-amber-500/10';
      case 'DISCONNECTED': return 'bg-rose-500/10';
      case 'RESETTING': return 'bg-blue-500/10';
      default: return 'bg-slate-500/10';
    }
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-lg">
            <Cpu className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-tight">HSM Diagnostic</h3>
            <p className="text-[9px] text-slate-500 font-mono tracking-tighter">HARDWARE SECURITY MODULE • ACTIVE</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${status === 'OPERATIONAL' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
          <span className={`text-[10px] font-mono font-bold ${getStatusColor()}`}>{status}</span>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        <div className="p-3 bg-slate-950/40 border border-slate-800/50 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Signal Health</span>
            <span className="text-[10px] font-mono text-slate-300">{health}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              initial={false}
              animate={{ width: `${health}%`, backgroundColor: health > 70 ? '#10b981' : health > 30 ? '#f59e0b' : '#f43f5e' }}
              className="h-full rounded-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-slate-950/20 border border-slate-800 rounded flex flex-col gap-1">
            <span className="text-[8px] text-slate-500 uppercase">Heartbeat</span>
            <div className="flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-indigo-400" />
              <span className="text-[10px] font-mono text-slate-300">{lastHeartbeat.toLocaleTimeString([], { hour12: false })}</span>
            </div>
          </div>
          <div className="p-2 bg-slate-950/20 border border-slate-800 rounded flex flex-col gap-1">
            <span className="text-[8px] text-slate-500 uppercase">Integrity</span>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] font-mono text-slate-300">VERIFIED</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handleReset}
          disabled={isResetting}
          className={`w-full py-2.5 rounded-lg border transition-all flex items-center justify-center gap-2 group ${
            isResetting 
              ? 'bg-blue-500/10 border-blue-500/30 text-blue-400 cursor-wait' 
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-600 active:scale-[0.98]'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : 'group-hover:rotate-180 duration-500'}`} />
          <span className="text-[10px] font-bold uppercase tracking-widest">{isResetting ? 'REBOOTING HSM...' : 'RESET CONNECTION'}</span>
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[9px] text-slate-600 font-mono">
          <Zap className="w-2.5 h-2.5" />
          <span>FIPS 140-3 LEVEL 4</span>
        </div>
        <div className="text-[8px] text-slate-700 font-mono">ID: HSM-SEC-ALPH-01</div>
      </div>
    </div>
  );
};

export default HSMDiagnosticWidget;
