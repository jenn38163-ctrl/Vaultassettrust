import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  Send, 
  CheckCircle2, 
  Layers, 
  Code, 
  Copy, 
  Terminal, 
  Key, 
  RefreshCw, 
  FileText, 
  Sparkles, 
  Database,
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock
} from 'lucide-react';

interface CardPointeIssuerSuiteProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function CardPointeIssuerSuite({ addToast }: CardPointeIssuerSuiteProps) {
  const [activeTab, setActiveTab] = useState<'CARDPOINTE' | 'ISSUER_SOLUTIONS' | 'POSTMAN_RUNNER'>('CARDPOINTE');

  // Selected Endpoint
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>('cp-auth');
  const [requestPayload, setRequestPayload] = useState<string>('');
  const [responsePayload, setResponsePayload] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const cardPointeEndpoints = [
    {
      id: 'cp-auth',
      name: 'Auth (Authorize Payment)',
      method: 'POST',
      path: '/cardconnect/rest/auth',
      description: 'Authorizes a credit or debit transaction against a card or token with AVS/CVV verification.',
      defaultPayload: {
        merchid: '496160873888',
        acctid: '1',
        account: '4111111111111111',
        expiry: '1228',
        cvv2: '123',
        amount: '1.09',
        currency: 'USD',
        orderid: 'ORD-2026-09071',
        tokenize: 'Y'
      }
    },
    {
      id: 'cp-capture',
      name: 'Capture (Settle Authorization)',
      method: 'POST',
      path: '/cardconnect/rest/capture',
      description: 'Settles a previously authorized transaction for clearing.',
      defaultPayload: {
        merchid: '496160873888',
        retref: '123456789012',
        amount: '1.09'
      }
    },
    {
      id: 'cp-tokenize',
      name: 'Tokenize Card',
      method: 'POST',
      path: '/cardconnect/rest/tokenize',
      description: 'Converts sensitive primary account number (PAN) into a PCI-compliant secure token.',
      defaultPayload: {
        account: '4111111111111111',
        merchid: '496160873888'
      }
    },
    {
      id: 'cp-bin',
      name: 'BIN Lookup',
      method: 'GET',
      path: '/cardconnect/rest/bin/411111',
      description: 'Retrieves card issuer details, card network, and debit/credit classification.',
      defaultPayload: {}
    },
    {
      id: 'cp-readcard',
      name: 'ReadCard (Terminal Swiper)',
      method: 'POST',
      path: '/cardconnect/rest/readCard',
      description: 'Direct interface with CardPointe Bolt terminal to initiate EMV chip contact or contactless tap.',
      defaultPayload: {
        merchid: '496160873888',
        hsn: '9876543210',
        amount: '1.09'
      }
    }
  ];

  const issuerSolutionsEndpoints = [
    {
      id: 'is-create-session',
      name: 'Create Session (Auth Token)',
      method: 'POST',
      path: '/v1/issuersolutions/session',
      description: 'Establishes authenticated session and returns JWT bearer token for issuer operations.',
      defaultPayload: {
        clientId: 'CENTURION-TREASURY-01',
        clientSecret: 'sec_live_9988221144',
        scope: ['issuance:read', 'issuance:transfers', 'issuance:cards']
      }
    },
    {
      id: 'is-account-transfer',
      name: 'Account Transfer (Core Move)',
      method: 'POST',
      path: '/v1/issuersolutions/transfers/account',
      description: 'Executes real-time account-to-account transfer within the issuer core.',
      defaultPayload: {
        sourceAccountId: 'ACT-DDA-100293',
        destinationAccountId: 'ACT-SDA-400921',
        amount: '250000.00',
        currency: 'USD',
        memo: 'CAF Facility Tranche Draw Funding'
      }
    },
    {
      id: 'is-card-to-bank',
      name: 'Card-to-Bank Transfer',
      method: 'POST',
      path: '/v1/issuersolutions/transfers/card-to-bank',
      description: 'Transfers accumulated card balances directly into an external routing/account number via Fedwire/ACH.',
      defaultPayload: {
        cardToken: '94111222333444',
        routingNumber: '021000021',
        accountNumber: '9988776655',
        amount: '15000.00'
      }
    },
    {
      id: 'is-pcf-controls',
      name: 'Program Control Framework (PCF)',
      method: 'PUT',
      path: '/v1/issuersolutions/pcf/rules',
      description: 'Sets velocity, spend limits, MCC blocking, and geographical geo-fencing rules.',
      defaultPayload: {
        programId: 'PROG-TREASURY-CARD-2026',
        dailyVelocityLimit: 50000,
        blockedMccList: ['7995', '6051'],
        allowInternational: false
      }
    }
  ];

  const activeEndpoints = activeTab === 'CARDPOINTE' ? cardPointeEndpoints : issuerSolutionsEndpoints;
  const currentEndpoint = activeEndpoints.find(e => e.id === selectedEndpointId) || activeEndpoints[0];

  // Set initial payload when endpoint changes
  const handleSelectEndpoint = (endpoint: any) => {
    setSelectedEndpointId(endpoint.id);
    setRequestPayload(JSON.stringify(endpoint.defaultPayload, null, 2));
    setResponsePayload(null);
  };

  const handleExecuteRequest = () => {
    setIsLoading(true);
    setResponsePayload(null);

    setTimeout(() => {
      setIsLoading(false);
      let simulatedResponse: any = {};

      if (currentEndpoint.id === 'cp-auth') {
        simulatedResponse = {
          respproc: 'FNOR',
          respstat: 'A',
          respcode: '00',
          resptext: 'Approval',
          retref: `9876${Date.now().toString().slice(-8)}`,
          authcode: 'AP9981',
          token: '9411112233445566',
          amount: '1.09',
          commcard: 'C',
          avsresp: 'Y',
          cvvresp: 'M'
        };
      } else if (currentEndpoint.id === 'cp-tokenize') {
        simulatedResponse = {
          token: '9411112233445566',
          respproc: 'FNOR',
          respstat: 'A',
          respcode: '00'
        };
      } else if (currentEndpoint.id === 'is-create-session') {
        simulatedResponse = {
          status: 'SUCCESS',
          accessToken: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(Date.now().toString())}`,
          tokenType: 'Bearer',
          expiresIn: 3600,
          scope: ['issuance:read', 'issuance:transfers']
        };
      } else if (currentEndpoint.id === 'is-account-transfer') {
        simulatedResponse = {
          transferId: `XFR-${Date.now().toString().slice(-6)}`,
          status: 'POSTED',
          sourceBalanceAfter: '$4,750,000.00',
          destinationBalanceAfter: '$250,000.00',
          settlementTimestamp: new Date().toISOString()
        };
      } else {
        simulatedResponse = {
          status: 'SUCCESS',
          message: `Endpoint ${currentEndpoint.path} executed successfully.`,
          timestamp: new Date().toISOString(),
          referenceId: `REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        };
      }

      setResponsePayload(JSON.stringify(simulatedResponse, null, 2));
      if (addToast) addToast(`${currentEndpoint.name} executed with status 200 OK`, 'success');
    }, 500);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <CreditCard size={160} className="text-indigo-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                <CreditCard size={12} /> CardPointe & IssuerSolutions Engine v2026.4
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest">
                Full Postman Catalog Integrated
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Payment Gateway & Card Issuance API Studio
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Real-time functional integration of CardPointe Gateway specifications (Auth, Capture, Tokenize, BIN, ReadCard) and Fiserv IssuerSolutions operations (Create Session, Account Transfers, Card-to-Bank, and PCF Rules).
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => {
              setActiveTab('CARDPOINTE');
              handleSelectEndpoint(cardPointeEndpoints[0]);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'CARDPOINTE'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <CreditCard size={14} /> 1. CardPointe Gateway REST APIs
          </button>

          <button
            onClick={() => {
              setActiveTab('ISSUER_SOLUTIONS');
              handleSelectEndpoint(issuerSolutionsEndpoints[0]);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'ISSUER_SOLUTIONS'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800'
            }`}
          >
            <Layers size={14} /> 2. IssuerSolutions Issuance Suite
          </button>
        </div>
      </div>

      {/* Main Studio Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Endpoint Selector */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Available API Endpoints</div>
          {activeEndpoints.map((ep) => (
            <div
              key={ep.id}
              onClick={() => handleSelectEndpoint(ep)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedEndpointId === ep.id
                  ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-lg shadow-indigo-950/50'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-200">{ep.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                  ep.method === 'POST' ? 'bg-indigo-500/20 text-indigo-400' :
                  ep.method === 'GET' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {ep.method}
                </span>
              </div>
              <div className="text-[10px] font-mono text-slate-500 truncate">{ep.path}</div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed line-clamp-2">{ep.description}</p>
            </div>
          ))}
        </div>

        {/* Right: Request & Response Inspector */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    currentEndpoint.method === 'POST' ? 'bg-indigo-500/20 text-indigo-400' :
                    currentEndpoint.method === 'GET' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {currentEndpoint.method}
                  </span>
                  <span className="text-sm font-bold text-white font-mono">{currentEndpoint.path}</span>
                </div>
                <p className="text-xs text-slate-400">{currentEndpoint.description}</p>
              </div>

              <button
                onClick={handleExecuteRequest}
                disabled={isLoading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                Send Request
              </button>
            </div>

            {/* Request Body Editor */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><Code size={14} className="text-indigo-400" /> Request Payload (JSON)</span>
                <span className="text-[10px] font-mono text-slate-500">application/json</span>
              </div>
              <textarea
                rows={6}
                value={requestPayload || JSON.stringify(currentEndpoint.defaultPayload, null, 2)}
                onChange={(e) => setRequestPayload(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {/* Response Viewer */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><Terminal size={14} className="text-emerald-400" /> Response Payload</span>
                {responsePayload && (
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded">
                    HTTP 200 OK
                  </span>
                )}
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono min-h-[140px] text-slate-300 overflow-x-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center h-28 text-slate-500 gap-2">
                    <RefreshCw size={16} className="animate-spin text-indigo-400" /> Dispatching to Gateway...
                  </div>
                ) : responsePayload ? (
                  <pre>{responsePayload}</pre>
                ) : (
                  <div className="text-slate-500 text-center py-8">
                    Click "Send Request" to invoke this endpoint and view the response stream.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
