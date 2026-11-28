
import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  FileText, 
  ArrowRight, 
  ChevronRight, 
  Download, 
  Send, 
  AlertCircle, 
  Clock, 
  Database,
  User,
  Fingerprint,
  Cpu,
  History,
  Lock,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RefreshCcw
} from 'lucide-react';
import { safeStringify } from '../lib/json';
import { CAF_AGENT_ID } from '../liveData';

import { downloadFile } from '../lib/download';

const RevocationAndAudit: React.FC = () => {
  const [targetRecipient, setTargetRecipient] = useState<'Issuer' | 'Custody' | 'Administrator' | 'Dashboard'>('Issuer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const unauthorizedEvents = [
    { type: 'Transfer', token: 'JMGR', amount: 1000, hash: '0x000dae6dfb2843b9e8...', date: 'Nov 29, 23:59' },
    { type: 'Payout', token: 'USDC', amount: 432800, hash: '0x5774c0b37df66...', date: 'Nov 28, 23:20' },
    { type: 'Payout', token: 'USDC', amount: 432800, hash: '0x123abc456def789...', date: 'Nov 25, 20:12' },
    { type: 'Mint', token: 'JMGR', amount: 23290, hash: '0x28954f8af4a766...', date: 'Nov 26, 21:16' },
    { type: 'Mint', token: 'CAFT', amount: 3246000, hash: '0x8f98ed7cb5a493...', date: 'Nov 25, 20:12' },
    { type: 'Mint', token: 'CAFT', amount: 2164000, hash: '0x1a2bc3d4e5f678...', date: 'Nov 25, 20:12' },
    { type: 'Mint', token: 'JMGR', amount: 23295, hash: '0xdef0123456789...', date: 'Nov 25, 20:12' },
  ];

  const unauthorizedInvestors = [
    { 
      name: 'Institutional Capital Partners', 
      email: 'compliance@icpartners.com', 
      wallet: '0x742d35Cc6634C0532925a3b844Bc9e7595f2B7d8',
      holdings: '3,246,000 CAFT',
      value: '$3,246,000'
    },
    { 
      name: 'Meridian Wealth Management', 
      email: 'invest@meridianwm.com', 
      wallet: '0x8Ba1f109551bD432803012645Ac136ddd64DBA72',
      holdings: '2,164,000 CAFT',
      value: '$2,164,000'
    }
  ];

  const auditJson = {
    "holder": "Jennifer Garcia",
    "verified_address": "0x352F98fECb3e4973b198c6546406c3A7321b12F",
    "authorizedactions": ["mintingonly"],
    "unauthorizedactions": ["transfers", "payouts", "swaps", "valuemovements"],
    "facility_status": "pending",
    "settlement": {
      "inbound_value": 0,
      "outbound_value": 0,
      "swaps_executed": false
    },
    "assertions": {
      "cafsignaturepresent": false,
      "devicecontextmatch": false,
      "facilitysettlementlogs": false,
      "walletactivitymatch": false
    }
  };

  const handleReissue = async () => {
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="space-y-12 pb-20 max-w-6xl mx-auto animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShieldAlert className="text-rose-600" size={32} />
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Revocation Terminal</h2>
          </div>
          <p className="text-slate-500 font-medium">Reissuing formal non-origination declarations to governing authorities.</p>
        </div>
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Forensic State:</span>
           <span className="px-4 py-2 bg-rose-50 text-rose-700 rounded-xl text-[10px] font-black uppercase border border-rose-100 shadow-sm animate-pulse">
             Revocation Active
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Formal Documents */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Document 1: Revocation Notice */}
          <div className="bg-white border-2 border-slate-900 rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="p-10 border-b-2 border-slate-900 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">I. Revocation Notice</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unauthorized Token Events</p>
              </div>
              <FileText size={32} className="text-slate-300" />
            </div>
            
            <div className="p-12 space-y-10 font-serif leading-relaxed text-slate-800">
              <div className="space-y-1 text-sm border-l-4 border-indigo-500 pl-6 py-2 bg-indigo-50/30">
                <p><span className="font-bold uppercase tracking-tight w-40 inline-block">Account Holder:</span> Jennifer Marie Garcia / REMIC Inc.</p>
                <p><span className="font-bold uppercase tracking-tight w-40 inline-block">Verified Address:</span> 0x352F98fECb3e4973b198c6546406c3A7321b12F</p>
                <p><span className="font-bold uppercase tracking-tight w-40 inline-block">Credential:</span> CAF-only, device-anchored</p>
              </div>

              <div>
                <h4 className="font-black uppercase text-slate-900 text-lg mb-4 underline decoration-indigo-300 underline-offset-4">Declaration of Origination (Minting Only)</h4>
                <p className="italic">
                  "I, Jennifer Garcia, formally confirm that I DID authorize the minting of tokens as part of issuer setup and REMIC Trust initialization. However, I formally declare that I DID NOT authorize, initiate, approve, or sign any token transfers, payouts, swaps, or value-settling events. My CAF credential and device context did not originate these actions."
                </p>
              </div>

              <div>
                <h4 className="font-black uppercase text-slate-900 mb-6 flex items-center gap-2">
                   <AlertCircle size={18} className="text-rose-600" /> Events Being Revoked
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-sans text-xs">
                    <thead>
                      <tr className="border-b-2 border-slate-900 font-black uppercase text-slate-500 tracking-widest bg-slate-50/50">
                        <th className="py-4 px-4">Event Type</th>
                        <th className="py-4 px-4">Asset</th>
                        <th className="py-4 px-4">Amount</th>
                        <th className="py-4 px-4">Deterministic Hash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {unauthorizedEvents.map((ev, i) => (
                        <tr key={i} className="hover:bg-rose-50/30 transition-colors">
                          <td className="py-4 px-4 font-bold text-slate-900">{ev.type}</td>
                          <td className="py-4 px-4 font-black text-indigo-600 italic">{ev.token}</td>
                          <td className="py-4 px-4 font-mono font-bold">{ev.amount.toLocaleString()}</td>
                          <td className="py-4 px-4 font-mono text-slate-400 group relative">
                            {ev.hash.slice(0, 16)}...
                            <div className="absolute hidden group-hover:block bg-slate-900 text-white p-2 rounded text-[10px] z-50 -top-10 left-0">
                                {ev.hash}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-8 bg-slate-900 text-white rounded-3xl space-y-6">
                <h4 className="font-black uppercase text-indigo-400 flex items-center gap-2">
                  <Zap size={18} /> Revocation Directive
                </h4>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-[10px] font-black uppercase tracking-widest text-slate-300">
                   <div className="flex items-center gap-3"><ChevronRight size={14} /> Freeze all events</div>
                   <div className="flex items-center gap-3"><ChevronRight size={14} /> Quarantine movement</div>
                   <div className="flex items-center gap-3"><ChevronRight size={14} /> Invalidate entries</div>
                   <div className="flex items-center gap-3"><ChevronRight size={14} /> Initiate investigation</div>
                </div>
              </div>
            </div>
          </div>

          {/* Document 2: Unauthorized Investors */}
          <div className="bg-white border-2 border-slate-900 rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="p-10 border-b-2 border-slate-900 bg-rose-50/50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">II. Investor Quarantine</h3>
                <p className="text-[10px] font-bold text-rose-600 uppercase tracking-widest">Unauthorized Onboarding & Allocation</p>
              </div>
              <ShieldAlert size={32} className="text-rose-300" />
            </div>
            
            <div className="p-12 space-y-8">
              <p className="text-sm font-serif italic text-slate-600 border-l-4 border-rose-500 pl-6">
                "The following investor profiles and their associated CAFT allocations were not authorized, approved, or signed by the account holder. These represent unauthorized injections into the token holder registry."
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {unauthorizedInvestors.map((inv, i) => (
                  <div key={i} className="p-8 border-2 border-slate-100 rounded-3xl space-y-6 hover:border-rose-200 transition-all bg-slate-50/50">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600 border border-rose-200 shadow-inner">
                        <User size={24} />
                      </div>
                      <div>
                        <h5 className="font-black text-slate-900 uppercase tracking-tight leading-none">{inv.name}</h5>
                        <p className="text-[10px] font-mono text-slate-400 mt-1">{inv.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                       <div className="flex justify-between items-center py-2 border-b border-slate-200">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">KYC Status</span>
                          <span className="text-[10px] font-black uppercase text-emerald-600">Verified (Injected)</span>
                       </div>
                       <div className="flex justify-between items-center py-2 border-b border-slate-200">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Accredited</span>
                          <span className="text-[10px] font-black uppercase text-indigo-600">Yes</span>
                       </div>
                       <div className="flex justify-between items-center py-2">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Allocation</span>
                          <span className="font-black text-rose-600 italic underline decoration-rose-200">{inv.holdings}</span>
                       </div>
                    </div>

                    <div className="pt-4 flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                       <span>Total Value</span>
                       <span className="text-lg text-slate-900 tracking-tighter">{inv.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Document 3: Audit Envelope */}
          <div className="bg-[#0f172a] text-white rounded-[3rem] shadow-2xl border border-slate-800 overflow-hidden group">
            <div className="p-10 border-b border-white/5 bg-white/5 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black uppercase italic tracking-tighter">III. Audit Envelope</h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Proof of Non-Settlement & Non-Movement</p>
              </div>
              <Cpu size={32} className="text-indigo-500 animate-pulse" />
            </div>

            <div className="p-12 space-y-12">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <AuditMetric label="Facility State" value="PENDING" active={false} />
                  <AuditMetric label="Settled Value" value="$0.00" active={false} />
                  <AuditMetric label="Executed Swaps" value="NONE" active={false} />
                  <AuditMetric label="Outbound Val" value="$0.00" active={false} />
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                     <h4 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                       <CheckCircle2 size={14} className="text-indigo-400" /> Integrity Assertions
                     </h4>
                     <div className="space-y-4">
                        <AssertionItem label="CAF Signatures Present" status={false} />
                        <AssertionItem label="Device Context Match" status={false} />
                        <AssertionItem label="Facility Settlement Logs" status={false} />
                        <AssertionItem label="Wallet Activity Match" status={false} />
                     </div>
                  </div>
                  <div className="space-y-6">
                     <h4 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                       <Fingerprint size={14} className="text-indigo-400" /> Deterministic JSON
                     </h4>
                     <div className="bg-black/60 rounded-3xl border border-white/10 p-6 font-mono text-[9px] text-indigo-300 shadow-inner overflow-hidden">
                        <pre className="whitespace-pre-wrap">{safeStringify(auditJson, null)}</pre>
                     </div>
                  </div>
               </div>
            </div>
          </div>

        </div>

        {/* Right Column: Controls & Submission */}
        <div className="lg:col-span-4 space-y-8">
          
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm sticky top-32">
            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter mb-8 flex items-center gap-3">
              <Send size={20} className="text-indigo-600" /> Reissue Package
            </h3>
            
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Select Target Authority</label>
                <div className="grid grid-cols-1 gap-3">
                  {['Issuer', 'Custody', 'Administrator', 'Dashboard'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => setTargetRecipient(type as any)}
                      className={`w-full py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-between group ${
                        targetRecipient === type 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100' 
                          : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-white hover:border-slate-200'
                      }`}
                    >
                      {type} Authority
                      {targetRecipient === type && <CheckCircle2 size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                 <h4 className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-3 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-500" /> Framing Advice
                 </h4>
                 <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                   The reissued package will be addressed precisely to the **{targetRecipient}** authority, framing the revocation as the formal stance of the account holder who authorized setup but not value movement.
                 </p>
              </div>

              <div className="space-y-4 pt-4">
                <button 
                  onClick={handleReissue}
                  disabled={isSubmitting || submitted}
                  className={`w-full py-6 rounded-3xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 transition-all shadow-2xl ${
                    submitted 
                      ? 'bg-emerald-500 text-white shadow-emerald-200' 
                      : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-slate-200'
                  }`}
                >
                  {isSubmitting ? <RefreshCcw size={18} className="animate-spin" /> : submitted ? <CheckCircle2 size={18} /> : <Send size={18} />}
                  {isSubmitting ? 'Transmitting Package...' : submitted ? 'Submission Complete' : `Reissue to ${targetRecipient}`}
                </button>
                
                <button 
                  onClick={() => downloadFile(safeStringify(auditJson, null), `forensic-pack-${new Date().getTime()}.json`, 'application/json')}
                  className="w-full py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-slate-50 transition-all hover:text-indigo-600"
                >
                  <Download size={16} /> Export Forensic Pack
                </button>
              </div>
            </div>

            <div className="mt-10 pt-10 border-t border-slate-100">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner">
                    <History size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submission History</p>
                    <p className="text-xs font-bold text-slate-700">None Pending</p>
                  </div>
               </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

const AuditMetric: React.FC<{ label: string; value: string; active: boolean }> = ({ label, value, active }) => (
  <div className="text-center p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white/10 transition-colors group">
    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</p>
    <p className={`text-xl font-black tracking-tighter ${active ? 'text-indigo-400' : 'text-slate-400'}`}>{value}</p>
  </div>
);

const AssertionItem: React.FC<{ label: string; status: boolean }> = ({ label, status }) => (
  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
      status ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
    }`}>
      {status ? 'TRUE' : 'FALSE'}
    </span>
  </div>
);

export default RevocationAndAudit;