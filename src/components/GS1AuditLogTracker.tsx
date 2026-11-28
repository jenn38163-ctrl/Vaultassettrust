import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, AlertTriangle, CheckCircle, Zap, 
  History, ShieldCheck, Database, Search, 
  Filter, ArrowRight, Loader2, Info
} from 'lucide-react';

export interface GS1AuditEvent {
  id: string;
  timestamp: string;
  assetId: string;
  giai: string;
  type: 'EPCIS_MISMATCH' | 'MALFORMED_GIAI' | 'LOCATION_ID_MISSING' | 'REGISTRY_EXPIRED';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  description: string;
  status: 'PENDING' | 'RESOLVED';
}

interface Props {
  onFix?: (event: GS1AuditEvent) => void;
}

export const GS1AuditLogTracker: React.FC<Props> = ({ onFix }) => {
  const [events, setEvents] = useState<GS1AuditEvent[]>([
    {
      id: 'EVT-001',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      assetId: 'AG-SCRP-RECO',
      giai: 'urn:epc:id:giai:0860000.AGSCRP',
      type: 'EPCIS_MISMATCH',
      severity: 'CRITICAL',
      description: 'Physical asset tag hash does not match EPCIS 2.0 registry signature.',
      status: 'PENDING'
    },
    {
      id: 'EVT-002',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      assetId: 'AU-ALLOC-01',
      giai: 'urn:epc:id:giai:0860000.AU001',
      type: 'LOCATION_ID_MISSING',
      severity: 'WARNING',
      description: 'Global Location Number (GLN) not detected for transit waypoint.',
      status: 'PENDING'
    },
    {
      id: 'EVT-003',
      timestamp: new Date(Date.now() - 900000).toISOString(),
      assetId: 'ASST-003',
      giai: 'urn:epc:id:giai:0860000.ASST-003SLV-CMX-994',
      type: 'REGISTRY_EXPIRED',
      severity: 'WARNING',
      description: 'GS1 registry lease expired on COMEX node. Renewal required.',
      status: 'PENDING'
    }
  ]);

  const [filter, setFilter] = useState<string>('');
  const [isFixing, setIsFixing] = useState<string | null>(null);

  const handleQuickFix = async (event: GS1AuditEvent) => {
    setIsFixing(event.id);
    // Simulate API call to fix data
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setEvents(prev => prev.map(e => 
      e.id === event.id ? { ...e, status: 'RESOLVED' as const } : e
    ));
    setIsFixing(null);
    if (onFix) onFix(event);
  };

  const filteredEvents = events.filter(e => 
    e.assetId.includes(filter) || 
    e.description.toLowerCase().includes(filter.toLowerCase()) ||
    e.type.includes(filter.toUpperCase())
  );

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-[2.5rem] overflow-hidden flex flex-col h-[500px]">
      {/* Header */}
      <div className="p-6 bg-slate-900 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl">
            <Activity size={18} className="text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Real-Time GS1 Integrity Log</h3>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Continuous Compliance Monitoring</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Search events..."
              className="bg-slate-950 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-[10px] text-white focus:outline-none focus:border-indigo-500 w-40 transition-all"
            />
          </div>
          <button className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors">
            <Filter size={14} />
          </button>
        </div>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
        <AnimatePresence initial={false}>
          {filteredEvents.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-2xl border transition-all ${
                event.status === 'RESOLVED' 
                  ? 'bg-emerald-500/5 border-emerald-500/10 opacity-60' 
                  : 'bg-slate-900 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  <div className={`mt-1 p-2 rounded-xl h-fit ${
                    event.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400' :
                    event.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400' :
                    'bg-amber-500/10 text-amber-400'
                  }`}>
                    {event.status === 'RESOLVED' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{event.timestamp.split('T')[1].slice(0, 8)}</span>
                      <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${
                        event.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-400' :
                        event.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' :
                        'bg-amber-500/20 text-amber-400'
                      }`}>
                        {event.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      {event.assetId}
                      <span className="text-[9px] text-slate-500 font-mono">[{event.giai.split(':').pop()}]</span>
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>

                {event.status === 'PENDING' && (
                  <button 
                    onClick={() => handleQuickFix(event)}
                    disabled={isFixing === event.id}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
                  >
                    {isFixing === event.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Zap size={12} />
                    )}
                    Quick Fix
                  </button>
                )}
                
                {event.status === 'RESOLVED' && (
                  <div className="shrink-0 flex items-center gap-1 text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                    <ShieldCheck size={12} />
                    Secured
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredEvents.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-10">
            <History size={40} className="text-slate-800 mb-4" />
            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">No Integrity Events</h4>
            <p className="text-[10px] text-slate-600 mt-1 max-w-[200px]">
              All GS1 endpoints are currently reporting 100% data fidelity.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 bg-slate-900 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4 text-[8px] font-black uppercase tracking-widest text-slate-500">
          <div className="flex items-center gap-1.5">
            <Database size={10} className="text-indigo-500" />
            Registry: EPCIS-GLOBAL
          </div>
          <div className="flex items-center gap-1.5">
            <Info size={10} className="text-amber-500" />
            Uptime: 99.998%
          </div>
        </div>
        <button className="text-[8px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
          Export Spool
          <ArrowRight size={10} />
        </button>
      </div>
    </div>
  );
};
