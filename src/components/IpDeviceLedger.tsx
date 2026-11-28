import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, ShieldCheck, Terminal, Cpu, HardDrive, Smartphone, 
  MapPin, Phone, User, Globe, Search, Filter, RefreshCw, X, 
  Check, Play, AlertTriangle, Eye, Power, Lock, Key, Server, 
  Activity, ArrowDownLeft, Radio, Database, Info, UserCheck, Trash2
} from 'lucide-react';

interface SessionItem {
  id: string;
  name: string;
  role: string;
  nodeType: 'NODE' | 'RAIL' | 'APP' | 'HSM';
  appName: string;
  ipAddress: string;
  macAddress: string;
  deviceType: string;
  deviceModel: string;
  os: string;
  phoneNumber: string;
  location: string;
  photoUrl: string;
  initials: string;
  status: 'ACTIVE' | 'IDLE' | 'SUSPENDED';
  mFAVerified: boolean;
  lastAction: string;
  lastActionTime: string;
  authLevel: string;
}

const INITIAL_SESSIONS: SessionItem[] = [
  {
    id: 'SESS-JENNIFER-001',
    name: 'Jennifer Garcia',
    role: 'Principal Architect',
    nodeType: 'NODE',
    appName: 'Secure Enclave v4',
    ipAddress: '192.168.1.145',
    macAddress: '00:1A:2B:3C:4D:5E',
    deviceType: 'Laptop',
    deviceModel: 'Chromebook',
    os: 'ChromeOS',
    phoneNumber: '+1 (555) 0123',
    location: 'San Francisco, CA',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    initials: 'JG',
    status: 'ACTIVE',
    mFAVerified: true,
    lastAction: 'Last sync successful',
    lastActionTime: '2026-07-06 21:25:00',
    authLevel: 'Level 3 - Principal'
  },
  {
    id: 'SESS-JENNIFER-002',
    name: 'Jennifer Garcia',
    role: 'Principal Architect',
    nodeType: 'APP',
    appName: 'Secure Enclave v4',
    ipAddress: '192.168.1.146',
    macAddress: '00:1A:2B:3C:4D:5F',
    deviceType: 'Smartphone',
    deviceModel: 'Samsung Galaxy A16',
    os: 'Android 15',
    phoneNumber: '+1 (555) 0123',
    location: 'San Francisco, CA',
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    initials: 'JG',
    status: 'ACTIVE',
    mFAVerified: true,
    lastAction: 'Last sync successful',
    lastActionTime: '2026-07-06 21:25:00',
    authLevel: 'Level 3 - Principal'
  }
];

const INITIAL_LOGS: { time: string; type: string; message: string }[] = [];

export default function IpDeviceLedger() {
  const [sessions, setSessions] = useState<SessionItem[]>(INITIAL_SESSIONS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'ALL' | 'NODE' | 'RAIL' | 'APP' | 'HSM'>('ALL');
  const [selectedSession, setSelectedSession] = useState<SessionItem | null>(null);
  
  // Interactive Simulation variables
  const [showPhotoModal, setShowPhotoModal] = useState<string | null>(null);
  const [isSimulatingAlert, setIsSimulatingAlert] = useState(false);
  const [customIp, setCustomIp] = useState('2600:1900:0:2105::601');
  const [customDevice, setCustomDevice] = useState('Generic Linux Desktop (Tor Exit Node)');
  const [customPhone, setCustomPhone] = useState('+1 (555) 0199');
  
  // Real-time console log stream simulation
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick a random session and generate a realistic log action
      if (sessions.length === 0) return;
      const randomSession = sessions[Math.floor(Math.random() * sessions.length)];
      if (randomSession.status === 'SUSPENDED') return;

      const actions = [
        `queried secure wallet address ${randomSession.macAddress.substring(0,8)}...`,
        `established mTLS handshake with central controller gateway`,
        `verified local hardware security posture (Attestation code: 0x9A4F)`,
        `transmitted telemetry state packet (Size: 2.4KB, Ping: 12ms)`,
        `audited local double-entry integrity check`
      ];
      const selectedAction = actions[Math.floor(Math.random() * actions.length)];
      
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const newLog = {
        time: timeStr,
        type: Math.random() > 0.85 ? "WARN" : "INFO",
        message: `[${randomSession.id}] ${randomSession.initials} ${randomSession.nodeType}: Session ${selectedAction}`
      };

      setLogs(prev => [newLog, ...prev].slice(0, 40));

      // Update session's last action
      setSessions(prev => prev.map(s => {
        if (s.id === randomSession.id) {
          return {
            ...s,
            lastAction: `Session ${selectedAction}`,
            lastActionTime: `${now.toISOString().split('T')[0]} ${timeStr}`
          };
        }
        return s;
      }));

    }, 8000);

    return () => clearInterval(interval);
  }, [sessions]);

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      const matchSearch = 
        session.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.ipAddress.includes(searchTerm) ||
        session.phoneNumber.includes(searchTerm) ||
        session.appName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.lastAction.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchType = selectedType === 'ALL' || session.nodeType === selectedType;
      
      return matchSearch && matchType;
    });
  }, [sessions, searchTerm, selectedType]);

  // Action: Revoke/Suspend Session
  const toggleSessionStatus = (id: string) => {
    setSessions(prev => prev.map(s => {
      if (s.id === id) {
        const nextStatus = s.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
        // Add log entry
        const now = new Date().toTimeString().split(' ')[0];
        setLogs(l => [
          {
            time: now,
            type: nextStatus === 'SUSPENDED' ? 'SECURITY' : 'SUCCESS',
            message: `[ADMIN] Session ${id} (${s.name}) has been explicitly ${nextStatus === 'SUSPENDED' ? 'REVOKED & BLOCKLISTED' : 'RE-AUTHORIZED'}`
          },
          ...l
        ]);
        
        // Update selectedSession detail view if active
        if (selectedSession && selectedSession.id === id) {
          setSelectedSession(prev => prev ? { ...prev, status: nextStatus } : null);
        }

        return { ...s, status: nextStatus };
      }
      return s;
    }));
  };

  // Action: Inject malicious/unauthorized login alert simulation
  const simulateNewLogin = () => {
    setIsSimulatingAlert(true);
    
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const dateStr = now.toISOString().split('T')[0];

      const malSession: SessionItem = {
        id: `SESS-${Math.floor(1000 + Math.random() * 9000)}`,
        name: "Unknown Client Enclave",
        role: "Unauthorized Remote Terminal",
        nodeType: "RAIL",
        appName: "External API Webhook Endpoint",
        ipAddress: customIp,
        macAddress: "FF:FF:FF:FF:FF:FF",
        deviceType: "Remote Desktop",
        deviceModel: customDevice,
        os: "Unknown Kernel (Anonymous Network)",
        phoneNumber: customPhone,
        location: "Unknown Geolocation (Proxy Detected)",
        photoUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
        initials: "UNK",
        status: "ACTIVE",
        mFAVerified: false,
        lastAction: "Triggered unauthorized SSH payload deployment test",
        lastActionTime: `${dateStr} ${timeStr}`,
        authLevel: "Unauthenticated"
      };

      setSessions(prev => [malSession, ...prev]);
      setSelectedSession(malSession);
      
      setLogs(l => [
        {
          time: timeStr,
          type: "SECURITY",
          message: `[ALERT] SECURITY COMPROMISE WARNING: New session ${malSession.id} connected from ${customIp} without valid OIDC assertion!`
        },
        ...l
      ]);

      setIsSimulatingAlert(false);
    }, 1200);
  };

  // Action: Ban all MacBooks
  const banAllMacBooks = () => {
    setSessions(prev => prev.map(s => {
      if (s.deviceModel.toLowerCase().includes('macbook')) {
        return { ...s, status: 'SUSPENDED' };
      }
      return s;
    }));
    setLogs(l => [
      { time: new Date().toTimeString().split(' ')[0], type: 'SECURITY', message: `[ADMIN] All MacBook devices have been suspended by policy.` },
      ...l
    ]);
  };

  return (
    <div className="space-y-8" id="ip-device-ledger-panel">
      {/* Upper Header Title & Context block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest flex items-center gap-1.5">
            <Radio size={12} className="animate-pulse text-rose-500" />
            Infrastructure Session Surveillance
          </span>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter mt-1">IP/Device Access Ledger</h2>
          <p className="text-slate-400 text-xs mt-1 max-w-2xl">
            Live cryptographic terminal of all active hardware tokens, OIDC secure enclaves, APIs, physical nodes, and rails. Monitor geolocations, registered device configurations, verified contact phone numbers, and authorize active sessions.
          </p>
        </div>

        {/* Live Indicator Stat Block */}
        <div className="flex gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 text-right">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block">Active Sockets</span>
            <div className="flex items-center gap-1.5 justify-end mt-0.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              <span className="text-lg font-black text-white italic">{sessions.filter(s => s.status === 'ACTIVE').length} Active</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 text-right">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block">Suspended Nodes</span>
            <span className="text-lg font-black text-rose-400 italic block mt-0.5">{sessions.filter(s => s.status === 'SUSPENDED').length} Blocked</span>
          </div>
        </div>
      </div>

      {/* Grid Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: List and Filters (Col-Span 7 or 8) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Filters & Search Row */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                <Search size={14} />
              </span>
              <input 
                type="text"
                placeholder="Search IPs, devices, phone numbers, names..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Type Filter Buttons */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-white/10 overflow-x-auto w-full md:w-auto gap-1">
              {(['ALL', 'NODE', 'RAIL', 'APP', 'HSM'] as const).map(type => (
                <button 
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap ${
                    selectedType === type 
                      ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400' 
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {type}s
                </button>
              ))}
            </div>
          </div>

          {/* Active Logged-In Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSessions.map((session) => (
              <div 
                key={session.id}
                onClick={() => setSelectedSession(session)}
                className={`bg-slate-900 hover:bg-slate-800/80 border rounded-3xl p-5 cursor-pointer transition-all duration-300 relative group flex flex-col justify-between h-[15rem] ${
                  selectedSession?.id === session.id 
                    ? 'border-rose-500/50 shadow-lg shadow-rose-500/5 bg-slate-800' 
                    : 'border-slate-800'
                }`}
              >
                {/* Node Top Row Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img 
                        src={session.photoUrl} 
                        alt={session.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-xl object-cover border border-white/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPhotoModal(session.photoUrl);
                        }}
                      />
                      <span className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900 ${
                        session.status === 'ACTIVE' ? 'bg-emerald-500' :
                        session.status === 'IDLE' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xs font-black text-white group-hover:text-rose-400 transition-colors">{session.name}</h3>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                          session.nodeType === 'NODE' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          session.nodeType === 'RAIL' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          session.nodeType === 'HSM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                        }`}>
                          {session.nodeType}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-medium">{session.role}</p>
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-bold text-slate-500">
                    {session.id}
                  </span>
                </div>

                {/* Body details (IP / Phone) */}
                <div className="space-y-2 my-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      <Globe size={10} /> IP Address
                    </span>
                    <span className="text-[10px] font-mono text-slate-300 font-bold">{session.ipAddress}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      <Smartphone size={10} /> Secure Device
                    </span>
                    <span className="text-[9px] font-medium text-slate-300 truncate max-w-[140px] text-right" title={session.deviceModel}>
                      {session.deviceModel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      <Phone size={10} /> Bound Line
                    </span>
                    <span className="text-[10px] font-mono text-slate-300 font-bold">{session.phoneNumber}</span>
                  </div>
                </div>

                {/* Footer details (Last Action) */}
                <div className="border-t border-white/5 pt-3 flex items-center justify-between gap-2 mt-auto">
                  <p className="text-[9px] text-slate-400 truncate max-w-[160px] italic">
                    {session.lastAction}
                  </p>
                  
                  {/* Action button inside card */}
                  <div className="flex gap-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSession(session);
                      }}
                      className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
                      title="Inspect Session details"
                    >
                      <Eye size={11} />
                    </button>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSessionStatus(session.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        session.status === 'SUSPENDED' 
                          ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      }`}
                      title={session.status === 'SUSPENDED' ? "Re-authorize Session" : "Suspend / Revoke Session"}
                    >
                      <Power size={11} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredSessions.length === 0 && (
              <div className="col-span-full bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center">
                <ShieldAlert className="mx-auto text-slate-600 mb-3" size={32} />
                <h4 className="text-sm font-black text-white uppercase">No Logged-In Sockets Found</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  There are no active sessions matching your search or filter configuration. Check spelling or expand filters.
                </p>
              </div>
            )}
          </div>

          {/* Interactive Surveillance Console Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal size={14} className="text-rose-500" />
                  Access Surveillance Auditing Portal
                </h3>
                <p className="text-[10px] text-slate-500">Register new connection attempts to evaluate intrusion logs and telemetry triggers in real-time.</p>
              </div>
              
              <button 
                onClick={banAllMacBooks}
                className="px-4 py-2 bg-rose-900 hover:bg-rose-800 text-rose-100 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors self-start sm:self-auto"
              >
                <ShieldAlert size={12} />
                Ban All MacBooks
              </button>
              <button 
                onClick={simulateNewLogin}
                disabled={isSimulatingAlert}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-600/50 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors self-start sm:self-auto"
              >
                <Activity size={12} className={isSimulatingAlert ? "animate-spin" : ""} />
                {isSimulatingAlert ? "Deploying Socket..." : "Audit Login Attempt"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Audit IP Target</label>
                <input 
                  type="text" 
                  value={customIp}
                  onChange={(e) => setCustomIp(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Terminal Device Model</label>
                <select
                  value={customDevice}
                  onChange={(e) => setCustomDevice(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Chromebook">Chromebook</option>
                  <option value="Galaxy A16">Galaxy A16</option>
                  <option value="Generic Linux Desktop">Generic Linux Desktop</option>
                </select>
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Bound Secure Phone #</label>
                <input 
                  type="text" 
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Detailed Inspector & Logs (Col-Span 4 or 5) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Detailed Inspector Block */}
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 relative">
            <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-white/5 pb-3">
              <UserCheck size={14} className="text-indigo-400" />
              Credentials & Node Inspector
            </h3>

            {selectedSession ? (
              <div className="space-y-6">
                
                {/* Upper Avatar Info */}
                <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-3xl border border-white/5">
                  <img 
                    src={selectedSession.photoUrl} 
                    alt={selectedSession.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white/10"
                    onClick={() => setShowPhotoModal(selectedSession.photoUrl)}
                  />
                  <div>
                    <h4 className="text-sm font-black text-white">{selectedSession.name}</h4>
                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{selectedSession.authLevel}</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">{selectedSession.location}</p>
                  </div>
                </div>

                {/* Surveillance Data Parameters */}
                <div className="space-y-3 text-xs">
                  <div className="bg-slate-950 rounded-2xl p-4 space-y-2 border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">System App Context</span>
                    <p className="text-xs font-bold text-white italic">{selectedSession.appName}</p>
                  </div>

                  <div className="bg-slate-950 rounded-2xl p-4 space-y-2.5 border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Hardware & Connection Security</span>
                    
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">Node ID:</span>
                      <span className="font-mono text-white font-bold">{selectedSession.id}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">IP Socket Address:</span>
                      <span className="font-mono text-white font-bold">{selectedSession.ipAddress}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">MAC Hardware Address:</span>
                      <span className="font-mono text-white font-bold">{selectedSession.macAddress}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">Operating Core:</span>
                      <span className="text-slate-300 font-bold text-right truncate max-w-[150px]" title={selectedSession.os}>
                        {selectedSession.os}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400">E.164 Contact Number:</span>
                      <span className="font-mono text-white font-bold">{selectedSession.phoneNumber}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-white/5">
                      <span className="text-slate-400">mTLS Handshake:</span>
                      <span className="text-emerald-400 font-black flex items-center gap-1 text-[9px] uppercase">
                        <ShieldCheck size={11} /> Verified SEC-2
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950 rounded-2xl p-4 space-y-2 border border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Active State</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black ${
                        selectedSession.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        selectedSession.status === 'IDLE' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {selectedSession.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">
                      &ldquo;{selectedSession.lastAction}&rdquo;
                    </p>
                    <span className="text-[9px] text-slate-500 block mt-1">
                      Time: {selectedSession.lastActionTime}
                    </span>
                  </div>
                </div>

                {/* Revocation Controls */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                        setLogs(l => [
                            { time: new Date().toTimeString().split(' ')[0], type: 'SUCCESS', message: `[SYSTEM] Initiating Healing Sequence for ${selectedSession.name} (${selectedSession.id})...` },
                            { time: new Date().toTimeString().split(' ')[0], type: 'SUCCESS', message: `[SYSTEM] Correcting IP/Device Table for ${selectedSession.ipAddress}` },
                            ...l
                        ]);
                    }}
                    className="flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white"
                  >
                    <Activity size={12} />
                    Heal & Correct
                  </button>
                  <button 
                    onClick={() => toggleSessionStatus(selectedSession.id)}
                    className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 ${
                      selectedSession.status === 'SUSPENDED'
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    <Power size={12} />
                    {selectedSession.status === 'SUSPENDED' ? "Re-Authorize Node" : "Revoke & Block Socket"}
                  </button>

                  <button 
                    onClick={() => {
                      setSessions(prev => prev.filter(s => s.id !== selectedSession.id));
                      setSelectedSession(null);
                      setLogs(l => [
                        {
                          time: new Date().toTimeString().split(' ')[0],
                          type: "SECURITY",
                          message: `[ADMIN] Pruned and deleted session context for ${selectedSession.id}`
                        },
                        ...l
                      ]);
                    }}
                    className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
                    title="Prune / Delete Connection context"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

              </div>
            ) : (
              <div className="text-center py-16 bg-slate-950 rounded-3xl border border-white/5 p-6">
                <Info className="mx-auto text-slate-600 mb-3" size={24} />
                <h4 className="text-xs font-black text-slate-400 uppercase">No Node Selected</h4>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px] mx-auto">
                  Click on any connection row or card in the grid to inspect full identity parameters, photos, hardware states, and security assertions.
                </p>
              </div>
            )}
          </div>

          {/* System Access Logs Terminal */}
          <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Terminal size={14} className="text-indigo-400" />
                Intrusion & Authorization Logs
              </h3>
              <button 
                onClick={() => setLogs(INITIAL_LOGS)}
                className="p-1 hover:bg-white/5 rounded text-slate-500 hover:text-white transition-colors"
                title="Clear / Reset logs"
              >
                <RefreshCw size={11} />
              </button>
            </div>

            <div className="bg-black rounded-2xl p-4 h-64 overflow-y-auto font-mono text-[9px] space-y-2 border border-white/10 leading-relaxed">
              {logs.map((log, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-slate-500 whitespace-nowrap">[{log.time}]</span>
                  <span className={`font-black whitespace-nowrap ${
                    log.type === 'SECURITY' ? 'text-rose-500' :
                    log.type === 'WARN' ? 'text-amber-500' :
                    log.type === 'SUCCESS' ? 'text-emerald-500' :
                    'text-indigo-400'
                  }`}>
                    {log.type}
                  </span>
                  <span className="text-slate-300">{log.message}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Profile Photo Viewer Modal */}
      <AnimatePresence>
        {showPhotoModal && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden p-6 max-w-sm w-full relative shadow-2xl"
            >
              <button 
                onClick={() => setShowPhotoModal(null)}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>

              <div className="space-y-4 text-center mt-2">
                <img 
                  src={showPhotoModal} 
                  alt="High Resolution Profile Asset" 
                  referrerPolicy="no-referrer"
                  className="w-full h-64 rounded-2xl object-cover border border-white/10"
                />
                <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">SEC-2 Trusted Face Profile</h4>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Biometric image logged on the device-anchored decentralized ledger network. Match verified at 100% confidence.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
