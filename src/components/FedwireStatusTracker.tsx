import React from 'react';
import { 
  Building2, 
  Building, 
  Landmark, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Shield, 
  Cpu,
  Fingerprint
} from 'lucide-react';

interface FedwireStatusTrackerProps {
  routingHop: number;
  paymentStatus: string;
  imad: string | null;
  omad: string | null;
  txnHash: string | null;
}

export const FedwireStatusTracker: React.FC<FedwireStatusTrackerProps> = ({
  routingHop,
  paymentStatus,
  imad,
  omad,
  txnHash
}) => {
  // Define our 4 physical Fedwire architecture nodes
  const nodes = [
    {
      step: 1,
      name: "JMG REMIC Treasury",
      type: "Treasury Node",
      aba: "JMG-TRSY-NODE-01",
      ip: "2600:1900:0:2105::601",
      icon: Building2,
      description: "Originating Asset Pool"
    },
    {
      step: 2,
      name: "Chase Institutional",
      type: "Originating Bank",
      aba: "021000021",
      ip: "192.168.102.45",
      icon: Building,
      description: "mTLS Fedline Gateway"
    },
    {
      step: 3,
      name: "Federal Reserve RTGS",
      type: "Federal Reserve",
      aba: "021000018",
      ip: "10.0.12.1",
      icon: Landmark,
      description: "Fedline Funds Router"
    },
    {
      step: 4,
      name: "Citibank Clearing",
      type: "Beneficiary Bank",
      aba: "031100209",
      ip: "172.16.54.98",
      icon: CheckCircle2,
      description: "Fiduciary Credit Settled"
    }
  ];

  return (
    <div id="fedwire-status-tracker-container" className="mt-8 pt-6 border-t border-slate-800 bg-slate-950/40 p-6 rounded-3xl border border-slate-900 shadow-2xl relative overflow-hidden">
      
      {/* Laser Scanning Line Animation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent animate-scanline" />
      </div>

      <style>{`
        @keyframes scanline {
          0% { transform: translateY(-10%); }
          100% { transform: translateY(1100%); }
        }
        .animate-scanline {
          animation: scanline 8s linear infinite;
        }

        @keyframes laser-flow {
          0% {
            stroke-dashoffset: 100;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        .laser-line-active {
          stroke-dasharray: 12, 12;
          animation: laser-flow 1.5s linear infinite;
        }

        @keyframes glowing-gold {
          0%, 100% {
            box-shadow: 0 0 5px rgba(245, 158, 11, 0.2), inset 0 0 5px rgba(245, 158, 11, 0.1);
            border-color: rgba(245, 158, 11, 0.4);
          }
          50% {
            box-shadow: 0 0 25px rgba(245, 158, 11, 0.6), inset 0 0 12px rgba(245, 158, 11, 0.3);
            border-color: rgba(245, 158, 11, 1);
          }
        }

        @keyframes glowing-indigo {
          0%, 100% {
            box-shadow: 0 0 5px rgba(99, 102, 241, 0.2), inset 0 0 5px rgba(99, 102, 241, 0.1);
            border-color: rgba(99, 102, 241, 0.4);
          }
          50% {
            box-shadow: 0 0 25px rgba(99, 102, 241, 0.6), inset 0 0 12px rgba(99, 102, 241, 0.3);
            border-color: rgba(99, 102, 241, 1);
          }
        }

        @keyframes glowing-emerald {
          0%, 100% {
            box-shadow: 0 0 5px rgba(16, 185, 129, 0.2), inset 0 0 5px rgba(16, 185, 129, 0.1);
            border-color: rgba(16, 185, 129, 0.3);
          }
          50% {
            box-shadow: 0 0 20px rgba(16, 185, 129, 0.5), inset 0 0 10px rgba(16, 185, 129, 0.25);
            border-color: rgba(16, 185, 129, 0.8);
          }
        }

        .glow-active-node {
          animation: glowing-indigo 2.5s infinite ease-in-out;
        }

        .glow-completed-node {
          animation: glowing-emerald 3s infinite ease-in-out;
        }

        .glow-warning-node {
          animation: glowing-gold 2s infinite ease-in-out;
        }

        @keyframes signal-pulse {
          0% {
            transform: scale(0.95);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
          100% {
            transform: scale(0.95);
            opacity: 0.5;
          }
        }
        .signal-indicator {
          animation: signal-pulse 1.5s infinite ease-in-out;
        }
      `}</style>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 border-b border-slate-900 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs text-white font-black uppercase tracking-widest flex items-center gap-2">
              Fedwire RTGS Architecture Gateway
            </h4>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Real-time mapping of physical clearing nodes & routing pathways</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[10px] font-mono">
          <span className="flex items-center gap-2 text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 signal-indicator"></span>
            RTGS Channel: <strong className="text-emerald-400">ONLINE</strong>
          </span>
          {txnHash && (
            <span className="text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800 hidden md:inline">
              Trace Hash: <strong className="text-slate-200 select-all">{txnHash.substring(0, 14)}...</strong>
            </span>
          )}
        </div>
      </div>

      {/* Interactive Physical Topology Map */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative z-10">
        
        {/* SVG Flow Lines Behind Nodes on Large Screens */}
        <div className="absolute inset-0 pointer-events-none hidden lg:block" style={{ height: '110px' }}>
          <svg className="w-full h-full" viewBox="0 0 800 110" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* JMG Treasury -> Chase Link */}
            <path 
              d="M 100 50 L 300 50" 
              stroke="#1e293b" 
              strokeWidth="3" 
              strokeLinecap="round"
            />
            {routingHop >= 1 && (
              <path 
                d="M 100 50 L 300 50" 
                stroke={routingHop >= 2 ? "#10b981" : "#6366f1"} 
                strokeWidth="3" 
                strokeLinecap="round"
                className={routingHop === 1 ? "laser-line-active" : ""}
                style={{ filter: routingHop >= 2 ? 'drop-shadow(0 0 4px #10b981)' : 'drop-shadow(0 0 6px #6366f1)' }}
              />
            )}

            {/* Chase -> Fed Reserve Link */}
            <path 
              d="M 300 50 L 500 50" 
              stroke="#1e293b" 
              strokeWidth="3" 
              strokeLinecap="round"
            />
            {routingHop >= 2 && (
              <path 
                d="M 300 50 L 500 50" 
                stroke={routingHop >= 3 ? "#10b981" : "#6366f1"} 
                strokeWidth="3" 
                strokeLinecap="round"
                className={routingHop === 2 ? "laser-line-active" : ""}
                style={{ filter: routingHop >= 3 ? 'drop-shadow(0 0 4px #10b981)' : 'drop-shadow(0 0 6px #6366f1)' }}
              />
            )}

            {/* Fed Reserve -> Citibank Link */}
            <path 
              d="M 500 50 L 700 50" 
              stroke="#1e293b" 
              strokeWidth="3" 
              strokeLinecap="round"
            />
            {routingHop >= 3 && (
              <path 
                d="M 500 50 L 700 50" 
                stroke={routingHop >= 4 ? "#10b981" : "#6366f1"} 
                strokeWidth="3" 
                strokeLinecap="round"
                className={routingHop === 3 ? "laser-line-active" : ""}
                style={{ filter: routingHop >= 4 ? 'drop-shadow(0 0 4px #10b981)' : 'drop-shadow(0 0 6px #6366f1)' }}
              />
            )}
          </svg>
        </div>

        {nodes.map((node) => {
          const NodeIcon = node.icon;
          const isCompleted = routingHop > node.step;
          const isActive = routingHop === node.step;
          const isPending = routingHop < node.step;

          let ringClass = "border-slate-800 bg-slate-950 text-slate-600";
          let badgeColor = "bg-slate-900/60 text-slate-500 border-slate-800";
          let textClass = "text-slate-500";
          
          if (isCompleted) {
            ringClass = "border-emerald-500/80 bg-slate-900 text-emerald-400 glow-completed-node";
            badgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            textClass = "text-slate-200";
          } else if (isActive) {
            ringClass = "border-indigo-500 bg-slate-900 text-indigo-400 scale-105 z-10 glow-active-node";
            badgeColor = "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
            textClass = "text-white";
          }

          return (
            <div 
              key={node.step} 
              id={`fedwire-tracker-node-${node.step}`}
              className={`relative flex flex-col p-5 rounded-2xl border transition-all duration-500 bg-slate-900/40 ${
                isActive 
                  ? 'border-indigo-500/40 shadow-[0_0_25px_rgba(99,102,241,0.15)] bg-indigo-950/10' 
                  : isCompleted 
                    ? 'border-emerald-500/20 bg-emerald-950/5' 
                    : 'border-slate-900'
              }`}
            >
              {/* Header Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded border ${badgeColor} transition-all duration-300`}>
                  {node.type}
                </span>
                <span className="text-[9px] font-mono font-bold text-slate-600">Node 0{node.step}</span>
              </div>

              {/* Main Node Graphic & Label */}
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 ${ringClass}`}>
                  <NodeIcon className={`w-6 h-6 ${isActive ? 'animate-pulse' : ''}`} />
                </div>
                <div>
                  <h5 className={`text-xs font-black uppercase tracking-wider transition-colors duration-500 ${textClass}`}>
                    {node.name}
                  </h5>
                  <p className="text-[9px] text-slate-500 font-medium leading-tight mt-0.5">
                    {node.description}
                  </p>
                </div>
              </div>

              {/* Meta Stats Panel */}
              <div className="mt-auto space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-slate-900 font-mono text-[9px] text-slate-500">
                <div className="flex justify-between items-center">
                  <span>ABA Routing</span>
                  <span className={`font-bold transition-colors ${isActive || isCompleted ? 'text-slate-300' : 'text-slate-700'}`}>
                    {node.aba}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Server IP</span>
                  <span className={`font-medium transition-colors ${isActive || isCompleted ? 'text-slate-400' : 'text-slate-700'}`}>
                    {node.ip}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Authorization</span>
                  <span className={`font-bold uppercase tracking-tight ${
                    isCompleted 
                      ? 'text-emerald-400' 
                      : isActive 
                        ? 'text-indigo-400 animate-pulse' 
                        : 'text-slate-700'
                  }`}>
                    {isCompleted ? '✓ SECURED' : isActive ? '● PENDING' : '○ OFFLINE'}
                  </span>
                </div>
              </div>
              
              {/* Overlay Flow Helper for Mobile / Vertically Stacked Screens */}
              <div className="flex justify-center mt-4 lg:hidden">
                {node.step !== 4 && (
                  <ArrowRight className="w-4 h-4 text-slate-700 transform rotate-90" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cryptographic Proof of Settlement Footer */}
      {(imad || omad) && (
        <div id="crypto-accountability-proof" className="mt-6 p-4 bg-slate-900/50 border border-indigo-500/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono relative overflow-hidden">
          {/* subtle background gradient glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full filter blur-xl pointer-events-none" />
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <Fingerprint className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                Cryptographic Settlement Accountability Proof
                <span className="text-[8px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60 font-black">ISO-20022 SECURE</span>
              </div>
              <p className="text-[9px] text-slate-500 mt-1 leading-relaxed max-w-xl">
                This transaction carries dual-signed cryptographic references from both the originating Treasury ledger and the receiving Federal Reserve RTGS interface.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 relative z-10">
            {imad && (
              <div className="flex flex-col">
                <span className="text-[7px] text-slate-500 uppercase tracking-widest font-black mb-1">IMAD Reference Key</span>
                <span className="text-[9.5px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/20 px-3 py-1 rounded-lg shadow-sm">
                  {imad}
                </span>
              </div>
            )}
            {omad && (
              <div className="flex flex-col">
                <span className="text-[7px] text-slate-500 uppercase tracking-widest font-black mb-1">OMAD Reference Key</span>
                <span className="text-[9.5px] font-bold text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-3 py-1 rounded-lg shadow-sm">
                  {omad}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
