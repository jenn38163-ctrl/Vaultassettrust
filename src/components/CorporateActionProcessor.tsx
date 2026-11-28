import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  FileText, 
  ShieldCheck, 
  ArrowRightLeft, 
  TrendingUp, 
  PieChart, 
  Scale, 
  History,
  CheckCircle2,
  AlertCircle,
  Gavel,
  BadgeCheck,
  ChevronRight,
  Database,
  Briefcase,
  Sliders,
  Settings2
} from 'lucide-react';

type ActionType = 
  | 'STOCK_SPLIT' 
  | 'SPIN_OFF' 
  | 'NAME_CHANGE' 
  | 'BUYBACK' 
  | 'EXCHANGE_AGENT' 
  | 'ESCROW' 
  | 'WARRANT' 
  | 'TENDER_OFFER' 
  | 'MA_MERGER' 
  | 'PRIVATE_PLACEMENT' 
  | 'IPO_SPO';

interface CorporateAction {
  id: string;
  type: ActionType;
  issuer: string;
  effectiveDate: string;
  status: 'PENDING' | 'FILED' | 'COMPLETED' | 'AUDIT';
  details: any;
}

export default function CorporateActionProcessor() {
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [history, setHistory] = useState<CorporateAction[]>([
    { 
      id: 'CA-9921', 
      type: 'STOCK_SPLIT', 
      issuer: 'SENTINEL PRIME CORP', 
      effectiveDate: '2026-08-15', 
      status: 'FILED', 
      details: { ratio: '2:1' } 
    }
  ]);

  const [showSettings, setShowSettings] = useState(false);
  const [endpoints, setEndpoints] = useState({
    nameChange: '/api/v1/finra/10b17/name-change',
    stockSplit: '/api/v1/finra/10b17/stock-split',
    autoPoll: true
  });

  const userProfile = {
    name: "JENNIFER GARCIA",
    userId: "flywithmefashionco@gmail.com",
    pin: "85258809",
    type: "Supervisory",
    organization: "JMGR7313",
    status: "ACTIVE"
  };

  const apiKeyExists = !!(import.meta as any).env.VITE_FINRA_PUBLIC_API_KEY;

  const actionTypes: { id: ActionType, label: string, icon: any, desc: string }[] = [
    { id: 'STOCK_SPLIT', label: 'Stock Split', icon: TrendingUp, desc: 'Forward or reverse split adjustment.' },
    { id: 'SPIN_OFF', label: 'Spin-off', icon: PieChart, desc: 'Divestiture of business unit.' },
    { id: 'NAME_CHANGE', label: 'Name Change', icon: Building2, desc: 'Legal entity identity update.' },
    { id: 'MA_MERGER', label: 'Merger & Acquisition', icon: Scale, desc: 'Structural consolidation or buyout.' },
    { id: 'TENDER_OFFER', label: 'Tender Offer', icon: ArrowRightLeft, desc: 'Cash, share, or election offers.' },
    { id: 'IPO_SPO', label: 'IPO / SPO', icon: Gavel, desc: 'Initial or secondary public offerings.' },
    { id: 'BUYBACK', label: 'Company Buyback', icon: History, desc: 'Repurchase of outstanding shares.' },
    { id: 'PRIVATE_PLACEMENT', label: 'Private Placement', icon: ShieldCheck, desc: 'Non-public capital raising.' }
  ];

  const steps = [
    { id: 1, title: 'Action Definition', desc: 'Specify type and issuer parameters.' },
    { id: 2, title: 'Board Resolution', desc: 'Upload certified meeting minutes.' },
    { id: 3, title: '10b-17 Filing', desc: 'Submit formal notice to regulatory agents.' },
    { id: 4, title: 'Transfer Agent Sync', desc: 'Amend stock certificate inventory.' },
    { id: 5, title: 'Final Distribution', desc: 'Disburse assets or update ledger.' }
  ];

  return (
    <div className="space-y-6 pb-20" id="corporate-action-processor">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Corporate Action Engine</h2>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-xs text-slate-500 font-mono italic uppercase">Regulatory Compliance 10b-17 & SEC Filing Orchestrator</p>
            <span className="w-1 h-1 rounded-full bg-slate-800" />
            <p className="text-[10px] text-indigo-400 font-black font-mono uppercase tracking-widest">{userProfile.name} // {userProfile.organization}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowSettings(true)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex items-center gap-2 transition-all group"
          >
            <Sliders size={14} className="text-slate-500 group-hover:text-indigo-400" />
            <span className="text-[10px] font-black text-slate-500 group-hover:text-white uppercase font-mono tracking-wider">Gateway Settings</span>
          </button>
          <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 transition-all ${
            apiKeyExists 
            ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
            : 'bg-rose-500/10 border-rose-500/20 text-rose-500 animate-pulse'
          }`}>
            <ShieldCheck size={14} />
            <span className="text-[10px] font-black uppercase font-mono tracking-wider">
              {apiKeyExists ? 'FINRA GATEWAY CONNECTED' : 'FINRA API KEY REQUIRED'}
            </span>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <BadgeCheck size={14} className="text-emerald-500" />
            <span className="text-[10px] font-black text-emerald-500 uppercase font-mono tracking-wider">AUTHORIZED: {userProfile.type}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Action Selection */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono mb-4">Initialize Action</h3>
            <div className="space-y-2">
              {actionTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => {
                    setSelectedAction(type.id);
                    setCurrentStep(1);
                  }}
                  className={`w-full p-4 rounded-2xl border transition-all text-left flex items-start gap-4 ${
                    selectedAction === type.id 
                    ? 'bg-indigo-500 border-indigo-400 shadow-lg shadow-indigo-500/20' 
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${selectedAction === type.id ? 'bg-white/20 text-white' : 'bg-slate-900 text-slate-500'}`}>
                    <type.icon size={18} />
                  </div>
                  <div>
                    <p className={`text-xs font-black uppercase font-mono ${selectedAction === type.id ? 'text-white' : 'text-slate-300'}`}>{type.label}</p>
                    <p className={`text-[9px] font-mono mt-0.5 ${selectedAction === type.id ? 'text-white/70' : 'text-slate-600'}`}>{type.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-black">
                {userProfile.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase font-mono">{userProfile.name}</p>
                <p className="text-[10px] text-slate-500 font-mono italic">PIN: {userProfile.pin} // {userProfile.organization}</p>
              </div>
            </div>
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-slate-500 uppercase font-mono">User ID</span>
                <span className="text-[9px] text-slate-300 font-mono">{userProfile.userId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-slate-500 uppercase font-mono">Profile Type</span>
                <span className="text-[9px] text-indigo-400 font-black uppercase font-mono">{userProfile.type}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
            <div className="flex items-center gap-3 mb-4">
              <History size={16} className="text-slate-500" />
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest font-mono">Recent Filings</h3>
            </div>
            <div className="space-y-3">
              {history.map(item => (
                <div key={item.id} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-black text-white uppercase font-mono">{item.issuer}</p>
                    <p className="text-[8px] text-slate-500 font-mono">{item.type} • {item.effectiveDate}</p>
                  </div>
                  <span className="text-[9px] px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg font-black uppercase font-mono">{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Filing Wizard */}
        <div className="xl:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {selectedAction ? (
              <motion.div
                key={selectedAction}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden"
              >
                {/* Wizard Header */}
                <div className="p-8 border-b border-slate-800 bg-slate-900/50">
                  <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-4 custom-scrollbar">
                    {steps.map(step => (
                      <div key={step.id} className="flex items-center gap-2 shrink-0">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black font-mono transition-all ${
                          currentStep >= step.id ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-600'
                        }`}>
                          {currentStep > step.id ? <CheckCircle2 size={12} /> : step.id}
                        </div>
                        <span className={`text-[10px] font-black uppercase font-mono tracking-tighter ${
                          currentStep === step.id ? 'text-white' : 'text-slate-600'
                        }`}>{step.title}</span>
                        {step.id < steps.length && <ChevronRight size={12} className="text-slate-800" />}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">
                      Step {currentStep}: {steps[currentStep-1].title}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono">{steps[currentStep-1].desc}</p>
                  </div>
                </div>

                {/* Wizard Content */}
                <div className="p-8 min-h-[400px]">
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Issuing Entity</label>
                          <input type="text" placeholder="e.g. SENTINEL ASSET MGMT" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white outline-none focus:border-indigo-500/50" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Action Type</label>
                          <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-indigo-400 font-black uppercase font-mono">
                            {selectedAction.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase font-mono">Rationale & Strategic Purpose</label>
                        <textarea className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white outline-none focus:border-indigo-500/50 h-32" placeholder="Describe the corporate action intent..."></textarea>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <div className="p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl flex items-center gap-4">
                        <Database className="text-indigo-400 shrink-0" size={24} />
                        <div>
                          <p className="text-sm font-black text-white uppercase italic">Transfer Agent Inventory Amendment</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase">Synchronize physical and digital certificates with the central registrar.</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <FileText className="text-slate-600" size={16} />
                            <div>
                              <p className="text-[10px] font-bold text-white uppercase font-mono">Common Stock CUSIP: 99214X-10-1</p>
                              <p className="text-[8px] text-slate-600 font-mono uppercase">Authorized: 10,000,000 • Issued: 4,520,000</p>
                            </div>
                          </div>
                          <button className="px-3 py-1.5 bg-indigo-500 text-white text-[9px] font-black uppercase rounded-lg">AMEND INVENTORY</button>
                        </div>
                        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <Briefcase className="text-slate-600" size={16} />
                            <div>
                              <p className="text-[10px] font-bold text-white uppercase font-mono">Warrant Series B: 99214X-12-7</p>
                              <p className="text-[8px] text-slate-600 font-mono uppercase">Strike: $42.50 • Expiry: 2028-12-01</p>
                            </div>
                          </div>
                          <button className="px-3 py-1.5 bg-slate-800 text-slate-400 text-[9px] font-black uppercase rounded-lg hover:text-white transition-colors">UPDATE LEDGER</button>
                        </div>
                      </div>

                      <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-2xl flex items-center gap-3">
                        <AlertCircle className="text-rose-500" size={16} />
                        <p className="text-[10px] text-rose-500 font-mono font-bold uppercase">MANDATORY: SEC Rule 10b-17 requires 10-day notice prior to record date.</p>
                      </div>
                    </div>
                  )}

                  {currentStep !== 1 && currentStep !== 4 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                      <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center mb-4">
                        <FileText className="text-slate-600" size={32} />
                      </div>
                      <h5 className="text-md font-black text-white uppercase font-mono">Module Configuration Pending</h5>
                      <p className="text-[10px] text-slate-600 font-mono max-w-xs mt-2 uppercase">Please finalize Step {currentStep-1} to unlock the processing controls for this stage.</p>
                    </div>
                  )}
                </div>

                {/* Wizard Footer */}
                <div className="p-8 border-t border-slate-800 bg-slate-950 flex justify-between">
                  <button 
                    onClick={() => currentStep > 1 ? setCurrentStep(s => s - 1) : setSelectedAction(null)}
                    className="px-6 py-3 bg-slate-900 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-wider hover:text-white transition-all"
                  >
                    {currentStep === 1 ? 'Cancel Filing' : 'Previous Step'}
                  </button>
                  <button 
                    onClick={() => currentStep < 5 ? setCurrentStep(s => s + 1) : setSelectedAction(null)}
                    className="px-8 py-3 bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-all active:scale-95"
                  >
                    {currentStep === 5 ? 'Authorize & File' : 'Continue Processor'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-40 border-2 border-dashed border-slate-800 rounded-[3rem] text-center px-10">
                <Gavel size={64} className="text-slate-800 mb-6" />
                <h4 className="text-2xl font-black text-slate-600 uppercase italic tracking-tighter">No Action Selected</h4>
                <p className="text-sm text-slate-700 font-mono max-w-md mt-2 uppercase">
                  Select a corporate action from the left panel to initialize the 10b-17 filing workflow and transfer agent synchronization engine.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] w-full max-w-xl shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                    <Settings2 size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Gateway Orchestration</h4>
                    <p className="text-[10px] text-slate-500 font-mono uppercase">Map FINRA_PUBLIC_API_KEY to Filing Status Endpoints</p>
                  </div>
                </div>
                <button onClick={() => setShowSettings(false)} className="p-2 text-slate-500 hover:text-white transition-colors">
                  <BadgeCheck size={20} className="rotate-45" />
                </button>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-500 uppercase font-mono">Current Auth Key</span>
                  <span className={`text-[9px] font-mono px-2 py-1 rounded-md ${apiKeyExists ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {apiKeyExists ? '••••••••' + ((import.meta as any).env.VITE_FINRA_PUBLIC_API_KEY || '').slice(-4) : 'MISSING'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase font-mono flex items-center gap-2">
                    <Building2 size={12} className="text-indigo-400" /> Name Change Status Endpoint
                  </label>
                  <input 
                    type="text" 
                    value={endpoints.nameChange}
                    onChange={e => setEndpoints(p => ({ ...p, nameChange: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white font-mono outline-none focus:border-indigo-500/50" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase font-mono flex items-center gap-2">
                    <TrendingUp size={12} className="text-emerald-400" /> Stock Split Status Endpoint
                  </label>
                  <input 
                    type="text" 
                    value={endpoints.stockSplit}
                    onChange={e => setEndpoints(p => ({ ...p, stockSplit: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white font-mono outline-none focus:border-indigo-500/50" 
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <ShieldCheck size={16} className="text-indigo-400" />
                    <div>
                      <p className="text-[10px] font-black text-white uppercase font-mono">Automated Polling</p>
                      <p className="text-[8px] text-slate-600 font-mono uppercase">Check status every 600s using FINRA_KEY</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setEndpoints(p => ({ ...p, autoPoll: !p.autoPoll }))}
                    className={`w-12 h-6 rounded-full transition-all relative ${endpoints.autoPoll ? 'bg-indigo-500' : 'bg-slate-800'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${endpoints.autoPoll ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="flex-1 px-6 py-4 bg-slate-800 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-white transition-all"
                >
                  Discard Changes
                </button>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="flex-1 px-6 py-4 bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:bg-indigo-400 transition-all"
                >
                  Save Configuration
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
