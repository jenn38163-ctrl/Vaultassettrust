import React, { useState, useEffect } from 'react';
import { 
  Crown, 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  Plus, 
  ShieldCheck, 
  FileText, 
  TrendingUp, 
  ArrowRight,
  Eye,
  AlertCircle
} from 'lucide-react';
import { sprint4Api } from '../lib/api';
import { motion } from 'motion/react';

const GrantorPortal: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await sprint4Api.getGrantorOverview();
      setData(res);
    } catch (error) {
      console.error('Failed to fetch grantor data:', error);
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
            <Crown size={32} className="text-amber-400" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Grantor Control Center</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              Legacy Management & Strategic Trust Oversight
            </p>
          </div>
        </div>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:border-slate-900 hover:text-slate-900 transition-all">
             Generate Report
           </button>
           <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
             <Plus size={14} /> New Funding Request
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Monitored Trusts */}
        <div className="lg:col-span-2 space-y-10">
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
              <div className="p-3 bg-indigo-600 rounded-2xl text-white"><BarChart3 size={20} /></div>
              Trust Performance Oversight
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {data.monitoredTrusts.map((trust: any) => (
                <div key={trust.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] group hover:border-indigo-400 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-6">
                    <h4 className="text-lg font-black text-slate-900 tracking-tight uppercase italic">{trust.name}</h4>
                    <span className="text-[10px] font-black px-2 py-1 bg-emerald-50 text-emerald-600 rounded uppercase tracking-widest">{trust.performance}</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Market Value</p>
                    <div className="text-3xl font-black text-slate-900 tracking-tighter">${trust.value.toLocaleString()}</div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                    <button className="text-[9px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                      View Holdings <ArrowRight size={12} />
                    </button>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Eye size={12} />
                      <span className="text-[8px] font-bold uppercase tracking-widest">Audited</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Funding History */}
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center gap-3">
              <div className="p-3 bg-slate-900 rounded-2xl text-white"><CheckCircle2 size={20} /></div>
              Recent Funding Events
            </h3>
            <div className="space-y-4">
              {data.fundingHistory.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl">
                  <div className="flex items-center gap-6">
                    <div className="p-3 bg-white border border-slate-200 rounded-xl text-slate-900">
                      <Plus size={20} />
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{f.method.replace('_', ' ')}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{new Date(f.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-slate-900 tracking-tighter italic">+${f.amount.toLocaleString()}</div>
                    <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Verified</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-10">
          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
            <h3 className="text-sm font-black uppercase tracking-widest mb-8 text-amber-400 flex items-center gap-2">
              <Clock size={16} /> Pending Approvals
            </h3>
            <div className="space-y-4">
              {data.pendingApprovals.map((app: any) => (
                <div key={app.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                   <div className="flex items-start gap-3">
                     <AlertCircle size={16} className="text-amber-400 mt-1 shrink-0" />
                     <div>
                       <p className="text-[11px] font-bold text-slate-200 leading-tight">{app.request}</p>
                       <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">{app.trust}</p>
                     </div>
                   </div>
                   <div className="flex gap-2">
                     <button className="flex-1 py-2 bg-indigo-600 text-[9px] font-black uppercase tracking-widest rounded-lg">Approve</button>
                     <button className="flex-1 py-2 bg-white/10 text-[9px] font-black uppercase tracking-widest rounded-lg">Details</button>
                   </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldCheck size={14} className="text-indigo-600" /> Strategic Governance
            </h4>
            <div className="space-y-4">
               {[
                 "Update Distribution Policy",
                 "Add Successor Trustee",
                 "Trust Amendment Request",
                 "Tax Optimization Review"
               ].map((action, i) => (
                 <button key={i} className="w-full p-4 text-left bg-slate-50 border border-slate-100 rounded-2xl group hover:border-indigo-400 transition-all flex items-center justify-between">
                   <span className="text-[10px] font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">{action}</span>
                   <ArrowRight size={12} className="text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                 </button>
               ))}
            </div>
          </div>

          <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-xl shadow-indigo-600/20">
            <h4 className="text-lg font-black uppercase italic tracking-tighter mb-4">Concierge Support</h4>
            <p className="text-[10px] text-indigo-100 font-medium leading-relaxed mb-8">Your private wealth advisor and legal team are available for immediate consultation.</p>
            <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest">
              Initiate Secure Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GrantorPortal;
