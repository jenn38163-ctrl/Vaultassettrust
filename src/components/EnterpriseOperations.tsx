import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Key, 
  Settings, 
  Zap, 
  Globe, 
  Server, 
  Activity, 
  GitMerge, 
  Lock, 
  Users, 
  RefreshCcw,
  CheckCircle2,
  AlertCircle,
  Database,
  Cloud,
  ArrowRight,
  Plus,
  Monitor,
  Palette
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion, AnimatePresence } from 'motion/react';

const EnterpriseOperations: React.FC = () => {
  const [activeView, setActiveView] = useState<'IDENTITY' | 'WORKFLOWS' | 'INFRA' | 'BANKING' | 'BRANDING' | 'SECURITY' | 'CUSTODY'>('IDENTITY');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const [theme, setTheme] = useState({
    primary: '#6366f1',
    radius: '2rem',
    font: 'Inter',
    orgName: 'Sovereign Trust OS'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [id, wf, infra, bank] = await Promise.all([
        sprint4Api.getIdentityConfig(),
        sprint4Api.getWorkflowPolicies(),
        sprint4Api.getInfrastructureStatus(),
        sprint4Api.getBankingReconciliation()
      ]);
      setData({ id, wf, infra, bank });
    } catch (error) {
      console.error('Enterprise data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
            <Settings size={32} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Enterprise Operations</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              v2.1 Certification Program • Mission-Critical Controls
            </p>
          </div>
        </div>
        <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
          {[
            { id: 'IDENTITY', label: 'Identity', icon: <Users size={14} /> },
            { id: 'WORKFLOWS', label: 'Workflows', icon: <GitMerge size={14} /> },
            { id: 'INFRA', label: 'Infrastructure', icon: <Cloud size={14} /> },
            { id: 'BANKING', label: 'Banking', icon: <Globe size={14} /> },
            { id: 'SECURITY', label: 'Security', icon: <ShieldCheck size={14} /> },
            { id: 'CUSTODY', label: 'Custody', icon: <Key size={14} /> },
            { id: 'BRANDING', label: 'White-Label', icon: <Palette size={14} /> }
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setActiveView(v.id as any)}
              className={`flex items-center gap-2 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                activeView === v.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {v.icon}
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeView === 'IDENTITY' && (
          <motion.div 
            key="identity"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <div className="p-3 bg-slate-900 rounded-2xl text-white"><ShieldCheck size={20} /></div>
                    IAM Configuration
                  </h3>
                  <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                    SCIM Logs <ArrowRight size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem]">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Enterprise SSO</h4>
                    <div className="flex items-center justify-between mb-8">
                       <div>
                          <p className="text-lg font-black text-slate-900 uppercase tracking-tight italic">{data.id.sso.provider}</p>
                          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active Connection</span>
                       </div>
                       <div className="p-3 bg-white rounded-2xl shadow-sm text-indigo-600">
                          <Lock size={20} />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <div className="flex justify-between items-center py-2 border-b border-slate-200">
                          <span className="text-[10px] font-bold text-slate-600">JIT Provisioning</span>
                          <span className="text-[8px] font-black text-emerald-600 uppercase">Enabled</span>
                       </div>
                       <div className="flex justify-between items-center py-2">
                          <span className="text-[10px] font-bold text-slate-600">SCIM Sync</span>
                          <span className="text-[8px] font-black text-emerald-600 uppercase">Enabled</span>
                       </div>
                    </div>
                  </div>

                  <div className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem]">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Auth Strength</h4>
                    <div className="space-y-4">
                       {data.id.authMethods.map((m: any) => (
                         <div key={m.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                  <Key size={14} />
                               </div>
                               <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{m.type}</span>
                            </div>
                            <span className="text-[9px] font-bold text-slate-400">{m.usersEnrolled} Users</span>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
                   <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-indigo-400 flex items-center gap-2">
                      <Zap size={16} /> Privileged Access
                   </h3>
                   <div className="space-y-4">
                      {data.id.privilegedAccess.map((pa: any) => (
                        <div key={pa.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                           <div className="flex justify-between items-start mb-3">
                              <span className="text-[10px] font-bold text-slate-200">{pa.user}</span>
                              <span className="text-[8px] font-black px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded uppercase">Elevated</span>
                           </div>
                           <p className="text-[9px] text-slate-400 font-medium mb-4">{pa.reason}</p>
                           <div className="flex justify-between items-center text-[8px] font-black text-slate-500 uppercase tracking-widest">
                              <span>Expires: {pa.duration}</span>
                              <button className="text-indigo-400 hover:text-indigo-300">Revoke</button>
                           </div>
                        </div>
                      ))}
                   </div>
                   <button className="w-full mt-6 py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                      Request Elevation
                   </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeView === 'WORKFLOWS' && (
          <motion.div 
            key="workflows"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
               <div className="flex items-center justify-between mb-10">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <div className="p-3 bg-slate-900 rounded-2xl text-white"><GitMerge size={20} /></div>
                    Policy-Based Approval Engine
                  </h3>
                  <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Plus size={14} /> Create Policy
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {data.wf.policies.map((p: any) => (
                    <div key={p.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] hover:border-indigo-400 transition-all group">
                       <div className="flex justify-between items-start mb-6">
                          <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tight">{p.name}</h4>
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                       </div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Trigger Event</p>
                       <p className="text-[11px] font-bold text-slate-700 bg-white p-3 rounded-xl border border-slate-200 mb-6 font-mono">{p.trigger}</p>
                       
                       <div className="space-y-2 mb-8">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Approval Chain</p>
                          <div className="flex flex-col gap-1.5">
                             {p.chain.map((role: string, i: number) => (
                               <div key={i} className="flex items-center gap-2">
                                  <div className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[8px] font-black">{i+1}</div>
                                  <span className="text-[10px] font-bold text-slate-600">{role}</span>
                               </div>
                             ))}
                          </div>
                       </div>
                       <button className="w-full py-3 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 group-hover:border-indigo-600 group-hover:text-indigo-600 transition-all">
                          Edit Policy Logic
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          </motion.div>
        )}

        {activeView === 'INFRA' && (
          <motion.div 
            key="infra"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
               <div className="lg:col-span-2 space-y-10">
                  <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                     <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                       <div className="p-3 bg-slate-900 rounded-2xl text-white"><Globe size={20} /></div>
                       Global High-Availability Mesh
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {data.infra.regions.map((r: any) => (
                          <div key={r.id} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] text-center">
                             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{r.id}</div>
                             <div className="text-2xl font-black text-slate-900 tracking-tighter mb-2">{r.health}%</div>
                             <div className={`text-[8px] font-black px-2 py-0.5 rounded uppercase mx-auto w-fit ${
                               r.status === 'PRIMARY' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                             }`}>{r.status}</div>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                     <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                          <div className="p-3 bg-slate-900 rounded-2xl text-white"><Database size={20} /></div>
                          Disaster Recovery & Redundancy
                        </h3>
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                           <Activity size={14} /> All Systems Nominal
                        </span>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                           <div className="flex justify-between items-center py-4 border-b border-slate-100">
                              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Target RTO</span>
                              <span className="text-lg font-black text-slate-900 tracking-tighter italic">{data.infra.dr.rto}</span>
                           </div>
                           <div className="flex justify-between items-center py-4 border-b border-slate-100">
                              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Target RPO</span>
                              <span className="text-lg font-black text-slate-900 tracking-tighter italic">{data.infra.dr.rpo}</span>
                           </div>
                           <div className="flex justify-between items-center py-4">
                              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Last Stress Test</span>
                              <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{data.infra.dr.lastTest}</span>
                           </div>
                        </div>
                        <div className="bg-slate-900 rounded-[2rem] p-8 text-white">
                           <div className="flex items-center gap-3 mb-6">
                              <div className="p-2 bg-white/10 rounded-xl text-indigo-400"><Monitor size={16} /></div>
                              <span className="text-[10px] font-black uppercase tracking-widest">Backup Verification</span>
                           </div>
                           <div className="space-y-3">
                              <p className="text-[10px] font-bold text-slate-400">Database: <span className="text-white">Active (Geo-Replication)</span></p>
                              <p className="text-[10px] font-bold text-slate-400">Storage: <span className="text-white">Encrypted / Redundant</span></p>
                              <p className="text-[8px] font-black text-indigo-400 uppercase tracking-[0.2em] mt-6">Automated Failover: Enabled</p>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="space-y-10">
                  <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-xl shadow-indigo-600/20">
                     <h3 className="text-lg font-black uppercase italic tracking-tighter mb-6">Zero-Downtime Pipeline</h3>
                     <p className="text-[10px] text-indigo-100 font-medium leading-relaxed mb-8">Infrastructure as Code (IaC) ensures repeatable, immutable deployments across all global regions.</p>
                     <div className="space-y-3">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 bg-white rounded-full"></div>
                           <span className="text-[10px] font-black uppercase tracking-widest">Terraform / Pulumi</span>
                        </div>
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 bg-white rounded-full"></div>
                           <span className="text-[10px] font-black uppercase tracking-widest">Canary Deployments</span>
                        </div>
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 bg-white rounded-full"></div>
                           <span className="text-[10px] font-black uppercase tracking-widest">Rollback Automation</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeView === 'BANKING' && (
          <motion.div 
            key="banking"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
               <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                    <div className="p-3 bg-slate-900 rounded-2xl text-white"><Server size={20} /></div>
                    Banking & Liquidity Reconciliation
                  </h3>
                  <div className="space-y-6">
                     {data.bank.accounts.map((acc: any) => (
                       <div key={acc.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] flex items-center justify-between group hover:border-indigo-400 transition-all">
                          <div className="flex items-center gap-6">
                             <div className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-900">
                                <Globe size={20} />
                             </div>
                             <div>
                                <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{acc.bank}</h4>
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{acc.type} • Last Sync: {acc.lastSync}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <div className={`text-sm font-black tracking-tighter ${acc.delta === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {acc.delta === 0 ? 'SYNCHRONIZED' : `${acc.delta > 0 ? '+' : ''}${acc.delta} UNMATCHED`}
                             </div>
                             <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Account Status: Nominal</span>
                          </div>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="space-y-10">
                  <div className="bg-rose-50 border border-rose-100 rounded-[2.5rem] p-10">
                     <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-rose-600 flex items-center gap-2">
                        <AlertCircle size={16} /> Attention Required
                     </h3>
                     <div className="space-y-4">
                        {data.bank.unmatchedTransactions.map((tx: any) => (
                          <div key={tx.id} className="p-5 bg-white border border-rose-200 rounded-2xl">
                             <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{tx.description}</span>
                                <span className="text-[9px] font-black text-rose-600">${tx.amount.toFixed(2)}</span>
                             </div>
                             <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-4">Source: {tx.source}</p>
                             <button className="w-full py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">
                                Reconcile Manually
                             </button>
                          </div>
                        ))}
                     </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
                     <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-4">Institutional Hub</h4>
                     <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-8">Integrated with JP Morgan, BNY Mellon, and Circle for real-time treasury settlements.</p>
                     <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                        Manage Connectors <ArrowRight size={14} />
                     </button>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeView === 'SECURITY' && (
          <motion.div 
            key="security"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                     <div className="p-3 bg-slate-900 rounded-2xl text-white"><ShieldCheck size={20} /></div>
                     Mission-Critical Cryptography (HSM)
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white">
                         <div className="flex justify-between items-start mb-8">
                            <div className="p-3 bg-white/10 rounded-2xl text-indigo-400">
                               <Key size={24} />
                            </div>
                            <span className="text-[10px] font-black px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded uppercase">Certified</span>
                         </div>
                         <h4 className="text-lg font-black uppercase italic tracking-tighter mb-2">CloudHSM Cluster</h4>
                         <p className="text-[10px] text-slate-400 font-medium leading-relaxed mb-6">Dedicated FIPS 140-2 Level 3 hardware security modules for root key management.</p>
                         <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                               <span className="text-[10px] font-bold text-slate-400">Firmware Version</span>
                               <span className="text-[10px] font-black text-white">v5.4.1</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                               <span className="text-[10px] font-bold text-slate-400">Active Keys</span>
                               <span className="text-[10px] font-black text-white">1,248</span>
                            </div>
                         </div>
                      </div>
                      <div className="space-y-6">
                         <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Key Rotation Policy</h5>
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-900">
                                  <RefreshCcw size={20} />
                               </div>
                               <div>
                                  <p className="text-xs font-black text-slate-900 uppercase">Automated 90-Day Cycle</p>
                                  <p className="text-[9px] font-bold text-slate-500">Next Rotation: 14 Days</p>
                               </div>
                            </div>
                         </div>
                         <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Master Encryption</h5>
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-900">
                                  <Lock size={20} />
                               </div>
                               <div>
                                  <p className="text-xs font-black text-slate-900 uppercase">AES-GCM-256 (HSM-Wrapped)</p>
                                  <p className="text-[9px] font-bold text-slate-500">Hardware-bound entropy</p>
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
                   <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-2">
                      <Zap size={18} className="text-indigo-600" /> Zero Trust Maturity
                   </h3>
                   <div className="space-y-6">
                      {[
                        { label: 'Continuous Authorization', status: 'ACTIVE', desc: 'Real-time session re-validation' },
                        { label: 'Device Attestation', status: 'ACTIVE', desc: 'Secure Enclave / TPM verification' },
                        { label: 'Micro-Segmentation', status: 'PLANNED', desc: 'Service-to-service mTLS' },
                        { label: 'Behavioral Analytics', status: 'IN_PROGRESS', desc: 'Anomaly detection on API calls' }
                      ].map((item, i) => (
                        <div key={i} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                           <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{item.label}</span>
                              <span className={`text-[7px] font-black px-1.5 py-0.5 rounded uppercase ${
                                item.status === 'ACTIVE' ? 'bg-emerald-500 text-white' : item.status === 'IN_PROGRESS' ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'
                              }`}>{item.status}</span>
                           </div>
                           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.desc}</p>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </motion.div>
        )}
        {activeView === 'CUSTODY' && (
          <motion.div 
            key="custody"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                     <div className="p-3 bg-slate-900 rounded-2xl text-white"><Key size={20} /></div>
                     Multi-Party Computation (MPC) Custody
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem]">
                         <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">MPC Wallet Infrastructure</h4>
                         <div className="space-y-6">
                            {[
                              { label: 'Institutional Vault', address: '0x742...4f2e', balance: '$14.2M' },
                              { label: 'Settlement Hot Wallet', address: '0x123...9a8b', balance: '$2.5M' }
                            ].map((w, i) => (
                              <div key={i} className="p-5 bg-white border border-slate-200 rounded-2xl">
                                 <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-black text-slate-900 uppercase">{w.label}</span>
                                    <span className="text-[10px] font-black text-indigo-600">{w.balance}</span>
                                 </div>
                                 <p className="text-[9px] font-mono text-slate-400 truncate">{w.address}</p>
                              </div>
                            ))}
                         </div>
                      </div>
                      <div className="space-y-6">
                         <div className="p-6 bg-slate-900 rounded-3xl text-white">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Threshold Policy (m-of-n)</h5>
                            <div className="flex items-center gap-4 mb-6">
                               <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-indigo-400">
                                  <Users size={20} />
                               </div>
                               <div>
                                  <p className="text-xs font-black uppercase tracking-tight italic">3 of 5 Signers Required</p>
                                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Shard-based distribution active</p>
                                </div>
                            </div>
                            <div className="flex gap-1.5">
                               {[1,2,3,4,5].map(i => (
                                 <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= 3 ? 'bg-indigo-500' : 'bg-white/10'}`}></div>
                               ))}
                            </div>
                         </div>
                         <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform">
                            <Plus size={14} /> Create MPC Cluster
                         </button>
                      </div>
                   </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
                   <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Withdrawal Policies</h3>
                   <div className="space-y-6">
                      {[
                        { label: 'Time-Lock Enforcement', status: 'ACTIVE', val: '24 Hours' },
                        { label: 'Destination Whitelisting', status: 'ACTIVE', val: 'Institutional Only' },
                        { label: 'Anomaly Detection', status: 'ACTIVE', val: 'Risk Score < 30' }
                      ].map((p, i) => (
                        <div key={i} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                           <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-black text-slate-900 uppercase">{p.label}</span>
                              <span className="text-[8px] font-black text-emerald-500 uppercase">{p.status}</span>
                           </div>
                           <p className="text-[11px] font-bold text-indigo-600 italic tracking-tight">{p.val}</p>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </motion.div>
        )}
        {activeView === 'BRANDING' && (
          <motion.div 
            key="branding"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                     <div className="p-3 bg-slate-900 rounded-2xl text-white"><Palette size={20} /></div>
                     Organization Branding
                   </h3>
                   <div className="space-y-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Organization Name</label>
                         <input 
                            type="text" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-bold text-slate-900 outline-none"
                            value={theme.orgName}
                            onChange={(e) => setTheme({...theme, orgName: e.target.value})}
                         />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primary Color</label>
                            <div className="flex gap-3">
                               <input 
                                  type="color" 
                                  className="w-12 h-12 bg-transparent border-0 outline-none cursor-pointer"
                                  value={theme.primary}
                                  onChange={(e) => setTheme({...theme, primary: e.target.value})}
                               />
                               <input 
                                  type="text" 
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 text-xs font-mono font-bold text-slate-900"
                                  value={theme.primary}
                                  readOnly
                               />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Corner Radius</label>
                            <select 
                               className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-bold text-slate-900 outline-none"
                               value={theme.radius}
                               onChange={(e) => setTheme({...theme, radius: e.target.value})}
                            >
                               <option value="0px">Sharp (Institutional)</option>
                               <option value="0.5rem">Subtle (Modern)</option>
                               <option value="1.5rem">Rounded (Friendly)</option>
                               <option value="2rem">Pill (Expressive)</option>
                            </select>
                         </div>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">UI Font Family</label>
                         <div className="flex gap-2">
                            {['Inter', 'Space Grotesk', 'JetBrains Mono', 'Outfit'].map((f) => (
                              <button 
                                 key={f}
                                 onClick={() => setTheme({...theme, font: f})}
                                 className={`flex-1 py-3 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                   theme.font === f ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-200'
                                 }`}
                              >
                                 {f}
                              </button>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 border-dashed rounded-[3rem] p-10 flex flex-col items-center justify-center text-center">
                   <div 
                      className="w-full max-w-sm bg-white p-10 shadow-2xl transition-all"
                      style={{ borderRadius: theme.radius }}
                   >
                      <div className="flex items-center gap-3 mb-8">
                         <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: theme.primary }}>
                            <Lock size={20} />
                         </div>
                         <span className="text-sm font-black text-slate-900 tracking-tighter italic" style={{ fontFamily: theme.font }}>
                            {theme.orgName}
                         </span>
                      </div>
                      <div className="space-y-4">
                         <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
                         <div className="h-4 bg-slate-100 rounded-full w-1/2"></div>
                         <div className="h-20 bg-slate-50 border border-slate-100 mt-8" style={{ borderRadius: `calc(${theme.radius} / 2)` }}></div>
                         <button 
                            className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-white mt-4"
                            style={{ backgroundColor: theme.primary, borderRadius: `calc(${theme.radius} / 2)` }}
                         >
                            Confirm Branding
                         </button>
                      </div>
                   </div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-10 italic">Enterprise White-Label Preview</p>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EnterpriseOperations;
