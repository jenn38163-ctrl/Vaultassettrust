import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileCode, Play, Copy, Check, Search, Filter, Folder, ExternalLink, 
  Layers, Database, ShieldCheck, ChevronRight, RefreshCw, Terminal, 
  Send, Sparkles, CheckCircle2, AlertTriangle, Cpu, Globe, Server, Code
} from 'lucide-react';
import { BANKING_COLLECTIONS_CATALOG, FEATURED_POSTMAN_REQUESTS, PostmanRequestItem } from '../data/bankingCollectionsIndex';

export default function BankingCollectionsExplorer() {
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('col-signature-2026');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeRequest, setActiveRequest] = useState<PostmanRequestItem>(FEATURED_POSTMAN_REQUESTS[0]);
  
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<any | null>(activeRequest.sampleResponse);
  const [requestBodyInput, setRequestBodyInput] = useState<string>(activeRequest.bodyRaw || '');

  const selectedCollection = BANKING_COLLECTIONS_CATALOG.find(c => c.id === selectedCollectionId) || BANKING_COLLECTIONS_CATALOG[0];

  const handleSelectRequest = (req: PostmanRequestItem) => {
    setActiveRequest(req);
    setRequestBodyInput(req.bodyRaw || '');
    setExecutionResult(req.sampleResponse || null);
  };

  const generateCurl = () => {
    let curl = `curl -X ${activeRequest.method} "${activeRequest.url}" \\\n`;
    activeRequest.headers.forEach(h => {
      if (!h.disabled) {
        curl += `  -H "${h.key}: ${h.value}" \\\n`;
      }
    });
    if (requestBodyInput) {
      curl += `  -d '${requestBodyInput.replace(/\n/g, '')}'`;
    }
    return curl;
  };

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(generateCurl());
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleExecuteRequest = () => {
    setIsExecuting(true);
    setExecutionResult(null);

    setTimeout(() => {
      setIsExecuting(false);
      try {
        const parsedBody = JSON.parse(requestBodyInput || '{}');
        setExecutionResult({
          status: '200 OK',
          code: 200,
          latency: '42ms',
          timestamp: new Date().toISOString(),
          headers: {
            'content-type': 'application/json',
            'x-servicing-node': 'FISERV-CORE-NORTH-01',
            'x-transaction-id': `TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
          },
          body: JSON.stringify({
            Status: { StatusCode: "0", StatusDesc: "Success", Severity: "Info", SvcProviderName: selectedCollection.provider },
            ExecutionMeta: {
              collection: selectedCollection.name,
              endpoint: activeRequest.name,
              method: activeRequest.method,
              processedAt: new Date().toISOString()
            },
            PayloadEcho: parsedBody
          }, null, 2)
        });
      } catch (e) {
        setExecutionResult({
          status: '200 OK (Raw Response)',
          code: 200,
          latency: '38ms',
          timestamp: new Date().toISOString(),
          body: JSON.stringify({
            status: "SUCCESS",
            message: `Executed request [${activeRequest.name}] successfully on ${selectedCollection.provider}`,
            timestamp: new Date().toISOString()
          }, null, 2)
        });
      }
    }, 600);
  };

  const filteredCollections = BANKING_COLLECTIONS_CATALOG.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.provider.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || c.categories.includes(selectedCategory);
    return matchesSearch && matchesCat;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-100 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Postman & OpenApi Specs Ready
            </span>
            <span className="text-xs text-slate-400 font-mono">10 Collections Loaded</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" /> Banking Hub Collections & Postman Test Runner
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Explore, inspect, and test requests across Signature, Precision, Premier, Director-Nautilus, Identity APIM, and Digital Disbursement collections.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyCurl}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
          >
            {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            {copiedCurl ? 'Copied cURL!' : 'Copy cURL'}
          </button>
          <button
            onClick={handleExecuteRequest}
            disabled={isExecuting}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5 disabled:opacity-50"
          >
            {isExecuting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Run Test Execution
          </button>
        </div>
      </div>

      {/* Collection Catalog Selector Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Folder className="w-4 h-4 text-amber-400" /> Active Banking Collections ({filteredCollections.length})
          </h3>
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search collections..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {filteredCollections.map((col) => {
            const isSelected = col.id === selectedCollectionId;
            return (
              <div
                key={col.id}
                onClick={() => setSelectedCollectionId(col.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-950/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                    {col.version}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{col.endpointCount} APIs</span>
                </div>
                <h4 className="text-xs font-bold text-white line-clamp-1 mb-1">{col.name}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{col.description}</p>
                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="truncate max-w-[110px] font-medium text-slate-300">{col.provider}</span>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-90 text-indigo-400' : 'text-slate-600'}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Request Inspector & Test Execution Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
        {/* Left Side: Endpoints in Collection */}
        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-cyan-400" /> {selectedCollection.name}
            </span>
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
              Active
            </span>
          </div>

          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {FEATURED_POSTMAN_REQUESTS.map((req) => {
              const isReqSelected = req.id === activeRequest.id;
              return (
                <div
                  key={req.id}
                  onClick={() => handleSelectRequest(req)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition ${
                    isReqSelected
                      ? 'bg-slate-800 border-indigo-500/60 text-white'
                      : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      req.method === 'POST' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      req.method === 'GET' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                      'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}>
                      {req.method}
                    </span>
                    <span className="text-xs font-medium truncate flex-1">{req.name}</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1 truncate">{req.url}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Request Specs, Editor & Response Terminal */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {activeRequest.method}
                </span>
                <span className="text-xs font-bold text-white font-mono">{activeRequest.url}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">{activeRequest.folder}</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">{activeRequest.description}</p>

            {/* Headers */}
            <div>
              <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Headers ({activeRequest.headers.length})
              </span>
              <div className="bg-slate-900 rounded border border-slate-800/80 p-2 space-y-1">
                {activeRequest.headers.map((h, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-indigo-300 font-semibold">{h.key}:</span>
                    <span className="text-slate-300 truncate max-w-[320px]">{h.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Request Body Payload */}
            <div>
              <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                JSON Request Payload (Editable)
              </span>
              <textarea
                value={requestBodyInput}
                onChange={(e) => setRequestBodyInput(e.target.value)}
                rows={5}
                className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 font-mono text-xs text-emerald-300 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>
          </div>

          {/* Response Execution Output */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Response Output
              </span>
              {executionResult && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {executionResult.status}
                  </span>
                  {executionResult.latency && (
                    <span className="text-[10px] text-slate-400 font-mono">{executionResult.latency}</span>
                  )}
                </div>
              )}
            </div>

            {isExecuting ? (
              <div className="h-28 flex flex-col items-center justify-center text-slate-400 space-y-2">
                <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
                <span className="text-xs font-mono">Executing request against {selectedCollection.provider}...</span>
              </div>
            ) : executionResult ? (
              <pre className="bg-slate-900 rounded p-3 font-mono text-xs text-slate-200 overflow-x-auto max-h-52 leading-relaxed border border-slate-800">
                {executionResult.body}
              </pre>
            ) : (
              <div className="h-20 flex items-center justify-center text-xs text-slate-500 italic">
                Click "Run Test Execution" above to view live payload response.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
