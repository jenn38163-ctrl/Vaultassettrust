import React, { useState } from 'react';
import { Mail, MessageSquare, Clock, Send, ShieldAlert, FileSignature } from 'lucide-react';
import { motion } from 'motion/react';

const templates: any[] = [];

export default function CommunicationTemplates() {
  const [selectedType, setSelectedType] = useState<'EMAIL' | 'SMS'>('EMAIL');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-blue-500" size={24} />
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-widest">Communication Channels & Templates</h2>
            <p className="text-xs text-slate-400 font-mono">Automated SMS/Email workflows for beneficiary notices and trustee approvals</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors">
          Create New Template
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex gap-4">
            <button 
              onClick={() => setSelectedType('EMAIL')}
              className={`text-xs font-black uppercase tracking-widest pb-1 transition-colors ${selectedType === 'EMAIL' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-300 border-b-2 border-transparent'}`}
            >
              Email Templates
            </button>
            <button 
              onClick={() => setSelectedType('SMS')}
              className={`text-xs font-black uppercase tracking-widest pb-1 transition-colors ${selectedType === 'SMS' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-500 hover:text-slate-300 border-b-2 border-transparent'}`}
            >
              SMS Triggers
            </button>
          </div>
          <div className="divide-y divide-slate-800/50">
            {templates.filter(t => t.type === selectedType).map(template => (
              <div key={template.id} className="p-4 hover:bg-slate-800/30 transition-colors cursor-pointer group">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{template.name}</h4>
                  <span className="text-[10px] font-mono text-slate-500">{template.id}</span>
                </div>
                <div className="flex items-center gap-2 text-[9px] text-slate-400 uppercase font-black tracking-widest">
                  <Clock size={10} /> {template.triggersOn}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedType === 'EMAIL' ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[500px]">
              <div className="bg-slate-950 border-b border-slate-800 p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Subject Line</p>
                  <p className="font-mono text-sm text-white">Action Required: Annual Accounting Sign-off for {"{{trust_name}}"}</p>
                </div>
                <Mail className="text-slate-600" />
              </div>
              <div className="p-6 bg-slate-950/50 flex-1 overflow-y-auto font-mono text-sm text-slate-300 space-y-4">
                <p>Dear {"{{beneficiary_first_name}}"}</p>
                <p>
                  As a beneficiary of the <strong>{"{{trust_name}}"}</strong>, you are receiving the annual financial accounting packet for the fiscal year ending {"{{fiscal_year_end}}"}.
                </p>
                <p>
                  The Uniform Trust Code requires the trustee to provide you with a report of the trust property, liabilities, receipts, and disbursements.
                </p>
                <div className="p-4 border border-blue-500/30 bg-blue-500/10 rounded flex items-center justify-between my-6">
                  <div className="flex items-center gap-3">
                    <FileSignature className="text-blue-400" />
                    <span>Review and Sign Document Packet</span>
                  </div>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold uppercase tracking-wider">
                    View via Secure Portal
                  </button>
                </div>
                <p>
                  Please review the attached documents and provide your digital signature acknowledging receipt by {"{{deadline_date}}"}. If you have any questions, you may contact the trustee directly via the secure portal.
                </p>
                <p className="text-slate-500 pt-8">
                  Sincerely,<br/>
                  {"{{trustee_name}}"}<br/>
                  Trustee, {"{{trust_name}}"}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[500px]">
               <div className="bg-slate-950 border-b border-slate-800 p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">SMS Trigger Config</p>
                  <p className="font-mono text-sm text-emerald-400">Twilio Integration (Active)</p>
                </div>
                <MessageSquare className="text-slate-600" />
              </div>
              <div className="p-8 flex items-center justify-center flex-1 bg-slate-950/30">
                
                <div className="w-72 bg-[#1c1c1e] border border-slate-800 rounded-[2rem] p-4 shadow-2xl relative">
                  <div className="w-1/3 h-5 bg-black absolute top-0 left-1/2 -translate-x-1/2 rounded-b-xl"></div>
                  <div className="flex justify-center text-[10px] text-slate-500 font-bold mb-4 mt-2">Today 9:41 AM</div>
                  
                  <div className="space-y-3">
                    <div className="bg-[#26252a] text-slate-200 text-sm p-3 rounded-2xl rounded-tl-sm w-[85%] font-sans">
                      TRUST ALERT: A discretionary disbursement request of {"{{amount}}"} has been submitted by {"{{beneficiary_name}}"} for {"{{expense_category}}"}.
                    </div>
                    <div className="bg-[#26252a] text-slate-200 text-sm p-3 rounded-2xl rounded-tl-sm w-[85%] font-sans">
                      Reply APP to approve, REJ to reject, or log in to the Fiduciary Portal for details: {"{{portal_link}}"}
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
