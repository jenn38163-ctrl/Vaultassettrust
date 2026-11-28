import React, { useState, useRef } from 'react';
import { FileText, Download, DollarSign, Send, CreditCard, User, Building, Briefcase } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function PaymentInvoiceGenerator() {
  const [recipientName, setRecipientName] = useState('Client / Company Name');
  const [amount, setAmount] = useState('5000.00');
  const [memo, setMemo] = useState('Software development services and IP development compensation');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });

  const invoiceRef = useRef<HTMLDivElement>(null);

  const generatePDF = async () => {
    if (!invoiceRef.current) return;
    try {
      const canvas = await html2canvas(invoiceRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${recipientName.replace(/\s+/g, '_')}_${invoiceDate}.pdf`);
    } catch (e) {
      console.error('PDF generation error:', e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="text-emerald-400" />
            Professional Payment Request / Invoice
          </h2>
          <p className="text-sm text-slate-400">Generate a formal invoice for software/IP development services</p>
        </div>
        <button 
          onClick={generatePDF}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold transition-all cursor-pointer"
        >
          <Download size={16} />
          Export to PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor Settings */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">Invoice Details</h3>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Bill To (Recipient)</label>
              <input 
                type="text" 
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-sm mt-1 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Amount (USD)</label>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-sm mt-1 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Description / Memo</label>
              <textarea 
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-sm mt-1 focus:border-emerald-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Issue Date</label>
                <input 
                  type="date" 
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-sm mt-1 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Due Date</label>
                <input 
                  type="date" 
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white text-sm mt-1 focus:border-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview / Rendered Invoice */}
        <div className="lg:col-span-2 bg-slate-800 p-6 rounded-xl overflow-x-auto flex justify-center items-start border border-slate-700">
          <div 
            ref={invoiceRef}
            className="bg-white text-slate-900 w-full max-w-[800px] p-10 rounded shadow-lg flex flex-col space-y-8"
            style={{ minHeight: '800px' }}
          >
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-200 pb-6">
              <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">INVOICE</h1>
                <p className="text-sm text-slate-500 mt-1 font-medium tracking-wide">INV-{Math.floor(Date.now() / 1000).toString().slice(-6)}</p>
              </div>
              <div className="text-right space-y-1">
                <h2 className="text-lg font-bold text-slate-800">Jenn</h2>
                <p className="text-sm text-slate-600">Software & IP Developer</p>
                <p className="text-sm text-slate-600">jenn38163@gmail.com</p>
              </div>
            </div>

            {/* Bill To & Dates */}
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Bill To</p>
                <h3 className="text-lg font-bold text-slate-800">{recipientName}</h3>
              </div>
              <div className="text-right space-y-2">
                <div className="flex justify-end gap-6">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date Issued</span>
                  <span className="text-sm font-semibold text-slate-800 w-24">{invoiceDate}</span>
                </div>
                <div className="flex justify-end gap-6">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date Due</span>
                  <span className="text-sm font-semibold text-slate-800 w-24">{dueDate}</span>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="flex-1">
              <table className="w-full text-left border-collapse mt-4">
                <thead>
                  <tr className="border-b-2 border-slate-800">
                    <th className="py-3 text-xs font-bold text-slate-800 uppercase tracking-widest">Description</th>
                    <th className="py-3 text-xs font-bold text-slate-800 uppercase tracking-widest text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="py-4 text-sm text-slate-700 whitespace-pre-wrap">{memo}</td>
                    <td className="py-4 text-sm font-bold text-slate-900 text-right">${parseFloat(amount || '0').toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-end mt-4">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between border-t-2 border-slate-800 pt-3">
                    <span className="text-sm font-bold text-slate-800 uppercase">Total Due (USD)</span>
                    <span className="text-lg font-black text-emerald-600">${parseFloat(amount || '0').toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-slate-50 p-5 rounded-lg border border-slate-200 space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-200 pb-2">Payment Methods Available</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                    <DollarSign size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Cash App</p>
                    <p className="text-sm text-slate-600 font-mono bg-slate-200 px-1 py-0.5 rounded mt-1 inline-block">$jenn38163</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                    <Building size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Fidelity Bank Transfer</p>
                    <p className="text-xs text-slate-500 mt-1">Available via connected Google Pay / Direct Routing</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 italic mt-2 border-t border-slate-200 pt-2">
                Please include the invoice number in the payment memo to ensure proper credit.
              </p>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
