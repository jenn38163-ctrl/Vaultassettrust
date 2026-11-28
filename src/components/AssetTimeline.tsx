import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, ShieldCheck, AlertCircle, FileText } from 'lucide-react';
import { auditService } from '../services/AuditService';

interface AuditLog {
  id: string;
  timestamp: string;
  event: string;
  status: string;
  assetId?: string;
  [key: string]: any;
}

interface AssetTimelineProps {
  assetId?: string;
}

const AssetTimeline: React.FC<AssetTimelineProps> = ({ assetId }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    const unsubscribe = auditService.subscribeAuditLogs((allLogs) => {
      const filteredLogs = assetId 
        ? allLogs.filter(log => log.assetId === assetId)
        : allLogs;
      
      // Sort chronologically
      const sortedLogs = [...filteredLogs].sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      setLogs(sortedLogs);
    });

    return () => unsubscribe();
  }, [assetId]);

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6">Asset Lifecycle Timeline</h3>
      <div className="space-y-4">
        <AnimatePresence>
          {logs.length > 0 ? (
            logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-4 p-4 bg-white/5 border border-white/10 rounded-xl"
              >
                <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{log.event}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                    {new Date(log.timestamp).toLocaleString()} • {log.status}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center p-8 text-slate-500 text-xs uppercase tracking-widest"
            >
              No audit lifecycle events found for this asset.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AssetTimeline;
