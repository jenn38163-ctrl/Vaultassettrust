import React, { useState, useEffect } from 'react';
import { Fingerprint, CheckCircle2, XCircle, RefreshCw, Filter, Download } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { BiometricAuditLogEntry } from '../types';
import { jsPDF } from 'jspdf';

const COLLECTION_NAME = 'biometric_audit_logs';

export const BiometricAuditLog: React.FC = () => {
  const [logs, setLogs] = useState<BiometricAuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOnlyFailures, setShowOnlyFailures] = useState(false);

  useEffect(() => {
    const q = query(collection(db, COLLECTION_NAME), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BiometricAuditLogEntry)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    });
    return () => unsubscribe();
  }, []);

  const filteredLogs = showOnlyFailures ? logs.filter(l => l.status === 'FAILURE') : logs;

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Biometric Audit Report", 14, 15);
    let y = 30;
    filteredLogs.forEach((log, index) => {
        if (y > 280) { doc.addPage(); y = 20; }
        doc.text(`${index + 1}. ${new Date(log.timestamp).toLocaleString()} | ${log.action} | ${log.status} | ${log.deviceInfo}`, 14, y);
        y += 10;
    });
    doc.save("biometric_audit_report.pdf");
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-lg p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Fingerprint size={16} className="text-indigo-400" /> Biometric Audit Log
        </h3>
        <div className="flex items-center gap-2">
            <button 
                onClick={() => setShowOnlyFailures(!showOnlyFailures)}
                className={`p-2 rounded ${showOnlyFailures ? 'bg-rose-900/50 text-rose-300' : 'bg-slate-900 text-slate-400'} hover:bg-slate-800`}
                title="Show only failures"
            >
                <Filter size={16} />
            </button>
            <button 
                onClick={downloadPDF}
                className="p-2 rounded bg-indigo-900/50 text-indigo-300 hover:bg-indigo-800"
                title="Download Report"
            >
                <Download size={16} />
            </button>
        </div>
      </div>
      <div className="space-y-2">
        {loading ? (
          <div className="text-slate-500 text-xs flex items-center gap-2"><RefreshCw size={12} className="animate-spin"/> Loading logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-slate-600 text-xs italic">No logs found.</div>
        ) : filteredLogs.map(log => (
          <div key={log.id} className="flex items-center justify-between p-3 bg-slate-900 rounded border border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              {log.status === 'SUCCESS' ? <CheckCircle2 size={14} className="text-emerald-500" /> : <XCircle size={14} className="text-rose-500" />}
              <div>
                <p className="font-medium text-slate-200">{log.action}</p>
                <p className="text-slate-500 text-[10px]">{new Date(log.timestamp).toLocaleString()}</p>
              </div>
            </div>
            <div className="text-slate-400 font-mono text-[10px]">{log.deviceInfo}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
