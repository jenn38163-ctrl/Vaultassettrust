import React, { useState, useTransition } from "react";

// Strict type contract matching your Cloudflare Worker validation logic
interface VisaDirectFields {
  amount: number;
  currencyCode: string;
  acquiringBin: string;
  systemsTraceAuditNumber: string;
  recipientPan?: string;
  senderPan?: string;
}

interface TransactionResponse {
  success: boolean;
  error?: string;
  actionStatus?: string;
  approvalCode?: string;
}

export const VisaDirectPanel: React.FC = () => {
  const [isPending, startTransition] = useTransition();
  const [response, setResponse] = useState<TransactionResponse | null>(null);
  
  const [formFields, setFormFields] = useState<VisaDirectFields>({
    amount: 0.00,
    currencyCode: "USD",
    acquiringBin: "",
    systemsTraceAuditNumber: "",
    recipientPan: "",
    senderPan: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormFields((prev) => ({
      ...prev,
      [name]: name === "amount" ? parseFloat(value) || 0 : value,
    }));
  };

  const executeTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear old state before execution
    setResponse(null);

    // React 19 useTransition hook keeps the UI highly responsive during edge processing
    startTransition(async () => {
      try {
        // Construct payload, purging unselected PAN variants to stay lean
        const payload: Partial<VisaDirectFields> = {
          amount: formFields.amount,
          currencyCode: formFields.currencyCode,
          acquiringBin: formFields.acquiringBin,
          systemsTraceAuditNumber: formFields.systemsTraceAuditNumber,
          ...(formFields.recipientPan ? { recipientPan: formFields.recipientPan } : {}),
          ...(formFields.senderPan ? { senderPan: formFields.senderPan } : {}),
        };

        const res = await fetch("/api/payment/visa-direct", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
          setResponse({
            success: false,
            error: data.error || `Upstream server returned error status code ${res.status}`,
          });
          return;
        }

        setResponse({
          success: true,
          approvalCode: data.approvalCode || "APPROVED",
          actionStatus: data.actionStatus || "SUCCESS",
        });

      } catch (err: any) {
        setResponse({
          success: false,
          error: err.message || "A network or connectivity anomaly occurred.",
        });
      }
    });
  };

  return (
    <div className="p-6 max-w-xl mx-auto bg-slate-900 text-white rounded-xl shadow-md space-y-4 border border-slate-800">
      <h2 className="text-xl font-bold tracking-wide border-b border-slate-700 pb-2 text-emerald-400">
        Visa Direct Real-Time Gateway Proxy
      </h2>

      <form onSubmit={executeTransaction} className="space-y-4 text-slate-300">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Transaction Amount</label>
            <input
              type="number"
              name="amount"
              step="0.01"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              placeholder="0.00"
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Currency</label>
            <select
              name="currencyCode"
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              onChange={handleInputChange}
              value={formFields.currencyCode}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Acquiring BIN (6-11 digits)</label>
            <input
              type="text"
              name="acquiringBin"
              pattern="\d{6,11}"
              required
              placeholder="e.g. 400001"
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">STAN (6-digit Trace)</label>
            <input
              type="text"
              name="systemsTraceAuditNumber"
              pattern="\d{6}"
              required
              placeholder="e.g. 001234"
              className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="border-t border-slate-800 pt-3">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-sky-400">Recipient PAN (Push Funds)</label>
          <input
            type="text"
            name="recipientPan"
            placeholder="Omit if executing a Pull operation"
            className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-sky-500 placeholder-slate-600"
            onChange={handleInputChange}
          />
        </div>

        <div className="pb-2">
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-amber-400">Sender PAN (Pull Funds)</label>
          <input
            type="text"
            name="senderPan"
            placeholder="Omit if executing a Push operation"
            className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500 placeholder-slate-600"
            onChange={handleInputChange}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className={`w-full font-bold uppercase tracking-wider py-3 rounded transition-all ${
            isPending 
              ? "bg-slate-700 text-slate-400 cursor-not-allowed" 
              : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg active:scale-[0.99]"
          }`}
        >
          {isPending ? "Processing Edge Operations..." : "Dispatch Payment Request"}
        </button>
      </form>

      {/* Response Display Logic */}
      {response && (
        <div className={`mt-4 p-4 rounded text-sm font-mono border ${
          response.success 
            ? "bg-emerald-950/50 border-emerald-500 text-emerald-300" 
            : "bg-rose-950/50 border-rose-500 text-rose-300"
        }`}>
          {response.success ? (
            <div>
              <p className="font-bold">✓ TRANSACTION DISPATCHED SECURELY</p>
              <p className="mt-1">Status: {response.actionStatus}</p>
              <p>Approval Code: {response.approvalCode}</p>
            </div>
          ) : (
            <div>
              <p className="font-bold">✕ GATEWAY EXCEPTION DETECTED</p>
              <p className="mt-1">Error: {response.error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
