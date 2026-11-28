import React, { useState } from 'react';
import { CreditCard, Send, Activity, ShieldCheck, CheckCircle2, Clock, Globe, Zap, Download } from 'lucide-react';

interface PayoutRequest {
  id: string;
  recipient: string;
  amount: number;
  currency: string;
  method: 'ACH' | 'WIRE' | 'CRYPTO' | 'RTP';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  date: string;
  destination: string;
}

const mockPayouts: PayoutRequest[] = [
  { id: 'PO-9912A', recipient: 'Acme Corp', amount: 150000.00, currency: 'USD', method: 'WIRE', status: 'COMPLETED', date: '2026-07-16', destination: 'JPMorgan Chase ****4432' },
  { id: 'PO-9913B', recipient: 'Global Logistics', amount: 45200.50, currency: 'USD', method: 'ACH', status: 'PENDING', date: '2026-07-17', destination: 'Bank of America ****9911' },
  { id: 'PO-9914C', recipient: 'Tech Innovators LLC', amount: 2000000.00, currency: 'USDC', method: 'CRYPTO', status: 'PROCESSING', date: '2026-07-17', destination: '0x3a4B...88F1' },
];

export const PayoutsConsole: React.FC = () => {
  const [payouts, setPayouts] = useState<PayoutRequest[]>(mockPayouts);
  const [isProcessing, setIsProcessing] = useState(false);
  const [newPayout, setNewPayout] = useState({ recipient: '', amount: '', currency: 'USD', method: 'WIRE', destination: '' });
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);

  const totalVolume = payouts.reduce((sum, p) => sum + p.amount, 0);
  const pendingCount = payouts.filter(p => p.status === 'PENDING' || p.status === 'PROCESSING').length;

  const handleInitiatePayout = () => {
    if (!newPayout.recipient || !newPayout.amount || !newPayout.destination) return;
    
    setIsProcessing(true);
    setTimeout(() => {
      const payout: PayoutRequest = {
        id: `PO-${Math.floor(Math.random() * 90000)}X`,
        recipient: newPayout.recipient,
        amount: parseFloat(newPayout.amount),
        currency: newPayout.currency,
        method: newPayout.method as any,
        status: 'PENDING',
        date: new Date().toISOString().split('T')[0],
        destination: newPayout.destination
      };
      setPayouts([payout, ...payouts]);
      setNewPayout({ recipient: '', amount: '', currency: 'USD', method: 'WIRE', destination: '' });
      setIsProcessing(false);
    }, 1500);
  };

  const processPending = () => {
    setPayouts(payouts.map(p => p.status === 'PENDING' ? { ...p, status: 'COMPLETED' } : p));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-slate-900 p-6 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2"><Send className="text-emerald-400"/> Global Payouts Engine</h2>
          <p className="text-sm text-slate-400 font-mono mt-1">Initiate and monitor high-value outgoing transfers across all rails.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={processPending} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-sm flex items-center gap-2 transition-colors">
            <Activity size={16}/> Process Pending Batch
          </button>
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold text-sm border border-slate-700 flex items-center gap-2 transition-colors">
            <Download size={16}/> Export Ledger
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Total Cumulative Volume</p>
          <p className="text-xl font-black text-white">${totalVolume.toLocaleString()}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Active Pipeline Requests</p>
          <p className="text-xl font-black text-amber-400">{pendingCount}</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <p className="text-[10px] text-slate-500 font-mono uppercase">Avg. Settlement Time</p>
          <p className="text-xl font-black text-indigo-400">14.2m</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-6 border-b border-slate-800 pb-2">New Payout Request</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Recipient Name</label>
                <input type="text" value={newPayout.recipient} onChange={e => setNewPayout({...newPayout, recipient: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white font-mono text-sm focus:border-emerald-500 focus:outline-none" placeholder="e.g. Acme Corp"/>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Amount</label>
                <div className="flex gap-2">
                  <input type="number" value={newPayout.amount} onChange={e => setNewPayout({...newPayout, amount: e.target.value})} className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white font-mono text-sm focus:border-emerald-500 focus:outline-none" placeholder="0.00"/>
                  <select value={newPayout.currency} onChange={e => setNewPayout({...newPayout, currency: e.target.value})} className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white font-bold focus:border-emerald-500 focus:outline-none">
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="USDC">USDC</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Settlement Rail</label>
                <select value={newPayout.method} onChange={e => setNewPayout({...newPayout, method: e.target.value as any})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white font-bold focus:border-emerald-500 focus:outline-none">
                  <option value="WIRE">Fedwire (Same-Day)</option>
                  <option value="ACH">ACH (Standard)</option>
                  <option value="RTP">RTP (Instant)</option>
                  <option value="CRYPTO">Blockchain (USDC/USDT)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Destination Account / Wallet</label>
                <input type="text" value={newPayout.destination} onChange={e => setNewPayout({...newPayout, destination: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white font-mono text-sm focus:border-emerald-500 focus:outline-none" placeholder="Routing / Acct or 0x..."/>
              </div>
              <button 
                onClick={handleInitiatePayout}
                disabled={isProcessing}
                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? <Activity size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                {isProcessing ? 'Executing mTLS Handshake...' : 'Authorize & Execute'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Payout Ledger</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-950 text-slate-400 text-xs uppercase font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">ID / Date</th>
                    <th className="px-6 py-4">Recipient</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Rail</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {payouts.map(p => (
                    <tr 
                      key={p.id} 
                      onClick={() => setSelectedPayout(p)}
                      className="hover:bg-slate-800/20 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-white">{p.id}</div>
                        <div className="text-xs text-slate-500 font-mono mt-1">{p.date}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-white">{p.recipient}</div>
                        <div className="text-xs text-slate-500 font-mono mt-1">{p.destination}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-black text-white">
                          {p.currency === 'USD' || p.currency === 'USDC' ? '$' : ''}{p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} <span className="text-xs text-slate-500">{p.currency}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs font-bold border border-slate-700 flex items-center gap-1 w-max">
                          {p.method === 'CRYPTO' ? <Globe size={12}/> : <Zap size={12}/>}
                          {p.method}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold border flex items-center gap-1 w-max ${
                          p.status === 'COMPLETED' ? 'bg-emerald-900/30 border-emerald-500/30 text-emerald-400' :
                          p.status === 'PENDING' ? 'bg-amber-900/30 border-amber-500/30 text-amber-400' :
                          p.status === 'PROCESSING' ? 'bg-indigo-900/30 border-indigo-500/30 text-indigo-400' :
                          'bg-rose-900/30 border-rose-500/30 text-rose-400'
                        }`}>
                          {p.status === 'COMPLETED' ? <CheckCircle2 size={12}/> : <Clock size={12}/>}
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {selectedPayout && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-xl w-full space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <button onClick={() => setSelectedPayout(null)} className="text-slate-500 hover:text-white transition-colors">
                <Clock size={24} className="rotate-45" />
              </button>
            </div>
            
            <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
              <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
                <ShieldCheck size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-wider italic">Transaction Audit</h3>
                <p className="text-xs text-slate-500 font-mono">Reference: {selectedPayout.id} | Rail: {selectedPayout.method}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 bg-slate-950 p-5 rounded-2xl border border-slate-800/50">
              <div>
                <p className="text-[10px] text-slate-500 font-mono uppercase">Recipient</p>
                <p className="text-sm font-bold text-white">{selectedPayout.recipient}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-mono uppercase">Amount</p>
                <p className="text-sm font-bold text-emerald-400">${selectedPayout.amount.toLocaleString()}</p>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Execution Timeline</h4>
              <div className="space-y-4">
                {[
                  { label: 'Initiated', status: 'COMPLETE', time: '14:02:11' },
                  { label: 'Compliance AML/OFAC', status: 'COMPLETE', time: '14:02:15' },
                  { label: 'mTLS Handshake', status: selectedPayout.status === 'COMPLETED' ? 'COMPLETE' : 'PENDING', time: '14:02:30' },
                  { label: 'Bank Settlement', status: selectedPayout.status === 'COMPLETED' ? 'COMPLETE' : 'PENDING', time: '---' },
                ].map((step, i) => (
                  <div key={i} className="flex items-center gap-4 relative">
                    <div className={`w-3 h-3 rounded-full border-2 ${step.status === 'COMPLETE' ? 'bg-emerald-500 border-emerald-500' : 'bg-transparent border-slate-700'} relative z-10`} />
                    {i < 3 && <div className="absolute left-[5.5px] top-3 w-[1px] h-4 bg-slate-800" />}
                    <div className="flex-1 flex justify-between items-center text-xs font-mono">
                      <span className={step.status === 'COMPLETE' ? 'text-white' : 'text-slate-600'}>{step.label}</span>
                      <span className="text-slate-500">{step.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors text-sm">Download Receipt</button>
              <button onClick={() => setSelectedPayout(null)} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-colors text-sm">Close Record</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
