import React, { useState } from 'react';
import { 
  FileCode, 
  Plus, 
  Trash2, 
  Save, 
  Play, 
  AlertCircle, 
  ChevronRight,
  Database,
  Calculator,
  Calendar,
  UserCheck,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Rule {
  id: string;
  name: string;
  category: 'DISTRIBUTION' | 'TAX' | 'FEE' | 'TREASURY' | 'COMPLIANCE';
  logic: string;
  status: 'ACTIVE' | 'DRAFT' | 'PAUSED';
}

const RulesEngine: React.FC = () => {
  const [rules, setRules] = useState<Rule[]>([
    { id: '1', name: 'Minor Beneficiary Hold', category: 'DISTRIBUTION', logic: 'IF beneficiary.age < 18 THEN state = "DEFERRED"', status: 'ACTIVE' },
    { id: '2', name: 'FATCA Withholding', category: 'TAX', logic: 'IF counterparty.jurisdiction == "US" THEN deduct(0.30)', status: 'ACTIVE' },
    { id: '3', name: 'Stablecoin Liquidity Buffer', category: 'TREASURY', logic: 'IF vault.usdc < 1000000 THEN notify(treasury_ops)', status: 'PAUSED' },
    { id: '4', name: 'AUM Tiered Fee', category: 'FEE', logic: 'IF trust.aum > 10M THEN fee = 0.005 ELSE 0.01', status: 'DRAFT' }
  ]);

  const [activeRule, setActiveRule] = useState<Rule | null>(rules[0]);

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Institutional Rules Engine</h2>
           <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Configurable logic for trust administration and treasury policies</p>
        </div>
        <button className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
           <Plus size={14} /> New Global Rule
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Rule List */}
        <div className="lg:col-span-4 space-y-4">
           {rules.map((rule) => (
             <button
               key={rule.id}
               onClick={() => setActiveRule(rule)}
               className={`w-full text-left p-6 rounded-[2rem] border transition-all ${
                 activeRule?.id === rule.id 
                   ? 'bg-white border-indigo-500 shadow-xl shadow-indigo-600/10' 
                   : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-slate-300'
               }`}
             >
               <div className="flex justify-between items-start mb-3">
                  <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                    rule.status === 'ACTIVE' ? 'bg-emerald-500 text-white' : rule.status === 'PAUSED' ? 'bg-rose-500 text-white' : 'bg-slate-400 text-white'
                  }`}>
                    {rule.status}
                  </span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{rule.category}</span>
               </div>
               <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight mb-2">{rule.name}</h4>
               <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500">
                  <FileCode size={12} /> Logic Defined
               </div>
             </button>
           ))}
        </div>

        {/* Editor Area */}
        <div className="lg:col-span-8">
           <AnimatePresence mode="wait">
             {activeRule ? (
               <motion.div
                 key={activeRule.id}
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 exit={{ opacity: 0, x: -20 }}
                 className="bg-white border border-slate-200 rounded-[3.5rem] p-10 shadow-sm"
               >
                 <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-4">
                       <div className="p-4 bg-slate-900 rounded-2xl text-white">
                          <FileCode size={24} />
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">{activeRule.name}</h3>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rule Metadata: {activeRule.id}</p>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <button className="p-3 text-slate-400 hover:text-rose-600 transition-colors"><Trash2 size={18} /></button>
                       <button className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                          <Save size={14} /> Save Changes
                       </button>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                          <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-900 outline-none">
                             <option>DISTRIBUTION</option>
                             <option>TAX</option>
                             <option>FEE</option>
                             <option>TREASURY</option>
                             <option>COMPLIANCE</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rule Status</label>
                          <div className="flex gap-2">
                             {['ACTIVE', 'PAUSED', 'DRAFT'].map((s) => (
                               <button 
                                 key={s}
                                 className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${
                                   activeRule.status === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-200'
                                 }`}
                               >
                                 {s}
                               </button>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between items-center">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rule Logic (Pseudo-JS)</label>
                          <button className="text-[9px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                             <Play size={10} /> Dry Run Logic
                          </button>
                       </div>
                       <textarea 
                          className="w-full h-48 bg-slate-900 text-indigo-300 font-mono text-[11px] p-6 rounded-[2rem] outline-none border border-slate-800 focus:border-indigo-500 transition-all leading-relaxed"
                          value={activeRule.logic}
                          onChange={(e) => setActiveRule({...activeRule, logic: e.target.value})}
                       />
                    </div>

                    <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                       <h5 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <AlertCircle size={14} className="text-amber-500" /> Available Context Objects
                       </h5>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[
                            { label: 'trust', icon: <Database size={12} /> },
                            { label: 'beneficiary', icon: <UserCheck size={12} /> },
                            { label: 'vault', icon: <Lock size={12} /> },
                            { label: 'settlement', icon: <Calculator size={12} /> },
                            { label: 'schedule', icon: <Calendar size={12} /> },
                            { label: 'compliance', icon: <ShieldAlert size={12} /> }
                          ].map((obj) => (
                            <div key={obj.label} className="flex items-center gap-2 p-3 bg-white rounded-xl border border-slate-200 text-[10px] font-black text-slate-600 uppercase">
                               {obj.icon}
                               {obj.label}
                            </div>
                          ))}
                       </div>
                    </div>
                 </div>
               </motion.div>
             ) : (
               <div className="h-full flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded-[3.5rem]">
                  <p className="text-slate-400 text-sm font-bold italic">Select a rule to view or edit institutional logic.</p>
               </div>
             )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default RulesEngine;
