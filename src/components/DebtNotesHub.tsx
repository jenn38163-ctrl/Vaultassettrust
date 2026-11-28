import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, ShieldAlert, Terminal, Cpu, Database, Lock, Unlock, Plus, 
  ArrowUpRight, Fingerprint, Send, Layers, Activity, CheckCircle2, Loader2, 
  Coins, TrendingUp, Wallet, ExternalLink, Globe, Trash2, Settings, Code, 
  CreditCard, ArrowRightLeft, Network, RefreshCw, FileText, Check, AlertCircle,
  Eye, EyeOff
} from 'lucide-react';
import { StepUpAuthOverlay } from './StepUpAuthOverlay';
import { liveDebtInstruments } from '../liveData';

interface DebtNotesHubProps {
  addToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const DebtNotesHub: React.FC<DebtNotesHubProps> = ({ addToast }) => {
  // Current tab inside the Debt Notes Portal
  const [activeTab, setActiveTab] = useState<'registry' | 'settle_path' | 'evervault' | 'visa_vts' | 'pockets' | 'interest_draw'>('registry');

  // --- Tab 1: CUSIP Registry States ---
  const [registryStats, setRegistryStats] = useState({
    totalPrincipal: liveDebtInstruments.reduce((sum, item) => sum + item.principal, 0),
    activeNotes: liveDebtInstruments.filter(item => item.status === 'Active').length,
    totalNotes: liveDebtInstruments.length
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- Tab 2: Settlement Path (Atomic Swap) States ---
  const [ethBalance, setEthBalance] = useState(92.59);
  const [swapping, setSwapping] = useState(false);
  const [swapConfirmed, setSwapConfirmed] = useState(false);
  const [oracleRate, setOracleRate] = useState(2700.011);

  // --- Tab 3: Evervault Developer Console States ---
  const [encryptEmptyStrings, setEncryptEmptyStrings] = useState(true);
  const [evervaultSubTab, setEvervaultSubTab] = useState<'relays' | 'payments' | 'functions'>('relays');
  const [relayDeleted, setRelayDeleted] = useState(false);
  const [functionDeleted, setFunctionDeleted] = useState(false);

  // --- Tab 4: Visa VTS Manifest States ---
  const [networkTokenActive, setNetworkTokenActive] = useState(false);
  const [activatingToken, setActivatingToken] = useState(false);
  const [vtsTokenId, setVtsTokenId] = useState('vsa_auth_josoavswx');
  const [vtsManifest, setVtsManifest] = useState<any>({
    status: "DIGITIZATION_ACTIVATED",
    visaTokenId: "vsa_auth_josoavswx",
    par: "512346faaf075ef1b8",
    trid: "40010001234",
    timestamp: "2025-12-26T08:08:21.915Z"
  });
  const [vtsLogs, setVtsLogs] = useState<Array<{ time: string; text: string; type: 'success' | 'info' | 'error' }>>([
    { time: '08:08:21 AM', text: 'Initiating VTS Handshake for Node NODE-WZ1G6K...', type: 'info' },
    { time: '08:08:21 AM', text: 'Network Rails: DIGITIZATION_ACTIVATED', type: 'success' },
    { time: '08:08:21 AM', text: 'Auth Token Bound: vsa_auth_josoavswx', type: 'success' }
  ]);

  // --- Tab 5: Associated Pockets States ---
  const [cardBalances, setCardBalances] = useState({
    primary: 23295,
    secondary: 23295,
    cashPocket: 0,
    interestPocket: 0
  });
  const [pocketUpdated, setPocketUpdated] = useState(false);

  // --- Tab 6: Interest Draw States ---
  const [interestDrawStep, setInterestDrawStep] = useState<'idle' | 'authorizing' | 'completed'>('idle');
  const [interestDrawLogs, setInterestDrawLogs] = useState<string[]>([]);
  const [fundingProgress, setFundingProgress] = useState(0);

  // Helper to trigger automated notifications mimicking the "Card Deleted" visual
  const triggerWalletToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Run initial state setup
  useEffect(() => {
    // Mimic fluctuations if any
    const interval = setInterval(() => {
      setOracleRate(prev => parseFloat((prev + (Math.random() * 0.4 - 0.2)).toFixed(3)));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // --- Tab 2 Handler ---
  const handleAtomicSwap = () => {
    if (swapConfirmed) {
      addToast("Atomic swap already finalized.", "info");
      return;
    }
    setSwapping(true);
    setTimeout(() => {
      setSwapping(false);
      setSwapConfirmed(true);
      setEthBalance(prev => parseFloat((prev - 8.63).toFixed(2))); // Deduct some swap outlay
      addToast("Atomic swap fully authorized & cleared on Monad Canonical Mainnet!", "success");
      triggerWalletToast("Swap Cleared: 8.63 ETH settled to REMIC USD Treasury.");
    }, 2500);
  };

  // --- Tab 4 Handler ---
  const handleActivateNetworkToken = () => {
    if (networkTokenActive) {
      addToast("Network token is already active.", "info");
      return;
    }
    setActivatingToken(true);
    setTimeout(() => {
      setActivatingToken(false);
      setNetworkTokenActive(true);
      setVtsTokenId('vsa_auth_x92r11uux');
      setVtsManifest({
        status: "DIGITIZATION_ACTIVATED",
        visaTokenId: "vsa_auth_x92r11uux",
        par: "51231fcb3951d519f",
        trid: "unit_card_9982x",
        timestamp: "2025-12-26T17:12:23.596Z"
      });
      setVtsLogs(prev => [
        { time: '12:12:22 PM', text: 'Initiating VTS Handshake for Node NODE-WZ1G6K...', type: 'info' },
        { time: '12:12:23 PM', text: 'Network Rails: DIGITIZATION_ACTIVATED', type: 'success' },
        { time: '12:12:23 PM', text: 'Auth Token Bound: vsa_auth_x92r11uux', type: 'success' },
        ...prev
      ]);
      addToast("Visa Token Service (VTS) network token successfully bound and activated!", "success");
    }, 2000);
  };

  // --- Tab 5 Handler: Pocket Allocation ---
  const handleReallocatePocket = () => {
    setPocketUpdated(true);
    setCardBalances(prev => ({
      ...prev,
      cashPocket: 10000,
      interestPocket: 13295,
      primary: 0
    }));
    addToast("Funds swept from Primary Core card into Cash & Interest pockets successfully.", "success");
  };

  // --- Tab 6 Handler ---
  const handleInterestDrawDisbursement = () => {
    setInterestDrawStep('authorizing');
    setFundingProgress(10);
    setInterestDrawLogs(['Verifying Trust Identity: Jennifer Garcia...']);

    setTimeout(() => {
      setFundingProgress(40);
      setInterestDrawLogs(prev => [...prev, '[IDENTITY] Trust Identity Verified: REMIC-AGENT-031663709']);
    }, 1000);

    setTimeout(() => {
      setFundingProgress(70);
      setInterestDrawLogs(prev => [...prev, '[SECURITY] Evervault Relay Ingest: Encrypting PAN/CVV...']);
    }, 2000);

    setTimeout(() => {
      setFundingProgress(90);
      setInterestDrawLogs(prev => [...prev, '[SUCCESS] Evervault Network Token Issued: ev_nt_4fbmmjo511']);
    }, 3000);

    setTimeout(() => {
      setFundingProgress(100);
      setInterestDrawStep('completed');
      setInterestDrawLogs(prev => [...prev, '[NETWORK] Unit API Handshake: Provisioning Virtual Payout Node...', '[SUCCESS] Unit Card Associated: NODE-JIT60W']);
      addToast("Interest Draw of $23,295.00 completely authorized and dispersed to NODE-JIT60W!", "success");
      triggerWalletToast("Disbursement Sent: $23,295.00 loaded to Unit Payout Card.");
    }, 4200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none pb-24">
      {/* Top Header Section matching Screenshot 1 */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded text-white flex items-center justify-center">
              <CreditCard size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-wider font-mono">WalletWise CardKey</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Quantum REMIC Platform</p>
            </div>
          </div>
        </div>

        {/* Horizontal Navigation Header inside WalletWise Platform */}
        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800/80">
          <button 
            onClick={() => setActiveTab('registry')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'registry' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            📑 Debt Notes
          </button>
          <button 
            onClick={() => setActiveTab('settle_path')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'settle_path' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            ⚡ Settle Path (Atomic Swap)
          </button>
          <button 
            onClick={() => setActiveTab('evervault')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'evervault' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            🔒 Evervault Relays
          </button>
          <button 
            onClick={() => setActiveTab('visa_vts')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'visa_vts' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            💳 Visa VTS Shield
          </button>
          <button 
            onClick={() => setActiveTab('pockets')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'pockets' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            💼 Associated Pockets
          </button>
          <button 
            onClick={() => setActiveTab('interest_draw')}
            className={`px-3 py-1.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${activeTab === 'interest_draw' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            💸 Interest Draw
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
        
        <AnimatePresence mode="wait">
          {/* TAB 1: DEBT NOTES & CUSIP REGISTRY */}
          {activeTab === 'registry' && (
            <motion.div 
              key="registry-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2 text-indigo-400 mb-1">
                  <FileText size={20} />
                  <h2 className="text-xl font-mono font-black text-white">Debt Notes & CUSIP Registry</h2>
                </div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">REMIC debt instruments</p>
              </div>

              {/* Three Stat Cards matching Screenshot 1 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                  <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-2">Total Principal</span>
                  <span className="text-3xl font-black text-white font-mono tracking-tight">
                    ${registryStats.totalPrincipal.toLocaleString()}
                  </span>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
                  <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-2">Active Notes</span>
                  <span className="text-3xl font-black text-white font-mono tracking-tight">
                    {registryStats.activeNotes}
                  </span>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                  <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-2">Total Notes</span>
                  <span className="text-3xl font-black text-white font-mono tracking-tight">
                    {registryStats.totalNotes}
                  </span>
                </div>
              </div>

              {/* CUSIP Note Details Box mapping over liveDebtInstruments */}
              <div className="space-y-6">
                {liveDebtInstruments.map((instrument) => (
                  <div key={instrument.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-md font-mono font-black text-white">CUSIP: {instrument.cusip}</span>
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase">
                            {instrument.status}
                          </span>
                          <span className="bg-slate-800/80 text-slate-400 px-2 py-0.5 rounded text-[9px] font-mono uppercase">
                            {instrument.tranche}
                          </span>
                        </div>
                        <p className="text-xs font-mono font-bold text-slate-400">{instrument.name}</p>
                      </div>
                      
                      <span className="bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider">
                        {instrument.jurisdiction} / {instrument.tokenName}
                      </span>
                    </div>

                    {/* Properties Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-slate-800/60 text-xs">
                      <div>
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Principal</span>
                        <span className="font-mono font-black text-emerald-400 text-lg">${instrument.principal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Units Minted</span>
                        <span className="font-mono font-bold text-slate-200">{instrument.unitsMinted.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Coupon Rate</span>
                        <span className="font-mono font-bold text-slate-200 flex items-center gap-1">
                          {(instrument.coupon * 100).toFixed(1)}% <TrendingUp size={12} className="text-emerald-400" />
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Decimals</span>
                        <span className="font-mono font-bold text-slate-200">{instrument.decimals}</span>
                      </div>
                      <div className="pt-2">
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Issue Date</span>
                        <span className="font-mono font-bold text-slate-200">{instrument.mintDate}</span>
                      </div>
                      <div className="pt-2">
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Maturity Date</span>
                        <span className="font-mono font-bold text-slate-200">{instrument.maturityDate}</span>
                      </div>
                      <div className="pt-2 col-span-2">
                        <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Certificate Number / ISIN</span>
                        <span className="font-mono font-bold text-indigo-400 text-[10px] select-all break-all">{instrument.isin}</span>
                      </div>
                    </div>

                    {/* Gray Section with Transaction Hash & Destination Address */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 font-mono text-[10px] text-slate-400">
                      <div>
                        <span className="text-slate-500 block mb-0.5 uppercase font-bold tracking-wider">Transaction Hash</span>
                        <span className="text-slate-300 break-all select-all">{instrument.txHash}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5 uppercase font-bold tracking-wider">Destination Address</span>
                        <span className="text-slate-300 break-all select-all">{instrument.destinationAddress}</span>
                      </div>
                    </div>

                    {/* Call-to-action to lead user to step 2 */}
                    <div className="pt-4 flex justify-end gap-3">
                      <button 
                        onClick={() => setActiveTab('settle_path')}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition-all shadow-md"
                      >
                        Settle this Note <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 2: SETTLEMENT PATH (ATOMIC SWAP) */}
          {activeTab === 'settle_path' && (
            <motion.div 
              key="settle-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="max-w-xl mx-auto space-y-6"
            >
              {/* Settle Path Box matching Screenshot 2 */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">Settlement Path</span>
                  <span className="bg-blue-500/20 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded text-[9px] font-mono font-black uppercase">
                    ETH CANONICAL MAINNET
                  </span>
                </div>

                {/* Big Balance display */}
                <div className="text-center py-6 relative">
                  <div className="text-6xl font-black text-white font-mono tracking-tighter mb-2">
                    {ethBalance.toFixed(2)}
                  </div>
                  <div className="inline-flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850">
                    <Coins size={14} className="text-blue-400" />
                    <span className="text-[10px] font-mono font-black text-slate-300 uppercase tracking-wider">ETH Native Ether</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-4 uppercase tracking-wider">Liquidity Provision</p>
                </div>

                {/* Sub info */}
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-850">
                  <div className="flex items-center gap-1 text-slate-400 font-bold uppercase">
                    <Activity size={10} className="text-blue-400 animate-pulse" />
                    Oracle Rate: 1 ETH = ${oracleRate.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-emerald-400 font-black uppercase">
                    <ShieldCheck size={10} /> Verified
                  </div>
                </div>

                {/* Big White Button */}
                <button 
                  onClick={handleAtomicSwap}
                  disabled={swapping || swapConfirmed}
                  className={`w-full py-4 rounded-2xl font-mono text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                    swapConfirmed 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-white text-slate-900 hover:bg-slate-100 active:scale-98'
                  }`}
                >
                  {swapping ? (
                    <>
                      <Loader2 size={16} className="animate-spin text-slate-900" />
                      Swapping Block-level Assets...
                    </>
                  ) : swapConfirmed ? (
                    <>
                      <CheckCircle2 size={16} className="text-emerald-400" />
                      Atomic Swap Authorized
                    </>
                  ) : (
                    <>
                      <Layers size={14} />
                      Authorize Atomic Swap
                    </>
                  )}
                </button>

                {/* Network Metrics Box matching Screenshot 2 */}
                <div className="space-y-3 pt-4 border-t border-slate-800/80">
                  <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">&gt;_ Network Metrics</span>
                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 space-y-2.5 font-mono text-xs text-slate-400">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 uppercase">Institutional Depth</span>
                      <span className="text-emerald-400 font-bold">$2.45B</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 uppercase">Clearing Time</span>
                      <span className="text-blue-400 font-bold">15s (1 BLOCK)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 uppercase">Rail Type</span>
                      <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        CANONICAL_MAINNET
                      </span>
                    </div>
                  </div>
                </div>

                {/* Settlement Mandate */}
                <div className="bg-blue-600/10 border border-blue-500/20 p-3.5 rounded-xl text-[10px] text-blue-300 leading-relaxed italic">
                  <strong>Settlement Mandate:</strong> "1 CAFT represents exactly **$250,000.00 USD** in tokenized REMIC interest. All swaps are atomically executed at the block-level."
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: EVERVAULT DEVELOPER CONSOLE */}
          {activeTab === 'evervault' && (
            <motion.div 
              key="evervault-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Evervault Header resembling the genuine developer interface */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-indigo-600 text-white p-1 rounded font-black font-mono text-[10px]">EV</div>
                    <h2 className="text-xs font-mono font-black text-white uppercase tracking-wider">app_648456158494 Dashboard</h2>
                  </div>
                  <span className="text-[9px] font-mono text-indigo-400 uppercase font-black tracking-widest">
                    Evervault Secure Enclave
                  </span>
                </div>

                {/* Inner Evervault tabs */}
                <div className="flex gap-2 border-b border-slate-800 pb-2">
                  <button 
                    onClick={() => setEvervaultSubTab('relays')}
                    className={`px-3 py-1.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${evervaultSubTab === 'relays' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950 border border-slate-850'}`}
                  >
                    📡 Relays
                  </button>
                  <button 
                    onClick={() => setEvervaultSubTab('payments')}
                    className={`px-3 py-1.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${evervaultSubTab === 'payments' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950 border border-slate-850'}`}
                  >
                    💳 Payments & Google Pay
                  </button>
                  <button 
                    onClick={() => setEvervaultSubTab('functions')}
                    className={`px-3 py-1.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${evervaultSubTab === 'functions' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white bg-slate-950 border border-slate-850'}`}
                  >
                    ⚙️ Functions
                  </button>
                </div>

                {/* Sub Tab Contents */}
                {evervaultSubTab === 'relays' && (
                  <div className="space-y-6 pt-2">
                    {/* Domains Block */}
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
                      <h3 className="text-xs font-mono font-black text-white uppercase">Domains</h3>
                      <p className="text-[10px] text-slate-400">This Relay is currently reachable on the following domains.</p>
                      
                      {!relayDeleted ? (
                        <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded border border-slate-800">
                          <span className="font-mono text-[10px] text-slate-200 select-all">api-cybersource-com-app-648456158494.relay.evervault.app</span>
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold">Active</span>
                        </div>
                      ) : (
                        <div className="text-[10px] text-rose-400 font-mono py-2 italic">
                          No active domains. Relay deleted.
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            if (relayDeleted) setRelayDeleted(false);
                            else addToast("Relay domain routing successfully registered.", "success");
                          }}
                          className="bg-slate-900 border border-slate-800 hover:bg-slate-800 px-3 py-1.5 rounded text-[10px] font-mono text-slate-300"
                        >
                          {relayDeleted ? "Restore Domain" : "Add Domain"}
                        </button>
                      </div>
                    </div>

                    {/* Encrypt Empty Strings Toggle */}
                    <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-4 rounded-xl">
                      <div>
                        <h3 className="text-xs font-mono font-black text-white uppercase">Encrypt Empty Strings</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">When enabled, empty strings will be encrypted in encryption actions.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={encryptEmptyStrings} 
                        onChange={(e) => {
                          setEncryptEmptyStrings(e.target.checked);
                          addToast(`Encrypt Empty Strings is now ${e.target.checked ? 'ENABLED' : 'DISABLED'}`, "info");
                        }}
                        className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                      />
                    </div>

                    {/* Delete Relay Card */}
                    <div className="bg-slate-950 border border-red-900/30 p-4 rounded-xl space-y-3">
                      <h3 className="text-xs font-mono font-black text-red-400 uppercase">Delete Relay</h3>
                      <p className="text-[10px] text-slate-400">The Relay will be permanently deleted. All traffic to it will no longer reach your destination. This action is irreversible.</p>
                      <button 
                        onClick={() => {
                          if (relayDeleted) {
                            addToast("Relay is already deleted.", "warning");
                            return;
                          }
                          setRelayDeleted(true);
                          addToast("Evervault Relay app_648456158494 permanently deleted.", "error");
                        }}
                        className="bg-red-950 hover:bg-red-900 text-red-200 border border-red-900/40 px-3 py-1.5 rounded text-[10px] font-mono"
                      >
                        Delete Relay
                      </button>
                    </div>
                  </div>
                )}

                {evervaultSubTab === 'payments' && (
                  <div className="space-y-6 pt-2">
                    {/* Google Pay / Jennifer Garcia details matching Screenshot 4 */}
                    <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                        <div className="flex items-center gap-1.5">
                          <Globe className="text-indigo-400" size={14} />
                          <h3 className="text-xs font-mono font-black text-white uppercase">Google pay (Jennifer Garcia)</h3>
                        </div>
                        <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase bg-emerald-500/10 px-2 py-0.5 rounded">Active</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] font-mono text-slate-300">
                        <div className="space-y-2">
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Merchant ID</span>
                            <span className="text-slate-200">merchant_8a1374cd4edd</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Legal Name</span>
                            <span className="text-slate-200">Jennifer Garcia</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Website</span>
                            <span className="text-indigo-400 hover:underline cursor-pointer select-all">quantum-trust-wallet.preview.emergentagent.com</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Address</span>
                            <span className="text-slate-200">8200 Offenhauser Dr<br />139g<br />Reno, NV 89511<br />United States</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Category Code</span>
                            <span className="text-slate-200">6211 Security Brokers/Dealers</span>
                          </div>
                        </div>
                      </div>

                      {/* Brand Enrollment */}
                      <div className="pt-3 border-t border-slate-800 space-y-2.5">
                        <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Network Tokens Status</span>
                        <div className="space-y-2 text-[10px] font-mono">
                          <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded border border-slate-800">
                            <div className="flex flex-col">
                              <span className="font-bold text-white">Visa</span>
                              <span className="text-[9px] text-slate-500">Requestor ID: 40060583505</span>
                            </div>
                            <span className="text-emerald-400 font-black">✓ Active</span>
                          </div>
                          <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded border border-slate-800">
                            <div className="flex flex-col">
                              <span className="font-bold text-white">Mastercard</span>
                              <span className="text-[9px] text-slate-500">Requestor ID: 50131347555</span>
                            </div>
                            <span className="text-emerald-400 font-black">✓ Active</span>
                          </div>
                          <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded border border-slate-800">
                            <span className="font-bold">American Express</span>
                            <span className="text-slate-500">✗ Inactive</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {evervaultSubTab === 'functions' && (
                  <div className="space-y-6 pt-2">
                    {/* Function details matching Screenshot 1 */}
                    <div className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                        <div className="flex items-center gap-1.5">
                          <Cpu className="text-indigo-400" size={14} />
                          <h3 className="text-xs font-mono font-black text-white uppercase">Function Info</h3>
                        </div>
                        <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase bg-emerald-500/10 px-2 py-0.5 rounded">Deployed</span>
                      </div>

                      {!functionDeleted ? (
                        <div className="space-y-3 text-[11px] font-mono text-slate-300">
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Function Name</span>
                            <span className="text-slate-200">node-hello-function-deep-streets-start</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Function ID</span>
                            <span className="text-slate-200 font-black">func_988115f1699d</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Language</span>
                            <span className="text-slate-400 italic">Detecting language and version...</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Created</span>
                            <span className="text-slate-300">A few seconds ago</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">GitHub Repository</span>
                            <span className="text-indigo-400 hover:underline select-all">jmg198203-pixel/node-hello-function-deep-streets-start</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-rose-400 font-mono py-2 italic">
                          No active function. Function deleted.
                        </div>
                      )}

                      <div className="pt-3 border-t border-red-900/30">
                        <button 
                          onClick={() => {
                            if (functionDeleted) {
                              setFunctionDeleted(false);
                            } else {
                              setFunctionDeleted(true);
                              addToast("Evervault function func_988115f1699d deleted.", "error");
                            }
                          }}
                          className="bg-red-950 hover:bg-red-900 text-red-200 border border-red-900/40 px-3 py-1.5 rounded text-[10px] font-mono"
                        >
                          {functionDeleted ? "Restore Function" : "Delete Function"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 4: VISA VTS MANIFEST */}
          {activeTab === 'visa_vts' && (
            <motion.div 
              key="visa_vts-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="max-w-xl mx-auto space-y-6"
            >
              {/* Visa VTS Manifest Box matching Screenshot 6, 7 */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Network className="text-blue-400" size={16} />
                    <span className="text-[10px] font-mono font-black text-white uppercase tracking-wider">Canonical VTS Activation</span>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase">
                    AUTHORITATIVE_PROOF
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Target Security Node */}
                  <div>
                    <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Target Security Node</span>
                    <div className="bg-slate-950 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-white">
                      NODE-WZ1G6K • •••• •••• •••• 9821
                    </div>
                  </div>

                  {/* VTS Request Policy */}
                  <div>
                    <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">VTS Request Policy</span>
                    <div className="bg-slate-950 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 font-bold flex justify-between items-center">
                      <span>STRICT_TDS_V2</span>
                      <ShieldCheck size={14} />
                    </div>
                  </div>

                  {/* Handshake state */}
                  <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-0.5">Node State</span>
                      <span className="text-xs font-mono font-black text-white uppercase tracking-wider block">
                        {networkTokenActive ? "Active Token Bound" : "Authoritative Handshake"}
                      </span>
                      <div className="text-[9px] font-mono text-slate-400 mt-1">
                        Device Anchor: <strong className="text-slate-200">Moto-G-XT2513V-0316</strong>
                      </div>
                      <div className="text-[9px] font-mono text-slate-400">
                        VTS Endpoint: <strong className="text-blue-400">api.visa.com/v1/tokens</strong>
                      </div>
                    </div>
                    <div className="w-10 h-10 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                      <Fingerprint size={20} className="animate-pulse" />
                    </div>
                  </div>

                  {/* Activate Token Button */}
                  <button 
                    onClick={handleActivateNetworkToken}
                    disabled={activatingToken || networkTokenActive}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-mono text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {activatingToken ? (
                      <>
                        <Loader2 size={14} className="animate-spin text-white" />
                        Verifying Cryptographic Anchor...
                      </>
                    ) : networkTokenActive ? (
                      <>
                        <ShieldCheck size={14} className="text-white" />
                        Network Token Synced
                      </>
                    ) : (
                      <>
                        <Layers size={14} />
                        Activate Network Token
                      </>
                    )}
                  </button>

                  {/* VTS Manifest Spectrum code block matching Screenshot 6, 7 */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="font-black text-slate-400 uppercase tracking-widest">VTS Manifest Spectrum</span>
                      <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded text-[8px] font-bold uppercase">LIVE_PROD</span>
                    </div>
                    <pre className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-[10px] font-mono text-emerald-400 overflow-x-auto">
                      {JSON.stringify(vtsManifest, null, 2)}
                    </pre>
                    <div className="text-[9px] font-mono text-slate-500 flex justify-between">
                      <span>Network Consensus Finalized</span>
                      <span className="text-slate-400">Block 19283471 ✓</span>
                    </div>
                  </div>

                  {/* Logs terminal */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block">&gt;_ Network Logs</span>
                    <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 max-h-32 overflow-y-auto font-mono text-[9px] leading-relaxed space-y-1.5">
                      {vtsLogs.map((log, i) => (
                        <div key={i} className="flex justify-between">
                          <span className={`${
                            log.type === 'success' ? 'text-emerald-400' : log.type === 'error' ? 'text-red-400' : 'text-slate-400'
                          }`}>
                            {log.type === 'success' ? '[SUCCESS] ' : log.type === 'error' ? '[ERROR] ' : '[INFO] '}
                            {log.text}
                          </span>
                          <span className="text-slate-600">{log.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: ASSOCIATED POCKETS */}
          {activeTab === 'pockets' && (
            <motion.div 
              key="pockets-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="max-w-md mx-auto space-y-6"
            >
              {/* Card Pocket details matching Screenshot 8 */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">Pockets Allocation</span>
                  <span className="bg-blue-500/20 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded text-[9px] font-mono font-black uppercase">
                    NETWORK SYNCED
                  </span>
                </div>

                {/* Primary Pocket Node Card */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center justify-center">
                        <Fingerprint size={16} />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Auth ID</span>
                        <span className="text-[11px] font-mono font-black text-white">NODE-YL8CJ9</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => addToast("Auth ID key rotated successfully.", "success")}
                      className="text-slate-400 hover:text-indigo-400 p-1 bg-slate-900 rounded border border-slate-800"
                    >
                      <Eye size={12} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Network Primary (PAN)</span>
                    <span className="text-lg font-mono font-black text-slate-200 tracking-wider">
                      {pocketUpdated ? "4896 •••• •••• 9674" : "4896 9272 9378 9674"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">Valid Thru</span>
                      <span className="text-slate-300">12/29</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">Sec Code</span>
                      <span className="text-slate-300">678</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase block">Auth Bal</span>
                      <span className="text-emerald-400 font-bold">${cardBalances.primary.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Associated Pockets inside card */}
                  <div className="pt-3 border-t border-slate-850 space-y-2">
                    <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block">Associated Pockets</span>
                    
                    <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 bg-emerald-500/10 text-emerald-400 font-black rounded flex items-center justify-center text-[10px]">C</span>
                        <div>
                          <div className="text-[10px] font-bold text-slate-200 leading-none">CASH</div>
                          <span className="text-[8px] text-slate-500 font-mono">PKT-5nsi</span>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-black text-slate-300">${cardBalances.cashPocket.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 bg-indigo-500/10 text-indigo-400 font-black rounded flex items-center justify-center text-[10px]">I</span>
                        <div>
                          <div className="text-[10px] font-bold text-slate-200 leading-none">INTEREST</div>
                          <span className="text-[8px] text-slate-500 font-mono">PKT-hent</span>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-black text-slate-300">${cardBalances.interestPocket.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Secondary Pocket Node Card */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3 opacity-60">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-slate-800 text-slate-400 rounded flex items-center justify-center text-[10px]">
                        N
                      </div>
                      <div>
                        <span className="text-[8px] font-mono text-slate-500 uppercase block">Auth ID</span>
                        <span className="text-[10px] font-mono font-bold text-white">NODE-VQFTFR</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-mono text-slate-500 uppercase block">Network Primary (PAN)</span>
                    <span className="text-sm font-mono text-slate-400">•••• •••• •••• 3571</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Auth Bal:</span>
                    <span className="text-emerald-400 font-bold">${cardBalances.secondary.toLocaleString()}</span>
                  </div>
                </div>

                {/* Action button to test reallocation */}
                {!pocketUpdated ? (
                  <button 
                    onClick={handleReallocatePocket}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Sweep to Cash & Interest Pockets
                  </button>
                ) : (
                  <div className="bg-indigo-600/10 border border-indigo-500/20 p-3 rounded-xl text-center text-indigo-300 text-[10px] font-mono">
                    ✓ Pocket Sweep successfully settled in the ledger.
                  </div>
                )}

                {/* Consensus Buffer block */}
                <div className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400 flex items-center gap-1.5 font-bold">
                    <Layers size={14} className="text-blue-400" />
                    Consensus Buffer
                  </span>
                  <span className="text-[9px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                    M-of-N Logic Active
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 6: INTEREST DRAW DISBURSEMENT */}
          {activeTab === 'interest_draw' && (
            <motion.div 
              key="interest_draw-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="max-w-xl mx-auto space-y-6"
            >
              {/* Interest Draw Card matching Screenshot 9 */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">
                    Unit ACH_CREDIT Handshake Required
                  </span>
                  <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded text-[9px] font-mono font-black uppercase">
                    NETWORK SYNCED
                  </span>
                </div>

                <div className="text-center py-6">
                  <h3 className="text-xl font-mono font-black text-white italic uppercase tracking-wider mb-6">
                    Interest Draw
                  </h3>

                  {/* Pools indicators */}
                  <div className="flex justify-center items-center gap-4 text-[10px] font-mono text-slate-400 mb-8 bg-slate-950 p-3 rounded-2xl border border-slate-850 w-fit mx-auto">
                    <div className="text-right">
                      <span className="text-slate-500 block text-[8px] uppercase">Origin Pool</span>
                      <strong className="text-slate-200">REMIC_VAULT_PRIME</strong>
                    </div>
                    <span className="text-slate-600 font-bold">&rarr;</span>
                    <div className="text-left">
                      <span className="text-slate-500 block text-[8px] uppercase">Payout Node</span>
                      <strong className="text-slate-200">NODE-JIT60W</strong>
                    </div>
                  </div>

                  {/* Amount Display */}
                  <div className="space-y-1 mb-8">
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block">Scheduled Interest Amount</span>
                    <div className="text-5xl font-mono font-black italic tracking-tighter text-white">
                      $23,295.00
                    </div>
                  </div>

                  {/* Large Authorize Button */}
                  {interestDrawStep === 'idle' ? (
                    <button 
                      onClick={handleInterestDrawDisbursement}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-mono text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg active:scale-98"
                    >
                      <Coins size={14} />
                      Authorize Unit Disbursement
                    </button>
                  ) : interestDrawStep === 'authorizing' ? (
                    <div className="space-y-2">
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-850">
                        <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${fundingProgress}%` }} />
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 animate-pulse">
                        Executing unit cryptographic handshake... {fundingProgress}%
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-2xl text-center text-emerald-400 text-xs font-mono font-bold flex items-center justify-center gap-1.5">
                      <ShieldCheck size={16} />
                      Unit Disbursement Authorized & Settled
                    </div>
                  )}
                </div>

                {/* Provisioning Logs matching Screenshot 9 */}
                <div className="space-y-2 pt-4 border-t border-slate-800/80">
                  <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block mb-2">
                    &gt;_ Provisioning Log
                  </span>
                  <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 min-h-36 font-mono text-[9px] leading-relaxed space-y-1.5 max-h-48 overflow-y-auto">
                    {interestDrawLogs.length === 0 ? (
                      <div className="text-slate-600 py-6 text-center">
                        Initiate authorization to stream secure ledger logs.
                      </div>
                    ) : (
                      interestDrawLogs.map((log, i) => {
                        const isSuccess = log.includes('[SUCCESS]') || log.includes('✓');
                        const isIdentity = log.includes('[IDENTITY]');
                        const isSecurity = log.includes('[SECURITY]');
                        const isNetwork = log.includes('[NETWORK]');
                        return (
                          <div key={i} className="flex items-start gap-1.5">
                            <span className={`${
                              isSuccess ? 'text-emerald-400' : isIdentity ? 'text-blue-400' : isSecurity ? 'text-amber-400' : isNetwork ? 'text-purple-400' : 'text-slate-400'
                            }`}>
                              {log}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>

      </div>

      {/* Pop-up Overlay mimic corresponding to "Card Deleted" or custom alerts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-2xl max-w-xs flex gap-3 items-start"
          >
            <div className="bg-blue-600/10 text-blue-400 p-1 rounded">
              <ShieldCheck size={16} />
            </div>
            <div>
              <h4 className="text-xs font-mono font-black text-white uppercase tracking-wider">System Broadcast</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">{toastMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
