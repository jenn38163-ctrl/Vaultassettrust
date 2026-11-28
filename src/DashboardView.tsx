import { ShieldCheck, Database, FileSignature, Lock, BrainCircuit, Activity } from 'lucide-react';

const sections = [
  {
    title: 'Core Operations',
    icon: Activity,
    items: ['Centurion Vault', 'TMS & Loyverse POS', 'Live Card Center', 'Risk Mitigation', 'Asset Token Registry', 'Nuitee Booking', 'HEMS Fiduciary', 'Sovereign Trust OS', 'Asset Management (AMS)', 'Cloudflare Access', 'Corporate Actions', 'Node Performance', 'QR Asset Generator', 'Underwriting Console', 'Jurisdictional Console', 'Treasury', 'Cloudflare API Monitor', 'Cloudflare Security Logs', 'Cloudflare WAF Custom', 'Google Workspace', 'Treasury Reconciliation', 'Central Banking', 'Banking Hub', 'Increase Integration', 'Rules-Based Forecasting', 'Payment Galaxy Hub', 'Sovereign Capital Console', 'FinQuery & Payments Cockpit', 'Webhook Activity', 'JPM Treasury Ledger', 'Treasury Collateral', 'Treasury Outlay', 'Reserves Central', 'National Settlement', 'Fedwire Setup', 'Discount Window (DWD)', 'Payment Ops (LIVE)', 'Alternative Credit & Bonds', 'Debt Notes & CUSIP', 'Waterfall Core']
  },
  {
    title: 'Compliance & Law',
    icon: FileSignature,
    items: ['Compliance Scheduler', 'Issuance Terminal', 'Compliance Watchdog', 'Legal Drafting (Docs & Workflows)', 'Shareholders', 'Tax Orchestrator', 'ISO 20022 Reg', 'S-Corp & Trust', 'Biden Step 3 & Loans', 'Socrata Compliance', 'Xero Bridge', 'Double Entry Ledger', 'Compliance Audit Log', '341 Meeting Workflow', 'Token Registry', 'Token Lifecycle']
  },
  {
    title: 'Security',
    icon: Lock,
    items: ['CARS / ATO Auth', 'Termux Threads (CLI)', 'Governance Guard', 'OIDC Enclave', 'Sentinel Hub', 'Security Board', 'Revocation Console', 'IP/Device Ledger', 'Vault Monitor', 'Runbook Executor', 'SOC2 Evidence']
  },
  {
    title: 'Infrastructure',
    icon: Database,
    items: ['MDES Gateway', 'EHI Processor', 'Bullion Procurement', 'Tokenized Money Hub', 'mTLS Configuration', 'On-Ramp Control', 'Off-Ramp Core']
  },
  {
    title: 'Strategy & Intel',
    icon: BrainCircuit,
    items: ['Filing & Tax Exchange', 'Fedwire Audit Log', 'Strategic Advisor', 'Core Node Dispatcher', 'Digital Twin Agent', 'Liquidity Flow', 'Institutional Liquidity']
  }
];

export function DashboardView() {
  return (
    <div className="animate-in fade-in duration-300 p-8 space-y-8">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-slate-800">SENTINEL_FIDUCIARY</h2>
        <p className="text-slate-500 font-mono mt-1 text-sm">v2.5_ACTIVE • MAINNET</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
              <section.icon className="w-5 h-5 text-indigo-600" />
              {section.title}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
              {section.items.map((item, i) => (
                <div key={i} className="px-2 py-1 bg-slate-50 rounded border border-slate-100 truncate text-xs">
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
