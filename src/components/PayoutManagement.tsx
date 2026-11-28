
import React, { useState, useEffect, useRef } from 'react';
import { PayoutTransaction, PayoutCard as PayoutCardType, AuditEventType } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  Play, 
  FileJson, 
  Info, 
  CreditCard, 
  ShieldCheck, 
  Lock, 
  RefreshCcw,
  Zap,
  Activity,
  ArrowRight,
  Printer,
  Package,
  Terminal,
  Shield,
  Fingerprint,
  Cpu,
  History,
  ChevronDown,
  ChevronUp,
  ArrowDownRight,
  ArrowUpRight,
  Layers,
  ShieldAlert,
  X,
  ExternalLink,
  ShieldOff,
  Database,
  // FIX: Imported `Copy` icon.
  Copy
} from 'lucide-react';
import { backendCore } from '../services/backendCore';

// --- Sub-components ---

const ForensicBreakdownModal: React.FC<{ 
  tx: PayoutTransaction | null; 
  onClose: () => void;
}> = ({ tx, onClose }) => {
  if (!tx) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                <Fingerprint size={24} />
             </div>
             <div>
                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Forensic Breakdown</h3>
                <p className="text-[10px] font-mono text-slate-400 font-bold">{tx.id}</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400"><X size={20} /></button>
        </div>
        <div className="p-10 space-y-8">
           <div className="grid grid-cols-2 gap-8">
             <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Event Type</p>
               <p className="text-lg font-black text-indigo-600 uppercase tracking-tight">{tx.type.replace(/_/g, ' ')}</p>
             </div>
             <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl">
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Amount</p>
               <p className="text-lg font-black text-slate-900 font-mono tracking-tighter">{tx.amount ? `$${tx.amount.toLocaleString()}` : 'N/A'}</p>
             </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cryptographic Context</h4>
              <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-3 font-mono text-xs">
                 <div className="flex justify-between items-center">
                    <span className="text-slate-500">Monad Hash:</span>
                    <span className="text-indigo-400">0x168d...b2fd <Copy size={12} className="inline ml-2 cursor-pointer" /></span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-slate-500">Block Height:</span>
                    <span className="text-slate-300">12,560,847</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-slate-500">Gas Used:</span>
                    <span className="text-slate-300">0.00018 MONAD</span>
                 </div>
              </div>
           </div>
          
          <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Metadata</h4>
              <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl space-y-2 text-xs">
                {Object.entries(tx.details).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="font-bold text-slate-500 uppercase">{key.replace(/_/g, ' ')}</span>
                    <span className="font-mono text-slate-700">{JSON.stringify(value)}</span>
                  </div>
                ))}
                 <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="font-bold text-slate-500 uppercase">Timestamp</span>
                    <span className="font-mono text-slate-700">{new Date(tx.timestamp).toLocaleString()}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const PayoutManagement: React.FC = () => {
    const [systemState, setSystemState] = useState(backendCore.getState());
    const [selectedTx, setSelectedTx] = useState<PayoutTransaction | null>(null);

    const { payoutCards, payoutTransactions } = systemState;

    return (
        <div className="space-y-8 pb-12">
            {selectedTx && <ForensicBreakdownModal tx={selectedTx} onClose={() => setSelectedTx(null)} />}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Payout Engine</h2>
                    <p className="text-slate-500">Manage card provisioning, pocket balances, and settlement.</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                    {payoutCards.map(card => (
                        <PayoutCard 
                            key={card.id} 
                            card={card} 
                            transactions={payoutTransactions} 
                            onSelectTx={setSelectedTx} 
                        />
                    ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm sticky top-28">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                        <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Global Settlement Log</h3>
                    </div>
                    <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                        {payoutTransactions.map(tx => (
                            <TransactionItem key={tx.id} tx={tx} onSelect={() => setSelectedTx(tx)} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const PayoutCard: React.FC<{ 
    card: PayoutCardType;
    transactions: PayoutTransaction[];
    onSelectTx: (tx: PayoutTransaction) => void;
}> = ({ card, transactions, onSelectTx }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState<'pockets' | 'history'>('pockets');

    const cardTransactions = transactions.filter(tx => tx.cardId === card.id);

    return (
        <div className={`bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-800 relative overflow-hidden group transition-all duration-500 ${isExpanded ? 'pb-4' : ''}`}>
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl"></div>
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{card.holder}</p>
                        <CreditCard className="text-indigo-400 mt-2" size={32} />
                    </div>
                    <div className="text-right">
                        <span className={`px-3 py-1 text-[9px] font-black rounded-full uppercase tracking-widest border ${
                            card.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}>{card.status}</span>
                        <p className="text-[10px] font-black text-slate-500 mt-2 uppercase tracking-widest">Ending In {card.lastFour}</p>
                    </div>
                </div>
                <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Aggregated Ledger Sum</p>
                    <p className="text-4xl font-black tracking-tighter font-mono italic">${card.balance.toLocaleString()}</p>
                </div>
                
                <div className="mt-8 pt-6 border-t border-white/10">
                    <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center justify-between w-full text-left">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isExpanded ? 'Collapse Details' : 'Expand Details'}</h4>
                        {isExpanded ? <ChevronUp size={16} className="text-slate-500"/> : <ChevronDown size={16} className="text-slate-500"/>}
                    </button>
                </div>
            </div>
            
            {isExpanded && (
                <div className="relative z-10 mt-6 animate-in fade-in slide-in-from-top-4">
                    <div className="flex items-center gap-2 p-1.5 bg-white/5 rounded-2xl mb-6">
                        <button onClick={() => setActiveTab('pockets')} className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'pockets' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>Ledger Pockets ({card.pockets.length})</button>
                        <button onClick={() => setActiveTab('history')} className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>Forensic History ({cardTransactions.length})</button>
                    </div>

                    {activeTab === 'pockets' && (
                        <div className="space-y-3">
                            {card.pockets.map(pocket => (
                                <div key={pocket.id} className="p-4 bg-white/5 rounded-xl">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-slate-300">{pocket.name}</span>
                                        <span className="font-mono text-sm font-bold text-white">${pocket.balance.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full h-1 bg-white/10 rounded-full">
                                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(pocket.balance / card.balance) * 100}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                            {cardTransactions.map(tx => (
                                <div key={tx.id} className="p-3 bg-white/5 rounded-xl flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                                            {getIconForTx(tx.type)}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-tight">{tx.type.replace(/_/g, ' ')}</p>
                                            <p className="text-[9px] text-slate-500 font-bold">{new Date(tx.timestamp).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => onSelectTx(tx)} className="text-[9px] font-black uppercase text-indigo-400 hover:underline">
                                        Breakdown
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const getIconForTx = (type: string) => {
    switch(type) {
        case 'POCKET_DEPOSIT': return <ArrowDownRight size={14} className="text-emerald-400" />;
        case 'NETWORK_TOKEN_PROVISIONED': return <ShieldCheck size={14} className="text-indigo-400"/>;
        case 'PAYMENT_AUTHORIZED': return <Clock size={14} className="text-amber-400"/>;
        case 'PAYMENT_SETTLED': return <CheckCircle2 size={14} className="text-emerald-400"/>;
        case 'TOKEN_STORED': return <Database size={14} className="text-slate-400" />;
        default: return <Zap size={14} className="text-slate-400"/>;
    }
};

const TransactionItem: React.FC<{ tx: PayoutTransaction; onSelect: () => void }> = ({ tx, onSelect }) => (
    <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between group hover:bg-white hover:border-slate-200 transition-all">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                {getIconForTx(tx.type)}
            </div>
            <div>
                <p className="font-black text-slate-900 uppercase tracking-tight text-sm">{tx.type.replace(/_/g, ' ')}</p>
                <p className="text-[10px] text-slate-400 font-bold">{new Date(tx.timestamp).toLocaleString()}</p>
            </div>
        </div>
        <div className="flex items-center gap-4">
            {tx.amount && <p className="font-mono font-bold text-slate-700">${tx.amount.toLocaleString()}</p>}
            <button onClick={onSelect} className="text-[10px] font-black uppercase text-indigo-600 hover:underline">Details</button>
        </div>
    </div>
);

export default PayoutManagement;