import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { AuditEntry } from '../types';
import { 
  Download, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  ShieldAlert,
  FileText
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { safeStringify } from '../utils/safeJson';

interface ComplianceAuditDashboardProps {
  auditLogs: AuditEntry[];
  gs1Discrepancies: any[];
}

export default function ComplianceAuditDashboard({ auditLogs, gs1Discrepancies }: ComplianceAuditDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLIANT' | 'WARNING' | 'ERROR'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'AUDIT' | 'GS1'>('ALL');

  // Combine and format data
  const aggregatedData = useMemo(() => {
    const formattedAudits = auditLogs.map(log => ({
      id: log.id,
      timestamp: log.timestamp,
      type: 'AUDIT',
      source: log.source || 'System',
      description: log.message || log.type,
      status: log.status || 'INFO',
      metadata: log.metadata
    }));

    const formattedGs1 = gs1Discrepancies.map(disc => ({
      id: disc.id,
      timestamp: new Date().toISOString(), // GS1 discrepancies might not have a timestamp, use current or if they do, use it
      type: 'GS1',
      source: 'GS1 Registry',
      description: disc.message || 'GS1 Registry Discrepancy',
      status: disc.severity === 'HIGH' ? 'ERROR' : 'WARNING',
      metadata: disc
    }));

    return [...formattedAudits, ...formattedGs1].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [auditLogs, gs1Discrepancies]);

  const filteredData = useMemo(() => {
    return aggregatedData.filter(item => {
      const matchesSearch = 
        item.id?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.source?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || 
        (statusFilter === 'COMPLIANT' && (item.status === 'INFO' || item.status === 'COMPLIANT')) ||
        (statusFilter === 'WARNING' && item.status === 'WARNING') ||
        (statusFilter === 'ERROR' && (item.status === 'ERROR' || item.status === 'SEC_ALERT' || item.status === 'NON_COMPLIANT'));

      const matchesType = typeFilter === 'ALL' || item.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [aggregatedData, searchTerm, statusFilter, typeFilter]);

  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Type', 'Source', 'Status', 'Description', 'Metadata'];
    const rows = filteredData.map(item => [
      item.id,
      item.timestamp,
      item.type,
      item.source,
      item.status,
      `"${item.description?.replace(/"/g, '""')}"`,
      `"${safeStringify(item.metadata).replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `compliance_audit_dashboard_${new Date().getTime()}.csv`;
    link.click();
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Compliance Audit & GS1 Discrepancy Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);
    
    let yPos = 40;
    filteredData.slice(0, 50).forEach((item, index) => { // limit to 50 for simplicity in PDF
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      doc.setFont('Helvetica', 'bold');
      doc.text(`${item.type} | ${item.status}`, 14, yPos);
      doc.setFont('Helvetica', 'normal');
      doc.text(item.timestamp, 14, yPos + 5);
      doc.text(`ID: ${item.id} | Source: ${item.source}`, 14, yPos + 10);
      
      const descLines = doc.splitTextToSize(`Desc: ${item.description}`, 180);
      doc.text(descLines, 14, yPos + 15);
      
      yPos += 15 + (descLines.length * 5);
    });

    if (filteredData.length > 50) {
      doc.text('... Report truncated to top 50 records. Export CSV for full log.', 14, yPos + 10);
    }

    doc.save(`compliance_report_${new Date().getTime()}.pdf`);
  };

  const getStatusStyle = (status: string) => {
    if (status === 'ERROR' || status === 'SEC_ALERT' || status === 'NON_COMPLIANT') return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    if (status === 'WARNING') return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'ERROR' || status === 'SEC_ALERT' || status === 'NON_COMPLIANT') return <ShieldAlert size={14} className="text-rose-400" />;
    if (status === 'WARNING') return <AlertTriangle size={14} className="text-amber-400" />;
    return <CheckCircle size={14} className="text-emerald-400" />;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="text-indigo-400" size={20} />
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">
              Compliance Audit Dashboard
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Aggregated view of institutional audit logs and GS1 EPCIS registry discrepancies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="text-xs font-bold uppercase tracking-widest px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/50 flex items-center gap-1.5 transition-colors"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="text-xs font-bold uppercase tracking-widest px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded shadow-md flex items-center gap-1.5 transition-colors"
          >
            <Download size={14} /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-850 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Total Records</span>
            <span className="text-xl font-bold text-slate-200">{aggregatedData.length}</span>
          </div>
          <FileText className="w-8 h-8 text-slate-600" />
        </div>
        <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-850 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider block">GS1 Discrepancies</span>
            <span className="text-xl font-bold text-rose-400">{gs1Discrepancies.length}</span>
          </div>
          <ShieldAlert className="w-8 h-8 text-rose-500/20" />
        </div>
        <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-850 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">Active Warnings</span>
            <span className="text-xl font-bold text-amber-400">
              {aggregatedData.filter(d => d.status === 'WARNING').length}
            </span>
          </div>
          <AlertTriangle className="w-8 h-8 text-amber-500/20" />
        </div>
      </div>

      <div className="bg-slate-950/40 rounded-lg border border-slate-850 p-4 flex flex-col lg:flex-row gap-4 items-center justify-between">
        <div className="relative w-full lg:w-1/3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded p-2 pl-9 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter size={12} className="text-slate-500" />
            <span>Filters:</span>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="ALL">All Types</option>
            <option value="AUDIT">Audit Logs</option>
            <option value="GS1">GS1 Discrepancies</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLIANT">Compliant/Info</option>
            <option value="WARNING">Warnings</option>
            <option value="ERROR">Errors/Alerts</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-950/30 rounded-lg border border-slate-850 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider w-40">Timestamp</th>
              <th className="p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider w-24">Type</th>
              <th className="p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider w-32">Status</th>
              <th className="p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider w-48">Source</th>
              <th className="p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description / ID</th>
            </tr>
          </thead>
          <tbody className="text-xs font-mono">
            {filteredData.length > 0 ? (
              filteredData.map((item, idx) => (
                <motion.tr 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.02 }}
                  key={`${item.id}-${idx}`} 
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="p-3 text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className="text-slate-600" />
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold tracking-wider ${
                      item.type === 'GS1' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider border ${getStatusStyle(item.status)}`}>
                      {getStatusIcon(item.status)}
                      {item.status}
                    </div>
                  </td>
                  <td className="p-3 text-slate-300 truncate max-w-[150px]">{item.source}</td>
                  <td className="p-3">
                    <div className="text-slate-200">{item.description}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">ID: {item.id}</div>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500">
                  No records match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
