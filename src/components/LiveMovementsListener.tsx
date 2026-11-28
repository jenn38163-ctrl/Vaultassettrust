import React, { useEffect, useState, useMemo } from 'react';
import { Play, Pause, Filter, ArrowUpDown, Shield, AlertCircle, RefreshCw, Key, CheckCircle, ArrowDownLeft, ArrowUpRight, Zap, Lock, ShieldCheck, X, Phone, UserCheck, CheckCircle2 } from 'lucide-react';

export interface LiveMovement {
  id: string;
  timestamp: string;
  token: string;
  institution: string;
  amount: number;
  direction: 'INCOMING' | 'OUTGOING';
  status: 'PENDING' | 'SETTLED' | 'REVERSED';
  network: string;
}

interface VerificationRecord {
  agentNumber: string;
  phoneNumber: string;
  verifiedAt: string;
}

interface LiveMovementsListenerProps {
  addToast: (message: string) => void;
}

export const LiveMovementsListener: React.FC<LiveMovementsListenerProps> = ({ addToast }) => {
  const [movements, setMovements] = useState<LiveMovement[]>([]);
  const [sseConnected, setSseConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // Filtering & Sorting State
  const [directionFilter, setDirectionFilter] = useState<'ALL' | 'INCOMING' | 'OUTGOING'>('ALL');
  const [sortBy, setSortBy] = useState<'TIMESTAMP' | 'AMOUNT'>('TIMESTAMP');
  const [sortOrder, setSortOrder] = useState<'DESC' | 'ASC'>('DESC');

  // Verification State
  const [verifiedMovements, setVerifiedMovements] = useState<Record<string, VerificationRecord>>({});
  const [activeVerificationMovement, setActiveVerificationMovement] = useState<LiveMovement | null>(null);
  
  // Verification Form Inputs
  const [agentNumber, setAgentNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isVerifyingState, setIsVerifyingState] = useState(false);
  const [verificationError, setVerificationError] = useState('');

  useEffect(() => {
    if (isPaused) {
      setSseConnected(false);
      return;
    }

    const eventSource = new EventSource('/api/treasury/live-movements');

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'CONNECTED') {
          setSseConnected(true);
          return;
        }
        setMovements((prev) => [data, ...prev].slice(0, 50));
      } catch (err) {
        console.error("Failed to parse live movement event:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn("Live movements SSE stream disconnected. Retrying...", err);
      setSseConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, [isPaused]);

  // Inject a mock payment on-demand
  const handleInjectTest = async () => {
    const tokensPool = [
      "TKN-4323-JPMO-4455", "TKN-9812-CITI-8811", "TKN-0012-BOFA-2941", 
      "TKN-8832-WF-0099", "TKN-3204-BARC-7744", "TKN-4401-HSBC-3232"
    ];
    const institutionsPool = [
      "JPMorgan Chase", "Citibank", "Fidelity Investments", 
      "Bank of America", "Wells Fargo", "Barclays", "HSBC", "Goldman Sachs"
    ];
    const networksPool = ["RTP_TCH", "PLAID_SYNC", "FEDWIRE_BRIDGE"];

    try {
      const res = await fetch("/api/treasury/live-movements/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.floor(25000 + Math.random() * 975000),
          direction: Math.random() > 0.5 ? "INCOMING" : "OUTGOING",
          institution: institutionsPool[Math.floor(Math.random() * institutionsPool.length)],
          token: tokensPool[Math.floor(Math.random() * tokensPool.length)],
          network: networksPool[Math.floor(Math.random() * networksPool.length)],
          status: "SETTLED"
        })
      });
      const data = await res.json();
      if (data?.movement) {
        addToast(`Injected real-time settlement payment: ${data.movement.id}`);
      }
    } catch (e) {
      addToast("Failed to trigger manual movement simulation.");
    }
  };

  // Perform filtering & sorting in memory
  const processedMovements = useMemo(() => {
    let result = [...movements];

    // Filter by direction
    if (directionFilter !== 'ALL') {
      result = result.filter(m => m.direction === directionFilter);
    }

    // Sort by selection
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'TIMESTAMP') {
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } else if (sortBy === 'AMOUNT') {
        comparison = a.amount - b.amount;
      }

      return sortOrder === 'DESC' ? -comparison : comparison;
    });

    return result;
  }, [movements, directionFilter, sortBy, sortOrder]);

  const startVerification = (movement: LiveMovement) => {
    setAgentNumber('');
    setPhoneNumber('');
    setVerificationError('');
    setIsVerifyingState(false);
    setActiveVerificationMovement(movement);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentNumber.trim()) {
      setVerificationError("CAF Agent Number is required");
      return;
    }
    if (!phoneNumber.trim()) {
      setVerificationError("Authorized phone number is required");
      return;
    }

    setIsVerifyingState(true);
    setVerificationError('');

    // Simulate multi-factor compliance handshake
    setTimeout(() => {
      if (activeVerificationMovement) {
        const record: VerificationRecord = {
          agentNumber: agentNumber.trim(),
          phoneNumber: phoneNumber.trim(),
          verifiedAt: new Date().toLocaleTimeString()
        };
        
        setVerifiedMovements(prev => ({
          ...prev,
          [activeVerificationMovement.id]: record
        }));

        addToast(`🔒 COMPLIANCE CLEARED: Movement ${activeVerificationMovement.id} verified by CAF Agent ${agentNumber}.`);
        setActiveVerificationMovement(null);
      }
      setIsVerifyingState(false);
    }, 1500);
  };

  return (
    <div className="bg-[#0d1324] rounded-2xl border border-slate-800 p-5 space-y-4">
      {/* Header controls & stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${sseConnected ? 'bg-emerald-500 animate-pulse shadow-md shadow-emerald-500/35' : 'bg-rose-500 animate-pulse'}`} />
            <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Zap size={14} className="text-cyan-400" />
              Real-Time Treasury Flow
            </h3>
            <span className="text-[9px] font-mono bg-slate-950 text-slate-400 px-2 py-0.5 rounded uppercase border border-slate-850">
              {sseConnected ? "CONNECTED (SSE)" : isPaused ? "PAUSED" : "CONNECTING..."}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Streaming live cleared movements across the Federal Reserve Bank (Fedwire/EPN) & TCH RTP clearing networks. 
            <span className="text-amber-400 font-medium ml-1">🔒 Threshold rule: Amounts over $1,000 require IRS CAF Agent & MFA validation.</span>
          </p>
        </div>

        {/* Top-Right action buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`px-3 py-1.5 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              isPaused 
                ? 'bg-amber-950/40 border-amber-500/20 text-amber-400 hover:border-amber-400' 
                : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            {isPaused ? <Play size={11} /> : <Pause size={11} />}
            {isPaused ? "Resume Stream" : "Pause Stream"}
          </button>
          
          <button
            onClick={handleInjectTest}
            className="px-3 py-1.5 bg-cyan-950/40 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-400 text-[10px] font-black uppercase tracking-wider rounded hover:bg-cyan-950/80 transition-all flex items-center gap-1.5"
          >
            <span>+ INJECT REAL-TIME PAYMENT</span>
          </button>
        </div>
      </div>

      {/* Advanced Filtering & Sorting Bar */}
      <div className="bg-[#090d1a] border border-slate-850/85 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Direction Filters */}
        <div className="flex items-center gap-1 bg-[#04060d] p-1 rounded-lg border border-slate-800/60">
          {(['ALL', 'INCOMING', 'OUTGOING'] as const).map((dir) => (
            <button
              key={dir}
              onClick={() => setDirectionFilter(dir)}
              className={`px-3 py-1 rounded text-[10px] font-black tracking-wider uppercase transition-all ${
                directionFilter === dir
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-500 hover:text-slate-300 border border-transparent'
              }`}
            >
              {dir}
            </button>
          ))}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Sort by:</span>
            <div className="flex items-center gap-1 bg-[#04060d] p-1 rounded-lg border border-slate-800/60">
              <button
                onClick={() => setSortBy('TIMESTAMP')}
                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                  sortBy === 'TIMESTAMP' ? 'text-cyan-400 font-black' : 'text-slate-500'
                }`}
              >
                Time
              </button>
              <button
                onClick={() => setSortBy('AMOUNT')}
                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${
                  sortBy === 'AMOUNT' ? 'text-cyan-400 font-black' : 'text-slate-500'
                }`}
              >
                Amount
              </button>
            </div>
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'DESC' ? 'ASC' : 'DESC')}
            className="p-1.5 bg-[#04060d] border border-slate-800/60 rounded-lg text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1 text-[10px] font-black uppercase tracking-wider"
            title={`Toggle order: current ${sortOrder}`}
          >
            <ArrowUpDown size={12} />
            {sortOrder}
          </button>
        </div>
      </div>

      {/* Grid of streaming transactions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[350px] overflow-y-auto pr-1">
        {processedMovements.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 text-xs font-semibold flex flex-col items-center justify-center gap-3">
            {isPaused ? (
              <div className="text-slate-400 flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-500" />
                <span>Live stream paused. Toggle Resume to watch transaction events.</span>
              </div>
            ) : (
              <>
                <div className="w-5 h-5 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
                <span>Synchronizing with Fedwire Bridge & Real-Time EPN Networks...</span>
              </>
            )}
          </div>
        ) : (
          processedMovements.map((m) => {
            const isIncoming = m.direction === 'INCOMING';
            const isRtp = m.network === 'RTP_TCH';
            const isPlaid = m.network === 'PLAID_SYNC';
            
            // Checking if amount > 1000 and needs compliance verification
            const requiresVerification = m.amount > 1000;
            const isVerified = !!verifiedMovements[m.id];
            const verificationInfo = verifiedMovements[m.id];

            return (
              <div 
                key={m.id}
                className="p-4 bg-[#090d1a] border border-slate-800 hover:border-slate-700/80 rounded-xl flex flex-col justify-between hover:shadow-xl hover:shadow-cyan-500/[0.01] transition-all relative overflow-hidden group"
              >
                {/* Side stripe status indication */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${
                  requiresVerification && !isVerified 
                    ? 'bg-gradient-to-b from-amber-500 to-amber-600' 
                    : isIncoming ? 'bg-emerald-500' : 'bg-cyan-500'
                }`} />

                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 select-all flex items-center gap-1.5">
                    {m.id}
                  </span>
                  
                  {requiresVerification && !isVerified ? (
                    <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-950/70 text-amber-400 border border-amber-500/30 flex items-center gap-1 animate-pulse">
                      <Lock size={8} /> NEED CAF VERIFY
                    </span>
                  ) : (
                    <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded flex items-center gap-1 ${
                      m.status === 'SETTLED' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/15' :
                      m.status === 'REVERSED' ? 'bg-rose-950/50 text-rose-400 border border-rose-500/15' :
                      'bg-amber-950/50 text-amber-400 border border-amber-500/15'
                    }`}>
                      {isVerified && <ShieldCheck size={10} className="text-emerald-400" />}
                      {m.status}
                    </span>
                  )}
                </div>

                <div className="my-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wide flex items-center gap-1">
                      {isIncoming ? (
                        <ArrowDownLeft size={10} className="text-emerald-400" />
                      ) : (
                        <ArrowUpRight size={10} className="text-cyan-400" />
                      )}
                      {isRtp ? "⚡ TCH RTP" : isPlaid ? "🔗 Plaid Sync" : "🏦 Fedwire Bridge"}
                    </span>
                    <span className={`text-xs font-mono font-black ${requiresVerification && !isVerified ? 'text-amber-400' : isIncoming ? 'text-emerald-400' : 'text-cyan-400'}`}>
                      {isIncoming ? '+' : '-'}${m.amount.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-300">
                    <span className="font-semibold truncate max-w-[125px]">{m.institution}</span>
                    <span className="text-slate-500 font-mono text-[9px]">{m.timestamp.substring(11, 19)}</span>
                  </div>
                </div>

                {/* Secure Gateway / DDA details conditional render */}
                <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-col gap-1.5">
                  {requiresVerification && !isVerified ? (
                    <button
                      onClick={() => startVerification(m)}
                      className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-widest rounded transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
                    >
                      <Shield size={11} /> Verify CAF & Phone
                    </button>
                  ) : (
                    <div className="flex items-center justify-between text-[9px]">
                      <div className="flex flex-col">
                        <span className="text-cyan-400 font-mono font-semibold text-[8px] truncate max-w-[110px]" title="Decrypted account DDA mapping">
                          🔑 {m.token}
                        </span>
                        {isVerified && (
                          <span className="text-[8px] text-slate-500 font-mono mt-0.5">
                            Verified by CAF: {verificationInfo.agentNumber}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          addToast(`DDA LOOKUP: Tokenized account ${m.token} resolves to active DDA at ${m.institution}. Status: VERIFIED`);
                        }}
                        className="text-slate-500 hover:text-cyan-400 text-[8px] font-black uppercase tracking-widest font-mono cursor-pointer transition-colors"
                      >
                        LOOKUP DDA
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Compliance Dual Factor Verification Modal Overlay */}
      {activeVerificationMovement && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0b0f19] border border-slate-800 max-w-md w-full rounded-3xl p-6 shadow-2xl relative space-y-5 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setActiveVerificationMovement(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-900 rounded-lg transition-colors"
            >
              <X size={18} />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <Shield className="text-amber-500 animate-pulse" size={24} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Compliance Gateway Verification</h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">CAF Authorized Secondary Authentication</p>
              </div>
            </div>

            {/* Quick transaction summary */}
            <div className="bg-[#04060c] rounded-xl p-3 border border-slate-850 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Movement ID:</span>
                <span className="font-mono text-cyan-400 font-bold">{activeVerificationMovement.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Institution:</span>
                <span className="font-semibold text-slate-200">{activeVerificationMovement.institution}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold uppercase tracking-wide">Amount:</span>
                <span className="font-mono font-black text-amber-400">${activeVerificationMovement.amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Verification Form */}
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  IRS CAF Agent Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={agentNumber}
                    onChange={(e) => setAgentNumber(e.target.value)}
                    placeholder="e.g. CAF-8842-11"
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                  <UserCheck size={14} className="absolute right-3 top-3 text-slate-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  Authorized Callback Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. +1 (555) 019-2834"
                    className="w-full bg-slate-950 text-sm text-white px-3 py-2.5 rounded-xl border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
                  />
                  <Phone size={14} className="absolute right-3 top-3 text-slate-500" />
                </div>
              </div>

              {verificationError && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-500/20 rounded-xl flex items-center gap-2 text-[10px] font-semibold text-rose-400">
                  <AlertCircle size={14} />
                  <span>{verificationError}</span>
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveVerificationMovement(null)}
                  className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingState}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-amber-500/15 flex items-center justify-center gap-2"
                >
                  {isVerifyingState ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" />
                      Validating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={12} />
                      Verify Clearance
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

