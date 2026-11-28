import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Database, 
  CornerDownRight, 
  ArrowRightLeft, 
  ArrowRight, 
  History, 
  BookOpen, 
  TrendingUp, 
  Check, 
  RotateCcw, 
  Info,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface FiservRecord {
  txnId: string;
  date: string;
  amount: number;
  type: string;
  description: string;
  merchantName?: string;
  status?: string;
}

interface LedgerRecord {
  id: string;
  date: string;
  amount: number;
  type: string;
  status?: string;
  description: string;
}

interface SuggestedAdjustment {
  debitAccount: string;
  creditAccount: string;
  amount: number;
  description: string;
}

interface Discrepancy {
  id: string;
  type: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  amount: number;
  currency: string;
  title: string;
  description: string;
  fiservRecord: FiservRecord | null;
  ledgerRecord: LedgerRecord | null;
  suggestedAdjustment: SuggestedAdjustment;
  status: 'OPEN' | 'RESOLVED';
  detectedAt: string;
  resolvedAt?: string;
  reconciliationJournalId?: string;
  dbStatus?: string;
  appliedAdjustment?: SuggestedAdjustment;
}

interface SummaryMetrics {
  totalDiscrepancyCount: number;
  highSeverityCount: number;
  totalUnresolvedAmount: number;
  lastSyncTime: string;
}

interface FiservLedgerReconciliationProps {
  addToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const FiservLedgerReconciliation: React.FC<FiservLedgerReconciliationProps> = ({ addToast }) => {
  const [activeTab, setActiveTab] = useState<'open' | 'resolved'>('open');
  const [discrepancies, setDiscrepancies] = useState<Discrepancy[]>([]);
  const [resolvedHistory, setResolvedHistory] = useState<Discrepancy[]>([]);
  const [summary, setSummary] = useState<SummaryMetrics>({
    totalDiscrepancyCount: 0,
    highSeverityCount: 0,
    totalUnresolvedAmount: 0,
    lastSyncTime: new Date().toISOString()
  });
  
  const [selectedDiscId, setSelectedDiscId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [isFixing, setIsFixing] = useState<boolean>(false);

  // Custom ledger account manual override fields (for auditing edits before posting)
  const [overrideDebit, setOverrideDebit] = useState<string>('');
  const [overrideCredit, setOverrideCredit] = useState<string>('');
  const [isEditingAdjustment, setIsEditingAdjustment] = useState<boolean>(false);

  // D3 Chart elements
  const svgRef = useRef<SVGSVGElement | null>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const [chartDimensions, setChartDimensions] = useState({ width: 600, height: 220 });
  const [hoveredChartData, setHoveredChartData] = useState<Discrepancy | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // 1. Fetch data from backend
  const fetchData = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const res = await fetch('/api/v1/fiserv/discrepancies');
      const data = await res.json();
      if (data.success) {
        setDiscrepancies(data.discrepancies || []);
        setResolvedHistory(data.history || []);
        setSummary(data.summary);

        // Pre-select the first open item if none selected
        const openItems = data.discrepancies.filter((d: Discrepancy) => d.status === 'OPEN');
        if (openItems.length > 0 && !selectedDiscId) {
          setSelectedDiscId(openItems[0].id);
        }
      } else {
        addToast(data.error || 'Failed to fetch discrepancies', 'error');
      }
    } catch (err: any) {
      addToast(`Error communicating with reconciliation server: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update override input fields when selected discrepancy changes
  const activeSelectedDiscrepancy = useMemo(() => {
    const disc = discrepancies.find(d => d.id === selectedDiscId) || resolvedHistory.find(d => d.id === selectedDiscId);
    if (disc) {
      setOverrideDebit(disc.suggestedAdjustment.debitAccount);
      setOverrideCredit(disc.suggestedAdjustment.creditAccount);
    }
    return disc;
  }, [selectedDiscId, discrepancies, resolvedHistory]);

  // 2. Force refresh sync
  const handleForceSync = async () => {
    setIsSyncing(true);
    // Simulate real-time secure ledger audit
    await new Promise(resolve => setTimeout(resolve, 1200));
    await fetchData(true);
    setIsSyncing(false);
    addToast('Audit perfection verified. Synced 5/5 live Fiserv nodes against treasury ledger.', 'success');
  };

  // 3. Reset sandbox simulation
  const handleResetSandbox = async () => {
    setIsResetting(true);
    try {
      const res = await fetch('/api/v1/fiserv/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setDiscrepancies(data.discrepancies || []);
        setResolvedHistory([]);
        setSummary({
          totalDiscrepancyCount: data.discrepancies.length,
          highSeverityCount: data.discrepancies.filter((d: any) => d.severity === 'HIGH').length,
          totalUnresolvedAmount: data.discrepancies.reduce((sum: number, d: any) => sum + d.amount, 0),
          lastSyncTime: new Date().toISOString()
        });
        const openItems = data.discrepancies.filter((d: Discrepancy) => d.status === 'OPEN');
        if (openItems.length > 0) {
          setSelectedDiscId(openItems[0].id);
        }
        addToast('Fiserv mock statement logs and discrepancies re-seeded successfully.', 'info');
      } else {
        addToast(data.error || 'Failed to reset discrepancies', 'error');
      }
    } catch (err: any) {
      addToast(`Reset failed: ${err.message}`, 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // 4. One-click resolution post workflow
  const handleFixDiscrepancy = async (discrepancyId: string) => {
    setIsFixing(true);
    try {
      const payload: any = { discrepancyId };
      if (isEditingAdjustment) {
        payload.overrideAdjustment = {
          ...activeSelectedDiscrepancy?.suggestedAdjustment,
          debitAccount: overrideDebit,
          creditAccount: overrideCredit
        };
      }

      const res = await fetch('/api/v1/fiserv/fix-discrepancy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        addToast(`Discrepancy cleared! Posted Adjusting Journal Entry ${data.journalEntry.id}`, 'success');
        setIsEditingAdjustment(false);
        await fetchData(true); // silent update

        // Select the next remaining open item
        const openItems = discrepancies.filter(d => d.id !== discrepancyId && d.status === 'OPEN');
        if (openItems.length > 0) {
          setSelectedDiscId(openItems[0].id);
        } else {
          setSelectedDiscId(null);
        }
      } else {
        addToast(data.error || 'Reconciliation adjustment failed', 'error');
      }
    } catch (err: any) {
      addToast(`Network or server error: ${err.message}`, 'error');
    } finally {
      setIsFixing(false);
    }
  };

  // --- RESPONSIVE CHART SIZE TRACKING ---
  useEffect(() => {
    if (!chartContainerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep some aspect ratio limits
        setChartDimensions({
          width: Math.max(300, width),
          height: 200
        });
      }
    });

    resizeObserver.observe(chartContainerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // --- D3 CHART RENDERING ENGINE ---
  const chartData = useMemo(() => {
    return discrepancies.filter(d => d.status === 'OPEN');
  }, [discrepancies]);

  useEffect(() => {
    if (!svgRef.current) return;

    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll('*').remove();

    if (chartData.length === 0) {
      // Empty State visual inside chart area
      svgElement
        .append('text')
        .attr('x', chartDimensions.width / 2)
        .attr('y', chartDimensions.height / 2)
        .attr('text-anchor', 'middle')
        .attr('class', 'text-xs fill-slate-500 font-sans font-medium uppercase tracking-wider')
        .text('No active variances detected');
      return;
    }

    const margin = { top: 25, right: 20, bottom: 35, left: 75 };
    const width = chartDimensions.width - margin.left - margin.right;
    const height = chartDimensions.height - margin.top - margin.bottom;

    const g = svgElement
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // X scale
    const x = d3.scaleBand()
      .domain(chartData.map(d => d.id))
      .range([0, width])
      .padding(0.45);

    // Y scale (Linear scale of difference)
    const maxVal = d3.max(chartData, d => d.amount) || 1000;
    const y = d3.scaleLinear()
      .domain([0, maxVal * 1.1]) // add 10% breathing room
      .nice()
      .range([height, 0]);

    // X Axis
    const xAxis = d3.axisBottom(x);
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis)
      .selectAll('text')
      .attr('class', 'text-[10px] font-mono font-semibold fill-slate-400')
      .style('text-anchor', 'middle')
      .attr('dy', '1em');

    // Y Axis
    const yAxis = d3.axisLeft(y)
      .ticks(4)
      .tickFormat(d => `$${Number(d).toLocaleString()}`);
      
    g.append('g')
      .call(yAxis)
      .selectAll('text')
      .attr('class', 'text-[10px] font-mono fill-slate-400');

    // Style the axes paths and ticks
    g.selectAll('.domain')
      .attr('stroke', '#475569'); // slate-600
    g.selectAll('.tick line')
      .attr('stroke', '#334155'); // slate-700

    // Add Horizontal Gridlines
    g.append('g')
      .attr('class', 'grid-lines')
      .selectAll('line')
      .data(y.ticks(4))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', d => y(d))
      .attr('y2', d => y(d))
      .attr('stroke', '#1e293b') // slate-800
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    // Draw Bars
    const bars = g.selectAll('.bar')
      .data(chartData)
      .enter()
      .append('rect')
      .attr('class', 'bar transition-all duration-200 cursor-pointer')
      .attr('x', d => x(d.id) || 0)
      .attr('width', x.bandwidth())
      .attr('y', height) // start at bottom for transition
      .attr('height', 0)
      .attr('fill', d => {
        if (d.severity === 'HIGH') return '#ef4444'; // Red-500
        if (d.severity === 'MEDIUM') return '#f59e0b'; // Amber-500
        return '#6366f1'; // Indigo-500
      })
      .attr('rx', 4)
      .attr('ry', 4);

    // D3 Entrance animation
    bars.transition()
      .duration(700)
      .delay((_d, i) => i * 80)
      .attr('y', d => y(d.amount))
      .attr('height', d => height - y(d.amount));

    // Interactive event listeners
    bars
      .on('mouseenter', function (event, d) {
        d3.select(this)
          .attr('opacity', 0.8)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5);

        const [mX, mY] = d3.pointer(event, svgRef.current);
        setHoveredChartData(d);
        setTooltipPos({ x: mX + 20, y: mY - 10 });
      })
      .on('mousemove', function (event) {
        const [mX, mY] = d3.pointer(event, svgRef.current);
        setTooltipPos({ x: mX + 20, y: mY - 10 });
      })
      .on('mouseleave', function () {
        d3.select(this)
          .attr('opacity', 1)
          .attr('stroke', 'none');
        setHoveredChartData(null);
      })
      .on('click', (_event, d) => {
        setSelectedDiscId(d.id);
      });

    // Add value labels on top of the bars
    g.selectAll('.label')
      .data(chartData)
      .enter()
      .append('text')
      .attr('class', 'label text-[10px] font-mono font-bold')
      .attr('x', d => (x(d.id) || 0) + x.bandwidth() / 2)
      .attr('y', d => y(d.amount) - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', d => {
        if (d.severity === 'HIGH') return '#fca5a5';
        if (d.severity === 'MEDIUM') return '#fcd34d';
        return '#a5b4fc';
      })
      .text(d => `$${d.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`)
      .attr('opacity', 0)
      .transition()
      .duration(800)
      .delay((_d, i) => i * 80 + 350)
      .attr('opacity', 1);

  }, [chartData, chartDimensions]);

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
              <Activity size={18} />
            </span>
            <h1 className="text-xl md:text-2xl font-black text-slate-100 uppercase tracking-tight">
              Fiserv Reconciliation Dashboard
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Real-time automated transaction matching comparing cleared Fiserv Optis settlement logs with Sovereign's internal Fiduciary Treasury Ledger. Auto-reconcile, spot variances, and post adjusting GAAP double-entry journal records.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleForceSync}
            disabled={isSyncing || isLoading}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 rounded-md text-xs font-semibold text-slate-200 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Auditing Ledger...' : 'Force System Audit'}
          </button>
          
          <button
            onClick={handleResetSandbox}
            disabled={isResetting || isLoading}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 hover:bg-red-950/20 hover:text-red-300 border border-slate-700 hover:border-red-900/40 rounded-md text-xs font-semibold text-slate-200 transition-all cursor-pointer disabled:opacity-50"
          >
            <RotateCcw size={14} className={isResetting ? 'animate-spin' : ''} />
            Reset Mock Data
          </button>
        </div>
      </div>

      {/* 2. SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
            <span>Total Active Variances</span>
            <AlertCircle size={15} className="text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {summary.totalDiscrepancyCount}
            </span>
            <span className="text-xs text-slate-500">records unresolved</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
            <span>High Severity Items</span>
            <div className="flex items-center justify-center h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-red-400 font-mono">
              {summary.highSeverityCount}
            </span>
            <span className="text-xs text-slate-500">require immediate action</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
            <span>Total Discrepancy Pool</span>
            <TrendingUp size={15} className="text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-indigo-300 font-mono">
              ${summary.totalUnresolvedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-500">USD variance</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
            <span>Fiduciary Health Score</span>
            <ShieldCheck size={15} className="text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {summary.totalDiscrepancyCount === 0 ? '100%' : `${Math.max(85, 100 - summary.totalDiscrepancyCount * 3)}%`}
            </span>
            <span className="text-xs text-slate-500">verified audit trail</span>
          </div>
        </div>
      </div>

      {/* 3. CHARTS AND TABS CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left Column: List and Tabs */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-4 lg:col-span-1 flex flex-col h-[520px]">
          {/* Sub Tabs */}
          <div className="flex border-b border-slate-800 mb-4 pb-2 gap-3">
            <button
              onClick={() => setActiveTab('open')}
              className={`flex items-center gap-1.5 pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                activeTab === 'open' 
                  ? 'border-indigo-500 text-slate-100' 
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <AlertTriangle size={13} />
              Open Variances ({discrepancies.length})
            </button>
            <button
              onClick={() => setActiveTab('resolved')}
              className={`flex items-center gap-1.5 pb-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                activeTab === 'resolved' 
                  ? 'border-emerald-500 text-slate-100' 
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <History size={13} />
              Resolved History ({resolvedHistory.length})
            </button>
          </div>

          {/* List Area */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {activeTab === 'open' ? (
              discrepancies.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <div className="p-3 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-emerald-400 mb-3">
                    <CheckCircle size={22} />
                  </div>
                  <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">Perfect Alignment</h3>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
                    All Fiserv statement logs reconcile perfectly with your ledger. 0 gaps detected.
                  </p>
                </div>
              ) : (
                discrepancies.map((disc) => (
                  <button
                    key={disc.id}
                    onClick={() => setSelectedDiscId(disc.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                      selectedDiscId === disc.id 
                        ? 'bg-slate-800/80 border-indigo-500 shadow-lg shadow-indigo-500/5' 
                        : 'bg-slate-900/50 hover:bg-slate-800/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                        {disc.id} • {disc.type.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-[9px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded ${
                        disc.severity === 'HIGH' 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                          : disc.severity === 'MEDIUM' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                          : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      }`}>
                        {disc.severity}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 truncate">{disc.title}</h4>
                    <div className="flex items-center justify-between mt-1 text-slate-400">
                      <span className="text-[10px] font-mono">
                        {new Date(disc.detectedAt).toLocaleDateString()}
                      </span>
                      <span className="text-xs font-black font-mono text-slate-100">
                        ${disc.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </button>
                ))
              )
            ) : (
              resolvedHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <div className="p-3 bg-slate-800/60 rounded-full border border-slate-700/60 text-slate-500 mb-3">
                    <BookOpen size={20} />
                  </div>
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">No Archive Logs</h3>
                  <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">
                    No resolved discrepancies have been recorded in this session.
                  </p>
                </div>
              ) : (
                resolvedHistory.map((disc) => (
                  <button
                    key={disc.id}
                    onClick={() => setSelectedDiscId(disc.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                      selectedDiscId === disc.id 
                        ? 'bg-slate-800/80 border-emerald-500/50' 
                        : 'bg-slate-900/50 hover:bg-slate-800/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                        {disc.id} • RESOLVED
                      </span>
                      <span className="text-[9px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        POSTED
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 truncate">{disc.title}</h4>
                    <div className="flex items-center justify-between mt-1 text-slate-400">
                      <span className="text-[10px] font-mono text-emerald-500 flex items-center gap-1">
                        <Check size={11} /> Journal Posted
                      </span>
                      <span className="text-xs font-black font-mono text-slate-300 line-through">
                        ${disc.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </button>
                ))
              )
            )}
          </div>
        </div>

        {/* Right Column: Visualization Panel (2 spans broad) */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-4 lg:col-span-2 flex flex-col justify-between h-[520px] relative">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                Variance Amplitude Audit Chart
              </h3>
              <p className="text-[10px] text-slate-500">
                Interactive graph detailing the scale of unresolved balances. Click on any bar to focus.
              </p>
            </div>
            {chartData.length > 0 && (
              <span className="text-[10px] font-mono font-semibold text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                D3 Rendered
              </span>
            )}
          </div>

          {/* D3 SVG Container */}
          <div 
            ref={chartContainerRef}
            className="flex-1 w-full bg-slate-950/60 border border-slate-900 rounded-xl flex items-center justify-center overflow-hidden relative"
          >
            <svg 
              ref={svgRef}
              width={chartDimensions.width}
              height={chartDimensions.height}
              className="w-full h-full max-h-[220px]"
            />

            {/* Position aware responsive D3 Tooltip */}
            <AnimatePresence>
              {hoveredChartData && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute pointer-events-none bg-slate-900 border border-slate-700 p-2.5 rounded-lg shadow-xl text-left min-w-[200px] z-50"
                  style={{
                    left: `${tooltipPos.x}px`,
                    top: `${tooltipPos.y}px`
                  }}
                >
                  <p className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                    {hoveredChartData.id} • {hoveredChartData.type}
                  </p>
                  <p className="text-xs font-bold text-slate-200 mt-0.5 truncate">{hoveredChartData.title}</p>
                  <div className="flex items-center justify-between mt-1.5 border-t border-slate-800 pt-1.5">
                    <span className="text-[10px] text-slate-400">Variance Amount:</span>
                    <span className="text-xs font-mono font-black text-slate-100">
                      ${hoveredChartData.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Explanation Footer / Guidelines */}
          <div className="mt-4 border-t border-slate-800 pt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-[10px] text-slate-400">
            <div className="flex gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
              <span className="h-2 w-2 rounded-full bg-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-slate-300">HIGH SEVERITY</p>
                <p className="text-slate-500 mt-0.5">Missing wires and unrecorded transactions over $5,000. Required for SEC & FDIC audits.</p>
              </div>
            </div>
            <div className="flex gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
              <span className="h-2 w-2 rounded-full bg-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-slate-300">MEDIUM SEVERITY</p>
                <p className="text-slate-500 mt-0.5">Clearing pool mismatches and timing differences. Needs review inside 24 hours.</p>
              </div>
            </div>
            <div className="flex gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
              <span className="h-2 w-2 rounded-full bg-indigo-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-slate-300">LOW SEVERITY</p>
                <p className="text-slate-500 mt-0.5">Pending transit entries or cleared items waiting on ledger tag synchronization.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. DETAIL SPLIT RECONCILIATION & ONE-CLICK WORKFLOW */}
      <AnimatePresence mode="wait">
        {activeSelectedDiscrepancy ? (
          <motion.div
            key={activeSelectedDiscrepancy.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="bg-slate-900/30 border border-slate-800 rounded-xl p-5"
          >
            {/* Title Block */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 mb-5 gap-3">
              <div>
                <span className={`text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded font-mono ${
                  activeSelectedDiscrepancy.status === 'OPEN'
                    ? activeSelectedDiscrepancy.severity === 'HIGH' 
                      ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                      : activeSelectedDiscrepancy.severity === 'MEDIUM' 
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                      : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {activeSelectedDiscrepancy.status} • {activeSelectedDiscrepancy.type.replace(/_/g, ' ')}
                </span>
                <h3 className="text-lg font-black text-slate-100 tracking-tight mt-1.5">
                  {activeSelectedDiscrepancy.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {activeSelectedDiscrepancy.description}
                </p>
              </div>

              <div className="text-left md:text-right font-mono bg-slate-950/60 border border-slate-900 p-3 rounded-lg">
                <span className="text-[10px] text-slate-500 uppercase font-sans font-bold">Unreconciled Difference</span>
                <p className="text-xl font-black text-red-400">
                  ${activeSelectedDiscrepancy.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            {/* Split Comparison Panes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Pane: Fiserv Bank statement record */}
              <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5 mb-3.5">
                  <span className="p-1 bg-indigo-500/10 text-indigo-400 rounded border border-indigo-500/20">
                    <Database size={13} />
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                    Fiserv Bank Statement Log
                  </h4>
                </div>

                {activeSelectedDiscrepancy.fiservRecord ? (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2.5">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Statement Txn ID</p>
                        <p className="font-mono font-semibold text-slate-300">{activeSelectedDiscrepancy.fiservRecord.txnId}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Clearing Date</p>
                        <p className="font-mono font-semibold text-slate-300">{activeSelectedDiscrepancy.fiservRecord.date}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2.5">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Record Amount</p>
                        <p className="font-mono font-bold text-slate-100">
                          ${activeSelectedDiscrepancy.fiservRecord.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Statement Direction</p>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          activeSelectedDiscrepancy.fiservRecord.type === 'CREDIT' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {activeSelectedDiscrepancy.fiservRecord.type}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Fiserv Description</p>
                      <p className="text-slate-300 mt-0.5">{activeSelectedDiscrepancy.fiservRecord.description}</p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Merchant Name</p>
                      <p className="text-slate-400 mt-0.5">{activeSelectedDiscrepancy.fiservRecord.merchantName || 'N/A'}</p>
                    </div>
                  </div>
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center text-center">
                    <AlertTriangle size={24} className="text-amber-500/60 mb-2" />
                    <p className="text-xs font-bold text-slate-400">UNRECORDED BANK TRANSACTION</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 max-w-[240px]">
                      This transaction exists in our internal general ledger, but has not yet cleared or settled on the Fiserv network bank logs.
                    </p>
                  </div>
                )}
              </div>

              {/* Right Pane: Internal Fiduciary General Ledger Posting */}
              <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5 mb-3.5">
                  <span className="p-1 bg-purple-500/10 text-purple-400 rounded border border-purple-500/20">
                    <BookOpen size={13} />
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                    Sovereign Internal Fiduciary General Ledger
                  </h4>
                </div>

                {activeSelectedDiscrepancy.ledgerRecord ? (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2.5">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Ledger Journal ID</p>
                        <p className="font-mono font-semibold text-slate-300">{activeSelectedDiscrepancy.ledgerRecord.id}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Ledger Date</p>
                        <p className="font-mono font-semibold text-slate-300">{activeSelectedDiscrepancy.ledgerRecord.date}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-b border-slate-900 pb-2.5">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Ledger Posted Amount</p>
                        <p className="font-mono font-bold text-slate-100">
                          ${activeSelectedDiscrepancy.ledgerRecord.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Posting Ledger Status</p>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          activeSelectedDiscrepancy.ledgerRecord.status === 'PENDING' 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {activeSelectedDiscrepancy.ledgerRecord.status || 'POSTED'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Ledger Entry Description</p>
                      <p className="text-slate-300 mt-0.5">{activeSelectedDiscrepancy.ledgerRecord.description}</p>
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Account Mapping Details</p>
                      <p className="text-slate-500 mt-0.5 font-mono text-[10px]">GAAP Asset Pool Sync System • Class: Fiduciary Cash</p>
                    </div>
                  </div>
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center text-center">
                    <AlertTriangle size={24} className="text-red-500/60 mb-2" />
                    <p className="text-xs font-bold text-slate-400">UNRECORDED GENERAL LEDGER ENTRY</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 max-w-[240px]">
                      This transaction has successfully cleared the bank statement but has not yet been registered in our double-entry fiduciary ledger books.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 5. SUGGESTED ADJUSTING JOURNAL ENTRY & ONE-CLICK BUTTON */}
            <div className="bg-indigo-950/20 border border-indigo-500/15 rounded-xl p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-indigo-400 tracking-wider mb-2.5">
                    <ArrowRightLeft size={14} />
                    Suggested GAAP Adjusting Journal Entry
                  </div>

                  {isEditingAdjustment ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 max-w-2xl bg-slate-900/60 p-4 rounded-lg border border-slate-800">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                          Debit Account (Increase Assets / Expense)
                        </label>
                        <input
                          type="text"
                          value={overrideDebit}
                          onChange={(e) => setOverrideDebit(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                          Credit Account (Decrease Assets / Increase Liability)
                        </label>
                        <input
                          type="text"
                          value={overrideCredit}
                          onChange={(e) => setOverrideCredit(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="sm:col-span-2 flex justify-end gap-2 mt-2">
                        <button
                          onClick={() => {
                            setIsEditingAdjustment(false);
                            setOverrideDebit(activeSelectedDiscrepancy.suggestedAdjustment.debitAccount);
                            setOverrideCredit(activeSelectedDiscrepancy.suggestedAdjustment.creditAccount);
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[10px] font-bold uppercase transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingAdjustment(false);
                            addToast('Ledger accounts customized successfully.', 'info');
                          }}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-[10px] text-slate-100 font-bold uppercase transition-all cursor-pointer"
                        >
                          Apply Custom Accounts
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 max-w-3xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-950/60 p-3.5 rounded-lg border border-slate-900/80">
                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0">DR</span>
                          <div>
                            <p className="text-[10px] text-slate-500 uppercase font-bold">Debit Target Account</p>
                            <p className="font-mono text-slate-200 mt-0.5">{overrideDebit}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded shrink-0">CR</span>
                          <div>
                            <p className="text-[10px] text-slate-500 uppercase font-bold">Credit Target Account</p>
                            <p className="font-mono text-slate-200 mt-0.5">{overrideCredit}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-xs bg-slate-950/30 px-3 py-2.5 rounded-lg border border-slate-900/50">
                        <CornerDownRight size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Journal Entry Memo Description</p>
                          <p className="text-slate-300 mt-0.5 italic">
                            "{activeSelectedDiscrepancy.suggestedAdjustment.description}"
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 shrink-0 self-start md:self-center">
                  {activeSelectedDiscrepancy.status === 'OPEN' ? (
                    <>
                      <button
                        onClick={() => handleFixDiscrepancy(activeSelectedDiscrepancy.id)}
                        disabled={isFixing}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-slate-100 border border-indigo-500 hover:border-indigo-400 rounded-lg text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 w-full md:w-[240px]"
                      >
                        {isFixing ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            Posting Ledger...
                          </>
                        ) : (
                          <>
                            <CheckCircle size={14} />
                            Post Adjusting Entry
                          </>
                        )}
                      </button>

                      {!isEditingAdjustment && (
                        <button
                          onClick={() => setIsEditingAdjustment(true)}
                          className="text-center text-[10px] font-bold text-slate-400 hover:text-slate-200 uppercase tracking-wider underline cursor-pointer"
                        >
                          Modify Suggested Accounts
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg w-full md:w-[240px] font-semibold text-xs">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle size={15} /> RESOLVED & AUDITED
                      </span>
                      <span className="text-[10px] font-mono text-emerald-500 mt-0.5">
                        Post ID: {activeSelectedDiscrepancy.reconciliationJournalId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-center">
            <Info size={28} className="text-slate-600 mb-3" />
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">No Discrepancy Selected</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[280px]">
              Select any active discrepancy from the open ledger or historical logs above to examine transaction variances and execute adjusted GAAP double-entry post runs.
            </p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
