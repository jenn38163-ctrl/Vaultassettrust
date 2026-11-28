import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Download, 
  ShieldCheck, 
  ArrowRight, 
  BookOpen, 
  Cpu,
  X,
  FileCode,
  CheckCircle2,
  RefreshCcw,
  Zap
} from 'lucide-react';

const LegalDrafting: React.FC = () => {
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftStep, setDraftStep] = useState(0);
  const [selectedType, setSelectedType] = useState<'UCC-1' | 'UCC-9' | 'CUSIP'>('UCC-1');

  const startDrafting = async () => {
    setIsDrafting(true);
    setDraftStep(1);
    await new Promise(r => setTimeout(r, 1200));
    setDraftStep(2);
    await new Promise(r => setTimeout(r, 1500));
    setDraftStep(3);
    await new Promise(r => setTimeout(r, 1000));
    setDraftStep(4);
  };

  const closeDrafting = () => {
    setIsDrafting(false);
    setDraftStep(0);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Legal Drafting Depot</h2>
          <p className="text-slate-500">Authorized document generation for Nevada and Delaware compliance.</p>
        </div>
        <button 
          onClick={() => startDrafting()}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 flex items-center gap-2 active:scale-95"
        >
          <Plus size={20} /> Generate New Instrument
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#0f172a] text-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-800">
               <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 flex items-center gap-3">
                  <BookOpen size={20} className="text-indigo-400" /> drafting Tools
               </h3>
               <div className="space-y-4">
                  <DraftToolItem 
                    title="UCC-1 Financing" 
                    desc="Securing primary pool collateral in Nevada/Delaware." 
                    active={selectedType === 'UCC-1'} 
                    onClick={() => setSelectedType('UCC-1')}
                  />
                  <DraftToolItem 
                    title="UCC-9 Perfection" 
                    desc="Perfecting security interests for tokenized tranches." 
                    active={selectedType === 'UCC-9'} 
                    onClick={() => setSelectedType('UCC-9')}
                  />
                  <DraftToolItem 
                    title="CUSIP Application" 
                    desc="Drafting formal justification memos for NNA identifiers." 
                    active={selectedType === 'CUSIP'} 
                    onClick={() => setSelectedType('CUSIP')}
                  />
               </div>
            </div>
         </div>

         <div className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-10 h-full flex flex-col items-center justify-center text-center">
               <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-6">
                  <FileText size={40} />
               </div>
               <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter mb-4">Awaiting Submission</h3>
               <p className="text-slate-500 max-w-sm font-medium leading-relaxed mb-8">
                  Select a drafting protocol and entity context to begin generating institutional legal instruments.
               </p>
               <button 
                onClick={startDrafting}
                className="px-10 py-5 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-widest text-xs transition-all hover:bg-indigo-600 shadow-xl shadow-slate-200"
               >
                 Initiate AI Drafting Core
               </button>
            </div>
         </div>
      </div>

      {isDrafting && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
           <div className="bg-white rounded-[3rem] w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100 flex items-center justify-between">
                 <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl">
                       <Cpu size={28} />
                    </div>
                    <div>
                       <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Drafting Engine</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Protocol: {selectedType} INFRASTRUCTURE</p>
                    </div>
                 </div>
                 <button onClick={closeDrafting} className="p-3 hover:bg-slate-200 rounded-full text-slate-400"><X size={24} /></button>
              </div>

              <div className="p-12 space-y-12">
                 <div className="grid grid-cols-1 gap-6">
                    <Step status={draftStep >= 1 ? 'complete' : 'active'} label="Entity Verification" desc="Validating Jennifer Marie Garcia REMIC Trust identifiers." />
                    <Step status={draftStep >= 2 ? 'complete' : draftStep === 1 ? 'active' : 'pending'} label="Collateral Mapping" desc="Scanning Debt Ledger for primary pool tranches." />
                    <Step status={draftStep >= 3 ? 'complete' : draftStep === 2 ? 'active' : 'pending'} label="Statutory Compliance" desc="Checking Article 9 and NNA regulatory standards." />
                    <Step status={draftStep >= 4 ? 'complete' : draftStep === 3 ? 'active' : 'pending'} label="Final Instrument Generated" desc="Document hash anchored to Monad for audit." />
                 </div>

                 {draftStep === 4 && (
                    <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-4">
                       <button className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2">
                          <Download size={16} /> Download Signed PDF
                       </button>
                       <button className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2">
                          <FileCode size={16} /> View Monad Hash
                       </button>
                    </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const DraftToolItem: React.FC<{ title: string; desc: string; active?: boolean; onClick: () => void }> = ({ title, desc, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`p-6 rounded-[1.5rem] border cursor-pointer transition-all ${
      active ? 'bg-indigo-500 text-white border-indigo-400 shadow-xl shadow-indigo-900/20' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
    }`}
  >
     <h4 className={`text-sm font-black uppercase tracking-widest mb-1 ${active ? 'text-white' : 'text-slate-200'}`}>{title}</h4>
     <p className={`text-[10px] font-medium leading-relaxed ${active ? 'text-indigo-100' : 'text-slate-500'}`}>{desc}</p>
  </div>
);

const Step: React.FC<{ status: 'complete' | 'active' | 'pending'; label: string; desc: string }> = ({ status, label, desc }) => (
  <div className={`flex items-start gap-5 transition-all duration-500 ${status === 'pending' ? 'opacity-30' : 'opacity-100'}`}>
     <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
        status === 'complete' ? 'bg-emerald-50 text-emerald-500 border-emerald-100' :
        status === 'active' ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 animate-pulse' :
        'bg-slate-50 text-slate-300 border-slate-200'
     }`}>
        {status === 'complete' ? <CheckCircle2 size={20} /> : <Zap size={20} />}
     </div>
     <div>
        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{label}</h4>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{desc}</p>
     </div>
  </div>
);

export default LegalDrafting;