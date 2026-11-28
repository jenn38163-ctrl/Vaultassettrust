import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Shield, CheckCircle2, XCircle, RefreshCw, Server, History } from 'lucide-react';
import { mtlsService, MtlsHandshakeResult } from '../services/MtlsService';

export default function MtlsConnectionHistory() {
  const [history, setHistory] = useState<MtlsHandshakeResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = mtlsService.subscribeToHistory((data) => {
      setHistory(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-500" /> mTLS Connection History
          </h2>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Global log of manual and automated handshake events</p>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50">
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Timestamp</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Node</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Status</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Latency</th>
                <th className="px-6 py-4 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">Attempts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              <AnimatePresence initial={false}>
                {history.map((entry, idx) => (
                  <motion.tr 
                    key={entry.id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="group hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-[11px] font-mono text-slate-400">
                      {entry.timestamp?.toDate ? entry.timestamp.toDate().toLocaleString() : 'Processing...'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-slate-800 rounded-lg text-slate-400 group-hover:text-indigo-400 transition-colors">
                          <Server size={14} />
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-white uppercase font-mono">{entry.nodeName}</p>
                          <p className="text-[9px] text-slate-600 font-mono">{entry.nodeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {entry.status === 'SUCCESS' ? (
                          <CheckCircle2 size={14} className="text-emerald-500" />
                        ) : (
                          <XCircle size={14} className="text-rose-500" />
                        )}
                        <span className={`text-[10px] font-black uppercase font-mono ${entry.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {entry.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-[11px] font-mono text-slate-300">
                      {entry.latency}ms
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        entry.attempts === 1 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {entry.attempts} {entry.attempts === 1 ? 'Attempt' : 'Attempts'}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {loading && (
            <div className="p-12 flex flex-col items-center justify-center gap-4">
              <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-mono">Retrieving Handshake History...</p>
            </div>
          )}

          {!loading && history.length === 0 && (
            <div className="p-12 text-center space-y-4">
              <History className="w-12 h-12 text-slate-800 mx-auto" />
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-mono">No mTLS history found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
