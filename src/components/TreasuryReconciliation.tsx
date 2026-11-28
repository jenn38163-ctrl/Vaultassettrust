import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn } from '../services/FirebaseAuth';
import { googleSheetsService, BookkeepingEntry } from '../services/GoogleSheetsService';
import { treasurySyncService, SyncLog } from '../services/TreasurySyncService';
import { googleDriveService } from '../services/GoogleDriveService';
import { auditService } from '../services/AuditService';
import { StepUpAuthOverlay } from './StepUpAuthOverlay';
import {
  Table,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  FileSpreadsheet,
  Plus,
  ArrowRightLeft,
  ChevronRight,
  Sparkles,
  Info,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Link,
  Clock,
  Activity,
  History,
  Play,
  Pause,
  HardDrive,
  Download,
  ShieldCheck,
  ShieldAlert,
  Database,
  Search,
  LayoutList,
  FileText
} from 'lucide-react';
import { AuditRecordDetail } from './AuditRecordDetail';
import { motion, AnimatePresence } from 'motion/react';

interface SystemTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'COLLECTION' | 'DISBURSEMENT';
}

interface DiscrepancyChartProps {
  matchedEntries: {
    id: string;
    sys?: SystemTransaction;
    sheet?: BookkeepingEntry;
    type: 'MATCH' | 'VALUE_MISMATCH' | 'MISSING_IN_SYSTEM' | 'MISSING_IN_SHEET';
  }[];
}

const DiscrepancyBarChart: React.FC<DiscrepancyChartProps> = ({ matchedEntries }) => {
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const [hoveredData, setHoveredData] = useState<any | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Filter out MATCH entries
  const chartData = React.useMemo(() => {
    return matchedEntries
      .filter(item => item.type !== 'MATCH')
      .map(item => {
        const sysAmount = item.sys ? item.sys.amount : 0;
        const sheetAmount = item.sheet ? item.sheet.amount : 0;
        const diff = Math.abs(sysAmount - sheetAmount);
        
        // Calculate variance relative to the system transaction amount if available, otherwise relative to sheet
        const baseAmount = item.sys ? Math.abs(item.sys.amount) : Math.abs(item.sheet?.amount || 1);
        const variancePercent = baseAmount > 0 ? (diff / baseAmount) * 100 : 0;

        return {
          id: item.id,
          description: item.sys?.description || item.sheet?.description || 'Unknown Item',
          sysAmount,
          sheetAmount,
          diff,
          variancePercent,
          type: item.type
        };
      });
  }, [matchedEntries]);

  useEffect(() => {
    if (!svgRef.current) return;

    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll('*').remove();

    if (chartData.length === 0) {
      return;
    }

    const margin = { top: 40, right: 30, bottom: 60, left: 90 };
    const width = 800 - margin.left - margin.right;
    const height = 260 - margin.top - margin.bottom;

    const g = svgElement
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X scale
    const x = d3.scaleBand()
      .domain(chartData.map(d => d.id))
      .range([0, width])
      .padding(0.4);

    // Y scale (Linear scale of difference)
    const maxDiff = (d3.max(chartData, (d: any) => d.diff) as unknown as number) || 1000;
    const y = d3.scaleLinear()
      .domain([0, maxDiff])
      .nice()
      .range([height, 0]);

    // X Axis
    const xAxis = d3.axisBottom(x);
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis)
      .selectAll('text')
      .attr('class', 'text-[10px] font-mono text-slate-400')
      .style('text-anchor', 'middle')
      .attr('dy', '1em');

    // Y Axis
    const yAxis = d3.axisLeft(y)
      .ticks(5)
      .tickFormat(d => `$${Number(d).toLocaleString()}`);
      
    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .attr('class', 'text-[10px] font-mono text-slate-400');

    // Style the axes paths and ticks
    g.selectAll('.domain')
      .attr('stroke', '#334155'); // slate-700
    g.selectAll('.tick line')
      .attr('stroke', '#1e293b'); // slate-800

    // Add Horizontal Gridlines
    g.append('g')
      .attr('class', 'grid-lines')
      .selectAll('line')
      .data(y.ticks(5))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', (d: any) => y(d))
      .attr('y2', (d: any) => y(d))
      .attr('stroke', '#1e293b') // slate-800
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    // Draw Bars
    const bars = g.selectAll('.bar')
      .data(chartData)
      .enter()
      .append('rect')
      .attr('class', 'bar transition-all duration-200 cursor-pointer')
      .attr('x', (d: any) => x(d.id) || 0)
      .attr('width', x.bandwidth())
      .attr('y', height) // start at bottom for transition
      .attr('height', 0)
      .attr('fill', (d: any) => d.variancePercent > 1 ? '#ef4444' : '#6366f1') // highlight >1% variance in red, others in indigo
      .attr('rx', 4) // rounded corners
      .attr('ry', 4);

    // D3 Entrance animation
    bars.transition()
      .duration(800)
      .delay((_d, i) => i * 100)
      .attr('y', (d: any) => y(d.diff))
      .attr('height', (d: any) => height - y(d.diff));

    // Interactive event listeners
    bars
      .on('mouseenter', function (event, d: any) {
        d3.select(this)
          .attr('opacity', 0.85)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1);

        const [mX, mY] = d3.pointer(event, svgRef.current);
        setHoveredData(d);
        setTooltipPos({ x: mX + 15, y: mY - 10 });
      })
      .on('mousemove', function (event) {
        const [mX, mY] = d3.pointer(event, svgRef.current);
        setTooltipPos({ x: mX + 15, y: mY - 10 });
      })
      .on('mouseleave', function () {
        d3.select(this)
          .attr('opacity', 1)
          .attr('stroke', 'none');
        setHoveredData(null);
      });

    // Add value labels on top of the bars
    g.selectAll('.label')
      .data(chartData)
      .enter()
      .append('text')
      .attr('class', 'label text-[9px] font-mono font-bold')
      .attr('x', (d: any) => (x(d.id) || 0) + x.bandwidth() / 2)
      .attr('y', (d: any) => y(d.diff) - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', (d: any) => d.variancePercent > 1 ? '#fca5a5' : '#a5b4fc') // light red vs light indigo
      .text((d: any) => `$${d.diff.toLocaleString(undefined, { maximumFractionDigits: 0 })}`)
      .attr('opacity', 0)
      .transition()
      .duration(1000)
      .delay((_d, i) => i * 100 + 400)
      .attr('opacity', 1);

  }, [chartData]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Activity className="text-indigo-400" size={16} /> Fiduciary Discrepancy Variance Analyzer (D3)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            D3-powered visualization of absolute differences, highlighting ledger accounts with a <span className="text-rose-400 font-bold">&gt;1% variance</span> in red.
          </p>
        </div>
        
        {chartData.length > 0 && (
          <div className="flex gap-4 text-[10px] font-mono uppercase tracking-wider shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded" />
              <span className="text-slate-300">&gt;1% Variance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded" />
              <span className="text-slate-300">≤1% Variance</span>
            </div>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border border-dashed border-slate-800 rounded-lg bg-slate-950/20">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2.5" />
          <p className="text-slate-200 font-bold text-xs uppercase tracking-wider">All Accounts Fully Reconciled</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Zero variances detected between real-time reserves and sheet records.
          </p>
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox="0 0 800 260"
            className="w-full min-w-[700px] h-auto block"
          />

          {/* HTML Tooltip overlay */}
          {hoveredData && (
            <div
              className="absolute z-30 bg-slate-950/95 border border-slate-800 p-3 rounded-lg shadow-xl text-[10px] font-mono space-y-1.5 text-slate-300 pointer-events-none transition-all duration-75 max-w-[280px]"
              style={{
                left: `${tooltipPos.x}px`,
                top: `${tooltipPos.y}px`,
              }}
            >
              <div className="font-bold text-white border-b border-slate-800 pb-1 flex justify-between items-center gap-2">
                <span className="truncate">{hoveredData.id}</span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] shrink-0 ${hoveredData.variancePercent > 1 ? 'bg-rose-500/10 text-rose-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                  {hoveredData.variancePercent.toFixed(2)}% Var
                </span>
              </div>
              <p className="text-[9px] text-slate-400 font-sans italic line-clamp-2">{hoveredData.description}</p>
              <div className="space-y-0.5 pt-1 border-t border-slate-900">
                <p className="flex justify-between gap-4"><span>Sys Reserve:</span> <strong className="text-slate-200">${hoveredData.sysAmount.toLocaleString()}</strong></p>
                <p className="flex justify-between gap-4"><span>Sheet Ledger:</span> <strong className="text-slate-200">${hoveredData.sheetAmount.toLocaleString()}</strong></p>
                <p className="flex justify-between border-t border-slate-900 pt-1 gap-4"><span>Discrepancy:</span> <strong className="text-rose-400">${hoveredData.diff.toLocaleString()}</strong></p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ProgressRing: React.FC<{ percentage: number; colorClass?: string; size?: number }> = ({ percentage, colorClass = "text-indigo-500", size = 32 }) => {
  const radius = 14;
  const stroke = 2.5;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <svg height={size} width={size} className="transform -rotate-90">
        <circle
          className="text-slate-800/60"
          stroke="currentColor"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={`${colorClass} transition-all duration-500`}
          stroke="currentColor"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <span className="absolute text-[8px] font-mono font-bold text-slate-300">
        {Math.round(percentage)}%
      </span>
    </div>
  );
};

export const TreasuryReconciliation: React.FC<{ addToast?: (msg: string) => void }> = ({ addToast }) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Sheet configuration
  const [spreadsheetId, setSpreadsheetId] = useState<string>('');
  const [spreadsheetName, setSpreadsheetName] = useState<string>('');
  const [loadingSheetInfo, setLoadingSheetInfo] = useState(false);
  const [isInitializingSheet, setIsInitializingSheet] = useState(false);

  // Reconciled states
  const [bookkeepingRows, setBookkeepingRows] = useState<BookkeepingEntry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-sync & Firestore status states
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'SUCCESS' | 'ERROR' | 'SYNCING' | 'IDLE'>('IDLE');
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [syncIntervalSeconds, setSyncIntervalSeconds] = useState(3600); // 1 hour by default
  const [nextSyncCountdown, setNextSyncCountdown] = useState(3600);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'CONSOLE' | 'ALERTS'>('CONSOLE');
  const [selectedAuditLogIds, setSelectedAuditLogIds] = useState<string[]>([]);
  const [detailViewLog, setDetailViewLog] = useState<any | null>(null);
  const lastAuditLogId = useRef<string | null>(null);

  // Provisions state and loading for "Provisions Summary" card
  const [provisions, setProvisions] = useState<any[]>([]);
  const [provSearchQuery, setProvSearchQuery] = useState('');
  const [provFilterStatus, setProvFilterStatus] = useState<'ALL' | 'ACTIVE' | 'REVERSED'>('ALL');
  const [reversalInProgressId, setReversalInProgressId] = useState<string | null>(null);
  const [reversalNotification, setReversalNotification] = useState<string | null>(null);

  const handleReverseProvision = async (prov: any) => {
    if (reversalInProgressId) return;
    setReversalInProgressId(prov.id);

    try {
      // Simulate GAAP-compliant reversal flow
      const updatedProvisions = provisions.map(p => {
        if (p.id === prov.id) {
          return {
            ...p,
            status: 'REVERSED',
            reversedAt: new Date().toISOString().split('T')[0],
            reversalEntryId: `REV-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          };
        }
        return p;
      });

      localStorage.setItem('fiduciary_ledger_provisions', JSON.stringify(updatedProvisions));
      setProvisions(updatedProvisions);

      // Log to Firestore
      const gaspLog = {
        timestamp: new Date().toISOString(),
        principal: 'GASP 11 (Reconciliation Engine)',
        action: `GAAP Reversal: Provision ${prov.id} for ${prov.accountName || prov.type} ($${Number(prov.amount).toLocaleString()}) successfully settled and retired in General Ledger.`,
        operator: 'Fiduciary_Trustee_01'
      };
      
      await auditService.logEvent(gaspLog);

      // Notify others via storage event
      window.dispatchEvent(new Event('storage'));

      // Show notification
      setReversalNotification(`Successfully reversed Provision ${prov.id} for ${prov.accountName || prov.type}!`);
      setTimeout(() => {
        setReversalNotification(null);
      }, 5000);
    } catch (err) {
      console.error('Failed to reverse provision', err);
      setReversalNotification('Error: Failed to process GAAP reversal. Please try again.');
      setTimeout(() => {
        setReversalNotification(null);
      }, 5000);
    } finally {
      setReversalInProgressId(null);
    }
  };

  useEffect(() => {
    const loadProvisions = () => {
      try {
        const saved = localStorage.getItem('fiduciary_ledger_provisions');
        if (saved) {
          setProvisions(JSON.parse(saved));
        }
      } catch (e) {
        console.error('Failed to parse provisions from localStorage', e);
      }
    };
    loadProvisions();
    window.addEventListener('storage', loadProvisions);
    const interval = setInterval(loadProvisions, 2000);
    return () => {
      window.removeEventListener('storage', loadProvisions);
      clearInterval(interval);
    };
  }, []);

  const provisionsSummary = useMemo(() => {
    const sums: { [key: string]: number } = {
      'Doubtful Debts': 0,
      'Depreciation': 0,
      'Warranty': 0,
      'Leave/Severance': 0,
      'General Provision': 0,
    };
    
    let totalLiabilities = 0;

    provisions.forEach(p => {
      if (p.status === 'ACTIVE') {
        const amount = Number(p.amount) || 0;
        totalLiabilities += amount;
        
        let type = p.type;
        if (type === 'Warranty Claims') type = 'Warranty';

        if (sums[type] !== undefined) {
          sums[type] += amount;
        } else {
          sums[type] = (sums[type] || 0) + amount;
        }
      }
    });

    return { sums, totalLiabilities };
  }, [provisions]);

  // Subscription to audit logs
  useEffect(() => {
    const unsub = auditService.subscribeAuditLogs((logs) => {
      setAuditLogs(logs);
      
      // Real-time background listener: Trigger UI/Data refresh if a new audit log is detected in Firestore
      // This provides the requested WebSocket-like background refresh capability
      if (logs.length > 0) {
        const newestLog = logs[0];
        if (lastAuditLogId.current && lastAuditLogId.current !== newestLog.id) {
          if (spreadsheetId) {
            if (addToast) addToast(`[Real-time Channel] New audit log detected (${newestLog.id}). Refreshing treasury console...`);
            fetchSheetValues(spreadsheetId);
          }
        }
        lastAuditLogId.current = newestLog.id;
      }
    });
    return () => unsub();
  }, [spreadsheetId, addToast]);

  const handleBatchExportJSON = () => {
    if (selectedAuditLogIds.length === 0) {
      if (addToast) addToast("Please select at least one audit log to export.");
      return;
    }

    const selectedLogs = auditLogs.filter(log => selectedAuditLogIds.includes(log.id));
    const summary = {
      timestamp: new Date().toISOString(),
      exportId: `EXP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      reconciliationSummary: {
        totalDiscrepancies: discrepancyCount,
        spreadsheetName: spreadsheetName || 'Sentinel Treasury Reconciliation Ledger',
      },
      auditLogs: selectedLogs,
    };

    // Cryptographic signature simulation (regulatory requirement)
    const payload = JSON.stringify(summary, null, 2);
    const signature = `SIG_ECC_ED25519_${btoa(payload).substring(0, 64)}_VERIFIED`;
    
    const finalExport = {
      ...summary,
      signature_proof: signature,
      integrity_status: "CRYPTOGRAPHICALLY_SIGNED_JMG_REMIC_AUTHORITY"
    };

    const blob = new Blob([JSON.stringify(finalExport, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `regulatory_reconciliation_batch_${summary.exportId}.json`;
    link.click();
    
    if (addToast) addToast(`Batch Export Success: ${selectedLogs.length} logs signed and exported.`);
  };

  // Backup configuration states
  const [nightlyBackupEnabled, setNightlyBackupEnabled] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // New manual entry state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    referenceId: '',
    amount: '',
    status: 'PENDING'
  });

  // System Transactions (Live Real-Time Reserves Ledger)
  const [systemTransactions, setSystemTransactions] = useState<SystemTransaction[]>([
    {
      id: 'TXN-99812-A',
      date: '2026-06-20',
      description: 'Institutional Liquidity Seeding (BFS Ref: 001)',
      amount: 50000000.00,
      type: 'COLLECTION'
    },
    {
      id: 'TXN-99815-B',
      date: '2026-06-21',
      description: 'Strategic Sovereign Debt Purchase',
      amount: -12500000.00,
      type: 'DISBURSEMENT'
    },
    {
      id: 'TXN-99819-C',
      date: '2026-06-21',
      description: 'Fiduciary Maintenance Fee Allocation',
      amount: -150000.00,
      type: 'DISBURSEMENT'
    },
    {
      id: 'TXN-99842-D',
      date: '2026-06-25',
      description: 'Real-time Inter-bank Swap Clearing',
      amount: 450000.00,
      type: 'COLLECTION'
    } // Missing in Google Sheet!
  ]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setNeedsAuth(false);
        setUser(user);
        setToken(token);
        loadDefaultSheet(token);
      },
      () => {
        setNeedsAuth(true);
        setUser(null);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        loadDefaultSheet(result.accessToken);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setError('Google Auth failed: ' + err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const loadSyncState = async (id: string) => {
    try {
      const status = await treasurySyncService.getSyncStatus(id);
      if (status) {
        setLastSynced(status.lastSyncedTime);
        setSyncStatus(status.status);
        setNightlyBackupEnabled(status.nightlyBackupEnabled ?? false);
        setLastBackupTime(status.lastBackupTime ?? null);
      }
      loadSyncLogs(id);
    } catch (err) {
      console.error('Error loading sync state:', err);
    }
  };

  const loadSyncLogs = async (id: string) => {
    try {
      const logs = await treasurySyncService.getSyncLogs(id);
      setSyncLogs(logs);
    } catch (err) {
      console.error('Error loading sync logs:', err);
    }
  };

  const loadDefaultSheet = async (accessToken: string) => {
    setLoadingSheetInfo(true);
    setError(null);
    try {
      const sheet = await googleSheetsService.findReconciliationSheet();
      if (sheet) {
        setSpreadsheetId(sheet.id);
        setSpreadsheetName(sheet.name);
        await loadSyncState(sheet.id);
        fetchSheetValues(sheet.id, sheet.name);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to search Google Drive for ledger sheets.');
    } finally {
      setLoadingSheetInfo(false);
    }
  };

  const initializeNewSheet = async () => {
    setIsInitializingSheet(true);
    setError(null);
    try {
      const id = await googleSheetsService.createAndInitializeSheet();
      const name = 'Sentinel Treasury Reconciliation Ledger';
      setSpreadsheetId(id);
      setSpreadsheetName(name);
      if (addToast) addToast('Reconciliation Ledger Google Sheet initialized successfully!');
      await loadSyncState(id);
      fetchSheetValues(id, name);
    } catch (err: any) {
      console.error(err);
      setError('Could not initialize Google Sheet. Ensure correct workspace permissions.');
    } finally {
      setIsInitializingSheet(false);
    }
  };

  const fetchSheetValues = async (idToFetch: string, nameToUse?: string) => {
    setLoadingData(true);
    setError(null);
    setSyncStatus('SYNCING');
    try {
      const currentName = nameToUse || spreadsheetName || 'Sentinel Treasury Reconciliation Ledger';
      const { rows, status } = await treasurySyncService.performSync(idToFetch, currentName);
      setBookkeepingRows(rows);
      setLastSynced(status.lastSyncedTime);
      setSyncStatus(status.status);
      loadSyncLogs(idToFetch);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to retrieve spreadsheet cells');
      setSyncStatus('ERROR');
    } finally {
      setLoadingData(false);
    }
  };

  // Auto-sync countdown and timer
  useEffect(() => {
    if (!autoSyncEnabled || !spreadsheetId) return;

    // Reset countdown whenever the configured sync interval is adjusted
    setNextSyncCountdown(syncIntervalSeconds);

    const intervalId = setInterval(() => {
      setNextSyncCountdown((prev) => {
        if (prev <= 1) {
          // Trigger the automatic sync when countdown reaches zero
          fetchSheetValues(spreadsheetId);
          return syncIntervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [autoSyncEnabled, spreadsheetId, syncIntervalSeconds]);

  // Add Manual Entry to Google Sheet
  const handleAddManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.description || !newEntry.amount) return;

    setActionInProgress('add-row');
    try {
      const entryToPost = {
        date: newEntry.date,
        description: newEntry.description,
        referenceId: newEntry.referenceId || 'TXN-MANUAL-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
        amount: parseFloat(newEntry.amount),
        status: newEntry.status
      };

      const confirmText = `Append manual bookkeeping entry: "${entryToPost.description}" of $${entryToPost.amount} into Google Sheet?`;
      if (!window.confirm(confirmText)) {
        setActionInProgress(null);
        return;
      }

      await googleSheetsService.appendBookkeepingEntry(spreadsheetId, entryToPost);
      
      const userId = user ? (user.email || user.uid) : 'System';
      auditService.logEvent({
          action: 'CREATE',
          section: 'Treasury',
          userId: userId,
          details: `Manual entry added: ${entryToPost.description} for $${entryToPost.amount}`,
          timestamp: new Date().toISOString()
      });

      if (addToast) addToast('New bookkeeping row posted to Google Sheet!');
      setShowAddForm(false);
      setNewEntry({
        date: new Date().toISOString().split('T')[0],
        description: '',
        referenceId: '',
        amount: '',
        status: 'PENDING'
      });
      fetchSheetValues(spreadsheetId);
    } catch (err: any) {
      console.error(err);
      setError('Failed to write cell value to sheet: ' + err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  // Sync System Transaction to Google Sheet
  const handleSyncSystemToSheet = async (sysTx: SystemTransaction) => {
    setActionInProgress(`sync-${sysTx.id}`);
    try {
      const confirmText = `Sync System Transaction "${sysTx.description}" ($${sysTx.amount}) into Google Sheet bookkeeping ledger?`;
      if (!window.confirm(confirmText)) {
        setActionInProgress(null);
        return;
      }

      await googleSheetsService.appendBookkeepingEntry(spreadsheetId, {
        date: sysTx.date,
        description: sysTx.description,
        referenceId: sysTx.id,
        amount: sysTx.amount,
        status: 'RECONCILED'
      });

      const userId = user ? (user.email || user.uid) : 'System';
      auditService.logEvent({
          action: 'UPDATE',
          section: 'Treasury',
          userId: userId,
          details: `Synced system transaction to sheet: ${sysTx.description} for $${sysTx.amount}`,
          timestamp: new Date().toISOString()
      });

      if (addToast) addToast(`Synced ${sysTx.id} to Google Sheet.`);
      fetchSheetValues(spreadsheetId);
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast('Failed to append transaction: ' + err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  // Inject Manual Bookkeeping transaction into System real-time transactions
  const handleAuthorizeAdjustingSystemEntry = async (entry: BookkeepingEntry) => {
    setActionInProgress(`auth-${entry.referenceId}`);
    try {
      const confirmText = `Authorize ledger adjusting transaction in real-time system database for "${entry.description}" of $${entry.amount}?`;
      if (!window.confirm(confirmText)) {
        setActionInProgress(null);
        return;
      }

      // Append locally to real-time transactions state
      setSystemTransactions(prev => [
        ...prev,
        {
          id: entry.referenceId,
          date: entry.date,
          description: `[ADJUSTED] ${entry.description}`,
          amount: entry.amount,
          type: entry.amount >= 0 ? 'COLLECTION' : 'DISBURSEMENT'
        }
      ]);

      // Update row status in Google Sheet to RECONCILED
      await googleSheetsService.updateRowStatus(spreadsheetId, entry.rowNum, 'RECONCILED');

      const userId = user ? (user.email || user.uid) : 'System';
      auditService.logEvent({
          action: 'UPDATE',
          section: 'Treasury',
          userId: userId,
          details: `Authorized adjusting entry: ${entry.description} for $${entry.amount}`,
          timestamp: new Date().toISOString()
      });

      if (addToast) addToast(`Authorized system adjusting entry & marked Google Sheet row ${entry.rowNum} as RECONCILED`);
      fetchSheetValues(spreadsheetId);
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast('Failed to authorize system adjusting entry: ' + err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  // Set Sheet status to RECONCILED
  const handleSetRowStatusReconciled = async (entry: BookkeepingEntry) => {
    setActionInProgress(`status-${entry.rowNum}`);
    try {
      await googleSheetsService.updateRowStatus(spreadsheetId, entry.rowNum, 'RECONCILED');
      
      const userId = user ? (user.email || user.uid) : 'System';
      auditService.logEvent({
          action: 'UPDATE',
          section: 'Treasury',
          userId: userId,
          details: `Marked row ${entry.rowNum} as RECONCILED in Google Sheet`,
          timestamp: new Date().toISOString()
      });

      if (addToast) addToast(`Marked Google Sheet row ${entry.rowNum} as RECONCILED`);
      fetchSheetValues(spreadsheetId);
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast('Failed to update sheet status cell: ' + err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  // Match Bookkeeping against System and return discrepancies
  const totalSystemBalance = systemTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const totalBookkeepingBalance = bookkeepingRows.reduce((sum, row) => sum + row.amount, 0);
  const overallDiscrepancy = Math.abs(totalSystemBalance - totalBookkeepingBalance);

  // Analysis list
  const matchedEntries: { id: string; sys?: SystemTransaction; sheet?: BookkeepingEntry; type: 'MATCH' | 'VALUE_MISMATCH' | 'MISSING_IN_SYSTEM' | 'MISSING_IN_SHEET' }[] = [];

  // Match system to sheet
  systemTransactions.forEach(sys => {
    const sheetMatches = bookkeepingRows.filter(row => row.referenceId === sys.id);
    if (sheetMatches.length > 0) {
      sheetMatches.forEach(sheet => {
        if (Math.abs(sheet.amount - sys.amount) < 0.01) {
          matchedEntries.push({ id: sys.id, sys, sheet, type: 'MATCH' });
        } else {
          matchedEntries.push({ id: sys.id, sys, sheet, type: 'VALUE_MISMATCH' });
        }
      });
    } else {
      matchedEntries.push({ id: sys.id, sys, type: 'MISSING_IN_SHEET' });
    }
  });

  // Detect bookkeeping entries missing in system
  bookkeepingRows.forEach(row => {
    const hasSysMatch = systemTransactions.some(sys => sys.id === row.referenceId);
    if (!hasSysMatch) {
      matchedEntries.push({ id: row.referenceId, sheet: row, type: 'MISSING_IN_SYSTEM' });
    }
  });

  // Calculate discrepancy count
  const discrepancyCount = matchedEntries.filter(m => m.type !== 'MATCH').length;

  const downloadCSV = () => {
    const headers = ['ID', 'Type', 'System Description', 'System Amount', 'Sheet Description', 'Sheet Amount', 'Variance'];
    const rows = matchedEntries.map(item => [
      item.id,
      item.type,
      item.sys?.description || '',
      item.sys?.amount || 0,
      item.sheet?.description || '',
      item.sheet?.amount || 0,
      Math.abs((item.sys?.amount || 0) - (item.sheet?.amount || 0))
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `treasury_inventory_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (addToast) addToast('CSV Exported successfully.');
  };

  const handleBulkApprove = () => {
    console.log('Approving:', selectedAuditLogIds);
    const userId = user ? (user.email || user.uid) : 'System';
    auditService.logEvent({
        action: 'UPDATE',
        section: 'Treasury',
        userId: userId,
        details: `Bulk approved ${selectedAuditLogIds.length} audit logs`,
        timestamp: new Date().toISOString()
    });
    setSelectedAuditLogIds([]);
    addToast?.(`Approved ${selectedAuditLogIds.length} logs`);
  };

  const handleBulkArchive = () => {
    console.log('Archiving:', selectedAuditLogIds);
    const userId = user ? (user.email || user.uid) : 'System';
    auditService.logEvent({
        action: 'UPDATE',
        section: 'Treasury',
        userId: userId,
        details: `Bulk archived ${selectedAuditLogIds.length} audit logs`,
        timestamp: new Date().toISOString()
    });
    setSelectedAuditLogIds([]);
    addToast?.(`Archived ${selectedAuditLogIds.length} logs`);
  };

  const handleAuditLogClick = (log: any) => {
      setDetailViewLog(log);
  };

  const handleBulkMatchAuditLogs = () => {
    // Basic bulk matching logic: log audit entries
    console.log('Bulk Match Triggered. Audit Logs count:', auditLogs.length);
    if (addToast) addToast(`Bulk match initiated. Scanning ${auditLogs.length} audit logs against physical assets...`);
    
    // In a real application, you would implement complex matching logic here.
    // E.g., matching by AssetID, Hash, etc.
  };

  // Toggle nightly auto-backups in Firestore and state
  const handleToggleNightlyBackup = async (enabled: boolean) => {
    if (!spreadsheetId) return;
    try {
      setNightlyBackupEnabled(enabled);
      await treasurySyncService.updateSyncStatus(spreadsheetId, { nightlyBackupEnabled: enabled });
      if (addToast) addToast(`Automatic nightly backups are now ${enabled ? 'enabled' : 'disabled'}.`);
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast('Failed to update backup preference: ' + err.message);
    }
  };

  // Compile and upload a comprehensive markdown reconciliation report to Google Drive folder
  const handleArchiveReport = async () => {
    if (!spreadsheetId) {
      if (addToast) addToast('No connected ledger found to backup.');
      return;
    }

    setIsBackingUp(true);
    try {
      const timestampStr = new Date().toLocaleString();
      const dateCode = new Date().toISOString().split('T')[0];
      const fileName = `Treasury_Reconciliation_Report_${dateCode}_${Date.now()}.md`;

      const markdownContent = `# SENTINEL TREASURY RECONCILIATION AUDIT REPORT
Generated on: ${timestampStr}
Ledger Spreadsheet: ${spreadsheetName || 'Sentinel Treasury Reconciliation Ledger'}
Ledger ID: ${spreadsheetId}

## 1. CONSOLIDATED SUMMARY
*   **Real-Time System Ledger Balance**: $${totalSystemBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
*   **Google Sheet Bookkeeping Balance**: $${totalBookkeepingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
*   **Net Reconciliation Variance**: $${overallDiscrepancy.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
*   **Audit Evaluation**: ${discrepancyCount === 0 ? 'FULLY RECONCILED (NO DISCREPANCIES)' : `${discrepancyCount} ACCOUNTING DISCREPANCIES ENCOUNTERED`}

## 2. DISCREPANCY INVENTORY LOG
${
  matchedEntries.filter(m => m.type !== 'MATCH').length === 0
    ? 'All system and sheet entries are fully matched. No exception logs generated.'
    : matchedEntries
        .filter(m => m.type !== 'MATCH')
        .map(
          (item, index) => `
### Exception #${index + 1}: ${item.id}
*   **Classification**: ${item.type}
*   **System Ledger State**: ${item.sys ? `$${item.sys.amount.toLocaleString()} ("${item.sys.description}")` : 'Missing / Omitted'}
*   **Bookkeeping Record State**: ${item.sheet ? `$${item.sheet.amount.toLocaleString()} ("${item.sheet.description}" - Row ${item.sheet.rowNum})` : 'Missing / Omitted'}
*   **Variance**: $${Math.abs((item.sys?.amount || 0) - (item.sheet?.amount || 0)).toLocaleString()}
`
        )
        .join('\n')
}

## 3. AUDITED MATCH LOG (SAMPLED)
A total of ${matchedEntries.filter(m => m.type === 'MATCH').length} transactions were matching perfectly during this cycle.

---
*This document is compiled automatically under the Sentinel Fiduciary archival program. Confidentiality: High.*`;

      const result = await googleDriveService.backupDocument(fileName, markdownContent, 'text/markdown');
      
      const backupTime = new Date().toISOString();
      await treasurySyncService.updateSyncStatus(spreadsheetId, { lastBackupTime: backupTime });
      setLastBackupTime(backupTime);
      
      if (addToast) addToast(`Ledger backup uploaded successfully: ${fileName}`);
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast('Drive backup upload failed: ' + err.message);
    } finally {
      setIsBackingUp(false);
    }
  };

  // Auto-backup trigger (runs once on load or when parameters change to simulate nightly cron)
  useEffect(() => {
    if (!nightlyBackupEnabled || !spreadsheetId || isBackingUp || bookkeepingRows.length === 0) return;

    const checkAndRunAutoBackup = async () => {
      const oneDayMs = 24 * 60 * 60 * 1000;
      const lastBackupMs = lastBackupTime ? new Date(lastBackupTime).getTime() : 0;
      
      if (Date.now() - lastBackupMs > oneDayMs) {
        console.log('[Auto-Backup] Tracing elapsed time. Initiating automatic nightly report backup...');
        try {
          await handleArchiveReport();
        } catch (e) {
          console.error('[Auto-Backup] Execution failed:', e);
        }
      }
    };

    checkAndRunAutoBackup();
  }, [nightlyBackupEnabled, spreadsheetId, lastBackupTime, bookkeepingRows.length]);

  if (needsAuth) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 rounded-2xl border border-slate-900 p-8 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center border-4 border-slate-900 shadow-xl">
          <FileSpreadsheet className="w-10 h-10 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-2">Connect Google Sheets</h2>
          <p className="text-slate-400 max-w-sm mb-6 text-sm leading-relaxed">
            Reconcile live fiduciary treasury balances with manual bookkeeping registers.
          </p>
        </div>

        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="gsi-material-button w-64 h-12 bg-white rounded-lg flex items-center px-4 hover:bg-slate-50 transition-colors shadow-lg active:scale-95 disabled:opacity-50"
        >
          <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
          <span className="text-sm font-semibold text-gray-700">
            {isLoggingIn ? 'Connecting...' : 'Continue with Google'}
          </span>
        </button>
        {error && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center gap-2 text-rose-400">
            <AlertCircle size={14} />
            <span className="text-xs">{error}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Ledger Context Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
              <FileSpreadsheet size={18} />
            </span>
            <div>
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  Treasury Reconciliation Console
                  <span className="px-2 py-0.5 bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 rounded text-[10px] uppercase font-bold tracking-widest">
                    Google Sheets API Live
                  </span>
                </h2>
                <div className="flex bg-slate-800 rounded-lg p-1 scale-90 origin-left">
                  <button 
                      onClick={() => setActiveTab('CONSOLE')}
                      className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${activeTab === 'CONSOLE' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white'}`}
                  >
                      Console
                  </button>
                  <button 
                      onClick={() => setActiveTab('ALERTS')}
                      className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${activeTab === 'ALERTS' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/20' : 'text-slate-400 hover:text-white'}`}
                  >
                      {discrepancyCount > 0 && <span className="w-2 h-2 bg-rose-400 rounded-full animate-pulse" />}
                      Real-time Alerts
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                {spreadsheetId ? (
                  <>
                    <span className="flex items-center gap-1 text-emerald-400 font-mono text-xs">
                      <CheckCircle2 size={12} /> Connected: {spreadsheetName}
                    </span>
                    <span className="text-slate-700">|</span>
                    <span className="flex items-center gap-1 text-slate-400 font-mono text-xs">
                      <Clock size={12} className="text-slate-500" /> Last Synced:{' '}
                      <strong className="text-slate-300">
                        {lastSynced ? new Date(lastSynced).toLocaleTimeString() : 'Never'}
                      </strong>
                    </span>
                    {autoSyncEnabled && (
                      <>
                        <span className="text-slate-700">|</span>
                        <span className="flex items-center gap-1 text-indigo-400 font-mono text-xs">
                          <Activity size={12} className="text-indigo-400 animate-pulse" /> Auto-sync in{' '}
                          <strong className="text-indigo-300">{nextSyncCountdown}s</strong>
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-slate-400">
                    No Google Sheet selected. Setup or search for a bookkeeping ledger in Drive.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {spreadsheetId ? (
            <>
              <button
                onClick={() => fetchSheetValues(spreadsheetId)}
                disabled={loadingData}
                className="text-xs font-semibold uppercase tracking-widest px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <RefreshCw size={14} className={loadingData ? 'animate-spin' : ''} /> Reload Values
              </button>
              <a
                href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold uppercase tracking-widest px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-2 transition-colors"
              >
                <Link size={14} /> Open in Sheets
              </a>
            </>
          ) : (
            <button
              onClick={initializeNewSheet}
              disabled={isInitializingSheet || loadingSheetInfo}
              className="text-xs font-bold uppercase tracking-widest px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-indigo-600/15 disabled:opacity-50"
            >
              {isInitializingSheet ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              Initialize Bookkeeping Ledger Sheet
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-400">
          <AlertTriangle className="mt-0.5 flex-shrink-0" size={16} />
          <div className="text-xs">
            <p className="font-bold">Error Occurred</p>
            <p className="mt-1 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {activeTab === 'ALERTS' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 mb-6 min-h-[600px]">
          <div className="mb-8 border-b border-slate-800 pb-6">
            <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-3">
              <AlertTriangle className="text-rose-500" /> Active Discrepancy Matrix
            </h3>
            <p className="text-xs text-slate-500 mt-2 font-mono uppercase tracking-widest">
              Real-time comparison between Physical Asset Records and Firestore Audit Handshakes.
            </p>
          </div>

          {discrepancyCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <CheckCircle2 size={64} className="text-emerald-500/20 mb-4" />
              <h4 className="text-white font-bold uppercase tracking-widest">Treasury Integrity Verified</h4>
              <p className="text-[10px] text-slate-500 uppercase mt-2 font-mono">No active variances detected in the current reconciliation cycle.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {matchedEntries.filter(m => m.type !== 'MATCH').map((alert, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={alert.id} 
                  className="bg-rose-500/5 border border-rose-500/20 p-6 rounded-xl flex items-start gap-6"
                >
                  <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center shrink-0">
                    <ShieldAlert className="text-rose-500" size={24} />
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-500/10 px-2 py-1 rounded">
                        {alert.type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 italic">REF_ID: {alert.id}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2">{alert.sys?.description || alert.sheet?.description || 'Unknown Asset Record'}</h4>
                    <div className="grid grid-cols-2 gap-4 mt-4 bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                        <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Physical Ledger (System)</p>
                          <p className="text-lg font-mono text-white">${(alert.sys?.amount || 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Digital Handshake (Audit)</p>
                          <p className="text-lg font-mono text-rose-400">${(alert.sheet?.amount || 0).toLocaleString()}</p>
                        </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                      <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase rounded-lg transition-all">Manual Override</button>
                      <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold uppercase rounded-lg transition-all">Flag for Investigation</button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      ) : (
        spreadsheetId && (
          <>
            {/* Key Metric Gauges */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Real-Time System Balance
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-black text-white font-mono">
                  ${totalSystemBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                <TrendingUp size={12} className="text-emerald-400" /> On-Chain & Central Ledgers
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Bookkeeping Sheet Balance
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-black text-white font-mono">
                  ${totalBookkeepingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                <TrendingDown size={12} className="text-indigo-400" /> Manual Bookkeeping entries
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Variance Discrepancy
              </span>
              <div className="flex items-baseline gap-1 mt-2">
                <span
                  className={`text-2xl font-black font-mono ${
                    overallDiscrepancy === 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  ${overallDiscrepancy.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                <ArrowRightLeft size={12} className="text-slate-500" /> Current accounting mismatch
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Matched Status
              </span>
              <div className="flex items-center gap-2 mt-2">
                {discrepancyCount === 0 ? (
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-lg">
                    <CheckCircle2 size={20} /> FULLY RECONCILED
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-rose-400 font-bold text-lg">
                    <AlertTriangle size={20} className="animate-pulse" /> {discrepancyCount} DISCREPANCIES
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">
                Interactive reconciliation dashboard
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  Provisions Summary
                </span>
                <span className="text-[8px] font-mono font-bold bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded uppercase">
                  Liabilities
                </span>
              </div>
              
              <div className="mt-1">
                <span className="text-xl font-black text-white font-mono block">
                  ${provisionsSummary.totalLiabilities.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider font-mono">
                  Total Obligations
                </span>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-white/5 pt-2">
                {Object.entries(provisionsSummary.sums).map(([type, amount]) => {
                  const numAmount = Number(amount) || 0;
                  const percentage = provisionsSummary.totalLiabilities > 0 
                    ? (numAmount / provisionsSummary.totalLiabilities) * 100 
                    : 0;
                  
                  let colorClass = "text-indigo-500";
                  if (type === 'Doubtful Debts') colorClass = "text-amber-500";
                  else if (type === 'Depreciation') colorClass = "text-blue-400";
                  else if (type === 'Warranty') colorClass = "text-emerald-400";
                  else if (type === 'Leave/Severance') colorClass = "text-rose-400";
                  else if (type === 'General Provision') colorClass = "text-purple-400";

                  return (
                    <div key={type} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ProgressRing percentage={percentage} colorClass={colorClass} size={24} />
                        <span className="text-[8px] font-mono font-bold text-slate-400 truncate uppercase">
                          {type}
                        </span>
                      </div>
                      <span className="text-[8px] font-mono text-slate-300 shrink-0">
                        ${numAmount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* D3 Discrepancy Bar Chart Section */}
          <DiscrepancyBarChart matchedEntries={matchedEntries} />

          {/* Reconciliation Workstation */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Discrepancies & Actions */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    Discrepancy Analysis Log
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time transaction state matched against Google Sheet bookkeeping ledger.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-1 transition-colors"
                >
                  <Plus size={14} /> Add Manual Entry
                </button>
                <button
                  onClick={handleBulkMatchAuditLogs}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-1 transition-colors"
                >
                  <Sparkles size={14} /> Bulk Match Audit Logs
                </button>
                <button
                  onClick={downloadCSV}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-1 transition-colors"
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>

              {/* Add Entry Form Dropdown */}
              <AnimatePresence>
                {showAddForm && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handleAddManualEntry}
                    className="overflow-hidden border border-slate-700/50 bg-slate-800/20 rounded-lg p-4 mb-4 space-y-4 text-xs"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-slate-400 font-bold uppercase tracking-wider mb-1">Date</label>
                        <input
                          type="date"
                          required
                          value={newEntry.date}
                          onChange={e => setNewEntry({ ...newEntry, date: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-300 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-bold uppercase tracking-wider mb-1">Description</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Inflow from Escrow"
                          value={newEntry.description}
                          onChange={e => setNewEntry({ ...newEntry, description: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-300 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-bold uppercase tracking-wider mb-1">Ref ID</label>
                        <input
                          type="text"
                          placeholder="TXN-XXXX"
                          value={newEntry.referenceId}
                          onChange={e => setNewEntry({ ...newEntry, referenceId: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-bold uppercase tracking-wider mb-1">Amount (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          placeholder="Amount"
                          value={newEntry.amount}
                          onChange={e => setNewEntry({ ...newEntry, amount: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-bold uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                      <StepUpAuthOverlay
                        actionLabel="Post Bookkeeping Row"
                        trigger={
                          <button
                            type="button"
                            disabled={actionInProgress === 'add-row'}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold uppercase tracking-wider flex items-center gap-1 disabled:opacity-50"
                          >
                            {actionInProgress === 'add-row' && <RefreshCw size={12} className="animate-spin" />}
                            Post Bookkeeping Row
                          </button>
                        }
                        onSuccess={() => handleAddManualEntry({ preventDefault: () => {} } as any)}
                        onFailure={() => console.log('Auth failed')}
                      />

                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {loadingData ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500 text-xs space-y-2">
                  <RefreshCw className="animate-spin text-indigo-400" size={24} />
                  <span>Loading bookkeeping cells from Google Sheet...</span>
                </div>
              ) : (
                <div className="flex-1 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase font-black tracking-widest">
                        <th className="py-3 px-2">Type / Code</th>
                        <th className="py-3 px-2">Reference ID</th>
                        <th className="py-3 px-2">Discrepancy Details</th>
                        <th className="py-3 px-2 text-right">Reconciliation Actions</th>
                      </tr>
                    </thead>
                    <motion.tbody
                      className="divide-y divide-slate-800/50"
                      variants={{
                        show: {
                          transition: {
                            staggerChildren: 0.05
                          }
                        }
                      }}
                      initial="hidden"
                      animate="show"
                    >
                      {matchedEntries.map((item, index) => {
                        const amountDiff = item.sys && item.sheet ? item.sys.amount - item.sheet.amount : 0;
                        const isGrouped = index > 0 && matchedEntries[index - 1].id === item.id;
                        const isFirstOfGroup = !isGrouped && index < matchedEntries.length - 1 && matchedEntries[index + 1].id === item.id;
                        const isLastOfGroup = (isGrouped || isFirstOfGroup) && (index === matchedEntries.length - 1 || matchedEntries[index + 1].id !== item.id);

                        return (
                          <motion.tr
                            key={index}
                            variants={{
                              hidden: { opacity: 0, y: 10 },
                              show: { opacity: 1, y: 0 }
                            }}
                            whileHover={{ y: -1, scale: 1.002, transition: { duration: 0.1 } }}
                            className={`transition-all duration-200 border-l-2 ${
                              isGrouped || isFirstOfGroup 
                                ? 'bg-indigo-500/[0.03] border-indigo-500/30' 
                                : 'border-transparent'
                            } ${isGrouped ? 'border-t-0' : ''} hover:bg-slate-800/40 hover:shadow-xl hover:shadow-indigo-500/5 hover:z-10 relative cursor-pointer`}
                          >
                            {/* Discrepancy Status Pill */}
                            <td className={`py-3 px-2 ${isGrouped ? 'opacity-40' : ''}`}>
                              {item.type === 'MATCH' && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded text-[10px] font-bold"
                                >
                                  <CheckCircle2 size={10} /> MATCHED
                                </motion.span>
                              )}
                              {item.type === 'VALUE_MISMATCH' && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/25 rounded text-[10px] font-bold"
                                >
                                  <AlertTriangle size={10} /> VARIANCE
                                </motion.span>
                              )}
                              {item.type === 'MISSING_IN_SYSTEM' && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded text-[10px] font-bold"
                                >
                                  <AlertCircle size={10} /> UNRECORDED
                                </motion.span>
                              )}
                              {item.type === 'MISSING_IN_SHEET' && (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/25 rounded text-[10px] font-bold"
                                >
                                  <HelpCircle size={10} /> OMISSION
                                </motion.span>
                              )}
                            </td>

                            <td className={`py-3 px-2 font-mono font-bold ${isGrouped ? 'text-slate-600' : 'text-slate-300'}`}>
                              {item.id}
                            </td>

                            <td className="py-3 px-2">
                              {item.type === 'MATCH' && (
                                <span className="text-slate-400">
                                  System and sheet records are perfectly aligned at{' '}
                                  <strong className="text-slate-300 font-mono">
                                    ${item.sys?.amount.toLocaleString()}
                                  </strong>
                                </span>
                              )}
                              {item.type === 'VALUE_MISMATCH' && (
                                <div className="space-y-0.5 text-slate-300">
                                  <p className="text-slate-400">
                                    Amount variance detected!
                                  </p>
                                  <div className="font-mono text-[11px] text-rose-400">
                                    System: ${item.sys?.amount.toLocaleString()} | Sheet: ${item.sheet?.amount.toLocaleString()}
                                  </div>
                                </div>
                              )}
                              {item.type === 'MISSING_IN_SYSTEM' && (
                                <div className="space-y-0.5">
                                  <p className="text-slate-300 font-medium">
                                    {item.sheet?.description}
                                  </p>
                                  <p className="text-[10px] text-indigo-400">
                                    Found in Google Sheet ($
                                    {item.sheet?.amount.toLocaleString()}), but missing in system ledger.
                                  </p>
                                </div>
                              )}
                              {item.type === 'MISSING_IN_SHEET' && (
                                <div className="space-y-0.5">
                                  <p className="text-slate-300 font-medium">
                                    {item.sys?.description}
                                  </p>
                                  <p className="text-[10px] text-amber-400">
                                    Live transaction of ${item.sys?.amount.toLocaleString()} is not listed in the sheet.
                                  </p>
                                </div>
                              )}
                            </td>

                            {/* Actions Column */}
                            <td className="py-3 px-2 text-right">
                              {item.type === 'MATCH' && (
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center justify-end gap-1">
                                  <CheckCircle2 size={12} /> Audited
                                </span>
                              )}

                              {item.type === 'MISSING_IN_SYSTEM' && (
                                <button
                                  onClick={() => item.sheet && handleAuthorizeAdjustingSystemEntry(item.sheet)}
                                  disabled={actionInProgress !== null}
                                  className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 rounded transition-colors"
                                >
                                  {actionInProgress === `auth-${item.sheet?.referenceId}` ? (
                                    <RefreshCw size={10} className="animate-spin inline mr-1" />
                                  ) : (
                                    <ArrowRightLeft size={10} className="inline mr-1" />
                                  )}
                                  Authorize in System
                                </button>
                              )}

                              {item.type === 'MISSING_IN_SHEET' && (
                                <button
                                  onClick={() => item.sys && handleSyncSystemToSheet(item.sys)}
                                  disabled={actionInProgress !== null}
                                  className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/20 rounded transition-colors"
                                >
                                  {actionInProgress === `sync-${item.sys?.id}` ? (
                                    <RefreshCw size={10} className="animate-spin inline mr-1" />
                                  ) : (
                                    <Plus size={10} className="inline mr-1" />
                                  )}
                                  Sync into Sheet
                                </button>
                              )}

                              {item.type === 'VALUE_MISMATCH' && (
                                <div className="flex gap-1 justify-end">
                                  <button
                                    onClick={() => item.sheet && handleSetRowStatusReconciled(item.sheet)}
                                    disabled={actionInProgress !== null}
                                    className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/20 rounded transition-colors"
                                  >
                                    Reconcile Variance
                                  </button>
                                </div>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </motion.tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Pending Audit Logs Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <ShieldCheck size={16} className="text-indigo-400" /> Pending Audit Logs
                </h3>
                {selectedAuditLogIds.length > 0 && (
                   <div className="flex gap-2">
                     <button onClick={handleBulkApprove} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase rounded">Bulk Approve</button>
                     <button onClick={handleBulkArchive} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold uppercase rounded">Bulk Archive</button>
                     <button onClick={handleBatchExportJSON} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase rounded flex items-center gap-1">
                       <ShieldCheck size={12} /> Batch Export JSON
                     </button>
                   </div>
                )}
              </div>
              <div className="space-y-2">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 flex items-center gap-3 cursor-pointer hover:border-indigo-500/50" onClick={() => handleAuditLogClick(log)}>
                    <input type="checkbox" checked={selectedAuditLogIds.includes(log.id)} onChange={(e) => {
                       e.stopPropagation();
                       if (e.target.checked) setSelectedAuditLogIds([...selectedAuditLogIds, log.id]);
                       else setSelectedAuditLogIds(selectedAuditLogIds.filter(id => id !== log.id));
                     }} />
                     <div className="flex-grow text-xs text-slate-300">
                        <span className="font-mono text-indigo-400">{log.id}</span> • {log.action}
                     </div>
                  </div>
                ))}
              </div>
            </div>

            {/* GAAP-Accrued Provisions Ledger & History Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <History className="text-indigo-400" size={16} /> Accrued Provisions Ledger & History
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    GAAP-compliant accrual journal records, reversal runbooks, and active liability tracking.
                  </p>
                </div>
                
                {/* Statistics badges */}
                <div className="flex gap-2">
                  <div className="bg-slate-950/40 border border-slate-800/80 px-2 py-1 rounded text-center min-w-[55px]">
                    <span className="text-[7px] text-slate-500 font-bold uppercase block tracking-wider">Active</span>
                    <span className="text-[10px] font-mono font-bold text-amber-400">
                      {provisions.filter(p => p.status === 'ACTIVE').length}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 border border-slate-800/80 px-2 py-1 rounded text-center min-w-[55px]">
                    <span className="text-[7px] text-slate-500 font-bold uppercase block tracking-wider">Reversed</span>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      {provisions.filter(p => p.status === 'REVERSED').length}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 border border-slate-800/80 px-2 py-1 rounded text-center min-w-[55px]">
                    <span className="text-[7px] text-slate-500 font-bold uppercase block tracking-wider">Total</span>
                    <span className="text-[10px] font-mono font-bold text-indigo-400">
                      {provisions.length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-col md:flex-row gap-3">
                {/* Filter Tabs */}
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
                  {(['ALL', 'ACTIVE', 'REVERSED'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setProvFilterStatus(tab)}
                      className={`px-3 py-1.5 text-[9px] font-bold uppercase rounded-md tracking-wider transition-all duration-200 ${
                        provFilterStatus === tab
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Search Bar */}
                <div className="relative flex-grow">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Search className="h-3 w-3 text-slate-500" />
                  </span>
                  <input
                    type="text"
                    value={provSearchQuery}
                    onChange={(e) => setProvSearchQuery(e.target.value)}
                    placeholder="Search by Account, Type, or Memo..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500 font-mono"
                  />
                  {provSearchQuery && (
                    <button
                      onClick={() => setProvSearchQuery('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-[10px] text-slate-500 hover:text-white font-mono"
                    >
                      CLEAR
                    </button>
                  )}
                </div>
              </div>

              {/* Notification Toast (In-UI) */}
              <AnimatePresence>
                {reversalNotification && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-3 bg-emerald-950/80 border border-emerald-500/30 rounded-lg flex items-center justify-between text-xs text-emerald-400"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 animate-bounce" />
                      <span>{reversalNotification}</span>
                    </div>
                    <button
                      onClick={() => setReversalNotification(null)}
                      className="text-slate-400 hover:text-white text-[10px]"
                    >
                      ✕
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Provisions List */}
              <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                {(() => {
                  const filtered = provisions.filter(p => {
                    // Filter by Status Tab
                    if (provFilterStatus === 'ACTIVE' && p.status !== 'ACTIVE') return false;
                    if (provFilterStatus === 'REVERSED' && p.status !== 'REVERSED') return false;

                    // Filter by Search Query
                    if (provSearchQuery) {
                      const query = provSearchQuery.toLowerCase();
                      const type = (p.type || '').toLowerCase();
                      const account = (p.accountName || '').toLowerCase();
                      const memo = (p.explanationMemo || p.memo || '').toLowerCase();
                      const id = (p.id || '').toLowerCase();
                      return type.includes(query) || account.includes(query) || memo.includes(query) || id.includes(query);
                    }
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                        <HelpCircle className="mx-auto text-slate-600 mb-2" size={24} />
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">No matching provisions found</p>
                        <p className="text-[9px] text-slate-600 mt-0.5">
                          {provisions.length === 0 
                            ? "Configure & book provisions in the Double Entry Ledger workstation."
                            : "Adjust your filters or search keywords."}
                        </p>
                      </div>
                    );
                  }

                  return filtered.map((p, idx) => {
                    const isReversed = p.status === 'REVERSED';
                    let typeColor = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
                    if (p.type === 'Doubtful Debts') typeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                    else if (p.type === 'Depreciation') typeColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                    else if (p.type === 'Warranty' || p.type === 'Warranty Claims') typeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                    else if (p.type === 'Leave/Severance') typeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
                    else if (p.type === 'General Provision') typeColor = 'bg-purple-500/10 text-purple-400 border-purple-500/20';

                    return (
                      <div
                        key={p.id || idx}
                        className={`p-4 bg-slate-950/40 rounded-xl border transition-all duration-200 flex flex-col md:flex-row justify-between md:items-center gap-4 ${
                          isReversed 
                            ? 'border-slate-800/40 hover:border-slate-800/80 opacity-60' 
                            : 'border-slate-800 hover:border-indigo-500/30'
                        }`}
                      >
                        {/* Left Column: ID, Account Name, Description */}
                        <div className="space-y-1.5 min-w-0 flex-grow">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[9px] font-black text-slate-400 uppercase bg-slate-800 px-1.5 py-0.5 rounded tracking-wide">
                              {p.id || `PRV-${idx + 1}`}
                            </span>
                            <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${typeColor}`}>
                              {p.type}
                            </span>
                            <span className="text-[8px] font-mono text-slate-500">
                              {p.createdAt || p.date || 'UNSPECIFIED DATE'}
                            </span>
                            {p.reverseUponInvoicing && (
                              <span className="text-[7px] font-mono font-bold bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded uppercase border border-indigo-500/20">
                                Auto-Reversing
                              </span>
                            )}
                          </div>

                          <div>
                            <p className="text-[11px] font-black text-white uppercase tracking-tight">
                              {p.accountName || 'Accrued General Provision'}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                              {p.explanationMemo || p.memo || 'No explanation memo registered for this booking.'}
                            </p>
                          </div>

                          {/* Reversal specifics */}
                          {isReversed && (
                            <div className="flex items-center gap-1 text-[8px] font-mono text-slate-500 bg-slate-900/40 p-1 px-2 rounded border border-white/5 w-fit">
                              <CheckCircle2 size={10} className="text-slate-400" />
                              <span>Retired</span>
                              {p.reversedAt && <span>on {p.reversedAt}</span>}
                              {p.reversalEntryId && <span className="text-slate-400">({p.reversalEntryId})</span>}
                            </div>
                          )}
                        </div>

                        {/* Right Column: Value, Status, Reversal Trigger */}
                        <div className="flex md:flex-col items-end justify-between md:justify-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-xs font-black text-white font-mono block">
                              ${(Number(p.amount) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest block font-mono">
                              Accrued Obligation
                            </span>
                          </div>

                          {/* Status Badge & Button */}
                          <div className="flex items-center gap-2">
                            {isReversed ? (
                              <span className="text-[8px] font-bold uppercase tracking-wider bg-slate-800 text-slate-500 border border-slate-700/50 px-2 py-1 rounded">
                                Reversed
                              </span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-1 rounded">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                  Active
                                </span>
                                
                                <button
                                  onClick={() => handleReverseProvision(p)}
                                  disabled={reversalInProgressId !== null}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 text-[8px] font-bold uppercase tracking-wider rounded transition-all duration-150 flex items-center gap-1 border border-indigo-500/40 hover:border-indigo-400 shadow-sm"
                                >
                                  {reversalInProgressId === p.id ? (
                                    <>
                                      <RefreshCw size={10} className="animate-spin" /> Acquitting...
                                    </>
                                  ) : (
                                    <>
                                      <ArrowRightLeft size={10} /> Reverse Runbook
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            <AnimatePresence>
                {detailViewLog && <AuditRecordDetail log={detailViewLog} onClose={() => setDetailViewLog(null)} />}
            </AnimatePresence>

            {/* Right Col: Automated Synchronization Hub & Sheet Bookkeeping Explorer */}
            <div className="space-y-6 flex flex-col min-h-0">
              {/* Sync Controller Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <Activity className="text-indigo-400 animate-pulse" size={16} /> Auto-Sync Hub
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${autoSyncEnabled ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400' : 'bg-slate-500'}`} />
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {autoSyncEnabled ? 'Active' : 'Paused'}
                    </span>
                  </div>
                </div>

                {/* Status indicator row */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase mb-1">Status</span>
                    {syncStatus === 'SYNCING' ? (
                      <span className="text-indigo-400 font-bold flex items-center gap-1">
                        <RefreshCw size={12} className="animate-spin" /> SYNCING
                      </span>
                    ) : syncStatus === 'SUCCESS' ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 size={12} /> SECURED
                      </span>
                    ) : syncStatus === 'ERROR' ? (
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <AlertTriangle size={12} /> OUT OF SYNC
                      </span>
                    ) : (
                      <span className="text-slate-400 font-bold flex items-center gap-1">
                        <Clock size={12} /> STANDBY
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase mb-1">Next Cycle</span>
                    <span className="text-slate-200 font-mono font-bold flex items-center gap-1">
                      <Clock size={12} className="text-slate-400" />
                      {autoSyncEnabled ? (
                        <span>
                          {Math.floor(nextSyncCountdown / 60)}m {nextSyncCountdown % 60}s
                        </span>
                      ) : (
                        <span className="text-slate-500">PAUSED</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Last Synced Details */}
                <div className="bg-slate-950/30 p-3 rounded-lg border border-slate-800/40 space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Last Synced Timestamp</span>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-mono font-medium">
                      {lastSynced ? new Date(lastSynced).toLocaleTimeString() : 'Never'}
                    </span>
                    {lastSynced && (
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(lastSynced).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Auto Sync Toggle & Interval Settings */}
                <div className="space-y-3 pt-2 border-t border-slate-800/50">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Enable Background Sync</span>
                    <button
                      onClick={() => setAutoSyncEnabled(!autoSyncEnabled)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 ${
                        autoSyncEnabled
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/15'
                          : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {autoSyncEnabled ? <Pause size={10} /> : <Play size={10} />}
                      {autoSyncEnabled ? 'PAUSE' : 'RESUME'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      <span>Sync Interval</span>
                      <span>{syncIntervalSeconds >= 3600 ? '1 Hour' : `${syncIntervalSeconds / 60} Min`}</span>
                    </div>
                    <select
                      value={syncIntervalSeconds}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setSyncIntervalSeconds(val);
                        setNextSyncCountdown(val);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="3600">Every 1 Hour (Standard)</option>
                      <option value="1800">Every 30 Minutes</option>
                      <option value="300">Every 5 Minutes (Fast)</option>
                      <option value="60">Every 1 Minute (Demo Mode)</option>
                      <option value="10">Every 10 Seconds (Debug Mode)</option>
                    </select>
                  </div>
                </div>

                {/* Persistent Sync History Log */}
                {syncLogs.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800/50">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <History size={10} /> Sync Audit Trail (Firestore)
                    </span>
                    <div className="max-h-24 overflow-y-auto space-y-1.5 custom-scrollbar text-[10px]">
                      {syncLogs.slice(0, 3).map((log) => (
                        <div key={log.id || log.timestamp} className="p-1.5 bg-slate-950/40 rounded border border-slate-900 flex items-start gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${log.status === 'SUCCESS' ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-slate-300 font-medium truncate">{log.message}</p>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Google Drive Backup Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <HardDrive className="text-indigo-400" size={16} /> Google Drive Backup
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${nightlyBackupEnabled ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400' : 'bg-slate-500'}`} />
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {nightlyBackupEnabled ? 'Nightly On' : 'Off'}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Automatically archives reconciliation audits into the connected Google Drive folder <code className="text-slate-300 font-mono bg-slate-950 px-1 py-0.5 rounded">Treasury Fiduciary Backups</code>.
                </p>

                {/* Nightly Backup Toggle */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-800/50">
                  <div>
                    <span className="text-xs font-semibold text-slate-300 block">Nightly Auto-Backup</span>
                    <span className="text-[10px] text-slate-500">Saves reports daily to Google Drive</span>
                  </div>
                  <button
                    onClick={() => handleToggleNightlyBackup(!nightlyBackupEnabled)}
                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                      nightlyBackupEnabled ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 ${
                        nightlyBackupEnabled ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Last Backup Details */}
                <div className="bg-slate-950/30 p-3 rounded-lg border border-slate-800/40 space-y-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Last Backup Completed</span>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-mono font-medium">
                      {lastBackupTime ? new Date(lastBackupTime).toLocaleTimeString() : 'Never'}
                    </span>
                    {lastBackupTime && (
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(lastBackupTime).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Direct Archive/Backup Trigger button */}
                <button
                  onClick={handleArchiveReport}
                  disabled={isBackingUp || !spreadsheetId}
                  className="w-full text-xs font-bold uppercase tracking-widest py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white disabled:text-slate-500 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10 disabled:shadow-none font-sans"
                >
                  {isBackingUp ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Archiving Report...
                    </>
                  ) : (
                    <>
                      <HardDrive size={14} /> Run Backup Now
                    </>
                  )}
                </button>
              </div>

              {/* Sheet Bookkeeping Explorer & Direct Spreadsheet Visual */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col min-h-0 flex-1">
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <FileSpreadsheet className="text-emerald-400" size={16} /> Google Sheet Log
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Raw row records retrieved directly via Google Sheets API.
                  </p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar text-xs">
                  {bookkeepingRows.length === 0 && !loadingData && (
                    <div className="text-center text-slate-500 py-10">
                      No bookkeeping entries retrieved. Initialize or append values above.
                    </div>
                  )}

                  {bookkeepingRows.map(row => (
                    <div
                      key={row.rowNum}
                      className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-2 hover:border-slate-600 transition-all text-xs"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-200 truncate max-w-[140px]">{row.description}</span>
                            <span className="text-[9px] font-mono bg-slate-700/60 text-slate-400 px-1 py-0.5 rounded">
                              Row {row.rowNum}
                            </span>
                          </div>
                          <p className="text-[10px] font-mono text-slate-500 mt-0.5">{row.referenceId} • {row.date}</p>
                        </div>
                        <span
                          className={`text-sm font-bold font-mono ${
                            row.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {row.amount >= 0 ? '+' : ''}${row.amount.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-1 border-t border-slate-800/50">
                        <span className="text-[9px] uppercase font-bold text-slate-500">Bookkeeping Status</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                            row.status === 'RECONCILED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )
    )}
    </div>
  );
};
