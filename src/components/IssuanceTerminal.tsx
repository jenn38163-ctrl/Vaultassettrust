import React, { useState } from 'react';
import { FileText, Download, ShieldCheck, Database, FileKey2, CheckCircle2, RefreshCcw } from 'lucide-react';

const IssuanceTerminal: React.FC = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [docType, setDocType] = useState<string | null>(null);
    const [downloadSuccess, setDownloadSuccess] = useState(false);

    const masterNoteTemplate = `MASTER NOTE / DEBT INSTRUMENT TEMPLATE
(REMIC / FACILITY / PRIVATE PLACEMENT FORMAT)

SENIOR SECURED PROMISSORY NOTE
(REMIC-Eligible / Facility-Backed)

ISSUER:
JENNIFER-MARIE GARCIA REMIC INC.
A Delaware Corporation (Incorporated 02/25/2025)
Delaware File No.: 10110462
Principal Executive Office: 8200 Offenhauser Dr, Unit 139G, Reno, Nevada 89511
Registered Office (DE): 1209 Orange Street, Wilmington, Delaware 19801
Tax Status: S-Corporation
EIN: 33-2301645
LEI: 5493001KJTIIGC8Y1R12

NOTE INFORMATION
Title of Security: Senior Secured Interest-Bearing Note
CUSIP: TO BE ASSIGNED
ISIN: TO BE ASSIGNED
Issue Date: [__________]
Original Principal Amount: $[__________]
Interest Rate: [_____] % per annum (Fixed / Variable)
Interest Accrual: 30/360 / Actual/360 / Actual/365
Payment Frequency: Monthly / Quarterly / Semi-Annual / Annual
Maturity Date: [__________]

SECURITY & COLLATERAL
This Note is senior secured, collateralized by one or more of the following:
[X] Mortgage Loans
[X] Facility Receivables
[ ] Cash Flow Instruments
[ ] Trust Certificates
[X] Pooling & Servicing Agreement Assets

PAYING & ADMINISTRATIVE AGENT
CAF AGENT AND FACILITY LOANS
Reference No.: 033-16709
9 South Bybee Lane
Yerington, Nevada 89447

USE OF PROCEEDS
Proceeds of this Note shall be used for any lawful corporate purpose including:
Facility lending, Asset acquisition, REMIC pooling, Refinancing obligations.

GOVERNING LAW
This Note shall be governed by and construed in accordance with the laws of the State of Delaware.

ISSUER: JENNIFER-MARIE GARCIA REMIC INC.
By: Jennifer Garcia (Authorized Officer)
Date: _____________________________`;

    const handleDownload = (type: string, content: string) => {
        setIsGenerating(true);
        setDocType(type);
        setDownloadSuccess(false);

        setTimeout(() => {
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${type.replace(/ /g, '_').toLowerCase()}.txt`;
            a.click();
            URL.revokeObjectURL(url);
            setIsGenerating(false);
            setDownloadSuccess(true);
            setTimeout(() => setDownloadSuccess(false), 3000);
        }, 1500);
    };

    return (
        <div className="space-y-10 pb-20 max-w-7xl mx-auto animate-in fade-in duration-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <FileKey2 className="text-indigo-600" size={32} />
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Issuance Terminal</h2>
                    </div>
                    <p className="text-slate-500 font-medium italic">Document Generation & API Specifications for REMIC Tickers</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* PDF/Document Generators */}
                <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8">
                    <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                        <FileText size={20} className="text-indigo-500" /> Document Generation
                    </h3>
                    
                    <div className="space-y-4">
                        <button 
                            onClick={() => handleDownload('Master Note Template', masterNoteTemplate)}
                            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all group"
                        >
                            <div className="text-left">
                                <p className="font-black text-sm text-slate-900 uppercase tracking-widest group-hover:text-indigo-700 transition-colors">Master Note Template</p>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">REMIC / Facility / Private Placement Format</p>
                            </div>
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:shadow-md transition-all">
                                {isGenerating && docType === 'Master Note Template' ? <RefreshCcw size={16} className="animate-spin" /> : <Download size={16} />}
                            </div>
                        </button>

                        <button 
                            onClick={() => handleDownload('REMIC Pooling Agreement', 'REMIC Pooling & Servicing Agreement Language:\n\n[DRAFT CONTENT PENDING LEGAL REVIEW]')}
                            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all group"
                        >
                            <div className="text-left">
                                <p className="font-black text-sm text-slate-900 uppercase tracking-widest group-hover:text-indigo-700 transition-colors">REMIC Pooling & Servicing</p>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Addendum Language</p>
                            </div>
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:shadow-md transition-all">
                                {isGenerating && docType === 'REMIC Pooling Agreement' ? <RefreshCcw size={16} className="animate-spin" /> : <Download size={16} />}
                            </div>
                        </button>

                        <button 
                            onClick={() => handleDownload('CUSIP Cover Memo', 'CUSIP Global Services Application Cover Memo:\n\n[DRAFT CONTENT PENDING LEGAL REVIEW]')}
                            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all group"
                        >
                            <div className="text-left">
                                <p className="font-black text-sm text-slate-900 uppercase tracking-widest group-hover:text-indigo-700 transition-colors">CUSIP Application Memo</p>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Cover Letter Draft</p>
                            </div>
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:shadow-md transition-all">
                                {isGenerating && docType === 'CUSIP Cover Memo' ? <RefreshCcw size={16} className="animate-spin" /> : <Download size={16} />}
                            </div>
                        </button>
                    </div>

                    {downloadSuccess && (
                        <div className="mt-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-2 text-xs font-bold animate-in fade-in zoom-in duration-300">
                            <CheckCircle2 size={16} /> Document generated successfully
                        </div>
                    )}
                </div>

                {/* API Tester */}
                <div className="bg-slate-900 text-white border border-slate-800 rounded-[2.5rem] shadow-2xl p-8">
                     <h3 className="text-xl font-black uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                        <Database size={20} className="text-emerald-400" /> Ticker API Access
                    </h3>
                    
                    <p className="text-xs text-slate-400 font-medium mb-6">
                        Test the newly implemented REST endpoints for the institutional ticker stack.
                    </p>

                    <div className="space-y-3">
                        {['JMG-RSN25', 'JMG-RSN25-A', 'JMG-RSN25-B'].map(ticker => (
                            <div key={ticker} className="bg-slate-800 rounded-xl p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded">GET</span>
                                    <code className="text-xs font-mono text-slate-300">/api/v1/ticker/{ticker}</code>
                                </div>
                                <a 
                                    href={`/api/v1/ticker/${ticker}`} 
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
                                    title="Test Endpoint"
                                >
                                    <RefreshCcw size={14} />
                                </a>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 p-4 bg-indigo-900/40 border border-indigo-500/30 rounded-xl">
                        <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-2 flex items-center gap-1">
                            <ShieldCheck size={14} /> Security Note
                        </h4>
                        <p className="text-xs text-indigo-200/70">
                            In a production environment, these endpoints are protected by JWT Bearer Auth and API Keys.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IssuanceTerminal;
