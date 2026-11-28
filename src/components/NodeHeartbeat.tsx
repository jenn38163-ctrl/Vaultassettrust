import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Server, Zap, HardDrive, Clock, Search, Filter } from 'lucide-react';

const HARDWARE_NODES = [
  { id: 'HSM-MODULE-01', location: 'Reno Secure Enclave', ip: '10.0.4.12' },
  { id: 'HSM-MODULE-02', location: 'London Vault', ip: '10.2.1.44' },
  { id: 'NV-GATEWAY-X1', location: 'Nevada State Hub', ip: '192.168.1.100' },
  { id: 'SGP-EDGE-NODE', location: 'Singapore Cluster', ip: '10.5.0.2' },
  { id: 'CENTURION-CORE', location: 'Mainframe Primary', ip: '2600:1900:0:2105::601' }
];

const SYSTEM_SERVICES = [
  { id: 'cloudflare-warp', name: 'Cloudflare WARP (Client)', critical: false },
  { id: 'hsm-sync', name: 'HSM Synchronization Service', critical: true },
  { id: 'fiduciary-ledger', name: 'Double-Entry Ledger Engine', critical: true },
  { id: 'sentinel-fw', name: 'Sentinel Firewall Hook', critical: true }
];

interface NodePing {
  id: string;
  timestamp: string;
  latency: number;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
}

interface ServiceStatus {
  id: string;
  name: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ERROR';
  uptime: string;
}

export default function NodeHeartbeat() {
  const [pings, setPings] = useState<NodePing[]>([]);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [isCapturing, setIsCapturing] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Initial services state
    setServices(SYSTEM_SERVICES.map(s => ({
      id: s.id,
      name: s.name,
      status: s.id === 'cloudflare-warp' ? 'INACTIVE' : 'ACTIVE',
      uptime: Math.floor(Math.random() * 1000) + 'h'
    })));

    const interval = setInterval(() => {
      if (!isCapturing) return;

      const randomNode = HARDWARE_NODES[Math.floor(Math.random() * HARDWARE_NODES.length)];
      const latency = Math.floor(Math.random() * 45) + 5;
      const status = Math.random() > 0.05 ? 'ONLINE' : 'DEGRADED';
      
      const newPing: NodePing = {
        id: randomNode.id,
        timestamp: new Date().toLocaleTimeString(),
        latency,
        status: status as any
      };

      console.log(`[HEARTBEAT] Ping received from ${randomNode.id} (${randomNode.ip}): ${latency}ms - STATUS: ${status}`);
      
      setPings(prev => [newPing, ...prev].slice(0, 50));
    }, 2000);

    return () => clearInterval(interval);
  }, [isCapturing]);

  const filteredPings = pings.filter(p => 
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-500 animate-pulse" /> Node Heartbeat
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Real-time hardware telemetry & system service integrity</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="text"
              placeholder="Search nodes or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-600 outline-none focus:border-indigo-500/50 transition-all w-64 font-mono"
            />
          </div>
          <button 
            onClick={() => setIsCapturing(!isCapturing)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase font-mono border transition-all ${
              isCapturing 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500 hover:text-white'
            }`}
          >
            {isCapturing ? 'Suspend Stream' : 'Resume Capture'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* System Services Card */}
        <div className="xl:col-span-1 bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" /> Core System Services
            </h3>
            <span className="text-[9px] font-mono text-slate-600 uppercase">Status: Nominal</span>
          </div>
          <div className="space-y-3">
            {services.map(service => (
              <div key={service.id} className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between group hover:border-slate-700 transition-colors">
                <div>
                  <p className="text-[11px] font-black text-white uppercase font-mono group-hover:text-indigo-300 transition-colors">{service.name}</p>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">UPTIME: {service.uptime}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono border ${
                    service.status === 'ACTIVE' 
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                      : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}>
                    {service.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
              <p className="text-[9px] text-indigo-300/80 font-mono italic leading-relaxed">
                Cloudflare WARP client is installed but inactive. Manual service initialization is required in sandbox environments. Use `warp-cli connect` after service start.
              </p>
            </div>
          </div>
        </div>

        {/* Real-time Pings Card */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> Incoming Health Pings
            </h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-[9px] text-slate-500 font-mono uppercase">Healthy</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-rose-500 rounded-full" />
                <span className="text-[9px] text-slate-500 font-mono uppercase">Degraded</span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
            <AnimatePresence initial={false}>
              {filteredPings.map((ping, i) => (
                <motion.div
                  key={i + ping.timestamp}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between group hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg transition-colors ${
                      ping.status === 'DEGRADED' 
                        ? 'bg-rose-500/10 text-rose-500' 
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      <HardDrive size={14} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-black text-white font-mono uppercase">{ping.id}</span>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                          ping.status === 'DEGRADED' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {ping.status}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                        {HARDWARE_NODES.find(n => n.id === ping.id)?.location} • {HARDWARE_NODES.find(n => n.id === ping.id)?.ip}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={`text-[11px] font-black font-mono transition-colors ${
                      ping.latency > 40 ? 'text-amber-400' : 'text-white'
                    }`}>
                      {ping.latency}ms
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono">{ping.timestamp}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredPings.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-30 gap-4">
                {searchTerm ? (
                  <>
                    <Filter className="w-12 h-12 text-slate-600" />
                    <p className="text-[10px] font-mono uppercase tracking-widest text-center">No results match your search filter</p>
                  </>
                ) : (
                  <>
                    <Activity className="w-12 h-12 text-slate-600 animate-pulse" />
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-center">Listening for hardware broadcast...</p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
