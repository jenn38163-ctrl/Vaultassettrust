import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  Smartphone, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Key, 
  Database, 
  Layers, 
  Code, 
  FileText, 
  Clock, 
  ArrowRight, 
  Play, 
  Pause, 
  Trash2, 
  Plus, 
  Terminal, 
  Zap, 
  Activity, 
  Check, 
  X,
  Server,
  Cpu,
  RotateCcw,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { 
  CardToken, 
  TokenProvisioningHistory, 
  DLQJob, 
  TokenStatus, 
  ProvisioningAction, 
  TargetWallet 
} from '../types';
import AuditChart from './AuditChart';

interface VTSPushProvisioningHubProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function VTSPushProvisioningHub({ addToast }: VTSPushProvisioningHubProps) {
  const [activeTab, setActiveTab] = useState<'STATE_MACHINE' | 'WEBHOOK_CONSOLE' | 'QUEUE_WORKER' | 'DATABASE_LEDGER' | 'AUDIT_CHARTS' | 'CODE_SCHEMA'>('STATE_MACHINE');

  // Token state
  const [tokens, setTokens] = useState<CardToken[]>([]);
  const [selectedTokenId, setSelectedTokenId] = useState<string>('');
  const [history, setHistory] = useState<TokenProvisioningHistory[]>([]);
  const [dlqJobs, setDlqJobs] = useState<DLQJob[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Webhook Simulator State
  const [webhookAction, setWebhookAction] = useState<ProvisioningAction>('ACTIVATE');
  const [webhookStatus, setWebhookStatus] = useState<'SUCCESS' | 'FAILED'>('SUCCESS');
  const [webhookTraceId, setWebhookTraceId] = useState<string>('VTS-TRC-88992211');
  const [responseCode, setResponseCode] = useState<string>('CD_200');
  const [responseMessage, setResponseMessage] = useState<string>('Token successfully activated and ready for transactions');
  const [secretKey, setSecretKey] = useState<string>('sec_vts_live_998822001144aabbcc');
  const [tamperSignature, setTamperSignature] = useState<boolean>(false);
  const [tamperTimestamp, setTamperTimestamp] = useState<boolean>(false);
  const [webhookResult, setWebhookResult] = useState<any>(null);

  // New Token Provision Form Modal
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState<boolean>(false);
  const [newCardLastFour, setNewCardLastFour] = useState<string>('4242');
  const [newTargetWallet, setNewTargetWallet] = useState<TargetWallet>('APPLE_PAY');
  const [newUserId, setNewUserId] = useState<string>('usr-sovereign-001');

  // Load Tokens & History
  const fetchTokensAndData = async () => {
    try {
      const resTok = await fetch('/api/vts/tokens');
      if (resTok.ok) {
        const data = await resTok.json();
        setTokens(data.tokens || []);
        if (data.tokens?.length > 0 && !selectedTokenId) {
          setSelectedTokenId(data.tokens[0].id);
          setWebhookTraceId(data.tokens[0].vtsTraceId);
        }
      }

      const resHist = await fetch('/api/vts/history');
      if (resHist.ok) {
        const dataHist = await resHist.json();
        setHistory(dataHist.history || []);
      }

      const resDlq = await fetch('/api/vts/dlq');
      if (resDlq.ok) {
        const dataDlq = await resDlq.json();
        setDlqJobs(dataDlq.dlq || []);
      }
    } catch {
      console.warn('Backend VTS routes offline, using fallback state');
    }
  };

  useEffect(() => {
    fetchTokensAndData();
  }, []);

  const selectedToken = tokens.find(t => t.id === selectedTokenId) || tokens[0];

  // Transition Token Action
  const handleTransition = async (action: ProvisioningAction) => {
    if (!selectedToken) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/vts/tokens/transition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vtsTraceId: selectedToken.vtsTraceId,
          action
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTokens(prev => prev.map(t => t.id === data.token.id ? data.token : t));
        setHistory(prev => [data.historyEntry, ...prev]);
        if (addToast) addToast(`Token ${selectedToken.vtsTraceId} transitioned via ${action} to ${data.token.status}`, 'success');
      } else {
        const err = await res.json();
        if (addToast) addToast(err.error || 'Transition failed', 'error');
      }
    } catch {
      if (addToast) addToast('Transition error occurred', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Dispatch Webhook
  const handleDispatchWebhook = async () => {
    setIsLoading(true);
    setWebhookResult(null);

    const nowSec = Math.floor(Date.now() / 1000);
    const timestampHeader = tamperTimestamp ? (nowSec - 600).toString() : nowSec.toString(); // 10 min stale if tampered
    const isoTimestamp = new Date().toISOString();

    const payloadObj = {
      action: webhookAction,
      status: webhookStatus,
      responseStatus: {
        code: responseCode,
        message: responseMessage
      },
      timestamp: isoTimestamp,
      vtsTraceId: webhookTraceId
    };

    try {
      // Fetch calculated signature
      const signRes = await fetch('/api/vts/sign-payload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: payloadObj,
          timestamp: timestampHeader,
          secretKey
        })
      });
      const signData = await signRes.json();
      let signatureHeader = signData.signature;

      if (tamperSignature) {
        signatureHeader = signatureHeader.slice(0, -4) + 'dead';
      }

      const res = await fetch('/webhooks/vts/provisioning', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-vts-signature': signatureHeader,
          'x-vts-timestamp': timestampHeader
        },
        body: JSON.stringify(payloadObj)
      });

      const data = await res.json();
      setWebhookResult({
        httpStatus: res.status,
        response: data,
        sentHeaders: {
          'x-vts-signature': signatureHeader,
          'x-vts-timestamp': timestampHeader
        },
        sentBody: payloadObj
      });

      if (res.status === 200) {
        if (data.status === 'QUEUED_TO_DLQ') {
          if (addToast) addToast('Webhook trace not recognized: Routed to DLQ', 'info');
        } else {
          if (addToast) addToast(`Webhook ${webhookAction} accepted (HTTP 200 OK)`, 'success');
        }
      } else {
        if (addToast) addToast(`Webhook rejected: HTTP ${res.status} (${data.error || 'Error'})`, 'error');
      }

      fetchTokensAndData();
    } catch (err: any) {
      setWebhookResult({ error: err.message });
      if (addToast) addToast(`Webhook dispatch error: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Provision New Token
  const handleCreateToken = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/vts/tokens/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: newUserId,
          cardLastFour: newCardLastFour,
          targetWallet: newTargetWallet
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTokens(prev => [data.token, ...prev]);
        setSelectedTokenId(data.token.id);
        setWebhookTraceId(data.token.vtsTraceId);
        setIsProvisionModalOpen(false);
        if (addToast) addToast(`New token ${data.token.vtsTraceId} provisioned for ${newTargetWallet}`, 'success');
        fetchTokensAndData();
      }
    } catch {
      if (addToast) addToast('Failed to provision token', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Replay DLQ Job
  const handleReplayDLQ = async (jobId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/vts/dlq/replay/${jobId}`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setDlqJobs(prev => prev.filter(j => j.id !== jobId));
        if (addToast) addToast(data.message, 'success');
        fetchTokensAndData();
      }
    } catch {
      if (addToast) addToast('Failed to replay DLQ job', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getWalletBadge = (wallet: TargetWallet) => {
    switch (wallet) {
      case 'APPLE_PAY':
        return <span className="px-2 py-0.5 bg-slate-800 text-slate-200 border border-slate-700 rounded-md text-[10px] font-bold flex items-center gap-1"> Apple Pay</span>;
      case 'GOOGLE_PAY':
        return <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-md text-[10px] font-bold flex items-center gap-1">G Google Pay</span>;
      case 'SAMSUNG_PAY':
        return <span className="px-2 py-0.5 bg-blue-950 text-blue-300 border border-blue-800 rounded-md text-[10px] font-bold flex items-center gap-1">Samsung Pay</span>;
      case 'MERCHANT_ON_FILE':
        return <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-800 rounded-md text-[10px] font-bold flex items-center gap-1">Merchant Card</span>;
      default:
        return <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 rounded-md text-[10px] font-bold flex items-center gap-1">Custom App</span>;
    }
  };

  const getStatusBadge = (status: TokenStatus) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1"><CheckCircle2 size={10} /> Active</span>;
      case 'PROVISIONED':
        return <span className="px-2.5 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1"><Cpu size={10} /> Provisioned</span>;
      case 'SUSPENDED':
        return <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1"><Pause size={10} /> Suspended</span>;
      case 'DELETED':
        return <span className="px-2.5 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1"><Trash2 size={10} /> Deleted</span>;
      default:
        return <span className="px-2.5 py-0.5 bg-slate-500/10 text-slate-400 border border-slate-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1"><Clock size={10} /> Pending</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Smartphone size={160} className="text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                <Smartphone size={12} /> Visa Token Service (VTS) & MDES
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck size={12} /> HMAC SHA-256 Webhook Verification
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                <Zap size={12} /> BullMQ & Redis DLQ Architecture
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Push Provisioning & Token Lifecycle Hub
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Complete production engine for Visa Token Service (VTS) / Mastercard MDES Push Provisioning: Lifecycle State Machine, constant-time HMAC SHA-256 Webhook Verification, BullMQ asynchronous ingestion with DLQ replay, and PostgreSQL audit ledger.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsProvisionModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Plus size={14} /> Provision New Token
            </button>
            <button
              onClick={fetchTokensAndData}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
              title="Refresh Token & Webhook State"
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('STATE_MACHINE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'STATE_MACHINE'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Activity size={14} /> 1. Token State Machine
          </button>

          <button
            onClick={() => setActiveTab('WEBHOOK_CONSOLE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'WEBHOOK_CONSOLE'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Key size={14} /> 2. HMAC Webhook Dispatcher
          </button>

          <button
            onClick={() => setActiveTab('QUEUE_WORKER')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'QUEUE_WORKER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Zap size={14} /> 3. BullMQ Queue & DLQ ({dlqJobs.length})
          </button>

          <button
            onClick={() => setActiveTab('DATABASE_LEDGER')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'DATABASE_LEDGER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Database size={14} /> 4. PostgreSQL Audit Ledger ({history.length})
          </button>

          <button
            onClick={() => setActiveTab('AUDIT_CHARTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'AUDIT_CHARTS'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <TrendingUp size={14} /> 5. Action Audit Charts
          </button>

          <button
            onClick={() => setActiveTab('CODE_SCHEMA')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'CODE_SCHEMA'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Code size={14} /> 6. Schema & Architecture
          </button>
        </div>
      </div>

      {/* TAB 1: TOKEN LIFECYCLE STATE MACHINE */}
      {activeTab === 'STATE_MACHINE' && (
        <div className="space-y-6">
          {/* Active Token Selector & Visual Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tokens.map((tok) => {
              const isSelected = tok.id === selectedToken?.id;
              return (
                <div
                  key={tok.id}
                  onClick={() => {
                    setSelectedTokenId(tok.id);
                    setWebhookTraceId(tok.vtsTraceId);
                  }}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-gradient-to-br from-indigo-950/60 to-slate-900 border-indigo-500 shadow-xl shadow-indigo-950/50'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    {getWalletBadge(tok.targetWallet)}
                    {getStatusBadge(tok.status)}
                  </div>

                  <div className="space-y-1 mb-4">
                    <div className="text-xs text-slate-400">PAN Last 4: <span className="font-mono text-white font-bold">•••• {tok.cardLastFour}</span></div>
                    <div className="text-xs text-slate-400">Digital Token Last 4: <span className="font-mono text-indigo-300 font-bold">•••• {tok.tokenLastFour}</span></div>
                    <div className="text-[11px] text-slate-500 font-mono truncate">Trace: {tok.vtsTraceId}</div>
                  </div>

                  <div className="text-[10px] text-slate-500 pt-3 border-t border-slate-800 flex justify-between">
                    <span>Exp: {tok.tokenExpMonth}/{tok.tokenExpYear}</span>
                    <span>User: {tok.userId}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive State Machine Graph */}
          {selectedToken && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity size={18} className="text-indigo-400" /> State Machine for Trace: <span className="font-mono text-indigo-300">{selectedToken.vtsTraceId}</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Visual state representation of the Visa Token Service (VTS) lifecycle flow. Current state: <span className="font-bold text-white">{selectedToken.status}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Fast Trigger:</span>
                  {selectedToken.status === 'PROVISIONED' && (
                    <button
                      onClick={() => handleTransition('ACTIVATE')}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Play size={12} /> Activate Token
                    </button>
                  )}
                  {selectedToken.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleTransition('SUSPEND')}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Pause size={12} /> Suspend Token
                    </button>
                  )}
                  {selectedToken.status === 'SUSPENDED' && (
                    <button
                      onClick={() => handleTransition('RESUME')}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Play size={12} /> Resume Token
                    </button>
                  )}
                  {selectedToken.status !== 'DELETED' && (
                    <button
                      onClick={() => handleTransition('DELETE')}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 size={12} /> Delete Token
                    </button>
                  )}
                </div>
              </div>

              {/* State Machine Diagram */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-8 overflow-x-auto">
                <div className="flex items-center justify-between min-w-[700px] relative">
                  {/* Step 1: INITIATED */}
                  <div className={`flex flex-col items-center space-y-2 relative z-10 ${selectedToken.status === 'PENDING' ? 'scale-105' : 'opacity-70'}`}>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xs border ${
                      selectedToken.status === 'PENDING'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      INITIATED
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono text-center max-w-[90px]">User Requests Provisioning</span>
                  </div>

                  <ArrowRight className="text-slate-700" size={20} />

                  {/* Step 2: PROVISIONED */}
                  <div className={`flex flex-col items-center space-y-2 relative z-10 ${selectedToken.status === 'PROVISIONED' ? 'scale-105' : 'opacity-70'}`}>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xs border ${
                      selectedToken.status === 'PROVISIONED'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      PROVISIONED
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono text-center max-w-[90px]">VTS Returns Credentials</span>
                  </div>

                  <ArrowRight className="text-slate-700" size={20} />

                  {/* Step 3: ACTIVE */}
                  <div className={`flex flex-col items-center space-y-2 relative z-10 ${selectedToken.status === 'ACTIVE' ? 'scale-110' : 'opacity-70'}`}>
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-xs border ${
                      selectedToken.status === 'ACTIVE'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-xl shadow-emerald-500/40 ring-2 ring-emerald-500/50'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      ACTIVE
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold text-center max-w-[100px]">Ready for Transactions</span>
                  </div>

                  <ArrowRight className="text-slate-700" size={20} />

                  {/* Step 4: SUSPENDED */}
                  <div className={`flex flex-col items-center space-y-2 relative z-10 ${selectedToken.status === 'SUSPENDED' ? 'scale-105' : 'opacity-70'}`}>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xs border ${
                      selectedToken.status === 'SUSPENDED'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      SUSPENDED
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono text-center max-w-[90px]">Temporary Lock / Hold</span>
                  </div>

                  <ArrowRight className="text-slate-700" size={20} />

                  {/* Step 5: DELETED */}
                  <div className={`flex flex-col items-center space-y-2 relative z-10 ${selectedToken.status === 'DELETED' ? 'scale-105' : 'opacity-70'}`}>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xs border ${
                      selectedToken.status === 'DELETED'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300 shadow-lg shadow-rose-500/30'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}>
                      DELETED
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono text-center max-w-[90px]">Permanent Removal</span>
                  </div>
                </div>

                {/* State Machine Transition Controls */}
                <div className="pt-4 border-t border-slate-900 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => handleTransition('PROVISION')}
                    className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5"><Cpu size={12} /> PROVISION</div>
                    <div className="text-[10px] text-slate-500 mt-1">Acquire VTS token keys</div>
                  </button>

                  <button
                    onClick={() => handleTransition('ACTIVATE')}
                    className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5"><CheckCircle2 size={12} /> ACTIVATE</div>
                    <div className="text-[10px] text-slate-500 mt-1">Unlock wallet token</div>
                  </button>

                  <button
                    onClick={() => handleTransition('SUSPEND')}
                    className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5"><Pause size={12} /> SUSPEND</div>
                    <div className="text-[10px] text-slate-500 mt-1">Fraud / User hold</div>
                  </button>

                  <button
                    onClick={() => handleTransition('RESUME')}
                    className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                  >
                    <div className="text-xs font-bold text-indigo-400 flex items-center gap-1.5"><RotateCcw size={12} /> RESUME</div>
                    <div className="text-[10px] text-slate-500 mt-1">Restore active state</div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HMAC WEBHOOK DISPATCHER */}
      {activeTab === 'WEBHOOK_CONSOLE' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Dispatch Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Key size={18} className="text-indigo-400" /> VTS Webhook Dispatcher
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Constructs and dispatches push provisioning payloads with HMAC SHA-256 signature verification over <code className="text-indigo-300 font-mono">/webhooks/vts/provisioning</code>.
                </p>
              </div>

              {/* Form Controls */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Target Action</label>
                    <select
                      value={webhookAction}
                      onChange={(e) => setWebhookAction(e.target.value as ProvisioningAction)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    >
                      <option value="ACTIVATE">ACTIVATE</option>
                      <option value="SUSPEND">SUSPEND</option>
                      <option value="RESUME">RESUME</option>
                      <option value="DELETE">DELETE</option>
                      <option value="PROVISION">PROVISION</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Payload Status</label>
                    <select
                      value={webhookStatus}
                      onChange={(e) => setWebhookStatus(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    >
                      <option value="SUCCESS">SUCCESS</option>
                      <option value="FAILED">FAILED</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">VTS Trace ID</label>
                  <input
                    type="text"
                    value={webhookTraceId}
                    onChange={(e) => setWebhookTraceId(e.target.value)}
                    placeholder="e.g. VTS-TRC-88992211"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex gap-2 mt-1.5">
                    {tokens.map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setWebhookTraceId(t.vtsTraceId)}
                        className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-mono"
                      >
                        {t.targetWallet.split('_')[0]}: {t.vtsTraceId}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setWebhookTraceId(`VTS-UNMATCHED-${Math.floor(1000 + Math.random() * 9000)}`)}
                      className="px-2 py-0.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded text-[9px] font-mono border border-rose-800/40"
                    >
                      + Unknown Trace (Test DLQ)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Response Code</label>
                    <input
                      type="text"
                      value={responseCode}
                      onChange={(e) => setResponseCode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Response Message</label>
                    <input
                      type="text"
                      value={responseMessage}
                      onChange={(e) => setResponseMessage(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Security Secret Key & Tamper Toggles */}
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5"><Lock size={12} className="text-indigo-400" /> HMAC Secret Key</span>
                    <span className="text-[10px] font-mono text-slate-500">SHA-256</span>
                  </div>
                  <input
                    type="password"
                    value={secretKey}
                    onChange={(e) => setSecretKey(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-indigo-500"
                  />

                  <div className="pt-2 border-t border-slate-900 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tamperSignature}
                        onChange={(e) => setTamperSignature(e.target.checked)}
                        className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-rose-300">Simulate Invalid HMAC Signature (Test 403 Forbidden)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tamperTimestamp}
                        onChange={(e) => setTamperTimestamp(e.target.checked)}
                        className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-xs text-amber-300">Simulate Stale Timestamp &gt; 5 min (Test Replay Attack 401)</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleDispatchWebhook}
                  disabled={isLoading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
                >
                  {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                  Dispatch Webhook Payload
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Webhook Inspection Stream */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Terminal size={18} className="text-emerald-400" /> Webhook Response Inspector
                </h2>
                {webhookResult?.httpStatus && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    webhookResult.httpStatus === 200 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>
                    HTTP {webhookResult.httpStatus} {webhookResult.httpStatus === 200 ? 'OK' : 'REJECTED'}
                  </span>
                )}
              </div>

              {webhookResult ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sent Security Headers</span>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-indigo-300 overflow-x-auto">
                      {JSON.stringify(webhookResult.sentHeaders, null, 2)}
                    </pre>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Raw Ingested Body</span>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-300 overflow-x-auto">
                      {JSON.stringify(webhookResult.sentBody, null, 2)}
                    </pre>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Server Response</span>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-emerald-400 overflow-x-auto">
                      {JSON.stringify(webhookResult.response, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="text-slate-500 text-center py-16">
                  <Terminal size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-xs">Dispatch a webhook payload to inspect HMAC validation and server processing.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BULLMQ & REDIS DLQ QUEUE */}
      {activeTab === 'QUEUE_WORKER' && (
        <div className="space-y-6">
          {/* Queue Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Ingestion Queue</span>
                <Server size={14} className="text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">vts-webhooks</div>
              <div className="text-[10px] text-emerald-400 mt-1 font-mono">Concurrency: 5 | Fast-ACK 200</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Retry Policy</span>
                <Clock size={14} className="text-blue-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">5 Attempts</div>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">Exponential (2s, 4s, 8s, 16s, 32s)</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Dead-Letter Queue</span>
                <ShieldAlert size={14} className="text-rose-400" />
              </div>
              <div className="text-2xl font-black text-rose-400 font-mono">{dlqJobs.length} Jobs</div>
              <div className="text-[10px] text-rose-400/80 mt-1 font-mono">Unrecoverable / Exhausted</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Total Processed</span>
                <CheckCircle2 size={14} className="text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">{history.length}</div>
              <div className="text-[10px] text-slate-400 mt-1 font-mono">Audited in PostgreSQL</div>
            </div>
          </div>

          {/* DLQ Management Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert size={18} className="text-rose-400" /> Dead-Letter Queue (DLQ) Inspector & Replay
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Exposes unresolvable webhook jobs routed to <code className="text-rose-300 font-mono">vts-webhooks-dlq</code> for admin inspection and 1-click re-enqueueing.
                </p>
              </div>

              {dlqJobs.length > 0 && (
                <button
                  onClick={() => handleReplayDLQ(dlqJobs[0].id)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition-all"
                >
                  <RotateCcw size={14} /> Replay Top Job
                </button>
              )}
            </div>

            {dlqJobs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                <CheckCircle2 size={32} className="mx-auto text-emerald-400 mb-2" />
                <div className="text-sm font-bold text-slate-300">Dead-Letter Queue is Empty</div>
                <div className="text-xs text-slate-500 mt-1">All incoming Visa Token Service webhook events have processed cleanly.</div>
              </div>
            ) : (
              <div className="space-y-3">
                {dlqJobs.map((job) => (
                  <div key={job.id} className="p-4 bg-slate-950 rounded-xl border border-rose-900/40 space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] font-mono font-bold rounded">
                          {job.id}
                        </span>
                        <span className="text-xs font-bold text-white font-mono">Trace: {job.payload.vtsTraceId}</span>
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold rounded">
                          {job.payload.action}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500">Failed at: {new Date(job.failedAt).toLocaleTimeString()}</span>
                        <button
                          onClick={() => handleReplayDLQ(job.id)}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                        >
                          <RotateCcw size={12} /> Replay
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-rose-300 font-mono bg-rose-950/30 p-2.5 rounded-lg border border-rose-900/30">
                      {job.errorReason}
                    </div>

                    <pre className="p-2.5 bg-slate-900 rounded-lg text-[10px] font-mono text-slate-400 overflow-x-auto">
                      {JSON.stringify(job.payload.rawPayload, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: DATABASE AUDIT LEDGER */}
      {activeTab === 'DATABASE_LEDGER' && (
        <div className="space-y-6">
          {/* Action Frequency & Audit Visualizer */}
          <AuditChart history={history} />

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Database size={18} className="text-indigo-400" /> PostgreSQL Table: <code className="text-indigo-300 font-mono">token_provisioning_history</code>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Complete immutable ledger of all push provisioning webhooks and state transitions.
                </p>
              </div>

              <span className="px-3 py-1 bg-slate-800 text-slate-300 rounded-lg text-xs font-mono font-bold">
                {history.length} Ledger Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-mono uppercase text-[10px]">
                    <th className="pb-3 pl-2">History ID</th>
                    <th className="pb-3">VTS Trace ID</th>
                    <th className="pb-3">Action</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Code</th>
                    <th className="pb-3">Message</th>
                    <th className="pb-3 pr-2 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {history.map((h) => (
                    <tr key={h.historyId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 pl-2 text-indigo-400 font-bold">{h.historyId}</td>
                      <td className="py-3 text-white">{h.vtsTraceId}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-bold">
                          {h.action}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          h.status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="py-3 text-slate-400">{h.responseCode || '—'}</td>
                      <td className="py-3 text-slate-300 max-w-xs truncate font-sans text-xs">{h.responseMessage || '—'}</td>
                      <td className="py-3 pr-2 text-right text-slate-500 text-[10px]">
                        {new Date(h.eventTimestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ACTION AUDIT CHARTS & TELEMETRY */}
      {activeTab === 'AUDIT_CHARTS' && (
        <div className="space-y-6">
          <AuditChart history={history} />
        </div>
      )}

      {/* TAB 5: CODE & SCHEMA ARCHITECTURE */}
      {activeTab === 'CODE_SCHEMA' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* PostgreSQL DDL & Stored Procedure */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Database size={16} className="text-indigo-400" /> PostgreSQL DDL & Stored Procedure
            </h3>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-300 max-h-[460px] overflow-y-auto leading-relaxed">
{`-- ENUM Types
CREATE TYPE token_status_enum AS ENUM ('PENDING', 'PROVISIONED', 'ACTIVE', 'SUSPENDED', 'DELETED');
CREATE TYPE provisioning_action_enum AS ENUM ('INITIATE', 'PROVISION', 'ACTIVATE', 'SUSPEND', 'RESUME', 'DELETE');
CREATE TYPE target_wallet_enum AS ENUM ('APPLE_PAY', 'GOOGLE_PAY', 'SAMSUNG_PAY', 'MERCHANT_ON_FILE', 'CUSTOM_APP');

-- Card Tokens Main Table
CREATE TABLE card_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  vts_trace_id VARCHAR(64) UNIQUE,
  card_last_four VARCHAR(4) NOT NULL,
  token_last_four VARCHAR(4),
  token_exp_month INT CHECK (token_exp_month BETWEEN 1 AND 12),
  token_exp_year INT CHECK (token_exp_year >= 2026),
  target_wallet target_wallet_enum NOT NULL,
  status token_status_enum NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Historical Ledger Table
CREATE TABLE token_provisioning_history (
  history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token_id UUID NOT NULL REFERENCES card_tokens(id) ON DELETE CASCADE,
  vts_trace_id VARCHAR(64) NOT NULL,
  action provisioning_action_enum NOT NULL,
  status VARCHAR(32) NOT NULL,
  response_code VARCHAR(32),
  response_message TEXT,
  raw_payload JSONB,
  event_timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Stored Procedure: process_token_webhook
CREATE OR REPLACE PROCEDURE process_token_webhook(
  p_vts_trace_id VARCHAR(64),
  p_action provisioning_action_enum,
  p_status VARCHAR(32),
  p_response_code VARCHAR(32),
  p_response_message TEXT,
  p_event_timestamp TIMESTAMPTZ,
  p_raw_payload JSONB
)
LANGUAGE plpgsql AS $$ ... $$;`}
            </pre>
          </div>

          {/* Prisma Schema */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Code size={16} className="text-emerald-400" /> Prisma ORM Schema (schema.prisma)
            </h3>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-slate-300 max-h-[460px] overflow-y-auto leading-relaxed">
{`datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model CardToken {
  id            String         @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
  userId        String         @map("user_id") @db.Uuid
  vtsTraceId    String?        @unique @map("vts_trace_id") @db.VarChar(64)
  cardLastFour  String         @map("card_last_four") @db.VarChar(4)
  tokenLastFour String?        @map("token_last_four") @db.VarChar(4)
  tokenExpMonth Int?           @map("token_exp_month")
  tokenExpYear  Int?           @map("token_exp_year")
  targetWallet  TargetWallet   @map("target_wallet")
  status        TokenStatus    @default(PENDING)
  createdAt     DateTime       @default(now()) @map("created_at") @db.Timestamptz
  updatedAt     DateTime       @updatedAt @map("updated_at") @db.Timestamptz

  history TokenProvisioningHistory[]

  @@index([userId, status], name: "idx_card_tokens_user_status")
  @@index([vtsTraceId], name: "idx_card_tokens_vts_trace")
  @@map("card_tokens")
}

model TokenProvisioningHistory {
  historyId       String             @id @default(dbgenerated("uuid_generate_v4()")) @map("history_id") @db.Uuid
  tokenId         String             @map("token_id") @db.Uuid
  vtsTraceId      String             @map("vts_trace_id") @db.VarChar(64)
  action          ProvisioningAction
  status          String             @db.VarChar(32)
  responseCode    String?            @map("response_code") @db.VarChar(32)
  responseMessage String?            @map("response_message")
  rawPayload      Json               @map("raw_payload")
  eventTimestamp  DateTime           @map("event_timestamp") @db.Timestamptz
  createdAt       DateTime           @default(now()) @map("created_at") @db.Timestamptz

  cardToken CardToken @relation(fields: [tokenId], references: [id], onDelete: Cascade)

  @@index([tokenId], name: "idx_token_history_token_id")
  @@index([vtsTraceId], name: "idx_token_history_trace_id")
  @@map("token_provisioning_history")
}`}
            </pre>
          </div>
        </div>
      )}

      {/* Modal: Provision New Card Token */}
      <AnimatePresence>
        {isProvisionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Smartphone size={18} className="text-indigo-400" /> Provision Push Token
                </h3>
                <button
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Target Digital Wallet</label>
                  <select
                    value={newTargetWallet}
                    onChange={(e) => setNewTargetWallet(e.target.value as TargetWallet)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  >
                    <option value="APPLE_PAY"> Apple Pay</option>
                    <option value="GOOGLE_PAY">G Google Pay</option>
                    <option value="SAMSUNG_PAY">Samsung Pay</option>
                    <option value="MERCHANT_ON_FILE">Merchant On File</option>
                    <option value="CUSTOM_APP">Custom App</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">PAN Last 4 Digits</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newCardLastFour}
                    onChange={(e) => setNewCardLastFour(e.target.value)}
                    placeholder="4242"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">User Identifier</label>
                  <input
                    type="text"
                    value={newUserId}
                    onChange={(e) => setNewUserId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsProvisionModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateToken}
                  disabled={isLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
                >
                  {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                  Issue VTS Token
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
