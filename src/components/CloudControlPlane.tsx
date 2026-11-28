import React from 'react';
import { 
  Layers, 
  Server, 
  Activity, 
  Globe, 
  Cpu, 
  ShieldCheck, 
  Users,
  Box
} from 'lucide-react';
import { motion } from 'motion/react';

interface CloudControlPlaneProps {
  data: any;
}

const CloudControlPlane: React.FC<CloudControlPlaneProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Cloud Control Plane</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Multi-tenant Orchestration & Service Mesh</p>
        </div>
        <div className="flex gap-4">
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Total Tenants</p>
              <p className="text-xl font-black text-white italic tracking-tighter">{data.tenants.total}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Active', val: data.tenants.active, color: 'text-emerald-400' },
          { label: 'Provisioning', val: data.tenants.provisioning, color: 'text-amber-400' },
          { label: 'Onboarding', val: data.tenants.onboarding, color: 'text-indigo-400' },
          { label: 'Containers', val: data.serviceOrchestration.activeContainers, color: 'text-white' }
        ].map((stat, i) => (
          <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">{stat.label} Instances</p>
             <h3 className={`text-4xl font-black italic tracking-tighter ${stat.color}`}>{stat.val}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Globe size={24} /></div>
              Regional Infrastructure
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {data.regionalDeployments.map((region: any, i: number) => (
                <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-2xl">
                   <div className="flex justify-between items-center mb-6">
                      <span className="text-[10px] font-black text-white uppercase tracking-tight">{region.region}</span>
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                   </div>
                   <div className="space-y-4">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                         <span>Load</span>
                         <span className="text-indigo-400">{region.load}</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-500" style={{ width: region.load }}></div>
                      </div>
                      <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{region.clusters} Active Clusters</p>
                   </div>
                </div>
              ))}
           </div>

           <div className="mt-12 p-10 bg-indigo-600 rounded-[3rem] text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-10 opacity-10"><Cpu size={120} /></div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-8">Autonomous Orchestration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-6">
                    <div className="flex items-center gap-4">
                       <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                       <p className="text-xs font-bold uppercase tracking-tight">Auto-Scaling Events: {data.serviceOrchestration.autoScalingEvents}</p>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                       <p className="text-xs font-bold uppercase tracking-tight">Self-Healing Protocols: ACTIVE</p>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                       <p className="text-xs font-bold uppercase tracking-tight italic">Last Deployment: {new Date(data.serviceOrchestration.lastDeployment).toLocaleTimeString()}</p>
                    </div>
                 </div>
                 <div className="flex items-end justify-end">
                    <button className="px-8 py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-xl shadow-white/10">
                       Deploy Update
                    </button>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Control Logs</h3>
           <div className="space-y-6">
              {[
                { time: '18:42:01', msg: 'Tenant #142 Healthy', type: 'SUCCESS' },
                { time: '18:40:12', msg: 'Scaling Cluster EU-WEST', type: 'INFO' },
                { time: '18:35:54', msg: 'Regional Failover Test PASSED', type: 'SUCCESS' },
                { time: '18:30:22', msg: 'API Gateway Rate Limit Adjusted', type: 'INFO' }
              ].map((log, i) => (
                <div key={i} className="flex gap-4 border-b border-white/5 pb-4 last:border-0">
                   <span className="text-[9px] font-mono text-slate-600">{log.time}</span>
                   <p className="text-[10px] font-black text-white uppercase tracking-tight">{log.msg}</p>
                </div>
              ))}
           </div>
           <button className="w-full mt-12 py-4 bg-white/5 border border-white/10 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all">
              View Full Audit Log
           </button>
        </div>
      </div>
    </div>
  );
};

export default CloudControlPlane;
