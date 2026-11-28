import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  ClipboardCheck, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  ArrowUpRight,
  ShieldAlert,
  FileBarChart,
  Scale,
  Eye,
  RefreshCcw,
  Clock,
  Briefcase
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion } from 'motion/react';

const GovernanceHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'READINESS' | 'RBAC' | 'APPROVALS' | 'REPORTS'>('READINESS');
  const [loading, setLoading] = useState(true);
  
  const [readiness, setReadiness] = useState<any>(null);
  const [rbac, setRbac] = useState<any>(null);
  const [approvals, setApprovals] = useState<any>(null);
  const [reports, setReports] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [readinessRes, rbacRes, approvalsRes, reportsRes] = await Promise.all([
        sprint4Api.getComplianceReadiness(),
        sprint4Api.getRbacPermissions(),
        sprint4Api.getPendingApprovals(),
        sprint4Api.getRegulatoryReports()
      ]);
      setReadiness(readinessRes);
      setRbac(rbacRes);
      setApprovals(approvalsRes);
      setReports(reportsRes);
    } catch (error) {
      console.error('Failed to fetch governance data:', error);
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
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
            <ShieldCheck size={32} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Compliance & Governance</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              Institutional Risk Controls & Regulatory Oversight
            </p>
          </div>
        </div>
        <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
          {(['READINESS', 'RBAC', 'APPROVALS', 'REPORTS'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'READINESS' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {readiness.frameworks.map((f: any) => (
              <div key={f.id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <ClipboardCheck size={20} />
                  </div>
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                    f.status === 'COMPLIANT' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {f.status.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-2">{f.name}</h4>
                <div className="flex items-end gap-3 mb-6">
                  <span className="text-4xl font-black text-slate-900 tracking-tighter italic">{f.score}%</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pb-1">Readiness</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${f.score}%` }}></div>
                </div>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-4">Last Audit: {f.lastAudit}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-2xl text-white"><Scale size={20} /></div>
              Control Gap Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
               {readiness.controls.map((control: any) => (
                 <div key={control.id} className="flex items-center justify-between py-4 border-b border-slate-100 last:border-0">
                    <div className="flex items-center gap-4">
                       <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                         control.status === 'PASS' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                       }`}>
                         {control.status === 'PASS' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                       </div>
                       <div>
                         <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{control.title}</p>
                         <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Framework: {control.framework}</p>
                       </div>
                    </div>
                    <button className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline">
                      View Control
                    </button>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'RBAC' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                   <div className="p-3 bg-slate-900 rounded-2xl text-white"><Users size={20} /></div>
                   Institutional Role Mapping
                 </h3>
                 <div className="space-y-6">
                    {rbac.roles.map((role: any) => (
                      <div key={role.name} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] hover:border-indigo-400 transition-all group">
                         <div className="flex justify-between items-start mb-6">
                            <div>
                               <h4 className="text-lg font-black text-slate-900 tracking-tight uppercase italic">{role.name.replace('_', ' ')}</h4>
                               <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{role.level} LEVEL</span>
                            </div>
                            <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                               <RefreshCcw size={16} />
                            </button>
                         </div>
                         <div className="flex flex-wrap gap-2">
                            {role.permissions.map((p: string) => (
                              <span key={p} className="px-3 py-1 bg-white border border-slate-200 text-[8px] font-black text-slate-500 rounded-lg uppercase tracking-widest">
                                {p}
                              </span>
                            ))}
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-10">
                 <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
                    <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-indigo-400 flex items-center gap-2">
                       <ShieldAlert size={16} /> Policy Violations
                    </h3>
                    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center">
                       <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-4" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Zero policy violations detected in last 30 days.</p>
                    </div>
                 </div>

                 <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full mx-auto flex items-center justify-center text-slate-400 mb-6">
                       <Lock size={24} />
                    </div>
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-2">Segregation of Duties</h4>
                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-8">Ensure no single user has end-to-end control over high-value financial transactions.</p>
                    <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">
                       Run Conflict Check
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'APPROVALS' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                 <div className="p-3 bg-slate-900 rounded-2xl text-white"><Clock size={20} /></div>
                 Dual-Approval Queue (4-Eyes Principle)
              </h3>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                 <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{approvals.pending.length} Pending Actions</span>
              </div>
           </div>

           <div className="grid grid-cols-1 gap-6">
              {approvals.pending.map((app: any) => (
                <div key={app.id} className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm flex flex-col md:flex-row gap-10 items-center">
                   <div className="w-16 h-16 bg-indigo-50 rounded-[1.5rem] flex items-center justify-center text-indigo-600 shrink-0">
                      <Briefcase size={24} />
                   </div>
                   <div className="flex-1 space-y-2 text-center md:text-left">
                      <div className="flex flex-col md:flex-row md:items-center gap-3">
                         <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tight">{app.type.replace('_', ' ')}</h4>
                         <span className="px-2 py-0.5 bg-slate-900 text-white text-[8px] font-black rounded uppercase tracking-widest w-fit mx-auto md:mx-0">{app.id}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-500">Resource: <span className="text-slate-900">{app.resource}</span></p>
                      <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1"><Users size={12} /> Initiated by {app.initiatedBy}</span>
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1"><Clock size={12} /> {new Date(app.timestamp).toLocaleString()}</span>
                      </div>
                   </div>
                   <div className="w-full md:w-64 space-y-4">
                      <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                         <span>Approvals</span>
                         <span>{app.currentApprovals}/{app.requiredApprovals}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${(app.currentApprovals / app.requiredApprovals) * 100}%` }}></div>
                      </div>
                      <div className="flex gap-2 pt-2">
                         <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Approve</button>
                         <button className="flex-1 py-3 bg-white border border-slate-200 text-slate-900 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-rose-400 hover:text-rose-600 transition-all">Decline</button>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'REPORTS' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
                   <div className="p-3 bg-slate-900 rounded-2xl text-white"><FileBarChart size={20} /></div>
                   Regulatory Reporting Vault
                 </h3>
                 <div className="space-y-4">
                    {reports.available.map((report: any) => (
                      <div key={report.id} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:border-indigo-400 transition-all cursor-pointer group">
                         <div className="flex items-center gap-6">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                               <FileBarChart size={24} />
                            </div>
                            <div>
                               <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{report.type}</p>
                               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{report.id} • {report.date}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                               report.status === 'FILED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>{report.status}</span>
                            <ArrowUpRight size={16} className="text-slate-300 group-hover:text-slate-900" />
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-10">
                 <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <h3 className="text-sm font-black uppercase tracking-widest mb-6 text-indigo-400 flex items-center gap-2">
                       <Eye size={16} /> Audit Trail Transparency
                    </h3>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed mb-8">Every action in the Sovereign Trust OS is cryptographically signed and stored in a tamper-evident audit ledger.</p>
                    <button className="w-full py-4 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                       Launch Audit Explorer <ArrowUpRight size={14} />
                    </button>
                 </div>

                 <div className="bg-indigo-50 border border-indigo-100 rounded-[2.5rem] p-10">
                    <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-6">Automated Compliance Tasks</h4>
                    <div className="space-y-4">
                       {[
                         { title: 'FATF Travel Rule Sync', time: 'Daily' },
                         { title: 'Sanctions List Update', time: 'Every 6h' },
                         { title: 'SAR Pattern Analysis', time: 'Weekly' }
                       ].map((task, i) => (
                         <div key={i} className="flex justify-between items-center py-2 border-b border-indigo-100 last:border-0">
                            <span className="text-[10px] font-bold text-slate-700">{task.title}</span>
                            <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest">{task.time}</span>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default GovernanceHub;
