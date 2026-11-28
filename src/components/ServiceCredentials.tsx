import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Key, 
  Copy, 
  Check, 
  UserCircle, 
  ShieldCheck, 
  Lock, 
  Clock,
  ExternalLink,
  Search,
  ChevronDown,
  LayoutGrid,
  Zap,
  Network,
  Settings,
  Mail,
  MoreHorizontal,
  X,
  Upload,
  Plus,
  FileText,
  Activity,
  HardDrive,
  Cpu,
  RefreshCw,
  CreditCard,
  Terminal,
  ShieldAlert
} from 'lucide-react';
import { mtlsService } from '../services/MtlsService';

export default function ServiceCredentials({ addToast }: { addToast?: (message: string) => void }) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [isMtlsModalOpen, setIsMtlsModalOpen] = useState(false);

  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<'Free' | 'Pro' | 'Business' | 'Enterprise'>('Free');
  const [caCert, setCaCert] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeHandshakeNodeId, setActiveHandshakeNodeId] = useState<string | null>(null);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const [alertSettings, setAlertSettings] = useState({
    emailEnabled: true,
    toastEnabled: true,
    thresholdDays: 30
  });

  const [invoices, setInvoices] = useState([
    { id: 'INV-2026-001', date: '2026-06-01', amount: '$25.00', status: 'Paid' },
    { id: 'INV-2026-002', date: '2026-07-01', amount: '$25.00', status: 'Outstanding' },
  ]);

  const [nodes, setNodes] = useState([
    { id: 'node-01', name: 'Alpha-Edge-01', status: 'Active', latency: '12ms', lastSync: '2m ago', expiry: '2026-08-15' },
    { id: 'node-02', name: 'Beta-Vault-02', status: 'Active', latency: '24ms', lastSync: '5m ago', expiry: '2026-07-20' },
    { id: 'node-03', name: 'Gamma-Relay-03', status: 'Inactive', latency: '--', lastSync: '1h ago', expiry: '2026-07-05' },
  ]);

  const [syncLogs, setSyncLogs] = useState([
    { timestamp: new Date(Date.now() - 3600000).toISOString(), message: "Daily sync completed. 1 node (Gamma-Relay-03) entering critical expiration window.", type: 'warning' },
    { timestamp: new Date(Date.now() - 86400000).toISOString(), message: "Scheduled CA validation check: All root signatures verified.", type: 'success' },
  ]);

  const [isSyncing, setIsSyncing] = useState(false);

  const runDiagnostic = async (nodeId: string, nodeName: string) => {
    if (activeHandshakeNodeId) return;
    
    setActiveHandshakeNodeId(nodeId);
    setRetryAttempt(0);

    const result = await mtlsService.performHandshake(nodeId, nodeName, 3);
    
    setActiveHandshakeNodeId(null);
    setRetryAttempt(0);

    // Update node status locally for immediate feedback
    setNodes(prev => prev.map(n => 
      n.id === nodeId 
        ? { 
            ...n, 
            status: result.status === 'SUCCESS' ? 'Active' : 'Inactive',
            latency: result.status === 'SUCCESS' ? `${result.latency}ms` : '--',
            lastSync: 'Just now'
          } 
        : n
    ));

    if (result.status === 'FAILURE' && addToast) {
      addToast(`CRITICAL: mTLS Handshake failed for ${nodeName} after 3 automated retries.`);
    }

    const newLog = {
      timestamp: new Date().toISOString(),
      message: result.status === 'SUCCESS' 
        ? `Diagnostic: Handshake successful for ${nodeName} after ${result.attempts} attempts.`
        : `Diagnostic Critical: Handshake failed for ${nodeName} after 3 retries.`,
      type: result.status === 'SUCCESS' ? 'success' : 'critical'
    };
    setSyncLogs(prev => [newLog, ...prev]);
  };

  // Simulated Background Worker
  React.useEffect(() => {
    const workerInterval = setInterval(() => {
      setIsSyncing(true);
      
      setTimeout(() => {
        const expiringNodes = nodes.filter(n => {
          const expiryDate = new Date(n.expiry);
          const diffDays = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          return diffDays <= alertSettings.thresholdDays;
        });

        const newLog = {
          timestamp: new Date().toISOString(),
          message: expiringNodes.length > 0 
            ? `Sync Alert: ${expiringNodes.length} nodes found with expiring certificates within ${alertSettings.thresholdDays}d.`
            : `Routine Sync: All ${nodes.length} nodes verified against Root CA.`,
          type: expiringNodes.some(n => {
             const diff = (new Date(n.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
             return diff < 7;
          }) ? 'critical' : expiringNodes.length > 0 ? 'warning' : 'success'
        };

        setSyncLogs(prev => [newLog, ...prev].slice(0, 50));
        setIsSyncing(false);
      }, 2000);
    }, 30000); // Run every 30 seconds for demonstration, simulating "daily" checks

    return () => clearInterval(workerInterval);
  }, [nodes, alertSettings.thresholdDays]);

  const credentials = {
    name: "JMG REMIC INC",
    clientId: "fde996411ebc9ef060332fab2c2208c9.access",
    clientSecret: "e8c8106e23b709cdeb6a0e8fad75fce6163ff21f39cb216c80d13bc7f02d10ec",
    duration: "Non-expiring",
    account: "Jmgr20255@gmail.com"
  };

  const copyToClipboard = (text: string, type: 'id' | 'secret') => {
    navigator.clipboard.writeText(text);
    if (type === 'id') {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCaCert(file.name);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300 font-sans selection:bg-indigo-500/30" id="service-credentials-dashboard">
      {/* Top Header / Breadcrumbs */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-slate-900 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 font-mono">
            <span>{credentials.account}'s Account</span>
            <ChevronDown size={14} />
          </div>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-mono">
            <Key size={14} />
            <span>Access controls</span>
            <ChevronDown size={14} />
            <span>Service credentials</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-slate-900/50 border border-slate-800 rounded-full pl-9 pr-4 py-1.5 text-xs outline-none focus:border-indigo-500/50 transition-all w-64"
            />
          </div>
          <button className="p-2 text-slate-500 hover:text-white transition-colors">
            <Settings size={18} />
          </button>
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-black text-xs">
            JG
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Nav Menu (Mocking the Cloudflare structure) */}
        <div className="w-64 border-r border-slate-900 bg-slate-950 p-6 overflow-y-auto custom-scrollbar space-y-8 hidden lg:block">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Main</p>
            <NavItem icon={LayoutGrid} label="Overview" />
            <NavItem icon={Zap} label="Insights & Logs" />
            <NavItem icon={UserCircle} label="Team & Resources" />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Networks</p>
            <NavItem icon={Network} label="Overview" />
            <NavItem icon={ChevronDown} label="Connectors" />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2 bg-slate-900/30 py-1 rounded">Access controls</p>
            <NavItem icon={Shield} label="Overview" />
            <NavItem icon={Lock} label="Applications" />
            <NavItem icon={ShieldCheck} label="Policies" />
            <NavItem icon={Key} label="Service credentials" active />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Findings</p>
            <NavItem icon={Mail} label="Email security" />
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-2 mb-2">Account</p>
            <NavItem 
              icon={CreditCard} 
              label="Billing & Invoices" 
              onClick={() => setIsBillingModalOpen(true)} 
            />
            <NavItem icon={Settings} label="Account Settings" />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto bg-slate-950 p-8 lg:p-12 space-y-10 custom-scrollbar">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl space-y-8"
          >
            <div className="flex justify-between items-end border-b border-slate-900 pb-6">
              <div>
                <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic italic-weight-900">Service credentials</h1>
                <p className="text-sm text-slate-500 font-mono mt-1">Manage and rotate tokens for automated access via JMG REMIC INC.</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsMtlsModalOpen(true)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2"
                >
                  <Lock size={14} />
                  mTLS Config
                </button>
                <button 
                  onClick={() => setIsBillingModalOpen(true)}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-400 hover:text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2"
                >
                  <CreditCard size={14} />
                  Billing
                </button>
                <button className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all active:scale-95">
                  Create Service Token
                </button>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-[2.5rem] p-10 space-y-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <ShieldCheck size={120} className="text-indigo-500" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em]">
                  <Key size={14} />
                  <span>JMG REMIC INC Token</span>
                </div>
                <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">{credentials.name}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono mb-2">Service Token Duration</p>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-emerald-500" />
                      <span className="text-lg font-bold text-emerald-500 font-mono italic">{credentials.duration}</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-800/50">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono mb-2">Last Rotated</p>
                    <p className="text-xs text-slate-400 font-mono">July 04, 2026 // 12:18 PM</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center gap-4">
                    <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white uppercase font-mono tracking-widest">Header Required</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">CF-Access-Client-Id & Secret</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 italic">
                    <AlertCircle size={12} />
                    <span>Client secret is only displayed during creation. Save securely.</span>
                  </div>
                </div>
              </div>

              {/* Credential Fields */}
              <div className="space-y-8 pt-8 border-t border-slate-800">
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Header and client ID</label>
                    <span className="text-[9px] text-slate-600 font-mono">CF-Access-Client-Id</span>
                  </div>
                  <div className="group relative">
                    <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 pr-14 text-sm text-indigo-300 font-mono selection:bg-indigo-500/40 truncate">
                      {credentials.clientId}
                    </div>
                    <button 
                      onClick={() => copyToClipboard(credentials.clientId, 'id')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900 hover:bg-indigo-500 text-slate-500 hover:text-white border border-slate-800 rounded-xl transition-all"
                      title="Click to copy"
                    >
                      {copiedId ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Header and client secret</label>
                    <span className="text-[9px] text-slate-600 font-mono">CF-Access-Client-Secret</span>
                  </div>
                  <div className="group relative">
                    <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 pr-14 text-sm text-rose-300 font-mono selection:bg-rose-500/40 truncate">
                      {credentials.clientSecret}
                    </div>
                    <button 
                      onClick={() => copyToClipboard(credentials.clientSecret, 'secret')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900 hover:bg-rose-500 text-slate-500 hover:text-white border border-slate-800 rounded-xl transition-all"
                      title="Click to copy"
                    >
                      {copiedSecret ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8"><InstitutionalGatewayConsole />
              <div className="my-8 border-t border-slate-800" />
              <FiservCertificationConsole /></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard label="Active Requests" value="1.2k" trend="+12%" />
              <StatsCard label="Policies" value="8" sub="JMG Access Group" />
              <StatsCard label="Applications" value="4" sub="REMIC Portal" />
            </div>

            {/* Notification & Alert Settings Section */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-10 space-y-8">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Notification Settings</h3>
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Configure certificate expiration alerts</p>
                </div>
                <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
                  <Activity size={20} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Toggles */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-2xl">
                    <div className="space-y-1">
                      <p className="text-xs font-black text-white uppercase font-mono">Email Alerts</p>
                      <p className="text-[9px] text-slate-600 font-mono uppercase">Send notifications to admin</p>
                    </div>
                    <button 
                      onClick={() => setAlertSettings(prev => ({ ...prev, emailEnabled: !prev.emailEnabled }))}
                      className={`w-10 h-5 rounded-full transition-all relative ${alertSettings.emailEnabled ? 'bg-indigo-500' : 'bg-slate-800'}`}
                    >
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${alertSettings.emailEnabled ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-950/50 border border-slate-800 rounded-2xl">
                    <div className="space-y-1">
                      <p className="text-xs font-black text-white uppercase font-mono">Toast Alerts</p>
                      <p className="text-[9px] text-slate-600 font-mono uppercase">Show dashboard notifications</p>
                    </div>
                    <button 
                      onClick={() => setAlertSettings(prev => ({ ...prev, toastEnabled: !prev.toastEnabled }))}
                      className={`w-10 h-5 rounded-full transition-all relative ${alertSettings.toastEnabled ? 'bg-indigo-500' : 'bg-slate-800'}`}
                    >
                      <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${alertSettings.toastEnabled ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>
                </div>

                {/* Range Slider */}
                <div className="p-6 bg-slate-950/50 border border-slate-800 rounded-3xl space-y-6">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-white uppercase font-mono">Warning Days Threshold</p>
                    <p className="text-[9px] text-slate-600 font-mono uppercase">Trigger alerts before expiry</p>
                  </div>
                  <div className="space-y-4">
                    <input 
                      type="range" 
                      min="7" 
                      max="90" 
                      value={alertSettings.thresholdDays}
                      onChange={(e) => setAlertSettings(prev => ({ ...prev, thresholdDays: parseInt(e.target.value) }))}
                      className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between items-center font-mono">
                      <span className="text-[10px] text-slate-600">7 Days</span>
                      <span className="text-2xl font-black text-indigo-400 italic tracking-tighter">{alertSettings.thresholdDays}d</span>
                      <span className="text-[10px] text-slate-600">90 Days</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Background Worker Sync Logs */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-[2.5rem] p-10 space-y-8">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Security Sync Logs</h3>
                    {isSyncing && (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="text-indigo-400"
                      >
                        <RefreshCw size={14} />
                      </motion.div>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Automated CA & node expiration background worker</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest font-mono border ${
                  isSyncing 
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' 
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}>
                  {isSyncing ? 'Worker Active' : 'System Synced'}
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden">
                <div className="max-h-60 overflow-y-auto custom-scrollbar divide-y divide-slate-800/50">
                  {syncLogs.length > 0 ? (
                    syncLogs.map((log, i) => (
                      <div key={i} className="p-4 flex gap-4 hover:bg-slate-900/50 transition-colors">
                        <div className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                          log.type === 'critical' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' :
                          log.type === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`} />
                        <div className="space-y-1">
                          <p className={`text-[11px] font-mono leading-relaxed ${
                            log.type === 'critical' ? 'text-rose-300' :
                            log.type === 'warning' ? 'text-amber-200' : 'text-slate-300'
                          }`}>
                            {log.message}
                          </p>
                          <p className="text-[9px] text-slate-600 font-mono uppercase">
                            {new Date(log.timestamp).toLocaleTimeString()} • {new Date(log.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-10 text-center space-y-2">
                      <Activity size={32} className="mx-auto text-slate-800" />
                      <p className="text-[10px] text-slate-600 font-mono uppercase tracking-widest">No sync logs available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Billing Modal */}
      <AnimatePresence>
        {isBillingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBillingModalOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-8 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-400">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Billing & Subscription</h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-0.5">Manage plans, invoices, and API-driven upgrades</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsBillingModalOpen(false)}
                  className="p-2 text-slate-500 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-10 custom-scrollbar">
                {/* Plan Selection */}
                <section className="space-y-6">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <LayoutGrid size={14} className="text-emerald-400" /> Current Plan Tier
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {(['Free', 'Pro', 'Business', 'Enterprise'] as const).map(plan => (
                      <div 
                        key={plan}
                        onClick={() => setCurrentPlan(plan)}
                        className={`p-6 rounded-[2rem] border transition-all cursor-pointer relative overflow-hidden group ${
                          currentPlan === plan 
                          ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10' 
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="relative z-10 space-y-2">
                          <p className={`text-xs font-black uppercase italic ${currentPlan === plan ? 'text-emerald-400' : 'text-slate-500'}`}>{plan}</p>
                          <p className="text-lg font-black text-white italic">
                            {plan === 'Free' ? '$0' : plan === 'Pro' ? '$25' : plan === 'Business' ? '$200' : 'Custom'}
                          </p>
                        </div>
                        {currentPlan === plan && (
                          <div className="absolute top-4 right-4">
                            <Check size={16} className="text-emerald-500" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* API Upgrade CLI Simulation */}
                <section className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                      <Terminal size={14} className="text-emerald-400" /> API-Driven Subscription
                    </h4>
                    <span className="text-[9px] text-slate-600 font-mono uppercase">Automate upgrades via Client V4 API</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 p-6 rounded-[2rem] space-y-4 font-mono">
                    <div className="space-y-2">
                      <p className="text-[10px] text-slate-500 italic"># Upgrade zone plan to Business tier</p>
                      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-[11px] text-indigo-300 leading-relaxed group relative">
                        curl -X PUT "https://api.cloudflare.com/client/v4/zones/{"{zone_id}"}/subscription" \<br/>
                        &nbsp;&nbsp;--header "Authorization: Bearer {"{API_TOKEN}"}" \<br/>
                        &nbsp;&nbsp;--header "Content-Type: application/json" \<br/>
                        &nbsp;&nbsp;--data '{"{ \"rate_plan\": { \"id\": \"business\" } }"}'
                        <button className="absolute right-4 top-4 text-slate-700 hover:text-white transition-all opacity-0 group-hover:opacity-100">
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Recent Invoices */}
                <section className="space-y-6">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <FileText size={14} className="text-emerald-400" /> Recent Invoices
                  </h4>
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/50">
                    {invoices.map(invoice => (
                      <div key={invoice.id} className="p-5 flex items-center justify-between hover:bg-slate-900/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-xl bg-slate-900 text-slate-500`}>
                            <FileText size={18} />
                          </div>
                          <div>
                            <p className="text-[11px] font-black text-white uppercase font-mono">{invoice.id}</p>
                            <p className="text-[9px] text-slate-500 font-mono uppercase">{invoice.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <p className="text-[11px] font-bold text-white font-mono">{invoice.amount}</p>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold ${
                            invoice.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {invoice.status}
                          </span>
                          <button className="p-2 text-slate-600 hover:text-white transition-colors">
                            <ExternalLink size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="p-8 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-4">
                <button 
                  onClick={() => setIsBillingModalOpen(false)}
                  className="px-6 py-3 text-slate-500 hover:text-slate-300 text-xs font-black uppercase tracking-widest transition-colors"
                >
                  Close
                </button>
                <button className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all active:scale-95">
                  Save Payment Method
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* mTLS Modal */}
      <AnimatePresence>
        {isMtlsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMtlsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-8 border-b border-slate-800 bg-slate-900/50">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
                    <Shield size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">mTLS Hardware Orchestrator</h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-0.5">Manage root CA and node-specific secure tunnels</p>
                  </div>
                </div>
                <div className="hidden lg:flex flex-col items-end px-8 border-l border-slate-800">
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Team Domain</span>
                  <code className="text-[11px] font-mono text-indigo-400 font-bold">purple-lab-8394.cloudflareaccess.com</code>
                </div>
                <button 
                  onClick={() => setIsMtlsModalOpen(false)}
                  className="p-2 text-slate-500 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-10 custom-scrollbar">
                {/* CA Cert Management */}
                <section className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                      <Lock size={14} className="text-indigo-400" /> Root CA Certificate
                    </h4>
                    {caCert && (
                      <span className="text-[10px] text-emerald-500 font-mono font-bold flex items-center gap-1">
                        <Check size={12} /> Active Cert
                      </span>
                    )}
                  </div>
                  
                  {/* Instructions for generating certs */}
                  <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-2 text-indigo-400 font-black text-[10px] uppercase tracking-widest">
                      <Terminal size={14} />
                      <span>Generation Guide (OpenSSL)</span>
                    </div>
                    <div className="space-y-3 font-mono text-[10px] leading-relaxed">
                      <div className="space-y-1">
                        <p className="text-slate-500 italic"># 1. Create your root CA (RSA-4096)</p>
                        <code className="block bg-slate-950 p-2 rounded border border-slate-800 text-slate-300">
                          openssl genrsa -out ca-key.pem 4096<br/>
                          openssl req -new -x509 -key ca-key.pem -out ca-cert.pem -days 3650
                        </code>
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-500 italic"># 2. Issue ECDSA P-384 cert for node (Hardware-optimized)</p>
                        <code className="block bg-slate-950 p-2 rounded border border-slate-800 text-slate-300">
                          openssl ecparam -genkey -name secp384r1 -out node.key<br/>
                          openssl req -new -key node.key -out node.csr<br/>
                          openssl x509 -req -in node.csr -CA ca-cert.pem -CAkey ca-key.pem -out node-cert.pem
                        </code>
                      </div>
                    </div>
                  </div>

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-[2rem] p-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-4 ${
                      caCert 
                      ? 'border-indigo-500/30 bg-indigo-500/5' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/50'
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload}
                      className="hidden" 
                      accept=".crt,.pem,.key"
                    />
                    {caCert ? (
                      <>
                        <div className="p-4 bg-indigo-500/20 rounded-2xl text-indigo-400">
                          <FileText size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-white font-mono">{caCert}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase">X.509 RSA-4096 Root CA Loaded</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase font-mono transition-all">
                            Replace
                          </button>
                          <button className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-[10px] font-black uppercase font-mono transition-all flex items-center gap-2">
                            <Upload size={12} /> Sync to Cloudflare
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-4 bg-slate-900 rounded-2xl text-slate-600">
                          <Upload size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-slate-400 uppercase">Upload Root CA</p>
                          <p className="text-[10px] text-slate-600 font-mono mt-1 uppercase">Drag and drop .crt or .pem file</p>
                        </div>
                      </>
                    )}
                  </div>
                </section>

                {/* WAF Enforcement Rule */}
                <section className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <ShieldAlert size={14} className="text-rose-400" /> WAF Enforcement Expression
                  </h4>
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-3 font-mono">
                    <p className="text-[10px] text-slate-500 italic"># Use this expression in WAF Custom Rules to block non-mTLS traffic</p>
                    <div className="flex items-center justify-between group">
                      <code className="text-[11px] text-rose-300">not cf.tls_client_auth.cert_issuer_dn_rfc2253 ne ""</code>
                      <button className="p-1 text-slate-700 hover:text-white opacity-0 group-hover:opacity-100 transition-all">
                        <Copy size={12} />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Alert Threshold Settings */}
                <section className="space-y-6">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <Activity size={14} className="text-indigo-400" /> Alert Threshold Settings
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-xs font-black text-white uppercase font-mono">Email Notifications</p>
                          <p className="text-[10px] text-slate-500 font-mono uppercase">Global alerts to admin panel</p>
                        </div>
                        <button 
                          onClick={() => setAlertSettings(prev => ({ ...prev, emailEnabled: !prev.emailEnabled }))}
                          className={`w-10 h-5 rounded-full transition-all relative ${alertSettings.emailEnabled ? 'bg-indigo-500' : 'bg-slate-800'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${alertSettings.emailEnabled ? 'right-1' : 'left-1'}`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-xs font-black text-white uppercase font-mono">Toast Notifications</p>
                          <p className="text-[10px] text-slate-500 font-mono uppercase">In-dashboard live alerts</p>
                        </div>
                        <button 
                          onClick={() => setAlertSettings(prev => ({ ...prev, toastEnabled: !prev.toastEnabled }))}
                          className={`w-10 h-5 rounded-full transition-all relative ${alertSettings.toastEnabled ? 'bg-indigo-500' : 'bg-slate-800'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${alertSettings.toastEnabled ? 'right-1' : 'left-1'}`} />
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs font-black text-white uppercase font-mono">Expiration Threshold</p>
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Alert days before cert expiry</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <input 
                          type="range" 
                          min="7" 
                          max="90" 
                          value={alertSettings.thresholdDays}
                          onChange={(e) => setAlertSettings(prev => ({ ...prev, thresholdDays: parseInt(e.target.value) }))}
                          className="flex-1 accent-indigo-500"
                        />
                        <span className="text-lg font-black text-indigo-400 font-mono italic w-12 text-right">{alertSettings.thresholdDays}d</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Node Tunnels */}
                <section className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                      <Cpu size={14} className="text-indigo-400" /> Hardware-Bound Tunnels
                    </h4>
                    <button className="flex items-center gap-2 text-[10px] font-black text-indigo-400 uppercase font-mono hover:text-indigo-300 transition-colors">
                      <Plus size={14} /> Provision New Node
                    </button>
                  </div>
                  
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden divide-y divide-slate-800/50">
                    {nodes.map(node => (
                      <div key={node.id} className="p-5 flex items-center justify-between hover:bg-slate-900/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-xl ${node.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                            <HardDrive size={18} />
                          </div>
                          <div>
                            <p className="text-[11px] font-black text-white uppercase font-mono">{node.name}</p>
                            <p className="text-[9px] text-slate-500 font-mono uppercase">{node.id} • Last synced {node.lastSync}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="text-right">
                            <p className="text-[8px] text-slate-600 uppercase font-mono mb-0.5">Latency</p>
                            <p className={`text-[10px] font-bold font-mono ${node.status === 'Active' ? 'text-emerald-500' : 'text-slate-700'}`}>{node.latency}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => runDiagnostic(node.id, node.name)}
                              disabled={activeHandshakeNodeId === node.id}
                              className={`p-2 transition-colors ${
                                activeHandshakeNodeId === node.id 
                                  ? 'text-indigo-400 animate-spin' 
                                  : 'text-slate-600 hover:text-indigo-400'
                              }`}
                            >
                              <RefreshCw size={14} />
                            </button>
                            <button className="p-2 text-slate-600 hover:text-white transition-colors">
                              <Settings size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Audit & Logs */}
                <section className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
                    <Activity size={14} className="text-indigo-400" /> Real-time Handshake Logs
                  </h4>
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-[9px] space-y-2 max-h-32 overflow-y-auto custom-scrollbar">
                    <p className="text-slate-500">[12:26:42] mTLS Handshake initiated for node Alpha-Edge-01</p>
                    <p className="text-emerald-500/70">[12:26:43] Certificate verification successful: SERIAL=0xAF92...BE</p>
                    <p className="text-slate-500">[12:26:43] Tunnel established via hardware TPM 2.0</p>
                    <p className="text-rose-500/70">[12:25:12] Handshake failure: Gamma-Relay-03 (Timeout)</p>
                    <p className="text-slate-500">[12:20:01] System root CA rotation scheduled for +30 days</p>
                  </div>
                </section>
              </div>

              <div className="p-8 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-4">
                <button 
                  onClick={() => setIsMtlsModalOpen(false)}
                  className="px-6 py-3 text-slate-500 hover:text-slate-300 text-xs font-black uppercase tracking-widest transition-colors"
                >
                  Cancel
                </button>
                <button className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all active:scale-95">
                  Update Configuration
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
      active 
      ? 'bg-indigo-500/10 text-indigo-400' 
      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
    }`}>
      <Icon size={14} className={active ? 'text-indigo-400' : 'text-slate-600'} />
      <span>{label}</span>
      {active && <div className="ml-auto w-1 h-1 bg-indigo-400 rounded-full" />}
    </button>
  );
}

function StatsCard({ label, value, trend, sub }: { label: string, value: string, trend?: string, sub?: string }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2rem] space-y-3">
      <div className="flex justify-between items-start">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">{label}</p>
        {trend && <span className="text-[9px] font-black text-emerald-500 font-mono">{trend}</span>}
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-black text-white italic tracking-tighter">{value}</p>
        {sub && <p className="text-[10px] text-slate-600 font-mono uppercase">{sub}</p>}
      </div>
    </div>
  );
}

function AlertCircle({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
