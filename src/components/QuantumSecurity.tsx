import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Zap, 
  Cpu, 
  Activity,
  ShieldAlert,
  Server,
  Fingerprint
} from 'lucide-react';
import { motion } from 'motion/react';

interface QuantumSecurityProps {
  data: any;
}

const QuantumSecurity: React.FC<QuantumSecurityProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Quantum-Safe Fabric</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Post-Quantum Cryptography & HSM Resilience</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Standard</p>
              <p className="text-xs font-black text-white italic">{data.encryptionStandard}</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Migration</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.migrationProgress}%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] text-center relative overflow-hidden group">
           <div className="absolute top-0 left-0 w-full h-1 bg-white/5 overflow-hidden">
              <div className="h-full bg-indigo-500" style={{ width: `${data.migrationProgress}%` }}></div>
           </div>
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Active HSMs</p>
           <h3 className="text-5xl font-black italic tracking-tighter text-white">{data.hardwareSecurityModules.active} / {data.hardwareSecurityModules.total}</h3>
           <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-4">Version: {data.hardwareSecurityModules.firmwareVersion}</p>
        </div>
        
        <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem] text-center">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Entropy Source</p>
           <div className="p-4 bg-white/5 rounded-2xl w-fit mx-auto mb-6 text-indigo-400">
              <Zap size={24} />
           </div>
           <p className="text-lg font-black text-white italic uppercase tracking-tight">{data.quantumEntropySource}</p>
        </div>

        <div className="lg:col-span-2 p-10 bg-indigo-600 rounded-[3rem] text-white flex flex-col justify-between">
           <div className="flex justify-between items-start">
              <div>
                 <h3 className="text-lg font-black uppercase tracking-tight italic mb-2">Security Re-attestation</h3>
                 <p className="text-[10px] font-black opacity-70 uppercase tracking-widest">Post-Quantum Validation Loop</p>
              </div>
              <div className="p-4 bg-white/10 rounded-2xl">
                 <ShieldCheck size={24} />
              </div>
           </div>
           <div className="mt-8">
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                 <span className="text-xs font-bold italic">Last Cycle: {new Date(data['lastSecurityRe-attestation']).toLocaleString()}</span>
              </div>
              <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-white/10">
                 Force Re-attestation
              </button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Cpu size={24} /></div>
              Cryptographic Threat Management
           </h3>
           <div className="space-y-6">
              {[
                { id: 'vec-1', name: 'Quantum Shor Attack Simulation', status: 'MITIGATED', impact: 'Low' },
                { id: 'vec-2', name: 'Side-Channel HSM Leakage', status: 'MONITORING', impact: 'Minimal' },
                { id: 'vec-3', name: 'Identity Harvest (Replay)', status: 'MITIGATED', impact: 'Low' }
              ].map(vector => (
                <div key={vector.id} className="p-8 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between">
                   <div className="flex items-center gap-8">
                      <div className="p-4 bg-white/5 rounded-2xl text-slate-400">
                         <ShieldAlert size={20} />
                      </div>
                      <div>
                         <p className="text-[11px] font-black text-white uppercase tracking-tight">{vector.name}</p>
                         <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-1">Status: {vector.status}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Impact</p>
                      <p className="text-xs font-black text-emerald-400 uppercase">{vector.impact}</p>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
           <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem]">
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Threat Vector Monitoring</h3>
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-3">
                    <Activity size={16} className={data.activeThreatVectorMonitoring ? 'text-emerald-400 animate-pulse' : 'text-slate-600'} />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{data.activeThreatVectorMonitoring ? 'Active' : 'Idle'}</span>
                 </div>
              </div>
              <div className="space-y-6">
                 {[
                   { label: 'Network Anomalies', val: '0.02%', color: 'bg-emerald-500' },
                   { label: 'Protocol Drift', val: '0.00%', color: 'bg-emerald-500' },
                   { label: 'Key Rotation Latency', val: '14ms', color: 'bg-indigo-500' }
                 ].map((m, i) => (
                   <div key={i} className="space-y-2">
                      <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                         <span>{m.label}</span>
                         <span>{m.val}</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                         <div className={`h-full ${m.color}`} style={{ width: '10%' }}></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           <div className="p-10 bg-slate-900 border border-white/10 rounded-[3rem] flex items-center gap-6">
              <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400">
                 <Fingerprint size={32} />
              </div>
              <div>
                 <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Biometric Zero-Knowledge</h4>
                 <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-1">ZKP Protocol Active</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default QuantumSecurity;
