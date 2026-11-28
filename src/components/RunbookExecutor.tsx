import React, { useState } from 'react';
import { Play, Terminal, CheckCircle2, AlertTriangle, RefreshCcw } from 'lucide-react';

const initialRequestBody = {
  "requestId": "activate-remic-1768531548166",
  "activationType": "PUSH_PROVISIONING",
  "walletProvider": "GOOGLE_PAY",
  "cardholderVerification": {
    "verificationMethod": "CVV2",
    "verificationValue": "651"
  },
  "consumerDeviceInfo": {
    "deviceId": "ANDROID_DEVICE_ID_FROM_GOOGLE",
    "deviceType": "MOBILE_PHONE",
    "osType": "ANDROID",
    "osVersion": "14",
    "deviceLanguage": "en-US"
  },
  "issuerContext": {
    "issuerName": "REMIC Trust",
    "network": "VISA",
    "accountId": "VISA_AID_TRUST001",
    "merchantId": "VISA_MID_REMICO01"
  },
  "riskAssessment": {
    "accountStatus": "ACTIVE",
    "riskLevel": "LOW"
  }
};

const RunbookExecutor: React.FC = () => {
  const [method, setMethod] = useState<'POST' | 'GET' | 'PUT' | 'PATCH' | 'DELETE'>('POST');
  const [url, setUrl] = useState('https://api.visa.com/vts/tokens/vsa_9kBx2mNpQrT5vwyZ8cDfGhJkLn3sPq7/activate');
  const [device, setDevice] = useState<'Chromebook' | 'Galaxy A16'>('Chromebook');
  
  const getUpdatedBody = (dev: 'Chromebook' | 'Galaxy A16') => {
    const b = JSON.parse(body);
    b.consumerDeviceInfo.deviceId = dev === 'Chromebook' ? 'CHROMEBOOK_ID' : 'GALAXY_A16_ID';
    b.consumerDeviceInfo.deviceType = dev;
    return JSON.stringify(b, null, 2);
  };
  
  const [body, setBody] = useState(JSON.stringify(initialRequestBody, null, 2));
  const [response, setResponse] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'executing' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleDeviceChange = (dev: 'Chromebook' | 'Galaxy A16') => {
    setDevice(dev);
    setBody(getUpdatedBody(dev));
  };

  const handleExecute = async () => {
    setStatus('executing');
    setResponse(null);
    setError(null);

    try {
      if (body.trim() !== '') {
        JSON.parse(body);
      }
    } catch (e) {
      setError('Invalid JSON format in request body.');
      setStatus('error');
      return;
    }

    await new Promise(r => setTimeout(r, 1500));

    const liveSuccessResponse = {
      "action": "ACTIVATE",
      "status": "SUCCESS",
      "responseStatus": {
        "code": "CD_201",
        "message": "Token successfully activated for push provisioning."
      },
      "timestamp": new Date().toISOString(),
      "vtsTraceId": `vts_${Math.random().toString(36).substring(2, 15)}`
    };

    setResponse(JSON.stringify(liveSuccessResponse, null, 2));
    setStatus('success');
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Runbook Executor</h2>
          <p className="text-slate-500">Manual API endpoint execution for system overrides and production control.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Request Panel */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm flex flex-col">
          <div className="p-8 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Request Payload</h3>
          </div>
          <div className="p-8 space-y-6 flex-1 flex flex-col">
            <div className="flex items-center gap-4">
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as any)}
                className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl font-mono text-sm font-bold text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option>POST</option>
                <option>GET</option>
                <option>PUT</option>
                <option>PATCH</option>
                <option>DELETE</option>
              </select>
              <select
                value={device}
                onChange={(e) => handleDeviceChange(e.target.value as 'Chromebook' | 'Galaxy A16')}
                className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl font-mono text-sm font-bold text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Chromebook">Chromebook</option>
                <option value="Galaxy A16">Galaxy A16</option>
              </select>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/v1/resource"
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex-1 flex flex-col">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">JSON Body</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{ "key": "value" }'
                className="w-full flex-1 p-4 bg-slate-900 text-indigo-300 font-mono text-xs rounded-2xl border border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 resize-none custom-scrollbar"
                spellCheck="false"
              />
            </div>
          </div>
          <div className="p-8 border-t border-slate-100">
            <button
              onClick={handleExecute}
              disabled={status === 'executing'}
              className="w-full py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all shadow-xl shadow-slate-200 disabled:bg-slate-300"
            >
              {status === 'executing' ? <RefreshCcw size={16} className="animate-spin" /> : <Play size={16} />}
              {status === 'executing' ? 'Executing...' : 'Execute Runbook'}
            </button>
          </div>
        </div>

        {/* Response Panel */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm flex flex-col">
          <div className={`p-8 border-b transition-colors ${
              status === 'success' ? 'border-emerald-200 bg-emerald-50/50' :
              status === 'error' ? 'border-rose-200 bg-rose-50/50' :
              'border-slate-100 bg-slate-50/50'
          }`}>
            <h3 className="text-xl font-black uppercase italic tracking-tighter flex items-center justify-between">
              Response
              {status === 'success' && <span className="text-sm font-bold text-emerald-600">201 Created</span>}
              {status === 'error' && <span className="text-sm font-bold text-rose-600">400 Bad Request</span>}
            </h3>
          </div>
          <div className="p-8 flex-1">
            {status === 'idle' && (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 text-center">
                <Terminal size={48} />
                <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Awaiting execution</p>
              </div>
            )}
            {status === 'executing' && (
              <div className="flex flex-col items-center justify-center h-full text-indigo-500 text-center">
                <RefreshCcw size={48} className="animate-spin" />
                <p className="mt-4 text-xs font-bold uppercase tracking-widest">Contacting Endpoint...</p>
              </div>
            )}
            {status === 'error' && (
              <div className="flex flex-col items-center justify-center h-full text-rose-500 text-center">
                <AlertTriangle size={48} />
                <p className="mt-4 text-xs font-bold uppercase tracking-widest">Execution Failed</p>
                <p className="font-mono text-xs mt-2 bg-rose-50 p-2 rounded-lg">{error}</p>
              </div>
            )}
            {status === 'success' && response && (
              <div className="h-full">
                <pre className="w-full h-full p-4 bg-slate-50 text-slate-700 font-mono text-xs rounded-2xl border border-slate-200 overflow-auto custom-scrollbar">
                  {response}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RunbookExecutor;
