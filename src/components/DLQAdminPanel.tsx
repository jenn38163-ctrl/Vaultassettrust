import React, { useState, useEffect } from 'react';
import { AlertOctagon, RotateCcw, RefreshCw, ChevronDown, ChevronRight, CheckCircle2, AlertTriangle, Layers, Clock, ArrowRight, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface DLQItem {
  id: string;
  jobId?: string;
  eventId: string;
  eventType: string;
  payload: any;
  targetUrl: string;
  failedReason: string;
  failedAt: string;
  totalAttempts: number;
  source: 'queue' | 'database';
}

export const DLQAdminPanel: React.FC<{ onRequeueSuccess?: () => void }> = ({ onRequeueSuccess }) => {
  const [items, setItems] = useState<DLQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requeuingId, setRequeuingId] = useState<string | null>(null);
  const [requeuingAll, setRequeuingAll] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchDLQ = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/v1/zendit/dlq');
      const data = await res.json();
      if (res.ok && data.success) {
        setItems(data.items || []);
      } else {
        console.warn('Failed to fetch DLQ events:', data.error);
      }
    } catch (err: any) {
      console.error('Error fetching DLQ:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDLQ();
    const interval = setInterval(fetchDLQ, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRequeueSingle = async (item: DLQItem) => {
    setRequeuingId(item.id);
    setNotification(null);
    try {
      const res = await fetch('/api/v1/zendit/dlq/requeue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: item.eventId,
          jobId: item.jobId,
          payload: item.payload,
          eventType: item.eventType
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setNotification({
          type: 'success',
          message: `Event ${item.eventId} successfully requeued.`
        });
        setItems(prev => prev.filter(i => i.id !== item.id));
        if (onRequeueSuccess) onRequeueSuccess();
      } else {
        setNotification({
          type: 'error',
          message: data.error || 'Failed to requeue event.'
        });
      }
    } catch (err: any) {
      setNotification({
        type: 'error',
        message: err.message || 'Error executing requeue request.'
      });
    } finally {
      setRequeuingId(null);
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleRequeueAll = async () => {
    if (!window.confirm(`Are you sure you want to requeue all ${items.length} Dead Letter Queue events?`)) {
      return;
    }

    setRequeuingAll(true);
    setNotification(null);
    try {
      const res = await fetch('/api/v1/zendit/dlq/requeue-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setNotification({
          type: 'success',
          message: `Successfully requeued ${data.requeuedCount || items.length} events.`
        });
        setItems([]);
        if (onRequeueSuccess) onRequeueSuccess();
      } else {
        setNotification({
          type: 'error',
          message: data.error || 'Failed to requeue all DLQ events.'
        });
      }
    } catch (err: any) {
      setNotification({
        type: 'error',
        message: err.message || 'Error executing bulk requeue.'
      });
    } finally {
      setRequeuingAll(false);
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const filteredItems = items.filter(item => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.eventId?.toLowerCase().includes(term) ||
      item.eventType?.toLowerCase().includes(term) ||
      item.failedReason?.toLowerCase().includes(term) ||
      JSON.stringify(item.payload || {}).toLowerCase().includes(term)
    );
  });

  return (
    <div id="dlq-admin-panel" className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden flex flex-col my-6">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dead Letter Queue (DLQ) Manager</h3>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 border border-red-200 dark:border-red-800">
                  {items.length} Failed
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Inspect and manually requeue failed Zendit webhook forwarding events with exponential backoff exhausted.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchDLQ}
              disabled={refreshing}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? 'animate-spin text-blue-500' : ''}`} />
              Refresh
            </button>

            {items.length > 0 && (
              <button
                onClick={handleRequeueAll}
                disabled={requeuingAll}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-all disabled:opacity-50"
              >
                <RotateCcw className={`h-3.5 w-3.5 mr-1.5 ${requeuingAll ? 'animate-spin' : ''}`} />
                {requeuingAll ? 'Requeuing All...' : 'Requeue All Events'}
              </button>
            )}
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-4 flex items-center justify-between gap-4 pt-4 border-t border-gray-200/60 dark:border-gray-800">
          <input
            type="text"
            placeholder="Search by Event ID, Type, or Failure Reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg px-3 py-2 w-full max-w-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
            Source: BullMQ & Firestore Audit
          </span>
        </div>
      </div>

      {/* Notification banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`px-6 py-3 border-b text-xs flex items-center gap-2 font-medium ${
              notification.type === 'success'
                ? 'bg-green-50 text-green-800 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800'
                : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main List Body */}
      <div className="p-6 max-h-[500px] overflow-y-auto">
        {loading && items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 text-blue-500 animate-spin mb-2" />
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Loading Dead Letter Queue...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
            <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">DLQ Clean & Operational</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mt-1">
              {searchTerm ? 'No DLQ events match your search term.' : 'There are currently no dead letter events awaiting requeue in the queue or database.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => {
                const isExpanded = expandedId === item.id;
                const isRequeuingThis = requeuingId === item.id;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                    className="border border-red-200/80 dark:border-red-900/50 rounded-lg bg-red-50/20 dark:bg-red-950/10 hover:bg-red-50/40 dark:hover:bg-red-950/20 transition-all overflow-hidden"
                  >
                    {/* Item Main Row */}
                    <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3 cursor-pointer flex-1" onClick={() => setExpandedId(isExpanded ? null : item.id)}>
                        <button className="mt-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                              {item.eventType}
                            </span>
                            <span className="text-xs font-mono text-gray-600 dark:text-gray-300 font-medium">
                              ID: {item.eventId}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-semibold border border-gray-200 dark:border-gray-700">
                              {item.source}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-gray-400" />
                              Failed: {new Date(item.failedAt).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1 font-mono text-red-600 dark:text-red-400 font-semibold">
                              <ShieldAlert className="h-3 w-3" />
                              {item.totalAttempts} Attempts Failed
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action Button */}
                      <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                        <button
                          onClick={() => handleRequeueSingle(item)}
                          disabled={isRequeuingThis || requeuingAll}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-md shadow-sm transition-all disabled:opacity-50"
                        >
                          <RotateCcw className={`h-3.5 w-3.5 mr-1.5 ${isRequeuingThis ? 'animate-spin' : ''}`} />
                          {isRequeuingThis ? 'Requeuing...' : 'Requeue Event'}
                        </button>
                      </div>
                    </div>

                    {/* Expandable JSON & Reason */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-red-200/60 dark:border-red-900/40 bg-white/50 dark:bg-gray-900/80 p-4 space-y-3"
                        >
                          <div className="text-xs bg-red-100/60 dark:bg-red-950/40 text-red-800 dark:text-red-300 p-2.5 rounded-md border border-red-200 dark:border-red-800 font-mono">
                            <span className="font-bold">Failure Reason:</span> {item.failedReason}
                          </div>

                          <div className="text-xs text-gray-600 dark:text-gray-400 font-mono flex items-center gap-1">
                            <span>Target URL:</span>
                            <span className="text-blue-600 dark:text-blue-400 underline truncate">{item.targetUrl}</span>
                          </div>

                          <div className="bg-gray-950 rounded-lg p-3 overflow-x-auto border border-gray-800">
                            <div className="text-[10px] uppercase font-bold text-gray-400 mb-1 tracking-wider">Payload Data</div>
                            <pre className="text-xs text-gray-200 font-mono leading-relaxed">
                              {JSON.stringify(item.payload, null, 2)}
                            </pre>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default DLQAdminPanel;
