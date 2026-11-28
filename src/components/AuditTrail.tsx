
import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  CheckCircle2, 
  Database,
  Search,
  Filter,
  ExternalLink,
  Copy,
  Plus,
  Coins,
  ArrowRightLeft,
  ChevronDown,
  ShieldCheck,
  Activity,
  Zap,
  Terminal,
  RefreshCcw,
  History
} from 'lucide-react';
import { backendCore } from '../services/backendCore';
import { AuditEventType, AuditEnvelope } from '../types';

const AuditTrail: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLiveFeed, setIsLiveFeed] = useState(false);
  const [logs, setLogs] = useState<AuditEnvelope[]>(backendCore.getState().auditLogs);
  const [newLogId, setNewLogId] = useState<string | null>(null);

  useEffect(() => {
    let interval: any;
    if (isLiveFeed) {
      interval = setInterval(() => {
        const types = [AuditEventType.TRANSFER, AuditEventType.MINT, AuditEventType.SYSTEM_ACCESS];
        const newLog = backendCore.logTransaction({
          type: types[Math.floor(Math.random() * types.length)],
          txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
          blockNumber: 52847391 + logs.length,
          network: 'MONAD MAINNET',
          gasUsed: '0.012 MONAD',
          origin: '0x352f...1b2f',
          destination: '0xf785...5549',
          amount: `${(Math.random() * 10000).toFixed(2)} UNITS`,
          status: 'CONFIRMED'
        });
        setLogs(prev => [newLog, ...prev]);
        setNewLogId(newLog.id);
        setTimeout(() => setNewLogId(null), 3000);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isLiveFeed, logs.length]);

  const filteredLogs = logs.filter(l => 
    l.txHash.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Audit Trail</h2>
          <p className="text-slate-500 mt-1">Real-time institutional verification for JMG REMIC TRUST.</p>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-3 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 pl-2">
                 <div className={`w-2 h-2 rounded-full ${isLiveFeed ? 'bg-rose-500 animate-pulse' : 'bg-slate-300'}`}></div>
                 <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Live Feed</span>
              </div>
              <button 
                onClick={() => setIsLiveFeed(!isLiveFeed)}
                className={`w-12 h-6 rounded-xl transition-all relative ${isLiveFeed ? 'bg-indigo-600 shadow-lg shadow-indigo-200' : 'bg-slate-200'}`}
              >
                 <div className={`absolute top-1 w-4 h-4 bg-white rounded-lg transition-all ${isLiveFeed ? 'left-7' : 'left-1'}`}></div>
              </button>
           </div>
           <span className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black uppercase shadow-lg shadow-slate-900/10">
             Agent: 031663709
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AuditSummaryCard title="Audited Events" value={logs.length.toString()} icon={<History className="text-blue-500" />} />
        <AuditSummaryCard title="Sync Status" value="MASTER" icon={<Activity className="text-emerald-500" />} />
        <AuditSummaryCard title="Security Nodes" value="2 ACTIVE" icon={<ShieldCheck className="text-purple-500" />} />
        <AuditSummaryCard title="Monad TPS" value="1.2k" icon={<Zap className="text-amber-500" />} />
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row items-center justify-between bg-slate-50/30 gap-6">
          <div className="relative w-full max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter canonical ledger by hash or event type..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10 transition-all active:scale-95">Export Forensic Logs</button>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {filteredLogs.length > 0 ? filteredLogs.map((log) => (
              <div 
                key={log.id} 
                className={`group p-8 border rounded-[2rem] transition-all bg-white relative animate-in fade-in slide-in-from-top-4 duration-500 ${
                  newLogId === log.id ? 'border-indigo-400 shadow-xl shadow-indigo-900/5 ring-1 ring-indigo-400' : 'border-slate-100 hover:border-indigo-200 hover:shadow-lg'
                }`}
              >
                 {newLogId === log.id && (
                   <div className="absolute top-0 right-10 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg z-10">New Fiduciary Event</div>
                 )}
                 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-8">
                       <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center border shadow-inner ${
                         log.type === AuditEventType.MINT ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : 
                         log.type === AuditEventType.TRANSFER ? 'bg-blue-50 text-blue-500 border-blue-100' :
                         'bg-indigo-50 text-indigo-500 border-indigo-100'
                       }`}>
                          <ArrowRightLeft size={32} />
                       </div>
                       <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                             <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase rounded-lg tracking-[0.1em]">{log.type.replace('_', ' ')}</span>
                             <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[9px] font-black uppercase rounded-lg border border-emerald-100">
                                <CheckCircle2 size={12} /> {log.status}
                             </span>
                             <span className="px-3 py-1 bg-slate-50 text-slate-400 text-[9px] font-black uppercase rounded-lg border border-slate-100">Network: {log.network}</span>
                          </div>
                          <div className="flex items-center gap-3">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction Hash:</span>
                             <span className="text-[11px] font-mono text-slate-500 truncate max-w-[400px] font-bold">{log.txHash}</span>
                             <button className="text-slate-300 hover:text-indigo-600 transition-colors">
                               <Copy size={14}/>
                             </button>
                          </div>
                          <div className="flex items-center gap-8 text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                             <span className="flex items-center gap-2">Block <span className="text-slate-900">#{log.blockNumber.toLocaleString()}</span></span>
                             <span className="flex items-center gap-2">Origin <span className="text-slate-900">{log.origin}</span></span>
                             <span className="flex items-center gap-2">Time <span className="text-slate-900">{new Date(log.timestamp).toLocaleTimeString()}</span></span>
                          </div>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-3xl font-black text-slate-900 tracking-tighter italic">{log.amount}</p>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 italic">Forensic Anchor AE-{log.id.slice(-6)}</p>
                    </div>
                 </div>
              </div>
            )) : (
              <div className="py-24 text-center flex flex-col items-center gap-4">
                 <Terminal size={64} className="text-slate-100" />
                 <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Awaiting canonical synchronization...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const AuditSummaryCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm flex items-center gap-6 group hover:border-indigo-500/30 transition-all">
    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors shadow-inner">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-slate-900 italic tracking-tighter">{value}</p>
    </div>
  </div>
);

export default AuditTrail;
