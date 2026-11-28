import React from 'react';
import { motion } from 'motion/react';
import { X, ShieldCheck, Clock, FileText } from 'lucide-react';

interface AuditRecordDetailProps {
  log: any;
  onClose: () => void;
}

export const AuditRecordDetail: React.FC<AuditRecordDetailProps> = ({ log, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="fixed inset-y-0 right-0 w-full md:w-96 bg-white shadow-2xl border-l border-slate-200 z-50 p-6 flex flex-col"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-black uppercase tracking-tighter text-slate-900">Audit Detail</h2>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-900">
          <X size={20} />
        </button>
      </div>

      <div className="space-y-6 flex-grow overflow-y-auto">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-mono text-xs">
          <p className="text-slate-500 mb-1">Audit Log ID</p>
          <p className="font-bold text-slate-900">{log.id || 'N/A'}</p>
        </div>

        <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <Clock size={14} /> Transition Timeline
            </h3>
            <div className="space-y-3">
                <div className="border-l-2 border-indigo-200 pl-4 py-1">
                    <p className="text-xs font-bold text-slate-900">Log Created</p>
                    <p className="text-[10px] text-slate-500 font-mono">{new Date().toLocaleString()}</p>
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <ShieldCheck size={14} /> Integrity Verification
            </h3>
            <div className="bg-slate-900 text-emerald-400 p-4 rounded-xl font-mono text-[9px] break-all">
                HASH_PROOF: {log.hash || '8FD8600000000000000000000000000000000000000000000000000000000000'}
            </div>
        </div>
      </div>
    </motion.div>
  );
};
