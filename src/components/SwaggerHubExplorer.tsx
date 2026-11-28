import React, { useState, useEffect } from 'react';
import { 
  Search, Shield, Key, Webhook, Check, Copy, RefreshCw, Send, Sparkles, 
  ExternalLink, Layers, ArrowRight, ShieldCheck, ChevronRight, HelpCircle, 
  Folder, Database, Play, Lock, Eye, AlertCircle, Terminal, Server, CheckCircle2, ChevronDown
} from 'lucide-react';

interface SwaggerApiItem {
  id: string;
  name: string;
  title: string;
  description: string;
  version: string;
  type: 'API' | 'DOMAIN';
  visibility: 'PRIVATE | UNPUBLISHED' | 'PUBLIC | PUBLISHED';
  owner: string;
  specification: 'OAS3.0' | 'OAS2.0';
  paths: {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    summary: string;
    description: string;
    parameters?: { name: string; type: string; required: boolean; description: string }[];
    requestBody?: string;
    sampleResponse: any;
    apiEndpoint?: string; // actual live app endpoint if any
  }[];
}

const SWAGGER_CATALOG: SwaggerApiItem[] = [
  {
    id: 'ledger',
    name: 'ledger',
    title: 'Sovereign Trust OS Identity API',
    description: 'Identity, authentication, authorization, and governance services.',
    version: '1.0.0',
    type: 'API',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/api/v1/treasury/accounts',
        method: 'GET',
        summary: 'List Treasury Accounts Ledger',
        description: 'Retrieve real-time asset double-entry ledger accounts with current balances.',
        apiEndpoint: '/api/v1/treasury/accounts',
        sampleResponse: [
          { id: 'treasury-main-01', name: 'Main Sovereign Treasury', balance: 50000000.00, currency: 'USD', type: 'LIQUID_RESERVE' },
          { id: 'fiduciary-escrow-02', name: 'Jennifer Garcia Trust Escrow', balance: 2500000.00, currency: 'USD', type: 'ESCROW_TRUST' }
        ]
      },
      {
        path: '/api/v1/treasury/transfers',
        method: 'POST',
        summary: 'Execute Double-Entry Transfer',
        description: 'Initiate a secure transfer between two ledger accounts under the Sovereign Treasury enclave.',
        apiEndpoint: '/api/v1/treasury/transfers',
        requestBody: JSON.stringify({
          sourceAccountId: 'treasury-main-01',
          destinationAccountId: 'fiduciary-escrow-02',
          amount: 25000,
          currency: 'USD',
          reference: 'Fiduciary Distribution'
        }, null, 2),
        sampleResponse: {
          success: true,
          transactionId: 'TX-LEDGER-98012A',
          timestamp: new Date().toISOString(),
          status: 'SETTLED',
          ledgerEntries: [
            { accountId: 'treasury-main-01', type: 'DEBIT', amount: 25000 },
            { accountId: 'fiduciary-escrow-02', type: 'CREDIT', amount: 25000 }
          ]
        }
      }
    ]
  },
  {
    id: 'zendit',
    name: 'zendit',
    title: 'Sovereign Trust OS Identity API',
    description: 'Identity, authentication, authorization, and governance services.',
    version: '1.0.0',
    type: 'API',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/api/zendit/balance',
        method: 'GET',
        summary: 'Get Zendit Balance',
        description: 'Check active live balance and wallet currency directly from Zendit gateway.',
        apiEndpoint: '/api/zendit/balance',
        sampleResponse: {
          success: true,
          balance: 10450.75,
          currency: 'USD',
          status: 'ACTIVE',
          authorizedEnclave: 'Enclave-Secure-v3.2'
        }
      },
      {
        path: '/api/zendit/devices',
        method: 'GET',
        summary: 'List Verified Devices',
        description: 'Retrieve registered hardware enclaves and secondary devices mapped to your Zendit portal.',
        apiEndpoint: '/api/zendit/devices',
        sampleResponse: {
          success: true,
          devices: [
            { id: 'DEV-01', name: 'Primary Secure Enclave', status: 'AUTHORIZED', lastActive: new Date().toISOString() }
          ]
        }
      }
    ]
  },
  {
    id: 'payments',
    name: 'payments',
    title: 'Sovereign Trust OS Identity API',
    description: 'Identity, authentication, authorization, and governance services.',
    version: '1.0.0',
    type: 'API',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/api/wallet/giftcards',
        method: 'GET',
        summary: 'List Digital Vouchers',
        description: 'Retrieve user-owned gift cards, prepaid vouchers, and claims history from the secure ledger.',
        apiEndpoint: '/api/wallet/giftcards',
        sampleResponse: {
          success: true,
          giftcards: [
            { code: 'VIS-7590-8349-5445', amount: 50.00, brand: 'Visa eGift Card', status: 'ACTIVE' }
          ]
        }
      },
      {
        path: '/api/giftcards/redeem',
        method: 'POST',
        summary: 'Redeem Gift Card Voucher',
        description: 'Redeem or verify a claim code with PIN on the live digital marketplace.',
        apiEndpoint: '/api/giftcards/redeem',
        requestBody: JSON.stringify({
          claimCode: 'VIS-7590-8349-5445',
          pin: '1305'
        }, null, 2),
        sampleResponse: {
          success: true,
          message: 'Voucher successfully redeemed for $50.00! Funds deposited to Sovereign Treasury.',
          amount: 50.00,
          currency: 'USD'
        }
      }
    ]
  },
  {
    id: 'IdentityApi',
    name: 'IdentityApi',
    title: 'Sovereign Trust OS Identity API',
    description: 'Identity, authentication, authorization, and governance services.',
    version: '1.0.0',
    type: 'API',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/api/v1/security/readiness',
        method: 'GET',
        summary: 'Check HSM Key Security Status',
        description: 'Inspect Key rotation, compliance algorithms, and hardware security module entropy.',
        apiEndpoint: '/api/v1/security/readiness',
        sampleResponse: {
          status: 'COMPLIANT',
          hsmReady: true,
          entropyScore: 0.9998,
          lastRotation: '2026-08-01T12:00:00Z',
          keyStrength: 'AES-256-GCM / RSA-4096'
        }
      }
    ]
  },
  {
    id: 'webhooks',
    name: 'webhooks',
    title: 'Webhooks',
    description: 'Shared webhook definitions for Sovereign Trust OS.',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/webhooks/payload',
        method: 'POST',
        summary: 'Generic Event Payload Structure',
        description: 'Standard JSON structure for all event mesh messages delivered by webhooks.',
        sampleResponse: {
          eventId: 'EVT-9081-XX',
          eventType: 'transaction.settled',
          timestamp: new Date().toISOString(),
          version: '1.0.0',
          data: {
            referenceId: 'REF-890123',
            amount: 150.00,
            currency: 'USD'
          }
        }
      }
    ]
  },
  {
    id: 'Pagination',
    name: 'Pagination',
    title: 'Pagination',
    description: 'Pagination - [1.0.0]',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/schemas/Pagination',
        method: 'GET',
        summary: 'Pagination Parameters Object',
        description: 'Standard pagination component schema for search and directory queries.',
        sampleResponse: {
          currentPage: 1,
          pageSize: 25,
          totalRecords: 128,
          totalPages: 6,
          hasNextPage: true,
          hasPreviousPage: false
        }
      }
    ]
  },
  {
    id: 'Headers',
    name: 'Headers',
    title: 'Common Headers',
    description: 'Shared HTTP headers for Sovereign Trust OS.',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/schemas/CommonHeaders',
        method: 'GET',
        summary: 'Standard Security Headers',
        description: 'Required global HTTP headers for authentication and anti-tampering validation.',
        sampleResponse: {
          'X-Sovereign-Timestamp': '1714902189',
          'X-Sovereign-Signature': '0x89abf726da391b...',
          'Authorization': 'Bearer jmgr_live_xxxxxxxxxxx'
        }
      }
    ]
  },
  {
    id: 'ErrorResponses',
    name: 'ErrorResponses',
    title: 'Error Responses',
    description: 'Standard reusable error responses for Sovereign Trust OS.',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/schemas/ErrorResponse',
        method: 'GET',
        summary: 'RFC 7807 Problem Detail Object',
        description: 'Standard reusable error response schema supporting semantic tracing.',
        sampleResponse: {
          type: 'https://errors.jmgrco.com/invalid-parameter',
          title: 'Invalid Request Parameter',
          status: 400,
          detail: 'The provided field value did not pass validation.',
          instance: '/api/v1/treasury/transfers',
          errorCode: 'ERR_VAL_041',
          timestamp: new Date().toISOString()
        }
      }
    ]
  },
  {
    id: 'CommonSchemas',
    name: 'CommonSchemas',
    title: 'Common Schemas',
    description: 'Common Schemas - [1.0.0]',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/schemas/CommonObject',
        method: 'GET',
        summary: 'Audited Database Entity Schema',
        description: 'Standard auditing base properties appended to core database schemas.',
        sampleResponse: {
          createdAt: '2026-08-01T00:00:00.000Z',
          updatedAt: '2026-08-01T15:30:22.000Z',
          createdBy: 'system_enclave_user_02',
          isArchived: false
        }
      }
    ]
  },
  {
    id: 'authentication',
    name: 'authentication',
    title: 'Authentication Domain',
    description: 'Shared authentication components for Sovereign Trust OS.',
    version: '1.0.0',
    type: 'DOMAIN',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/schemas/Credentials',
        method: 'GET',
        summary: 'OAuth Token Response Schema',
        description: 'JSON Token exchange schema layout.',
        sampleResponse: {
          token_type: 'Bearer',
          access_token: 'jmgr_oauth_xxxxxx',
          expires_in: 3600,
          scope: 'identity.read ledger.write'
        }
      }
    ]
  },
  {
    id: 'us-backend-api-specifications',
    name: 'us-backend-api-specifications',
    title: 'us-backend-api-specifications',
    description: 'us-backend-api-specifications - [1.0.35]',
    version: '1.0.35',
    type: 'API',
    visibility: 'PRIVATE | UNPUBLISHED',
    owner: 'jennifermariegarciar-a85',
    specification: 'OAS3.0',
    paths: [
      {
        path: '/api/v1/specifications/core',
        method: 'GET',
        summary: 'Sovereign Trust OS Build Specs metadata',
        description: 'List current deployment configurations, server limits, and endpoints indices.',
        sampleResponse: {
          systemVersion: 'v1.0.35',
          environment: 'production',
          activeClusters: ['GCP-US-EAST1'],
          activeSpecsCount: 11
        }
      }
    ]
  }
];

export function SwaggerHubExplorer() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'API' | 'DOMAIN'>('ALL');
  const [selectedApi, setSelectedApi] = useState<SwaggerApiItem | null>(null);
  const [selectedPathIndex, setSelectedPathIndex] = useState<number>(0);
  
  // Try it out Playground States
  const [playgroundBody, setPlaygroundBody] = useState('');
  const [playgroundResult, setPlaygroundResult] = useState<any | null>(null);
  const [playgroundLoading, setPlaygroundLoading] = useState(false);
  const [isCopied, setIsCopied] = useState<string | null>(null);

  // Initialize selected path body
  useEffect(() => {
    if (selectedApi) {
      const activePath = selectedApi.paths[selectedPathIndex || 0];
      if (activePath && activePath.requestBody) {
        setPlaygroundBody(activePath.requestBody);
      } else {
        setPlaygroundBody('');
      }
      setPlaygroundResult(activePath?.sampleResponse || null);
    }
  }, [selectedApi, selectedPathIndex]);

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(label);
    setTimeout(() => setIsCopied(null), 2000);
  };

  const executePlaygroundCall = async () => {
    if (!selectedApi) return;
    const activePath = selectedApi.paths[selectedPathIndex];
    if (!activePath) return;

    if (!activePath.apiEndpoint) {
      // Simulate static domain schema fetch
      setPlaygroundLoading(true);
      setTimeout(() => {
        setPlaygroundLoading(false);
        setPlaygroundResult({
          meta: {
            simulation: true,
            schemaId: selectedApi.id,
            resolvedPath: activePath.path,
            queriedAt: new Date().toISOString()
          },
          schemaPayload: activePath.sampleResponse
        });
      }, 500);
      return;
    }

    setPlaygroundLoading(true);
    setPlaygroundResult(null);

    try {
      const isPost = activePath.method === 'POST';
      const options: RequestInit = {
        method: activePath.method,
        headers: {
          'Content-Type': 'application/json'
        }
      };

      if (isPost && playgroundBody) {
        options.body = playgroundBody;
      }

      const response = await fetch(activePath.apiEndpoint, options);
      const data = await response.json();
      setPlaygroundResult(data);
    } catch (err: any) {
      setPlaygroundResult({
        success: false,
        error: err.message || 'Connection failed. Ensure the server is running.',
        suggestion: 'This is a live API gateway call. Check your parameters.'
      });
    } finally {
      setPlaygroundLoading(false);
    }
  };

  const filteredApis = SWAGGER_CATALOG.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.title.toLowerCase().includes(search.toLowerCase()) ||
                          item.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'ALL' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-[2.5rem] p-6 text-slate-900 shadow-sm font-sans">
      {/* SmartBear / Swagger Branded Sub-Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 pb-6 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2.5 h-2.5 rounded-full bg-[#46C3B3] animate-pulse"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
              SmartBear SwaggerHub Integration
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2 uppercase italic">
            <span className="text-[#46C3B3]">SwaggerHub</span> Private API Registry
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Visual workspace of Jennifer Marie Garcia (<code className="bg-slate-200 text-indigo-700 px-1 py-0.5 rounded text-[11px] font-mono">jennifermariegarciar-a85</code>) mapping published open-spec governance microservices.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono bg-slate-200 border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-slate-700">
            SHOWING 1-11 OF 11 SPECS
          </span>
          <a 
            href="https://app.swaggerhub.com/myapis" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 bg-[#46C3B3] hover:bg-[#399E91] text-white rounded-xl transition text-[10px] font-black uppercase tracking-wider shadow-md shadow-emerald-950/10"
          >
            Open SwaggerHub <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Main Grid Layout: Left List, Right Expanded View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Spec List with search and filter */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search specs by name or keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-[#46C3B3] transition font-mono"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Filter By Type</span>
              <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200/50">
                {(['ALL', 'API', 'DOMAIN'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                      filterType === type 
                        ? 'bg-white text-slate-900 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 no-scrollbar">
            {filteredApis.map((item) => {
              const isSelected = selectedApi?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedApi(item);
                    setSelectedPathIndex(0);
                  }}
                  className={`border text-left p-4 rounded-2xl cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-900/10' 
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md ${
                          item.type === 'API' 
                            ? (isSelected ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-600')
                            : (isSelected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-50 text-emerald-600')
                        }`}>
                          {item.type}
                        </span>
                        <span className="text-[9px] font-mono opacity-60">OAS 3.0</span>
                      </div>
                      <h3 className={`text-xs font-black uppercase tracking-tight font-mono ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                        {item.owner}/{item.name}
                      </h3>
                    </div>

                    <span className="text-[8px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded-md font-semibold">
                      PRIVATE
                    </span>
                  </div>

                  <h4 className={`text-sm font-bold tracking-tight mb-1 ${isSelected ? 'text-indigo-200' : 'text-slate-800'}`}>
                    {item.title}
                  </h4>
                  <p className={`text-[11px] line-clamp-2 ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                    {item.description}
                  </p>
                </div>
              );
            })}

            {filteredApis.length === 0 && (
              <div className="p-8 bg-white border border-dashed border-slate-200 rounded-3xl text-center text-slate-400">
                <AlertCircle className="mx-auto mb-2 text-slate-300" size={24} />
                <p className="text-xs font-bold font-mono">No matching Swagger specs found</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Swagger UI Explorer Panel */}
        <div className="xl:col-span-7">
          {selectedApi ? (
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm space-y-6 animate-in fade-in duration-300">
              {/* Header Spec Info */}
              <div className="border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-1 rounded-xl font-bold">
                      {selectedApi.owner}
                    </span>
                    <span className="text-slate-300">/</span>
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-800 px-2.5 py-1 rounded-xl font-black">
                      {selectedApi.name}
                    </span>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest bg-[#46C3B3]/10 text-[#2C7B71] border border-[#46C3B3]/20 px-2.5 py-1 rounded-full">
                    Swagger Private Spec v{selectedApi.version}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">{selectedApi.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{selectedApi.description}</p>
              </div>

              {/* Path Tabs */}
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-3">
                  API Paths & Endpoint Schemas ({selectedApi.paths.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedApi.paths.map((p, idx) => {
                    const isActive = selectedPathIndex === idx;
                    const methodColors = {
                      GET: 'bg-emerald-500 text-white border-emerald-600',
                      POST: 'bg-indigo-600 text-white border-indigo-700',
                      PUT: 'bg-amber-500 text-white border-amber-600',
                      DELETE: 'bg-rose-600 text-white border-rose-700'
                    };
                    return (
                      <button
                        key={p.path}
                        onClick={() => setSelectedPathIndex(idx)}
                        className={`px-3 py-2 border rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all ${
                          isActive 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${
                          isActive ? 'bg-white text-slate-900' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {p.method}
                        </span>
                        {p.path}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Path Visualizer */}
              {selectedApi.paths[selectedPathIndex] && (
                <div className="space-y-6 border-t border-slate-100 pt-5">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">
                      Endpoint Summary
                    </h4>
                    <p className="text-xs font-bold text-slate-700">
                      {selectedApi.paths[selectedPathIndex].summary}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {selectedApi.paths[selectedPathIndex].description}
                    </p>
                  </div>

                  {/* Schema Details */}
                  {selectedApi.paths[selectedPathIndex].requestBody && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Request Body Schema (JSON)</span>
                        <button 
                          onClick={() => handleCopyText(selectedApi.paths[selectedPathIndex].requestBody || '', 'req')}
                          className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
                        >
                          {isCopied === 'req' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                          {isCopied === 'req' ? 'Copied Request Schema!' : 'Copy Schema'}
                        </button>
                      </div>
                      <textarea
                        value={playgroundBody}
                        onChange={(e) => setPlaygroundBody(e.target.value)}
                        rows={6}
                        className="w-full bg-slate-950 text-slate-100 p-4 rounded-2xl font-mono text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  )}

                  {/* TRY IT OUT GATEWAY RUNNER */}
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-500/10 text-indigo-600 rounded-xl">
                          <Terminal size={16} />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Interactive API Playground</h4>
                          <p className="text-[10px] text-slate-500 font-medium">
                            {selectedApi.paths[selectedPathIndex].apiEndpoint 
                              ? `Live endpoint: ${selectedApi.paths[selectedPathIndex].apiEndpoint}`
                              : 'Resolves static schema object.'}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={executePlaygroundCall}
                        disabled={playgroundLoading}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10 disabled:opacity-50"
                      >
                        {playgroundLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play size={12} />}
                        {selectedApi.paths[selectedPathIndex].apiEndpoint ? 'Execute API Request' : 'Fetch Spec Object'}
                      </button>
                    </div>

                    {playgroundResult && (
                      <div className="space-y-2 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-slate-400 uppercase tracking-widest font-mono">Gateway Execution Log:</span>
                          <span className="font-mono text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md">
                            HTTP 200 OK
                          </span>
                        </div>

                        <div className="relative bg-slate-950 text-slate-100 rounded-2xl p-4 font-mono text-[11px] max-h-60 overflow-y-auto no-scrollbar shadow-inner">
                          <button
                            onClick={() => handleCopyText(JSON.stringify(playgroundResult, null, 2), 'res')}
                            className="absolute top-3 right-3 p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition"
                            title="Copy Response"
                          >
                            {isCopied === 'res' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          </button>
                          <pre>{JSON.stringify(playgroundResult, null, 2)}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white border border-dashed border-slate-200 rounded-[3rem] text-slate-400">
              <Layers size={40} className="text-slate-300 mb-3" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-1">Select an OpenAPI Specification</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Choose a private Sovereign Trust OS endpoint spec from the left panel to inspect Swagger schemas, routes, and execute test requests.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
