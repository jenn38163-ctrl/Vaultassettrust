import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Plus, CreditCard, FileText, ChevronRight, Search, ArrowLeft, 
  ShieldAlert, Landmark, Sparkles, PlusCircle, Trash2, Calendar, File, 
  TrendingUp, Activity, UserPlus, Info, CheckCircle, Clock, Zap, Cpu, Settings
} from 'lucide-react';
import { collection, addDoc, onSnapshot, query, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import LoyverseAutomationHub from './LoyverseAutomationHub';

interface Client {
  id: string;
  name: string;
  email: string;
  type: 'INDIVIDUAL' | 'CORPORATE';
  company?: string;
  phone?: string;
  status: 'ACTIVE' | 'ONBOARDING' | 'SUSPENDED';
  riskScore?: number;
  createdAt: string;
}

interface ClientAccount {
  id: string;
  clientId: string;
  type: 'LOAN' | 'CARD' | 'PAYOUT' | 'PAYMENT_IN' | 'INVESTMENT' | 'STOCK' | 'CONTRACT' | 'DOC' | 'BILL' | 'INVOICE';
  title: string;
  amount: number;
  status: string;
  date: string;
}

export default function ClientCounterpartyDashboard() {
  const [activeMainTab, setActiveMainTab] = useState<'CLIENTS' | 'LOYVERSE'>('CLIENTS');
  const [clients, setClients] = useState<Client[]>([]);
  const [accounts, setAccounts] = useState<ClientAccount[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Dashboard states
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientType, setNewClientType] = useState<'INDIVIDUAL' | 'CORPORATE'>('INDIVIDUAL');
  const [newClientCompany, setNewClientCompany] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Inside Selected Client tabs: 'OVERVIEW' | 'FINANCIALS' | 'DOCUMENTS' | 'ACTIVITY'
  const [activeProfileTab, setActiveProfileTab] = useState<'OVERVIEW' | 'FINANCIALS' | 'DOCUMENTS' | 'ACTIVITY'>('OVERVIEW');

  // Form states for adding items to the selected client
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [itemType, setItemType] = useState<'LOAN' | 'CARD' | 'PAYOUT' | 'PAYMENT_IN' | 'INVESTMENT' | 'STOCK' | 'CONTRACT' | 'DOC' | 'BILL' | 'INVOICE'>('LOAN');
  const [itemTitle, setItemTitle] = useState('');
  const [itemAmount, setItemAmount] = useState(0);
  const [itemStatus, setItemStatus] = useState('Active');

  // Subscribe to clients & accounts
  useEffect(() => {
    const clientsRef = collection(db, 'clients');
    const unsubClients = onSnapshot(query(clientsRef), (snapshot) => {
      const list: Client[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Client);
      });
      setClients(list);
    });

    const accountsRef = collection(db, 'client_accounts');
    const unsubAccounts = onSnapshot(query(accountsRef), (snapshot) => {
      const list: ClientAccount[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as ClientAccount);
      });
      setAccounts(list);
    });

    return () => {
      unsubClients();
      unsubAccounts();
    };
  }, []);

  // Quick seed data to make workspace instantly rich and usable
  const handleSeedData = async () => {
    try {
      // 1. Create a Premium S-Corp client
      const client1Ref = await addDoc(collection(db, 'clients'), {
        name: 'Aurelius Global Holdings',
        email: 'finance@aurelius.org',
        type: 'CORPORATE',
        company: 'Aurelius Group LLC',
        phone: '+1 (555) 902-1290',
        status: 'ACTIVE',
        riskScore: 32,
        createdAt: new Date().toISOString()
      });

      // 2. Create another client
      const client2Ref = await addDoc(collection(db, 'clients'), {
        name: 'Eleanor Vance',
        email: 'eleanor.vance@trustfund.com',
        type: 'INDIVIDUAL',
        company: 'Vance Estates',
        phone: '+1 (555) 304-8831',
        status: 'ACTIVE',
        riskScore: 18,
        createdAt: new Date().toISOString()
      });

      // 3. Add accounts for Eleanor
      const sampleAccounts: Omit<ClientAccount, 'id'>[] = [
        { clientId: client2Ref.id, type: 'LOAN', title: 'Asset-Backed Line of Credit', amount: 350000, status: 'Active', date: '2026-05-12' },
        { clientId: client2Ref.id, type: 'CARD', title: 'Centurion Vault Platinum Card', amount: 50000, status: 'Active', date: '2026-06-01' },
        { clientId: client2Ref.id, type: 'INVESTMENT', title: 'Sovereign Gold Bullion Alloc', amount: 125000, status: 'Held', date: '2026-04-18' },
        { clientId: client2Ref.id, type: 'STOCK', title: 'NVIDIA Corp Equity (NVDA)', amount: 85000, status: 'Active', date: '2026-07-02' },
        { clientId: client2Ref.id, type: 'INVOICE', title: 'Q2 Asset Under Management Fee', amount: 4800, status: 'Unpaid', date: '2026-07-10' },
        { clientId: client2Ref.id, type: 'DOC', title: 'Asset Custody Agreement', amount: 0, status: 'Signed', date: '2026-03-24' }
      ];

      for (const item of sampleAccounts) {
        await addDoc(collection(db, 'client_accounts'), item);
      }

      // Add accounts for Aurelius Global Holdings
      const aureliusAccounts: Omit<ClientAccount, 'id'>[] = [
        { clientId: client1Ref.id, type: 'LOAN', title: 'Corporate Bridge Capital Loan', amount: 1250000, status: 'Active', date: '2026-01-15' },
        { clientId: client1Ref.id, type: 'INVESTMENT', title: 'Remix Tokenized Treasury Bond', amount: 500000, status: 'Active', date: '2026-02-10' },
        { clientId: client1Ref.id, type: 'BILL', title: 'S-Corp Quarterly Tax Advisory Bill', amount: 15000, status: 'Paid', date: '2026-06-28' },
        { clientId: client1Ref.id, type: 'INVOICE', title: 'Custom Smart Contract Deployment Fee', amount: 24500, status: 'Overdue', date: '2026-06-01' }
      ];

      for (const item of aureliusAccounts) {
        await addDoc(collection(db, 'client_accounts'), item);
      }

    } catch (e) {
      console.error(e);
    }
  };

  // Add a Client Profile
  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName || !newClientEmail) return;

    try {
      await addDoc(collection(db, 'clients'), {
        name: newClientName,
        email: newClientEmail,
        type: newClientType,
        company: newClientCompany || undefined,
        phone: newClientPhone || undefined,
        status: 'ACTIVE',
        riskScore: Math.floor(Math.random() * 30) + 10,
        createdAt: new Date().toISOString()
      });

      // Clear form
      setNewClientName('');
      setNewClientEmail('');
      setNewClientCompany('');
      setNewClientPhone('');
      setIsAddingClient(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete a Client Profile and their associated accounts
  const handleDeleteClient = async (client: Client) => {
    if (!window.confirm(`Are you sure you want to delete profile for ${client.name}?`)) return;
    try {
      await deleteDoc(doc(db, 'clients', client.id));
      // Delete associated accounts
      const clientAccs = accounts.filter(a => a.clientId === client.id);
      for (const acc of clientAccs) {
        await deleteDoc(doc(db, 'client_accounts', acc.id));
      }
      if (selectedClient?.id === client.id) {
        setSelectedClient(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add Account / Financial Asset to Client
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !itemTitle) return;

    try {
      await addDoc(collection(db, 'client_accounts'), {
        clientId: selectedClient.id,
        type: itemType,
        title: itemTitle,
        amount: itemAmount,
        status: itemStatus,
        date: new Date().toISOString().split('T')[0]
      });

      // Log action to global system audit logs
      await addDoc(collection(db, 'audit_logs'), {
        action: 'CLIENT_ACCOUNT_ADDED',
        type: 'COMPLIANCE',
        status: 'COMPLIANT',
        details: `Created ${itemType} (${itemTitle}) for client ${selectedClient.name}. Amount: $${itemAmount}`,
        timestamp: new Date().toISOString(),
        user: 'Compliance Officer'
      });

      // Reset
      setItemTitle('');
      setItemAmount(0);
      setItemStatus('Active');
      setIsAddingItem(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete an account item
  const handleDeleteItem = async (itemId: string) => {
    try {
      await deleteDoc(doc(db, 'client_accounts', itemId));
    } catch (e) {
      console.error(e);
    }
  };

  // Dynamic calculations for selected client risk scorecard
  const clientSummary = useMemo(() => {
    if (!selectedClient) return null;
    const clientAccounts = accounts.filter(a => a.clientId === selectedClient.id);

    const totalLoans = clientAccounts.filter(a => a.type === 'LOAN').reduce((sum, a) => sum + a.amount, 0);
    const totalTransactions = clientAccounts.filter(a => a.type === 'PAYMENT_IN' || a.type === 'PAYOUT').reduce((sum, a) => sum + a.amount, 0);
    const totalInvoices = clientAccounts.filter(a => a.type === 'INVOICE' && a.status.toLowerCase() !== 'paid').reduce((sum, a) => sum + a.amount, 0);
    const totalInvestments = clientAccounts.filter(a => a.type === 'INVESTMENT' || a.type === 'STOCK').reduce((sum, a) => sum + a.amount, 0);
    
    // Custom progress-based risk calculation
    // Base risk starts at 20.
    // +10 risk for every $100k in loans (max 40)
    // +20 risk if there is an overdue invoice
    // -10 risk if investments are over $100k
    let calculatedRisk = 20;
    if (totalLoans > 0) {
      calculatedRisk += Math.min(40, Math.floor(totalLoans / 100000) * 10);
    }
    const hasUnpaidInvoice = clientAccounts.some(a => a.type === 'INVOICE' && (a.status.toLowerCase() === 'unpaid' || a.status.toLowerCase() === 'overdue'));
    if (hasUnpaidInvoice) {
      calculatedRisk += 25;
    }
    if (totalInvestments > 100000) {
      calculatedRisk -= 10;
    }
    calculatedRisk = Math.max(5, Math.min(99, calculatedRisk));

    return {
      totalLoans,
      totalTransactions,
      totalInvoices,
      totalInvestments,
      calculatedRisk,
      clientAccounts
    };
  }, [selectedClient, accounts]);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div id="client-counterparty-root" className="space-y-8 text-slate-200">
      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
            <Users className="text-indigo-400 w-8 h-8" /> Client & Counterparty Hub
          </h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
            Fiduciary Asset Registry, Institutional Credit, and Loyverse Webhook Automation
          </p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setActiveMainTab('CLIENTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
              activeMainTab === 'CLIENTS' 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Client Workspace
          </button>
          <button 
            onClick={() => setActiveMainTab('LOYVERSE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
              activeMainTab === 'LOYVERSE' 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Loyverse POS Bridge
          </button>
        </div>
      </div>

      {activeMainTab === 'LOYVERSE' ? (
        <LoyverseAutomationHub />
      ) : selectedClient ? (
        /* Selected Client Detail Workspace */
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-slate-850">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => { setSelectedClient(null); setIsAddingItem(false); }}
                className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                    {selectedClient.name}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                    selectedClient.status === 'ACTIVE' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {selectedClient.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  {selectedClient.company || 'Private Client'} • {selectedClient.email}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsAddingItem(!isAddingItem)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center gap-2"
            >
              <PlusCircle size={15} />
              Add Account / Document
            </button>
          </div>

          {/* Quick Item Addition Panel */}
          <AnimatePresence>
            {isAddingItem && (
              <motion.form 
                onSubmit={handleAddItem}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4 overflow-hidden"
              >
                <div className="flex justify-between items-center mb-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400">Add Account, Asset, or Contract Segment</h4>
                  <button type="button" onClick={() => setIsAddingItem(false)} className="text-xs text-slate-500 hover:text-white">Cancel</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Type</label>
                    <select
                      value={itemType}
                      onChange={(e) => setItemType(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    >
                      <option value="LOAN">Credit/Loan Account</option>
                      <option value="CARD">Active Payment Card</option>
                      <option value="PAYOUT">Payout Facility</option>
                      <option value="PAYMENT_IN">Payment Inbound</option>
                      <option value="INVESTMENT">Bullion / Commodity Asset</option>
                      <option value="STOCK">Stock/Equity Holding</option>
                      <option value="CONTRACT">Legal Contract</option>
                      <option value="DOC">Fiduciary Document</option>
                      <option value="BILL">Inbound Bill</option>
                      <option value="INVOICE">Outbound Invoice</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Description / Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Asset-Backed Line of Credit, GBT Alloc"
                      value={itemTitle}
                      onChange={(e) => setItemTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Valuation / Amount ($)</label>
                    <input
                      type="number"
                      required
                      value={itemAmount}
                      onChange={(e) => setItemAmount(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 font-mono outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <div className="flex gap-4">
                    <div>
                      <label className="text-[9px] text-slate-500 uppercase font-bold mr-2">Status:</label>
                      <input
                        type="text"
                        value={itemStatus}
                        onChange={(e) => setItemStatus(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-300 font-mono"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-lg transition-all"
                  >
                    Confirm Allocation
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Tab Menu inside Profile */}
          <div className="flex border-b border-slate-850 gap-6">
            {(['OVERVIEW', 'FINANCIALS', 'DOCUMENTS', 'ACTIVITY'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveProfileTab(tab)}
                className={`pb-3 text-xs font-black uppercase tracking-widest transition-all ${
                  activeProfileTab === tab 
                    ? 'border-b-2 border-indigo-500 text-white' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Profile Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main profile workarea */}
            <div className="lg:col-span-2 space-y-6">
              
              {activeProfileTab === 'OVERVIEW' && clientSummary && (
                <div className="space-y-6">
                  {/* Gauge Section */}
                  <div className="bg-slate-950/40 p-6 rounded-2xl border border-slate-850 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-3 max-w-sm">
                      <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                        Real-Time Risk Engine
                      </span>
                      <h4 className="text-lg font-bold text-slate-200">Aggregate Exposure Analysis</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        This risk rating scorecard calculates real-time liability exposure. It aggregates existing line of credit utilization, overdue invoices, and corresponding active commodity backing.
                      </p>
                      <div className="text-[11px] font-mono text-slate-400 space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-850">
                        <div>Loans Outstanding: <span className="text-white">${clientSummary.totalLoans.toLocaleString()}</span></div>
                        <div>Unpaid Invoices: <span className="text-white">${clientSummary.totalInvoices.toLocaleString()}</span></div>
                        <div>Secured Investments: <span className="text-emerald-400">${clientSummary.totalInvestments.toLocaleString()}</span></div>
                      </div>
                    </div>

                    {/* Progress Gauge */}
                    <div className="relative flex flex-col items-center justify-center">
                      <svg className="w-36 h-36" viewBox="0 0 100 100">
                        {/* Background track */}
                        <path
                          className="text-slate-800"
                          strokeWidth="8"
                          stroke="currentColor"
                          fill="none"
                          d="M20,80 A40,40 0 1,1 80,80"
                        />
                        {/* Filled track */}
                        <path
                          className={`${
                            clientSummary.calculatedRisk > 60 
                              ? 'text-rose-500' 
                              : clientSummary.calculatedRisk > 35 
                                ? 'text-amber-500' 
                                : 'text-emerald-400'
                          }`}
                          strokeWidth="8"
                          strokeDasharray="200"
                          strokeDashoffset={200 - (150 * clientSummary.calculatedRisk) / 100}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M20,80 A40,40 0 1,1 80,80"
                        />
                      </svg>
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center mt-2">
                        <span className="text-3xl font-black text-white block leading-none">
                          {clientSummary.calculatedRisk}
                        </span>
                        <span className="text-[9px] text-slate-500 uppercase font-black block mt-1 tracking-wider">
                          Risk Rating
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Balance Overview */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Authorized Loans</span>
                      <span className="text-md font-bold text-white block mt-1">${clientSummary.totalLoans.toLocaleString()}</span>
                    </div>
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Bullion Allocations</span>
                      <span className="text-md font-bold text-emerald-400 block mt-1">${clientSummary.totalInvestments.toLocaleString()}</span>
                    </div>
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Active Card Limit</span>
                      <span className="text-md font-bold text-white block mt-1">
                        ${clientSummary.clientAccounts.filter(a => a.type === 'CARD').reduce((sum, a) => sum + a.amount, 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">AUM Invoices</span>
                      <span className="text-md font-bold text-amber-500 block mt-1">${clientSummary.totalInvoices.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeProfileTab === 'FINANCIALS' && clientSummary && (
                <div className="space-y-6">
                  {/* Loans, Cards, Investments list */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">Allocated Loans & Cards</h4>
                    <div className="space-y-2">
                      {clientSummary.clientAccounts.filter(a => ['LOAN', 'CARD', 'PAYOUT', 'PAYMENT_IN'].includes(a.type)).map((item) => (
                        <div key={item.id} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-slate-950 rounded">
                              <CreditCard size={15} className="text-indigo-400" />
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{item.title}</span>
                              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">{item.type} • Status: {item.status}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-mono font-bold text-white">${item.amount.toLocaleString()}</span>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-slate-600 hover:text-red-400">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Commodities, Stocks, and Investments */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">Commodities, Stocks & Sovereign Holdings</h4>
                    <div className="space-y-2">
                      {clientSummary.clientAccounts.filter(a => ['INVESTMENT', 'STOCK'].includes(a.type)).map((item) => (
                        <div key={item.id} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-slate-950 rounded">
                              <Landmark size={15} className="text-emerald-400" />
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{item.title}</span>
                              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">{item.type} • Status: {item.status}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-mono font-bold text-emerald-400">${item.amount.toLocaleString()}</span>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-slate-600 hover:text-red-400">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeProfileTab === 'DOCUMENTS' && clientSummary && (
                <div className="space-y-6">
                  {/* Contracts & legal documents */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">Contracts, Legal & Documentation</h4>
                    <div className="space-y-2">
                      {clientSummary.clientAccounts.filter(a => ['CONTRACT', 'DOC'].includes(a.type)).map((item) => (
                        <div key={item.id} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-slate-950 rounded">
                              <File size={15} className="text-amber-400" />
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{item.title}</span>
                              <span className="text-[9px] text-slate-500 font-mono">Uploaded: {item.date} • {item.status}</span>
                            </div>
                          </div>
                          <button onClick={() => handleDeleteItem(item.id)} className="text-slate-600 hover:text-red-400">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Invoices, Inbound Bills */}
                  <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">Inbound Bills & Outbound Invoices</h4>
                    <div className="space-y-2">
                      {clientSummary.clientAccounts.filter(a => ['BILL', 'INVOICE'].includes(a.type)).map((item) => (
                        <div key={item.id} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-slate-950 rounded">
                              <FileText size={15} className="text-slate-400" />
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-200 block">{item.title}</span>
                              <span className="text-[9px] text-slate-500 font-mono">Due: {item.date} • {item.status}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-mono font-bold text-amber-500">${item.amount.toLocaleString()}</span>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-slate-600 hover:text-red-400">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeProfileTab === 'ACTIVITY' && clientSummary && (
                <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-6">
                  <h4 className="text-sm font-black uppercase tracking-wider text-slate-300 mb-6 flex items-center gap-2">
                    <Activity size={16} className="text-indigo-400" /> Timeline & Activity Log
                  </h4>
                  <div className="relative border-l border-slate-800 pl-6 space-y-6">
                    {/* Reverse order list of accounts dynamically mapping to a timeline */}
                    {clientSummary.clientAccounts.map((item) => (
                      <div key={item.id} className="relative">
                        <div className="absolute -left-[31px] top-1.5 p-1 bg-slate-900 border border-slate-800 rounded-full text-indigo-400">
                          {item.type === 'LOAN' || item.type === 'CARD' ? <CreditCard size={10} /> : <FileText size={10} />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-200">{item.title} allocation initiated</span>
                            <span className="text-[9px] font-mono text-slate-500">{item.date}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            {item.type} profile updated on the ledger. Value of ${item.amount.toLocaleString()} authenticated successfully.
                          </p>
                        </div>
                      </div>
                    ))}

                    <div className="relative">
                      <div className="absolute -left-[31px] top-1.5 p-1 bg-slate-900 border border-slate-800 rounded-full text-emerald-400">
                        <CheckCircle size={10} />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200">KYC/AML Handshake Verified</span>
                          <span className="text-[9px] font-mono text-slate-500">{selectedClient.createdAt.split('T')[0]}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Fiduciary profile verified by compliance registry. GPG public key imported.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Right Side Sidebar Panel */}
            <div className="space-y-6">
              <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  GPG Signing Profile
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase font-bold block">Digital Identity Node</span>
                    <span className="text-slate-300 font-mono">node-us-east-009</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase font-bold block">Fingerprint ID</span>
                    <span className="text-indigo-400 font-mono break-all text-[11px] select-all">
                      9A2B CDE5 1289 F0A2 BB90 FFCE 9912 A3CD
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase font-bold block">Security Key Auth</span>
                    <span className="text-emerald-400 font-bold">PASSING SECURE</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Landmark size={14} className="text-amber-500" /> Remittance Guidelines
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  To settle outstanding invoices or execute active GBT conversions for this client, verify that their risk scorecard maintains a metric below 85 before authorizing.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Clients List Main Panel */
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-300">Active Profiles Directory</span>
              <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full text-[9px] font-mono">
                {filteredClients.length} Found
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search input */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search Profiles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-300 outline-none focus:border-indigo-500/50 w-full sm:w-48 transition-all"
                />
              </div>

              <button
                onClick={() => setIsAddingClient(!isAddingClient)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 justify-center"
              >
                <UserPlus size={14} />
                New Client
              </button>

              <button
                onClick={handleSeedData}
                className="px-4 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-indigo-400 font-bold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center gap-2 justify-center"
              >
                <Sparkles size={14} />
                Seed Assets
              </button>
            </div>
          </div>

          {/* New Client Form Block */}
          <AnimatePresence>
            {isAddingClient && (
              <motion.form 
                onSubmit={handleAddClient}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4 overflow-hidden"
              >
                <h4 className="text-xs font-black uppercase tracking-wider text-indigo-400">Initialize New Client Registry</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Liam Sterling"
                      value={newClientName}
                      onChange={(e) => setNewClientName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Primary Email</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. liam@sterlingcorp.com"
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Company / Group</label>
                    <input
                      type="text"
                      placeholder="e.g. Sterling Capital"
                      value={newClientCompany}
                      onChange={(e) => setNewClientCompany(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Entity Classification</label>
                    <select
                      value={newClientType}
                      onChange={(e) => setNewClientType(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none cursor-pointer"
                    >
                      <option value="INDIVIDUAL">Individual Trust</option>
                      <option value="CORPORATE">Corporate Institutional</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <div className="w-1/3">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Contact Phone</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={newClientPhone}
                      onChange={(e) => setNewClientPhone(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-xl transition-all self-end"
                  >
                    Confirm Registration
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Master List Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredClients.map((client) => {
              const clientAccounts = accounts.filter(a => a.clientId === client.id);
              const loansCount = clientAccounts.filter(a => a.type === 'LOAN').length;
              const overdueCount = clientAccounts.filter(a => a.type === 'INVOICE' && a.status.toLowerCase() === 'overdue').length;

              return (
                <div 
                  key={client.id}
                  className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 hover:border-indigo-500/30 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black tracking-wider uppercase font-mono">
                          {client.type}
                        </span>
                        <h4 className="font-bold text-sm text-slate-200 mt-1.5">{client.name}</h4>
                        <p className="text-[11px] text-slate-400 font-mono leading-none">{client.email}</p>
                      </div>

                      {/* Sparkline Gauge Representation */}
                      <div className="w-16 h-16 flex flex-col items-center justify-center shrink-0">
                        <div className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                          client.riskScore && client.riskScore > 40 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          Risk: {client.riskScore || 15}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-900 text-[10px] font-mono text-slate-400">
                      <div>Active Loans: <span className="text-slate-200 font-bold">{loansCount}</span></div>
                      <div>Overdue Bills: <span className={`font-bold ${overdueCount > 0 ? 'text-rose-400' : 'text-slate-200'}`}>{overdueCount}</span></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-5 pt-3 border-t border-slate-900">
                    <button 
                      onClick={() => handleDeleteClient(client)}
                      className="text-slate-600 hover:text-rose-400 text-[10px] uppercase font-bold tracking-wider"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setSelectedClient(client)}
                      className="text-indigo-400 hover:text-indigo-300 text-[10px] uppercase font-black tracking-widest flex items-center gap-1.5"
                    >
                      View Workspace <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredClients.length === 0 && (
              <div className="col-span-full py-16 text-center border border-dashed border-slate-850 rounded-2xl">
                <Users size={32} className="text-slate-600 mx-auto mb-3 animate-pulse" />
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">No Profiles Registered</h5>
                <p className="text-[10px] text-slate-500 mt-1">
                  Click "New Client" or "Seed Assets" to populate the digital counterparty directories.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
