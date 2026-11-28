import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Key, Copy, Check, Eye, EyeOff, 
  Terminal, BookOpen, Search,
  Menu, User, ChevronDown, Info,
  AlertTriangle, ShieldCheck,
  Zap, Activity, FileJson,
  Mail, Brain, BarChart, ListChecks, RefreshCcw,
  Globe, Workflow, TrendingUp, Shield, FileStack, Database,
  FileText, Layers, Cpu,
  UserCheck, Fingerprint, Hash,
  ArrowUpDown, Lock, Eraser, LayoutDashboard, Scale
} from 'lucide-react';

interface Credentials {
  accountId: string;
  endpoint: string;
  apiKey: string;
  apiSecret: string;
}

interface RouteStackData {
  live: Credentials;
  sandbox: Credentials;
}

export const RouteStackDashboard: React.FC = () => {
  const [credentials, setCredentials] = useState<RouteStackData | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [showSandboxSecret, setShowSandboxSecret] = useState(false);
  const [liveCountdown, setLiveCountdown] = useState<number | null>(null);
  const [sandboxCountdown, setSandboxCountdown] = useState<number | null>(null);
  const [liveLastRevealed, setLiveLastRevealed] = useState<string | null>(null);
  const [sandboxLastRevealed, setSandboxLastRevealed] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/routestack/credentials')
      .then(res => res.json())
      .then(data => {
        setCredentials(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch credentials", err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    let interval: any;
    if (liveCountdown !== null && liveCountdown > 0) {
      interval = setInterval(() => {
        setLiveCountdown(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (liveCountdown === 0) {
      setShowSecret(false);
      setLiveCountdown(null);
    }
    return () => clearInterval(interval);
  }, [liveCountdown]);

  useEffect(() => {
    let interval: any;
    if (sandboxCountdown !== null && sandboxCountdown > 0) {
      interval = setInterval(() => {
        setSandboxCountdown(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
    } else if (sandboxCountdown === 0) {
      setShowSandboxSecret(false);
      setSandboxCountdown(null);
    }
    return () => clearInterval(interval);
  }, [sandboxCountdown]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] text-slate-900 font-sans overflow-hidden">
      {/* Top Navigation Header */}
      <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
        <div className="flex items-center gap-8">
          <button className="text-slate-400 hover:text-slate-600">
            <Menu size={20} />
          </button>
          <div className="flex flex-col -space-y-1">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Client</span>
            <span className="text-lg font-bold text-slate-700">Dashboard</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-bold text-slate-800">Jennifer Garcia</p>
            <p className="text-xs text-slate-400">jmgr20255@gmail.com</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <User size={20} />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto py-12 px-8 space-y-12 pb-24">
          
          {/* Page Header */}
          <div className="space-y-2">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Developer Access</p>
            <h1 className="text-4xl font-bold text-slate-800 tracking-tight">API Credentials</h1>
            <p className="text-slate-500 text-lg">Generate a partner token with your keys, then call MCP with Bearer auth.</p>
          </div>

          {/* Live Credentials Card */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-8 relative overflow-hidden">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0 border border-amber-100">
                <Key className="text-amber-500" size={24} />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-800">API Credentials</h2>
                <p className="text-sm text-slate-400">Copy these values into your integration</p>
              </div>
            </div>

            <div className="space-y-6 pt-4">
              <DashboardField 
                label="Account ID" 
                value={credentials?.live.accountId || ''} 
                onCopy={() => copyToClipboard(credentials?.live.accountId || '', 'accountId')}
                isCopied={copiedId === 'accountId'}
              />
              <DashboardField 
                label="Endpoint" 
                value={credentials?.live.endpoint || ''} 
                onCopy={() => copyToClipboard(credentials?.live.endpoint || '', 'endpoint')}
                isCopied={copiedId === 'endpoint'}
              />
              <DashboardField 
                label="API Key" 
                value={credentials?.live.apiKey || ''} 
                onCopy={() => copyToClipboard(credentials?.live.apiKey || '', 'apiKey')}
                isCopied={copiedId === 'apiKey'}
              />
              <DashboardField 
                label="API Secret" 
                value={credentials?.live.apiSecret || ''} 
                onCopy={() => copyToClipboard(credentials?.live.apiSecret || '', 'apiSecret')}
                isCopied={copiedId === 'apiSecret'}
                isSecret
                showSecret={showSecret}
                onToggleSecret={() => {
                  if (!showSecret) {
                    setLiveCountdown(30);
                    setLiveLastRevealed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
                  } else {
                    setLiveCountdown(null);
                  }
                  setShowSecret(!showSecret);
                }}
                lastRevealed={liveLastRevealed}
                countdown={liveCountdown}
              />
            </div>

            <p className="text-xs text-slate-400 pt-4">
              Reveal only when needed. Never store <code className="bg-slate-50 px-1 rounded text-indigo-600">apiSecret</code> in client-side logs.
            </p>
          </div>

          {/* Sandbox Credentials Card */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-8 relative overflow-hidden">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100">
                <Key className="text-emerald-500" size={24} />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-800">Sandbox API Credentials</h2>
                <p className="text-sm text-slate-400">Test your integration safely in sandbox environment</p>
              </div>
            </div>

            <div className="space-y-6 pt-4">
              <DashboardField 
                label="Sandbox Account ID" 
                value={credentials?.sandbox.accountId || ''} 
                onCopy={() => copyToClipboard(credentials?.sandbox.accountId || '', 'sbAccountId')}
                isCopied={copiedId === 'sbAccountId'}
              />
              <DashboardField 
                label="Sandbox Endpoint" 
                value={credentials?.sandbox.endpoint || ''} 
                onCopy={() => copyToClipboard(credentials?.sandbox.endpoint || '', 'sbEndpoint')}
                isCopied={copiedId === 'sbEndpoint'}
              />
              <DashboardField 
                label="Sandbox API Key" 
                value={credentials?.sandbox.apiKey || ''} 
                onCopy={() => copyToClipboard(credentials?.sandbox.apiKey || '', 'sbApiKey')}
                isCopied={copiedId === 'sbApiKey'}
              />
              <DashboardField 
                label="Sandbox API Secret" 
                value={credentials?.sandbox.apiSecret || ''} 
                onCopy={() => copyToClipboard(credentials?.sandbox.apiSecret || '', 'sbApiSecret')}
                isCopied={copiedId === 'sbApiSecret'}
                isSecret
                showSecret={showSandboxSecret}
                onToggleSecret={() => {
                  if (!showSandboxSecret) {
                    setSandboxCountdown(30);
                    setSandboxLastRevealed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
                  } else {
                    setSandboxCountdown(null);
                  }
                  setShowSandboxSecret(!showSandboxSecret);
                }}
                lastRevealed={sandboxLastRevealed}
                countdown={sandboxCountdown}
              />
            </div>

            <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 text-xs text-slate-500 text-center">
              Use sandbox credentials for testing only. Tokens are limited.
            </div>
          </div>

          {/* Implementation Guide */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-10">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-800">How To Use Your Keys</h2>
              <p className="text-slate-400">Short flow for token exchange and refresh.</p>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-700">1. Sign & exchange keys for a partner token (HMAC-SHA256)</h3>
                  <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">Copy</button>
                </div>
                <div className="bg-[#FBFCFD] border border-slate-100 rounded-2xl p-8 overflow-x-auto">
                  <pre className="text-xs font-mono text-slate-400 leading-relaxed">
{`// Node.js (built-in crypto – no extra deps)
import crypto from 'node:crypto';
const BASE_URL = process.env.MCP_BASE_URL || 'https://mcp.routestack.ai';
const API_KEY = '<YOUR_API_KEY>';
const API_SECRET = '<YOUR_API_SECRET>';

const ts    = Math.floor(Date.now() / 1000);   // Unix epoch (seconds)
const nonce = crypto.randomUUID();              // replay guard
// HMAC payload = "apiKey:timestamp:nonce"
const hmac  = crypto.createHmac('sha256', API_SECRET)
                .update(\`\${API_KEY}:\${ts}:\${nonce}\`)
                .digest('base64url');

const { token } = await fetch(\`\${BASE_URL}/mcp/auth/partner-token\`, {
  method : 'POST',
  headers: { 'Content-Type': 'application/json' },
  body   : JSON.stringify({ apiKey: API_KEY, hmac, timestamp: ts, nonce }),
}).then(r => r.json());
// → use "Authorization: Bearer " + token on every MCP call`}
                  </pre>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-700">2. Call MCP with Bearer token</h3>
                  <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">Copy</button>
                </div>
                <div className="bg-[#FBFCFD] border border-slate-100 rounded-2xl p-8">
                  <pre className="text-xs font-mono text-slate-400">
{`curl -X POST "https://mcp.routestack.ai/mcp/hotel/search-hotels" \\
  -H "Authorization: Bearer <partner-jwt>" \\
  -H "Content-Type: application/json" \\
  -d '{ "city": "Dubai", "checkIn": "2026-05-10", "checkOut": "2026-05-12" }'`}
                  </pre>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-700">Step 02: Connect Your Agent</h3>
                  <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">Copy</button>
                </div>
                <div className="p-8 bg-slate-950 rounded-2xl border border-slate-900 shadow-inner">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                      <Terminal className="text-indigo-500" size={16} />
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">One command. Works with Claude, GPT, LangChain, or any MCP-compatible agent framework.</p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl font-mono text-sm text-indigo-400 border border-indigo-500/10">
                    npx @routestack/mcp-server
                  </div>
                </div>
              </div>

              {/* Automation Solutions */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-10">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-800">Automation Solutions</h2>
              <p className="text-slate-400">Enterprise-grade tools for seamless financial operations.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <FileJson className="text-indigo-600" size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Automated Payment File Extractor</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Automatically upload all approved AP payment files from ERP via SFTP for centralized processing and reconciliation.
                </p>
              </div>

              <div className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Zap className="text-emerald-600" size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Automated Payment Initiation</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Automatically create vendor payments for approved invoices, reducing manual entry and accelerating settlement cycles.
                </p>
              </div>
            </div>
          </div>

          {/* AI Invoice Intelligence */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-800">AI Invoice Intelligence</h2>
                <p className="text-slate-400">Next-generation extraction powered by adaptive machine learning.</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-2xl border border-indigo-100">
                <Brain className="text-indigo-600" size={20} />
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-tight">Active Learning Enabled</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <BarChart className="text-indigo-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">95% Capture Rate</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Industry-leading accuracy for PDFs and images using specialized vision models.</p>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <ListChecks className="text-emerald-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">Line-Item Granularity</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Detailed extraction for complex, multi-page invoices with perfect field mapping.</p>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <RefreshCcw className="text-amber-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">Native ERP Sync</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">Direct synchronization with your existing financial ecosystem for zero-touch entry.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 rounded-3xl p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Mail size={120} className="text-white" />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white">Direct Email Capture</h3>
                  <p className="text-slate-400 text-sm max-w-xl">
                    Stop manual uploads. RouteStack monitors your AP inboxes and extracts invoices as they arrive.
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                      <Brain className="text-indigo-400" size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Iterative Learning Engine</h4>
                      <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
                        Unlike legacy OCR, our engine continuously retrains itself. By observing user overrides, the ML models adapt to your specific supplier formats automatically.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accounts Payable Platform Overview */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-16">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Accounts Payable Automation Platform</h2>
              <p className="text-slate-500 max-w-2xl">
                Standardize global AP by automating invoice processing, approvals, and ERP synchronization across multiple ERPs, subsidiaries, and shared service centers.
              </p>
            </div>

            {/* Strategic Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                  <Globe className="text-indigo-600" size={24} />
                </div>
                <h4 className="text-lg font-bold text-slate-800">Standardize Global AP</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Automate processing and ERP synchronization across subsidiaries and shared service centers globally.
                </p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100">
                  <Shield className="text-emerald-600" size={24} />
                </div>
                <h4 className="text-lg font-bold text-slate-800">Reduce Exceptions</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  AI-powered PO matching and intelligent GL coding achieve up to a 90% auto-match rate across business units.
                </p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center border border-amber-100">
                  <TrendingUp className="text-amber-600" size={24} />
                </div>
                <h4 className="text-lg font-bold text-slate-800">Optimize Capital</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Ensure compliance with faster approvals, 98% on-time vendor payments, and a complete digital audit trail.
                </p>
              </div>
            </div>

            {/* Platform Lifecycle */}
            <div className="space-y-8">
              <div className="flex items-center gap-3">
                <Workflow className="text-slate-400" size={20} />
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Platform Workflow</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Intake',
                    desc: 'Invoices entered via email, EDI, or portals and normalized for processing.',
                    icon: Mail
                  },
                  {
                    title: 'Extraction',
                    desc: 'AI extracts line items and metadata with real-time confidence scores.',
                    icon: Search
                  },
                  {
                    title: 'Structuring',
                    desc: 'System splits multi-invoice files and runs automated duplicate checks.',
                    icon: FileStack
                  },
                  {
                    title: 'Learning',
                    desc: 'ML models improve from user corrections and approval histories over time.',
                    icon: Brain
                  }
                ].map((step, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-slate-50 border border-slate-100 space-y-3">
                    <step.icon size={18} className="text-indigo-600" />
                    <h5 className="font-bold text-slate-800 text-sm">{step.title}</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Definition Section */}
            <div className="p-8 rounded-[2rem] bg-indigo-600 text-white relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-10">
                <Database size={240} />
              </div>
              <div className="relative z-10 space-y-4">
                <h3 className="text-xl font-bold">What is AP Automation?</h3>
                <p className="text-indigo-100 text-sm leading-relaxed max-w-3xl">
                  Powered by advanced technologies like artificial intelligence (AI) and machine learning (ML), accounts payable automation revolutionizes the process of managing and paying supplier invoices. By eliminating manual data entry, invoice matching, and approval delays, AP automation transforms a once error-prone bottleneck into a high-efficiency operational engine.
                </p>
                <div className="flex items-center gap-6 pt-4">
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">98%</span>
                    <span className="text-[10px] uppercase tracking-wider text-indigo-200 font-bold">On-time Payments</span>
                  </div>
                  <div className="w-px h-8 bg-indigo-500" />
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold">90%</span>
                    <span className="text-[10px] uppercase tracking-wider text-indigo-200 font-bold">Auto-match Rate</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Remittance Processing Automation */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">AI-Based Remittance Processing</h2>
              <p className="text-slate-500 max-w-2xl">
                Streamline invoice settlement with end-to-end remittance processing automation, reducing manual matching efforts by up to 85%.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-6 hover:bg-white hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                  <FileText className="text-indigo-600" size={24} />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Multi-Format Extraction</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Extract information seamlessly from PDFs, Word, and Excel attachments with native document parsing.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-6 hover:bg-white hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                  <Layers className="text-emerald-600" size={24} />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Parallel OCR Engines</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Use multiple OCR engines to read each character precisely from check images and handwritten documents.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-6 hover:bg-white hover:shadow-lg transition-all">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center">
                  <Cpu className="text-amber-600" size={24} />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Unstructured Data ML</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Leverage machine learning to capture unstructured remittance data and map it to your ERP records automatically.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-8 flex items-center gap-6">
              <div className="p-4 bg-white rounded-2xl shadow-sm">
                <ShieldCheck className="text-indigo-600" size={32} />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-indigo-900 text-lg">Automated Settlement Guard</h4>
                <p className="text-indigo-700/70 text-sm">Every remittance is cross-verified against bank feeds and internal ledgers before final reconciliation.</p>
              </div>
            </div>
          </div>

          {/* Payer Identification Section */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Smart Payer Identification</h2>
              <p className="text-slate-500 max-w-2xl">
                Advanced identity resolution for every transaction. Instantly recognize bank details and payer profiles with proprietary matching logic.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Fingerprint className="text-indigo-600" size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Advanced Bank Logic</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Uses advanced logic to instantly recognize bank account details and payer names from incoming signals.
                </p>
              </div>

              <div className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-emerald-100 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Hash className="text-emerald-600" size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">MICR & ACH Matching</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Matches MICR, ACH data, and customer codes to known customer records for 100% accurate attribution.
                </p>
              </div>

              <div className="group p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-amber-100 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-500">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <UserCheck className="text-amber-600" size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Ambiguity Resolution</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Minimizes manual research by automatically resolving ambiguous customer identifiers using historical data patterns.
                </p>
              </div>
            </div>
          </div>

          {/* Real-Time Cash Flow Data Section */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Real-Time Cash Flow Data</h2>
              <p className="text-slate-500 max-w-2xl">
                Enable real-time data flow for cash inflows, outflows, transactions, and balances across all connected banking environments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4 hover:border-indigo-200 transition-all">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <ArrowUpDown className="text-indigo-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">Dynamic Data Flow</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Real-time sync of cash inflows and outflows for an always-accurate view of your liquidity.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4 hover:border-indigo-200 transition-all">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <Lock className="text-emerald-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">API & SFTP Sync</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Enterprise-grade protocols ensure secure, accurate, and timely data synchronization from any source.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4 hover:border-indigo-200 transition-all">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <Eraser className="text-amber-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">Zero Manual Entry</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Eliminates manual data entry entirely, reducing operational errors and processing delays.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4 hover:border-indigo-200 transition-all">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                  <LayoutDashboard className="text-rose-500" size={20} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">Centralized Liquidity</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    A unified foundation for accurate liquidity analysis and proactive risk detection.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Fiduciary & Cyber Liability Protection */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Fiduciary & Cyber Liability Protection</h2>
              <p className="text-slate-500 max-w-2xl">
                Comprehensive safeguards for plan sponsors. Protecting your business, your pension plans, and your personal liability under ERISA standards.
              </p>
            </div>

            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                        <ShieldCheck className="text-indigo-600" size={20} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-800">Bundled Protection</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      To arm plan sponsors with comprehensive protection, we bundle <span className="font-bold text-slate-800">Cyber coverage</span> with <span className="font-bold text-slate-800">Fiduciary Liability Insurance</span> and the <span className="font-bold text-slate-800">ERISA bond</span>, ensuring all-around protection and compliance.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100">
                        <Scale className="text-emerald-600" size={20} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-800">ERISA Compliance</h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Under the high standards of ERISA law, a cybersecurity incident can rapidly turn into a fiduciary breach, especially when no insurance or response plan has been put in place.
                    </p>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm space-y-4 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                   <Shield className="text-indigo-500" size={18} />
                   <h4 className="font-bold text-slate-800">Fiduciary Liability</h4>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Safeguards business owners who provide a pension plan on a personal level, covering claims of mismanagement or breach of duty.
                </p>
              </div>
              <div className="p-8 rounded-3xl bg-white border border-slate-100 shadow-sm space-y-4 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center gap-3 mb-2">
                   <Zap className="text-emerald-500" size={18} />
                   <h4 className="font-bold text-slate-800">Dual Cyber Coverage</h4>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Uniquely, our Cyber Liability Insurance covers both the plan and the owner’s business, providing a unified response to digital threats.
                </p>
              </div>
            </div>
          </div>

        {/* CLI Agent & CLI Guide */}
              <div className="space-y-12 pt-12 border-t border-slate-100">
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold text-slate-800 tracking-tight">CLI Agent & CLI Guide</h2>
                  <p className="text-slate-500">Full reference for the RouteStack terminal integration.</p>
                </div>

                {/* Prerequisites & Quick Start */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white rounded-3xl border border-slate-100 p-8 space-y-6">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Prerequisites</h3>
                    <ul className="space-y-3">
                      {[
                        'Node.js >= 20',
                        'A RouteStack API key (get one at routestack.ai)',
                        'An LLM API key (OpenAI or Anthropic)'
                      ].map((item, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-white rounded-3xl border border-slate-100 p-8 space-y-6">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Quick Start</h3>
                    <div className="bg-slate-950 rounded-2xl p-4 font-mono text-xs text-indigo-300 space-y-1">
                      <p className="text-slate-500"># Clone and setup</p>
                      <p>cp .env.example .env</p>
                      <p className="text-slate-500"># Install dependencies</p>
                      <p>pnpm install</p>
                      <p className="text-slate-500"># Start the agent</p>
                      <p>pnpm start</p>
                    </div>
                  </div>
                </div>

                {/* Configuration Table */}
                <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
                  <div className="p-8 border-b border-slate-50">
                    <h3 className="text-lg font-bold text-slate-800">Configuration</h3>
                    <p className="text-sm text-slate-400">Environment variables and their functions.</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <tr>
                          <th className="px-8 py-4">Variable</th>
                          <th className="px-8 py-4">Required</th>
                          <th className="px-8 py-4">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {[
                          ['ROUTESTACK_API_KEY', 'Yes', 'Your RouteStack API key'],
                          ['ROUTESTACK_API_SECRET', 'Yes', 'Your RouteStack API secret'],
                          ['ROUTESTACK_MCP_URL', 'No', 'MCP server endpoint'],
                          ['LLM_PROVIDER', 'No', 'openai (default) or anthropic'],
                          ['OPENAI_API_KEY', 'Partial', 'Required for OpenAI provider'],
                          ['ANTHROPIC_API_KEY', 'Partial', 'Required for Anthropic provider']
                        ].map(([v, r, d]) => (
                          <tr key={v} className="hover:bg-slate-50/30 transition-colors">
                            <td className="px-8 py-4 font-mono text-xs text-indigo-600">{v}</td>
                            <td className="px-8 py-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r === 'Yes' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                                {r}
                              </span>
                            </td>
                            <td className="px-8 py-4 text-slate-500">{d}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Terminal Interface Simulation */}
                <div className="bg-slate-950 rounded-[2.5rem] border border-slate-900 overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                    </div>
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">RouteStack CLI Agent</div>
                    <div className="w-12" />
                  </div>
                  <div className="p-8 font-mono text-xs space-y-4 text-slate-400">
                    <div className="space-y-1">
                      <p className="text-emerald-500">Connected to https://mcp.routestack.ai/sse — 3 tools available</p>
                      <p className="text-slate-500">Tools: search_flights, hotel_search, search_cars</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <span className="text-indigo-400">routestack&gt;</span>
                        <span className="text-white">Find flights from LAX to JFK on December 15</span>
                      </div>
                      <p className="text-slate-600 italic">  -&gt; search_flights(origin=LAX, destination=JFK, date=2026-12-15)</p>
                    </div>

                    <div className="space-y-1 pl-4 border-l border-slate-900">
                      <p className="text-slate-300">I found 5 flights from LAX to JFK on December 15:</p>
                      <p>- Delta DL402: Departs 8:00 AM, arrives 4:30 PM — $189</p>
                      <p>- United UA1522: Departs 10:15 AM, arrives 6:45 PM — $205</p>
                      <p className="text-emerald-400 font-bold">- Delta DL918: Departs 6:00 PM, arrives 2:15 AM+1 — $165</p>
                    </div>

                    <div className="pt-4 flex gap-2">
                      <span className="text-indigo-400">routestack&gt;</span>
                      <span className="animate-pulse">_</span>
                    </div>
                  </div>
                </div>

                {/* Troubleshooting */}
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-slate-800">Troubleshooting</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      ['ROUTESTACK_API_KEY is required', 'Copy .env.example to .env and add your RouteStack API key.'],
                      ['Connection timeout', 'The MCP server may be unreachable. Check ROUTESTACK_MCP_URL.'],
                      ['No tools available', 'The MCP server connected but has no tools registered.'],
                      ['OPENAI_API_KEY is required', 'Add your OpenAI key to .env or switch to Anthropic.']
                    ].map(([err, fix]) => (
                      <div key={err} className="bg-rose-50/50 border border-rose-100 rounded-2xl p-6 space-y-2">
                        <p className="text-xs font-black text-rose-600 uppercase tracking-wider">{err}</p>
                        <p className="text-xs text-slate-500 leading-relaxed">{fix}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50">
                <p className="text-sm text-slate-500 leading-relaxed italic">
                  Refresh pattern: issue a new partner token 5 minutes before expiry, or on a 401 token error retry once after fetching a new token.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="pt-8 flex flex-col items-center gap-4">
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Developed by Custom Travel Solutions</p>
             <div className="flex gap-4 text-[10px] text-slate-400">
               <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
               <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
               <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
             </div>
          </footer>
        </div>
      </main>
    </div>
  );
};

interface DashboardFieldProps {
  label: string;
  value: string;
  onCopy: () => void;
  isCopied: boolean;
  isSecret?: boolean;
  showSecret?: boolean;
  onToggleSecret?: () => void;
  lastRevealed?: string | null;
  countdown?: number | null;
}

const DashboardField: React.FC<DashboardFieldProps> = ({ 
  label, value, onCopy, isCopied, isSecret, showSecret, onToggleSecret, lastRevealed, countdown 
}) => {
  const displayValue = isSecret && !showSecret 
    ? `${value.substring(0, 8)}...${value.substring(value.length - 8)}`
    : value;

  return (
    <div className="flex flex-col py-4 border-b border-slate-50 last:border-0 group">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
          <p className="text-base font-mono text-slate-600">{displayValue}</p>
        </div>
        <div className="flex items-center gap-3">
          {isSecret && (
            <button 
              onClick={onToggleSecret}
              className="text-[11px] font-bold text-indigo-500 hover:text-indigo-700 transition-all uppercase tracking-tight"
            >
              {showSecret ? 'Hide' : 'Show'}
            </button>
          )}
          <button 
            onClick={onCopy}
            className="text-[11px] font-bold text-slate-400 hover:text-slate-700 transition-all uppercase tracking-tight flex items-center gap-1.5"
          >
            {isCopied ? <Check size={14} className="text-emerald-500" /> : 'Copy'}
          </button>
        </div>
      </div>
      {isSecret && showSecret && lastRevealed && (
        <p className="text-[10px] text-slate-400 mt-2">
          Last revealed at {lastRevealed} • auto-hides in {countdown}s
        </p>
      )}
    </div>
  );
};
