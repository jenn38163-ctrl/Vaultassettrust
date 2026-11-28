import React, { useState } from 'react';
import { ExternalLink, RefreshCw, Globe, ShieldCheck } from 'lucide-react';

export default function JmgrcoWebsite() {
  const [loading, setLoading] = useState(true);
  const url = "https://jmgrco.com";

  return (
    <div className="h-full flex flex-col bg-[#090d1a] font-mono relative overflow-hidden">
      {/* Header */}
      <div className="flex-none p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-950 rounded-lg text-indigo-400">
            <Globe size={20} />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg tracking-tight">Corporate Website Portal</h1>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>jmgrco.com</span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck size={12} /> Secure
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setLoading(true)}
            className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition"
            title="Reload Frame"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <a 
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition text-xs font-bold shadow-lg shadow-indigo-900/20"
          >
            <ExternalLink size={14} />
            Launch in Browser
          </a>
        </div>
      </div>

      {/* Main Content (iframe) */}
      <div className="flex-1 relative bg-slate-950">
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950 text-slate-400 space-y-4">
             <RefreshCw size={24} className="animate-spin text-indigo-500" />
             <div className="text-xs font-bold tracking-widest uppercase text-slate-500">Establishing secure connection to {url}...</div>
          </div>
        )}
        <iframe 
          key={loading ? 'loading' : 'loaded'}
          src={url}
          className="w-full h-full border-none bg-white"
          title="JMGRCO Website"
          onLoad={() => setLoading(false)}
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      </div>
    </div>
  );
}
