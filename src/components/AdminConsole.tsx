
import React, { useState } from 'react';
import { 
  ShieldAlert, 
  UserCheck, 
  Settings, 
  Server, 
  Key, 
  History,
  Lock,
  Globe,
  Plus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info
} from 'lucide-react';
import { liveMultiSigQueue } from '../liveData';

import GeofenceMonitor from './GeofenceMonitor';
import DLQAdminPanel from './DLQAdminPanel';

const AdminConsole: React.FC = () => {
  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Control Center</h2>
          <p className="text-slate-500">Regulatory compliance, Multi-sig custody, and S-Corp configuration.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center gap-2">
            <Plus size={16} /> New Proposal
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Multi-sig Queue */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <Lock size={20} />
                </div>
                <h3 className="font-bold text-slate-900">Gnosis Safe Multi-sig Queue</h3>
              </div>
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">3 of 5 Required</span>
            </div>
            
            <div className="divide-y divide-slate-100">
              {liveMultiSigQueue.map(tx => (
                <div key={tx.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          tx.type === 'Mint' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'
                        }`}>
                          {tx.type}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">#{tx.id}</span>
                      </div>
                      <p className="font-bold text-slate-900">{tx.description}</p>
                      <p className="text-xs text-slate-500">Proposed by <span className="text-slate-700 font-medium">{tx.proposer}</span> • {tx.timestamp}</p>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Signatures</p>
                        <div className="flex gap-1 justify-end">
                          {[...Array(tx.requiredSignatures)].map((_, i) => (
                            <div key={i} className={`w-3 h-3 rounded-full ${i < tx.currentSignatures.length ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                          ))}
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-all">
                        Sign Transaction
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 text-center">
              <button className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-2 mx-auto">
                View Executed History <ExternalLink size={12} />
              </button>
            </div>
          </section>

          {/* Compliance & Entities */}
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Globe size={20} />
              </div>
              <h3 className="font-bold text-slate-900">Regulatory Jurisdictions</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <JurisdictionCard 
                name="Delaware S-Corp" 
                status="Compliant" 
                details="CAF Agent Verified • Trust Linked"
                lastAudit="Jan 05, 2026"
              />
              <JurisdictionCard 
                name="Nevada Trust" 
                status="Compliant" 
                details="Asset Custody Active • Multi-sig Secure"
                lastAudit="Jan 02, 2026"
              />
            </div>
          </section>

          {/* DLQ Manager Panel */}
          <section>
            <DLQAdminPanel />
          </section>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-8">
          <GeofenceMonitor />
          {/* Node Health */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Server size={18} className="text-slate-400" /> System Health
            </h3>
            <div className="space-y-4">
              <HealthItem label="Ethereum Node" status="Synced" time="12ms" />
              <HealthItem label="IPFS Gateway" status="Active" time="45ms" />
              <HealthItem label="Vault DB" status="Optimal" time="2ms" />
              <HealthItem label="API Layer" status="Online" time="8ms" />
            </div>
          </div>

          {/* Compliance Setup */}
          <div className="bg-indigo-900 text-white rounded-2xl p-6 shadow-xl shadow-indigo-100">
            <div className="flex items-center gap-3 mb-4">
              <ShieldAlert className="text-indigo-300" />
              <h3 className="font-bold text-lg">Compliance Audit</h3>
            </div>
            <p className="text-sm text-indigo-100 mb-6 leading-relaxed">
              Your entities are currently up to date with Delaware and Nevada filings. 
              The Q1 2026 S-Corp report is due in 45 days.
            </p>
            <div className="space-y-3">
              <button className="w-full py-2 bg-indigo-800 hover:bg-indigo-700 rounded-lg text-sm font-bold transition-colors">
                Generate Tax Report
              </button>
              <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors border border-white/10">
                Review Legal Docs
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-slate-600 mb-4">
              <Info size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Helpful Resources</span>
            </div>
            <ul className="text-sm space-y-3">
              <li><a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-amber-600 hover:underline flex items-center gap-1">Billing Docs <ExternalLink size={12} /></a></li>
              <li><a href="#" className="text-slate-600 hover:text-slate-900">S-Corp Structure Guide</a></li>
              <li><a href="#" className="text-slate-600 hover:text-slate-900">Multi-sig Best Practices</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const JurisdictionCard: React.FC<{ name: string; status: string; details: string; lastAudit: string }> = ({ name, status, details, lastAudit }) => (
  <div className="p-4 border border-slate-100 bg-slate-50/50 rounded-xl">
    <div className="flex items-center justify-between mb-2">
      <h4 className="font-bold text-slate-900 text-sm">{name}</h4>
      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
        <CheckCircle2 size={10} /> {status}
      </span>
    </div>
    <p className="text-xs text-slate-500 mb-3">{details}</p>
    <div className="pt-3 border-t border-slate-200/50 flex items-center justify-between">
      <span className="text-[10px] text-slate-400 font-bold uppercase">Last Audit</span>
      <span className="text-[10px] text-slate-700 font-mono">{lastAudit}</span>
    </div>
  </div>
);

const HealthItem: React.FC<{ label: string; status: string; time: string }> = ({ label, status, time }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
      <span className="text-sm text-slate-600 font-medium">{label}</span>
    </div>
    <div className="text-right">
      <span className="text-[10px] font-bold text-slate-400 mr-2 uppercase">{status}</span>
      <span className="text-xs font-mono text-slate-700">{time}</span>
    </div>
  </div>
);

export default AdminConsole;
