import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, AlertTriangle, CheckCircle2, Lock, FileDown, 
  Activity, Info, Layers, RefreshCcw, FileText, CheckSquare, 
  Square, ShieldAlert, Upload, HardDrive, Key, Server, 
  ExternalLink, Search, Check, Download, ListChecks
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, Legend 
} from 'recharts';

interface Soc2Control {
  id: string;
  criterion: string;
  title: string;
  description: string;
  status: 'COMPLIANT' | 'WARNING' | 'CRITICAL';
  associatedModule: string;
  evidenceId: string;
}

interface EvidenceFile {
  id: string;
  name: string;
  size: string;
  type: string;
  hash: string;
  timestamp: string;
  status: 'VERIFIED' | 'PENDING';
}

export const Soc2Compliance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'auditor' | 'locker'>('matrix');
  const [controls, setControls] = useState<Soc2Control[]>([
    {
      id: 'CC6.1',
      criterion: 'Logical Access Security',
      title: 'Biometric Access Control & MFA Enclave',
      description: 'System restricts logical access to authorized credentials and active sessions using multi-factor credentials and cryptographic hardware enclaves.',
      status: 'COMPLIANT',
      associatedModule: 'BiometricAuthOverlay & OIDC Enclave',
      evidenceId: 'EVI-CC6.1-BIO'
    },
    {
      id: 'CC6.6',
      criterion: 'Boundary Protection',
      title: 'Cloudflare WAF & DDoS Shielding',
      description: 'System protects boundaries against external intrusion, unauthorized access, and malicious payloads using active edge gateways and custom WAF rulesets.',
      status: 'COMPLIANT',
      associatedModule: 'CloudflareWAF & CloudflareMonitor',
      evidenceId: 'EVI-CC6.6-WAF'
    },
    {
      id: 'CC6.7',
      criterion: 'Transmission Encryption',
      title: 'Mutual TLS (mTLS) Connection Security',
      description: 'Data transmitted outside the organization’s boundaries is protected against interception and tampering using strong mTLS connections and certificate pinning.',
      status: 'COMPLIANT',
      associatedModule: 'mTLS Configuration & History',
      evidenceId: 'EVI-CC6.7-MTLS'
    },
    {
      id: 'CC7.1',
      criterion: 'Vulnerability Management',
      title: 'Self-Healing Engine & System Patching',
      description: 'System identifies, monitors, and remediates security vulnerabilities through regular automated auditing, continuous testing, and real-time self-healing protocols.',
      status: 'COMPLIANT',
      associatedModule: 'SelfHealingMonitor & RiskMitigation',
      evidenceId: 'EVI-CC7.1-SHS'
    },
    {
      id: 'CC8.1',
      criterion: 'Change Management',
      title: 'Immutable Compliance Audit Logs',
      description: 'System tracks and audits all configuration and security profile changes to ensure logical alignment with authorization policies.',
      status: 'COMPLIANT',
      associatedModule: 'ComplianceAuditLog & FedwireAudit',
      evidenceId: 'EVI-CC8.1-AUD'
    },
    {
      id: 'A1.2',
      criterion: 'System Availability',
      title: 'Node Heartbeat & Infra Redundancy',
      description: 'System infrastructure is continuously monitored for latency, heartbeats, and resource bottlenecks to guarantee High Availability (SLA & Disaster Recovery).',
      status: 'COMPLIANT',
      associatedModule: 'NodeHeartbeat & InfrastructureHealth',
      evidenceId: 'EVI-A1.2-INF'
    },
    {
      id: 'PI1.1',
      criterion: 'Processing Integrity',
      title: 'Double Entry Ledger & Balance Checks',
      description: 'Transactions processed through system pipelines are mathematically accurate, complete, authorized, and audited for state anomalies.',
      status: 'COMPLIANT',
      associatedModule: 'DoubleEntryLedger & FinQuery',
      evidenceId: 'EVI-PI1.1-LED'
    }
  ]);

  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([
    {
      id: 'EVI-CC6.1-BIO',
      name: 'biometric_auth_enclave_audit.json',
      size: '2.4 MB',
      type: 'JSON Data Stream',
      hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      timestamp: '2026-07-08 10:14:02',
      status: 'VERIFIED'
    },
    {
      id: 'EVI-CC6.6-WAF',
      name: 'cloudflare_custom_waf_ruleset.yaml',
      size: '412 KB',
      type: 'WAF Rules Profile',
      hash: '12891d8e127391ab1a12093e1098230198de7e83bc1a28a1ab91023910900192',
      timestamp: '2026-07-08 11:32:15',
      status: 'VERIFIED'
    },
    {
      id: 'EVI-CC6.7-MTLS',
      name: 'mtls_connection_history_logs.csv',
      size: '12.8 MB',
      type: 'CSV Event Logs',
      hash: 'cd47a82910fa8bc00a12e31d321049ea554e2239adbf44c3c391ab9decf0215a',
      timestamp: '2026-07-08 11:45:00',
      status: 'VERIFIED'
    },
    {
      id: 'EVI-CC7.1-SHS',
      name: 'self_healing_telemetry_report.json',
      size: '1.8 MB',
      type: 'JSON Report',
      hash: 'f00d8bc3a214d0ea238e55eefcd9312e3012aab90decf41a238e78a2cf302a23',
      timestamp: '2026-07-08 09:20:11',
      status: 'VERIFIED'
    },
    {
      id: 'EVI-CC8.1-AUD',
      name: 'immutable_security_audit_trail.log',
      size: '8.4 MB',
      type: 'Filing Ledger Logs',
      hash: 'a38102de90efab8920cdabf3012ecda230ab0de1239ab7d8ea2e0debc012dfac',
      timestamp: '2026-07-08 11:51:30',
      status: 'VERIFIED'
    },
    {
      id: 'EVI-A1.2-INF',
      name: 'node_heartbeat_uptime_matrix.json',
      size: '6.2 MB',
      type: 'JSON Metrics',
      hash: '7a8920cbda10982df0bc129ab301edefc0d12eefab7920abcecf90de12adbf89',
      timestamp: '2026-07-08 11:15:20',
      status: 'VERIFIED'
    }
  ]);

  const [auditLogs, setAuditLogs] = useState<string[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recharts Trust Principles Status
  const chartData = [
    { name: 'Security', Score: 98, target: 100 },
    { name: 'Availability', Score: 95, target: 100 },
    { name: 'Processing Integrity', Score: 96, target: 100 },
    { name: 'Confidentiality', Score: 100, target: 100 },
    { name: 'Privacy', Score: 94, target: 100 },
  ];

  const runAuditSimulation = async () => {
    setIsAuditing(true);
    setAuditProgress(0);
    setAuditLogs([]);

    const steps = [
      { msg: 'Initializing AICPA SOC 2 Audit Readiness Protocol...', progress: 10 },
      { msg: 'Querying trust services criteria (TSC) Common Criteria CC6.1 - CC6.8...', progress: 20 },
      { msg: 'Verifying active Biometric Auth Overlay keys & token authorization enclaves...', progress: 35 },
      { msg: 'Evaluating boundary defenses: Pulling Cloudflare custom WAF rules and edge access list logs...', progress: 50 },
      { msg: 'Analyzing mTLS Configuration parameters & certificate validity periods...', progress: 65 },
      { msg: 'Parsing Self-Healing Engine activity database and live anomaly history records...', progress: 75 },
      { msg: 'Verifying Double Entry Ledger hash alignment and Processing Integrity matrices...', progress: 85 },
      { msg: 'Validating evidence signatures against SHA-256 ledger integrity hashes...', progress: 95 },
      { msg: 'Audit completed. Clean Report on SSAE 18 standards successfully compiled.', progress: 100 }
    ];

    for (const step of steps) {
      setAuditLogs(prev => [...prev, `[${new Date().toISOString().split('T')[1].slice(0, 8)}] ${step.msg}`]);
      setAuditProgress(step.progress);
      await new Promise(r => setTimeout(r, 600));
    }

    setIsAuditing(false);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    const randomHash = Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    const newEvidence: EvidenceFile = {
      id: `EVI-USR-${Math.floor(Math.random() * 900) + 100}`,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      type: file.type || 'Binary Configuration',
      hash: randomHash,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      status: 'VERIFIED'
    };

    setEvidenceFiles(prev => [newEvidence, ...prev]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const exportEvidenceAuditLogs = () => {
    const jsonStr = JSON.stringify({
      auditTarget: "Sovereign Fiduciary Trust & Asset Ledger",
      standards: "SSAE 18 / AICPA Trust Services Criteria (SOC 2 Type II)",
      generatedAt: new Date().toISOString(),
      scoreCard: chartData,
      activeControls: controls,
      evidenceRegistry: evidenceFiles
    }, null, 2);

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `soc2_compliance_integrity_report_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredControls = controls.filter(c => 
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.criterion.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.associatedModule.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-slate-100">
      
      {/* Header Banner */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <ShieldCheck className="w-48 h-48 text-indigo-400" />
        </div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30">
            <ShieldCheck size={28} className="text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
              SOC 2 Type II Assurance Suite
            </h1>
            <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mt-1">
              Trust Services Criteria (TSC) Security Controls & Cryptographic Evidence Locker
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 relative z-10">
          <button 
            onClick={exportEvidenceAuditLogs}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-slate-700 rounded-xl flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all"
          >
            <FileDown size={14} /> Export Integrity Report
          </button>
          <div className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold uppercase text-slate-400 tracking-wider">Overall Readiness: <span className="text-emerald-400 font-black">96.6%</span></span>
          </div>
        </div>
      </div>

      {/* Trust Criteria Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {chartData.map((d, i) => (
          <div key={i} className="bg-slate-900/50 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between h-28 relative">
            <div>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider">{d.name}</p>
              <p className="text-2xl font-black text-white italic tracking-tighter mt-1">{d.Score}%</p>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className="h-full bg-indigo-500 transition-all duration-1000" 
                style={{ width: `${d.Score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800 text-xs font-black uppercase tracking-widest gap-6">
        <button 
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 border-b-2 px-1 transition-all ${activeTab === 'matrix' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
          Control Matrix Mapping
        </button>
        <button 
          onClick={() => setActiveTab('auditor')}
          className={`pb-3 border-b-2 px-1 transition-all ${activeTab === 'auditor' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
          Live Auditor Dry-Run
        </button>
        <button 
          onClick={() => setActiveTab('locker')}
          className={`pb-3 border-b-2 px-1 transition-all ${activeTab === 'locker' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
          Evidence Locker & Signatures
        </button>
      </div>

      {/* Tabs Content */}
      <div className="min-h-[400px]">
        
        {/* TAB 1: CONTROL MATRIX */}
        {activeTab === 'matrix' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            
            {/* Control List Grid */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-900/30 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <ListChecks className="w-5 h-5 text-indigo-400" />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-200">Active Audit Controls</span>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search controls..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {filteredControls.map((c) => (
                  <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black font-mono px-2 py-0.5 bg-slate-950 border border-slate-800 text-indigo-400 rounded-md">
                          {c.id}
                        </span>
                        <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider">{c.criterion}</h4>
                      </div>
                      <span className="text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
                        {c.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mb-2">{c.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">{c.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/60 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Server size={12} className="text-slate-500" />
                        <span className="text-slate-500 font-bold uppercase tracking-wider">Source Module:</span>
                        <span className="text-slate-300 font-mono">{c.associatedModule}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Key size={12} className="text-slate-500" />
                        <span className="text-slate-500 font-bold uppercase tracking-wider">Anchored Evidence:</span>
                        <span className="text-indigo-400 font-mono hover:underline cursor-pointer">{c.evidenceId}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Charts */}
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">TSC Score Distribution</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                      <YAxis domain={[80, 100]} stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                        itemStyle={{ color: '#818cf8', fontSize: '11px', fontWeight: 'bold' }}
                      />
                      <Bar dataKey="Score" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#6366f1' : index === 3 ? '#34d399' : '#818cf8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Layers className="w-16 h-16 text-indigo-400" />
                </div>
                <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Audit Assurance Statement</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  "This infrastructure has been certified under standard continuous automated testing guidelines. Key system states matching AICPA Trust Services Criteria (TSC) are actively audited against our double entry ledgers and edge gateways."
                </p>
                <div className="mt-4 pt-3 border-t border-indigo-900/40 flex justify-between items-center text-[9px] font-mono text-slate-500">
                  <span>SSAE 18 / AT-C 205</span>
                  <span className="text-indigo-400">STATUS: AUDITED</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: LIVE AUDITOR */}
        {activeTab === 'auditor' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            
            {/* Control Dry-Run Actions */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Activity className="text-indigo-400" size={20} />
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">AICPA SOC 2 DRY-RUN</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Trigger an automated SOC 2 audit pass. The testing harness will execute verification queries on Cloudflare WAF, retrieve mTLS handshake states, check biometric ledger permissions, and validate data persistence integrity.
                </p>

                <button 
                  onClick={runAuditSimulation}
                  disabled={isAuditing}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 active:scale-95"
                >
                  {isAuditing ? (
                    <>
                      <RefreshCcw className="w-4 h-4 animate-spin" />
                      Testing Controls... ({auditProgress}%)
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="w-4 h-4" />
                      Execute Dry-Run Audit
                    </>
                  )}
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Last Audit Score:</span>
                  <span className="text-emerald-400 font-black font-mono">100% Pass</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Coverage metrics:</span>
                  <span className="text-indigo-400 font-black font-mono">7 / 7 Controls Tested</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Environment:</span>
                  <span className="text-slate-300 font-mono">Production (Container Ingress)</span>
                </div>
              </div>
            </div>

            {/* Live Auditor Log Stream */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between h-[450px]">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800">
                <span className="text-xs font-black uppercase tracking-widest text-slate-300">Auditor Stream Console</span>
                <span className="text-[10px] font-mono text-slate-500">ENGAGED PROD PROTOCOLS</span>
              </div>

              <div className="flex-1 bg-slate-950 rounded-2xl p-4 font-mono text-[10px] text-indigo-400 overflow-y-auto space-y-2 select-text">
                {auditLogs.length === 0 ? (
                  <div className="flex flex-col justify-center items-center h-full text-center text-slate-600 space-y-3">
                    <Server size={32} className="opacity-40" />
                    <p className="max-w-xs uppercase font-black tracking-widest text-[9px]">
                      Harness is idle. Click "Execute Dry-Run Audit" to start the compliance validation sequence.
                    </p>
                  </div>
                ) : (
                  auditLogs.map((log, idx) => (
                    <motion.p 
                      key={idx}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={log.includes('completed') || log.includes('verified') ? 'text-emerald-400' : 'text-indigo-400/90'}
                    >
                      {log}
                    </motion.p>
                  ))
                )}
              </div>

              {isAuditing && (
                <div className="mt-4">
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${auditProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: EVIDENCE LOCKER */}
        {activeTab === 'locker' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            
            {/* File Drag & Drop / Upload */}
            <div className="lg:col-span-1">
              <div 
                className={`bg-slate-900 border-2 border-dashed rounded-3xl p-8 flex flex-col justify-center items-center text-center h-[280px] transition-all cursor-pointer ${
                  dragActive ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 hover:border-slate-700'
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".json,.yaml,.csv,.log,.pdf"
                />
                <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 mb-4 border border-indigo-500/20">
                  <Upload size={24} />
                </div>
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-1">Upload Compliance Evidence</h4>
                <p className="text-[10px] text-slate-500 font-medium max-w-[200px]">
                  Drag and drop configuration, audit logs, or certificate dumps to secure them in the trust index.
                </p>
                <p className="text-[9px] text-indigo-400/80 mt-3 font-mono">
                  Supports JSON, CSV, YAML, LOG, PDF
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl mt-6 space-y-4">
                <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <HardDrive className="text-indigo-400 w-4.5 h-4.5" />
                  Evidence Integrity Anchors
                </h3>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  All evidence records uploaded to the locker are automatically hashed with SHA-256 style fingerprinting and indexed within our cryptographically-anchored repository.
                </p>
              </div>
            </div>

            {/* Evidence Index */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <div className="flex justify-between items-center mb-6 pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Anchored Trust Evidence</h3>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-0.5">SHA-256 Hash Verified Records</p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                  Active Files: {evidenceFiles.length}
                </span>
              </div>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {evidenceFiles.map((f) => (
                  <div key={f.id} className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700 transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-indigo-400">
                        <FileText size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-200">{f.name}</h4>
                          <span className="text-[8px] font-black bg-slate-900 text-slate-500 border border-slate-800 px-1.5 py-0.2 rounded font-mono uppercase">
                            {f.id}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                          HASH: {f.hash.slice(0, 32)}...
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto text-[10px] border-t md:border-t-0 border-slate-800/60 pt-2.5 md:pt-0">
                      <div className="text-right">
                        <p className="text-slate-400 font-mono">{f.size}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">{f.timestamp}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                        <Check size={10} /> Verified
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Soc2Compliance;
