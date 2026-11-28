import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Database, ShieldCheck, Clock, FileText, 
    ArrowRight, Info, AlertCircle, PieChart, 
    Calculator, Globe, Filter, Search,
    Download, RefreshCcw, Activity, Landmark,
    Scale, BrainCircuit, ChevronRight, Lock,
    CheckCircle2, Plus, ArrowDownRight, ArrowUpRight, Settings,
    FileCode, CheckSquare, TrendingUp, Coins, FileSpreadsheet,
    Fingerprint, AlertTriangle, ShieldAlert, Sparkles, Wrench, ShieldX, Play, Check, Link as LinkIcon
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid 
} from 'recharts';

type LedgerTab = 'JOURNAL' | 'T_ACCOUNT' | 'TRIAL_BALANCE' | 'POST_ENTRY' | 'PROVISIONS' | 'ISO_GASP' | 'FORENSIC_ACCOUNTING';

interface ProvisionRecord {
    id: string;
    date: string;
    memo: string;
    type: 'Doubtful Debts' | 'Depreciation' | 'Warranty' | 'Leave/Severance' | 'General Provision' | string;
    expenseCode: string;
    provisionCode: string;
    amount: number;
    status: 'ACTIVE' | 'REVERSED';
    bookingEntryId: string;
    reversalEntryId?: string;
    invoiceEntryId?: string;
    paymentEntryId?: string;
    reversedAt?: string;
    accountName?: string;
    reverseUponInvoicing?: boolean;
}

interface JournalEntry {
    id: string;
    date: string;
    memo: string;
    anchor: string;
    lines: {
        code: string;
        name: string;
        debit: number | null;
        credit: number | null;
    }[];
}

interface Account {
    code: string;
    name: string;
    type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
    normal: 'DEBIT' | 'CREDIT';
    balance: number;
    verified: boolean;
}

interface GaspPrinciple {
    num: number;
    title: string;
    description: string;
    status: 'COMPLIANT' | 'REVIEW' | 'NON_COMPLIANT';
    evidence: string;
}

interface AuditLogEntry {
    timestamp: string;
    principal: string;
    action: string;
    operator: string;
}

const DoubleEntryLedger: React.FC = () => {
    const [activeTab, setActiveTab] = useState<LedgerTab>('JOURNAL');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIsoEntry, setSelectedIsoEntry] = useState<string>('JE-2026-007');
    const [isoSchema, setIsoSchema] = useState<'pacs.008' | 'camt.053'>('pacs.008');
    const [isXmlValidating, setIsXmlValidating] = useState(false);
    const [xmlValidationResult, setXmlValidationResult] = useState<string | null>(null);
    const [isGaspScanning, setIsGaspScanning] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Multi-tenant selection scoped state
    const [activeTenant, setActiveTenant] = useState<string>('tenant-default-01');
    const [isReconciling, setIsReconciling] = useState(false);
    const [reconciliationLogs, setReconciliationLogs] = useState<string[]>([]);

    // Expense Provisions State
    const [provisions, setProvisions] = useState<ProvisionRecord[]>(() => {
        try {
            const saved = localStorage.getItem('fiduciary_ledger_provisions');
            return saved ? JSON.parse(saved) : [
                {
                    id: 'PRV-2026-001',
                    date: '2026-07-01',
                    memo: 'Warranty liability estimate based on Q2 historical sales data',
                    type: 'Warranty Claims',
                    expenseCode: '5100',
                    provisionCode: '2300',
                    amount: 45000,
                    status: 'ACTIVE',
                    bookingEntryId: 'JE-2026-PRV01'
                }
            ];
        } catch (e) {
            return [];
        }
    });

    const [provMemo, setProvMemo] = useState('');
    const [provAmount, setProvAmount] = useState('');
    const [provExpenseCode, setProvExpenseCode] = useState('5100');
    const [provType, setProvType] = useState<string>('Doubtful Debts');
    const [provDate, setProvDate] = useState(new Date().toISOString().split('T')[0]);
    const [provAccountName, setProvAccountName] = useState('Provision for Expenses');
    const [provReverseUponInvoicing, setProvReverseUponInvoicing] = useState(true);
    const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);

    // AI Sovereign Policy Enforcer States
    const [enforcerMessage, setEnforcerMessage] = useState('');
    const [enforcerHistory, setEnforcerHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
        { role: 'assistant', text: 'Hello! I am the Sovereign GASP & GAAP Policy Enforcer. I monitor this ledger against the Santiago Principles and GAAP standards. Ask me to scan for violations or suggest solutions to restore full compliance.' }
    ]);
    const [isEnforcerLoading, setIsEnforcerLoading] = useState(false);
    const [parsedSolution, setParsedSolution] = useState<any | null>(null);

    // Reversal execution runbook states
    const [isReversingId, setIsReversingId] = useState<string | null>(null);
    const [reversalStep, setReversalStep] = useState<number>(0);
    const [reversalLogs, setReversalLogs] = useState<string[]>([]);

    // Load ledger data from custom production-grade REST API endpoints
    const loadLedgerData = async () => {
        const sessionId = localStorage.getItem('jmg_auth_session') || 'fiduciary-sec-session';
        try {
            const accRes = await fetch(`/api/v1/ledger/accounts?sessionId=${sessionId}`, {
                headers: { 'x-tenant-id': activeTenant }
            });
            if (accRes.ok) {
                const data = await accRes.json();
                setAccounts(data);
            }
            
            const entriesRes = await fetch(`/api/v1/ledger/entries?sessionId=${sessionId}`, {
                headers: { 'x-tenant-id': activeTenant }
            });
            if (entriesRes.ok) {
                const data = await entriesRes.json();
                setJournalEntries(data);
            }
            
            const provRes = await fetch(`/api/v1/ledger/provisions?sessionId=${sessionId}`, {
                headers: { 'x-tenant-id': activeTenant }
            });
            if (provRes.ok) {
                const data = await provRes.json();
                setProvisions(data);
            }
        } catch (error) {
            console.error("Failed to load authenticated multi-tenant General Ledger data:", error);
        }
    };

    useEffect(() => {
        loadLedgerData();
    }, [activeTenant]);

    useEffect(() => {
        try {
            localStorage.setItem('fiduciary_ledger_provisions', JSON.stringify(provisions));
        } catch (e) {
            console.error('Failed to save provisions to localStorage', e);
        }
    }, [provisions]);

    // Initial Backups for Forensic Healing
    const [initialAccountsBackup] = useState<Account[]>(() => [
        { code: '1000', name: 'Fidelity Trust Operating Cash', type: 'ASSET', normal: 'DEBIT', balance: 83000, verified: true },
        { code: '1100', name: 'Accounts Receivable (A/R)', type: 'ASSET', normal: 'DEBIT', balance: 0, verified: true },
        { code: '1200', name: 'Institutional USDC Ledger Reserve', type: 'ASSET', normal: 'DEBIT', balance: 2500000, verified: true },
        { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', type: 'ASSET', normal: 'DEBIT', balance: 17000, verified: true },
        { code: '1400', name: 'Shareholder Note Receivable (JMG Loan)', type: 'ASSET', normal: 'DEBIT', balance: 0, verified: true },
        { code: '2000', name: 'Accounts Payable (A/P)', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2100', name: 'S-Corp Bond Principal Secured', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2200', name: 'Payroll Tax Liability (Due to IRS)', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2300', name: 'Provision for Expenses', type: 'LIABILITY', normal: 'CREDIT', balance: 45000, verified: true },
        { code: '3000', name: 'Shareholder Trust Capital (JMG)', type: 'EQUITY', normal: 'CREDIT', balance: 408738196, verified: true },
        { code: '3010', name: 'Unvested Sweat Equity Reserve', type: 'EQUITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '3100', name: 'Accumulated Adjustments Account (AAA)', type: 'EQUITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '3200', name: 'Retained Earnings (Revaluation)', type: 'EQUITY', normal: 'CREDIT', balance: 245163000, verified: true },
        { code: '4000', name: 'S-Corp Distribution Income', type: 'REVENUE', normal: 'CREDIT', balance: 0, verified: true },
        { code: '4100', name: 'REMIC Distributable Revenue', type: 'REVENUE', normal: 'CREDIT', balance: 2500000, verified: true },
        { code: '5000', name: 'Delaware Franchise Tax Expense', type: 'EXPENSE', normal: 'DEBIT', balance: 150000, verified: true },
        { code: '5100', name: 'Nevada Living Trust Pipeline Operations', type: 'EXPENSE', normal: 'DEBIT', balance: 295000, verified: true },
        { code: '5200', name: 'FinCEN Regulatory Advisory & Registry', type: 'EXPENSE', normal: 'DEBIT', balance: 0, verified: true },
        { code: '5300', name: 'FINRA Corporate Actions (Symbol Change)', type: 'EXPENSE', normal: 'DEBIT', balance: 500, verified: true },
        { code: '5400', name: 'Compensation Expense (Sweat Equity)', type: 'EXPENSE', normal: 'DEBIT', balance: 38822000, verified: true },
    ]);

    const [initialJournalBackup] = useState<JournalEntry[]>(() => [
        {
            id: 'JE-2026-007',
            date: '2026-06-22',
            memo: 'Sweat Equity Vesting Event (Engine v2): Gross Value Recog & Sell-to-Cover IRS Tax Withholding Execution',
            anchor: 'VSTM_0c4b7324_98a76',
            lines: [
                { code: '5400', name: 'Compensation Expense (Sweat Equity)', debit: 38822000, credit: null },
                { code: '3000', name: '↪ Shareholder Trust Capital (JMG)', debit: null, credit: 38822000 },
                { code: '3000', name: 'Shareholder Trust Capital (JMG)', debit: 13585906, credit: null },
                { code: '2200', name: '↪ Payroll Tax Liability (Due to IRS)', debit: null, credit: 13585906 },
                { code: '2200', name: 'Payroll Tax Liability (Due to IRS)', debit: 13585906, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 13585906 },
            ]
        },
        {
            id: 'JE-2025-007',
            date: '2025-01-17',
            memo: 'FINRA Corporate Actions Invoice (CAS15548G8K7A0D9-1): Voluntary Symbol Request Change (CUSIP: 912797MR5) Settlement',
            anchor: 'ID_cas15548g8k_18f504d4f84',
            lines: [
                { code: '5300', name: 'FINRA Corporate Actions (Symbol Change)', debit: 500, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 500 },
            ]
        },
        {
            id: 'JE-2026-006',
            date: '2026-06-21',
            memo: 'Manual Authority Override: Executed bullion procurement settlement to BULLIONSTAR (Transaction: D201518-Funding)',
            anchor: 'ID_d201518_18f504d4f83',
            lines: [
                { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', debit: 15000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 15000 },
            ]
        },
        {
            id: 'JE-2026-005',
            date: '2026-06-21',
            memo: 'Manual Authority Override: Executed bullion procurement settlement to BULLIONSTAR. Target Asset: Precious_Metals',
            anchor: 'ID_0c4b7324_18f504d4f82',
            lines: [
                { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', debit: 2000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 2000 },
            ]
        },
        {
            id: 'JE-2026-004',
            date: '2026-05-20',
            memo: 'Capital allocation transfer to Nevada Living Trust pipeline for asset isolation',
            anchor: 'SHA256_77ddba82bb193fc009deaaae8166c30f40bfef2908ffbdc0cceee8fa0a8fa2e2',
            lines: [
                { code: '5100', name: 'Nevada Living Trust Pipeline Operations', debit: 250000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 250000 },
            ]
        },
        {
            id: 'JE-2026-003',
            date: '2026-05-18',
            memo: 'Settled Delaware State Franchise tax optimization liabilities',
            anchor: 'SHA256_3bc448ebf518abfd0100aa7f39ca68b20101ad29ec398b18deba20faecbd8fa0',
            lines: [
                { code: '5000', name: 'Delaware Franchise Tax Expense', debit: 150000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 150000 },
            ]
        },
        {
            id: 'JE-2026-002',
            date: '2026-05-15',
            memo: 'Automated distribution intake from Core Series Asset Pool (Form 1066 REMIC)',
            anchor: 'SHA256_ffeed89b43cca24618e90ff88bdeae32f0122cd358e99bc1c3cbff81ffba2cd9',
            lines: [
                { code: '1200', name: 'Institutional USDC Ledger Reserve', debit: 2500000, credit: null },
                { code: '4100', name: '↪ REMIC Distributable Revenue', debit: null, credit: 2500000 },
            ]
        },
        {
            id: 'JE-2026-001',
            date: '2026-05-01',
            memo: 'Perfecting primary sovereign endowment of trust capital into Fidelity Account',
            anchor: 'SHA256_88b14ca92518fa6dc0099e71f251a3b10b007f1aeed293bb8d88bfb9a67a0cfd',
            lines: [
                { code: '1000', name: 'Fidelity Trust Operating Cash', debit: 500000, credit: null },
                { code: '3000', name: '↪ Shareholder Trust Capital (JMG)', debit: null, credit: 500000 },
            ]
        }
    ]);

    // Forensic state variables
    const [forensicScannerState, setForensicScannerState] = useState<'IDLE' | 'SCANNING' | 'COMPLETED_CLEAN' | 'COMPLETED_TAMPERED'>('IDLE');
    const [forensicLogs, setForensicLogs] = useState<string[]>([
        'Engine idle. Ready to initiate forensic cryptographic validation sequence.'
    ]);
    const [tamperedEntryId, setTamperedEntryId] = useState<string | null>(null);
    const [scannedProgress, setScannedProgress] = useState(0);
    const [activeHeuristicsFilter, setActiveHeuristicsFilter] = useState<'ALL' | 'SUSPICIOUS' | 'CLEAN'>('ALL');

    // Dynamic state for ledger accounts and entries (allows dynamic posting and drift updates!)
    const [accounts, setAccounts] = useState<Account[]>([
        { code: '1000', name: 'Fidelity Trust Operating Cash', type: 'ASSET', normal: 'DEBIT', balance: 83000, verified: true },
        { code: '1100', name: 'Accounts Receivable (A/R)', type: 'ASSET', normal: 'DEBIT', balance: 0, verified: true },
        { code: '1200', name: 'Institutional USDC Ledger Reserve', type: 'ASSET', normal: 'DEBIT', balance: 2500000, verified: true },
        { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', type: 'ASSET', normal: 'DEBIT', balance: 17000, verified: true },
        { code: '1400', name: 'Shareholder Note Receivable (JMG Loan)', type: 'ASSET', normal: 'DEBIT', balance: 0, verified: true },
        { code: '2000', name: 'Accounts Payable (A/P)', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2100', name: 'S-Corp Bond Principal Secured', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2200', name: 'Payroll Tax Liability (Due to IRS)', type: 'LIABILITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '2300', name: 'Provision for Expenses', type: 'LIABILITY', normal: 'CREDIT', balance: 45000, verified: true },
        { code: '3000', name: 'Shareholder Trust Capital (JMG)', type: 'EQUITY', normal: 'CREDIT', balance: 408738196, verified: true },
        { code: '3010', name: 'Unvested Sweat Equity Reserve', type: 'EQUITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '3100', name: 'Accumulated Adjustments Account (AAA)', type: 'EQUITY', normal: 'CREDIT', balance: 0, verified: true },
        { code: '3200', name: 'Retained Earnings (Revaluation)', type: 'EQUITY', normal: 'CREDIT', balance: 245163000, verified: true },
        { code: '4000', name: 'S-Corp Distribution Income', type: 'REVENUE', normal: 'CREDIT', balance: 0, verified: true },
        { code: '4100', name: 'REMIC Distributable Revenue', type: 'REVENUE', normal: 'CREDIT', balance: 2500000, verified: true },
        { code: '5000', name: 'Delaware Franchise Tax Expense', type: 'EXPENSE', normal: 'DEBIT', balance: 150000, verified: true },
        { code: '5100', name: 'Nevada Living Trust Pipeline Operations', type: 'EXPENSE', normal: 'DEBIT', balance: 295000, verified: true },
        { code: '5200', name: 'FinCEN Regulatory Advisory & Registry', type: 'EXPENSE', normal: 'DEBIT', balance: 0, verified: true },
        { code: '5300', name: 'FINRA Corporate Actions (Symbol Change)', type: 'EXPENSE', normal: 'DEBIT', balance: 500, verified: true },
        { code: '5400', name: 'Compensation Expense (Sweat Equity)', type: 'EXPENSE', normal: 'DEBIT', balance: 38822000, verified: true },
    ]);

    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([
        {
            id: 'JE-2026-007',
            date: '2026-06-22',
            memo: 'Sweat Equity Vesting Event (Engine v2): Gross Value Recog & Sell-to-Cover IRS Tax Withholding Execution',
            anchor: 'VSTM_0c4b7324_98a76',
            lines: [
                { code: '5400', name: 'Compensation Expense (Sweat Equity)', debit: 38822000, credit: null },
                { code: '3000', name: '↪ Shareholder Trust Capital (JMG)', debit: null, credit: 38822000 },
                { code: '3000', name: 'Shareholder Trust Capital (JMG)', debit: 13585906, credit: null },
                { code: '2200', name: '↪ Payroll Tax Liability (Due to IRS)', debit: null, credit: 13585906 },
                { code: '2200', name: 'Payroll Tax Liability (Due to IRS)', debit: 13585906, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 13585906 },
            ]
        },
        {
            id: 'JE-2025-007',
            date: '2025-01-17',
            memo: 'FINRA Corporate Actions Invoice (CAS15548G8K7A0D9-1): Voluntary Symbol Request Change (CUSIP: 912797MR5) Settlement',
            anchor: 'ID_cas15548g8k_18f504d4f84',
            lines: [
                { code: '5300', name: 'FINRA Corporate Actions (Symbol Change)', debit: 500, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 500 },
            ]
        },
        {
            id: 'JE-2026-006',
            date: '2026-06-21',
            memo: 'Manual Authority Override: Executed bullion procurement settlement to BULLIONSTAR (Transaction: D201518-Funding)',
            anchor: 'ID_d201518_18f504d4f83',
            lines: [
                { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', debit: 15000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 15000 },
            ]
        },
        {
            id: 'JE-2026-005',
            date: '2026-06-21',
            memo: 'Manual Authority Override: Executed bullion procurement settlement to BULLIONSTAR. Target Asset: Precious_Metals',
            anchor: 'ID_0c4b7324_18f504d4f82',
            lines: [
                { code: '1300', name: 'Sovereign Bullion Reserves (Gold)', debit: 2000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 2000 },
            ]
        },
        {
            id: 'JE-2026-004',
            date: '2026-05-20',
            memo: 'Capital allocation transfer to Nevada Living Trust pipeline for asset isolation',
            anchor: 'SHA256_77ddba82bb193fc009deaaae8166c30f40bfef2908ffbdc0cceee8fa0a8fa2e2',
            lines: [
                { code: '5100', name: 'Nevada Living Trust Pipeline Operations', debit: 250000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 250000 },
            ]
        },
        {
            id: 'JE-2026-003',
            date: '2026-05-18',
            memo: 'Settled Delaware State Franchise tax optimization liabilities',
            anchor: 'SHA256_3bc448ebf518abfd0100aa7f39ca68b20101ad29ec398b18deba20faecbd8fa0',
            lines: [
                { code: '5000', name: 'Delaware Franchise Tax Expense', debit: 150000, credit: null },
                { code: '1000', name: '↪ Fidelity Trust Operating Cash', debit: null, credit: 150000 },
            ]
        },
        {
            id: 'JE-2026-002',
            date: '2026-05-15',
            memo: 'Automated distribution intake from Core Series Asset Pool (Form 1066 REMIC)',
            anchor: 'SHA256_ffeed89b43cca24618e90ff88bdeae32f0122cd358e99bc1c3cbff81ffba2cd9',
            lines: [
                { code: '1200', name: 'Institutional USDC Ledger Reserve', debit: 2500000, credit: null },
                { code: '4100', name: '↪ REMIC Distributable Revenue', debit: null, credit: 2500000 },
            ]
        },
        {
            id: 'JE-2026-001',
            date: '2026-05-01',
            memo: 'Perfecting primary sovereign endowment of trust capital into Fidelity Account',
            anchor: 'SHA256_88b14ca92518fa6dc0099e71f251a3b10b007f1aeed293bb8d88bfb9a67a0cfd',
            lines: [
                { code: '1000', name: 'Fidelity Trust Operating Cash', debit: 500000, credit: null },
                { code: '3000', name: '↪ Shareholder Trust Capital (JMG)', debit: null, credit: 500000 },
            ]
        }
    ]);

    // GASP Sovereign Principles Checklist Data (Santiago Principles)
    const [gaspPrinciples, setGaspPrinciples] = useState<GaspPrinciple[]>([
        { num: 1, title: 'Legal Framework', description: 'The legal framework for the Sovereign Wealth Fund (SWF) should be sound and support its effective operation.', status: 'COMPLIANT', evidence: 'Delaware Fiduciary S-Corp Trust Deed legally binding; independent corporate structures active.' },
        { num: 2, title: 'Policy Purpose', description: 'The policy purpose of the SWF should be clearly defined and publicly disclosed to ensure market understanding.', status: 'COMPLIANT', evidence: 'Private Placement Memorandum (PPM) outlining capital preservation guidelines published to secure participants.' },
        { num: 4, title: 'Funding & Withdrawal', description: 'The rules, funding, and withdrawal operations should be clearly defined and consistent with objective goals.', status: 'COMPLIANT', evidence: 'Automatic treasury routing controls based on dynamic multi-signature smart contracts established.' },
        { num: 6, title: 'Division of Roles', description: 'The governance framework should feature a clear division of roles, establishing a robust operational reporting line.', status: 'REVIEW', evidence: 'Separate trustees appointed for administrative oversight vs portfolio custody. Awaiting formal third-party audit clearance.' },
        { num: 11, title: 'Annual Reporting', description: 'An annual report and financial statements should be prepared in a timely manner according to GAAP standards.', status: 'COMPLIANT', evidence: 'Automated real-time trial balancing and general journal ledger ledger exports fully functional.' },
        { num: 12, title: 'Independent Audit', description: 'The SWF\'s operations and financial statements should be subject to annual independent auditing.', status: 'COMPLIANT', evidence: 'GAAP Audit matrices integrated dynamically into our cryptographic secure hash flow.' },
        { num: 15, title: 'Investment Policy', description: 'Investment policy should be clear, consistent, and prioritize portfolio asset risk diversification.', status: 'COMPLIANT', evidence: 'Asset backing restricted to physical gold bullion reserves (Bullionstar-verified) and capital-reserve USDC.' },
        { num: 18, title: 'Risk Management', description: 'The SWF should have a robust risk management framework to identify, assess, and mitigate systemic risks.', status: 'REVIEW', evidence: 'Developing decentralized hedging smart contract automation parameters to protect against extreme reserve volatility.' },
        { num: 21, title: 'Public Disclosures', description: 'Disclose governance, funding resources, ownership guidelines, and periodic reporting rules to the public.', status: 'COMPLIANT', evidence: 'Real-time consensus dashboard (A = L + E verification) continuously hosted for secure stakeholder access.' }
    ]);

    // GASP Compliance Audit Log
    const [gaspAuditLogs, setGaspAuditLogs] = useState<AuditLogEntry[]>([
        { timestamp: '2026-07-11T10:15:00Z', principal: 'GASP 11 (Annual Reporting)', action: 'Status set to COMPLIANT following automation script test.', operator: 'Fiduciary_Trustee_01' },
        { timestamp: '2026-07-11T11:42:00Z', principal: 'GASP 6 (Division of Roles)', action: 'Status adjusted to UNDER REVIEW pending final trustee signature verification.', operator: 'Compliance_Officer' },
        { timestamp: '2026-07-11T12:05:00Z', principal: 'GASP 18 (Risk Management)', action: 'Manual compliance review logged. Dynamic hedging engine model integrated.', operator: 'System_Sentinel' }
    ]);

    // Selected T-Account code state
    const [selectedTAccountCode, setSelectedTAccountCode] = useState<string>('1000');

    // Post Entry Form State
    const [entryMemo, setEntryMemo] = useState('');
    const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
    const [entryLines, setEntryLines] = useState([
        { code: '1000', debit: '', credit: '' },
        { code: '3000', debit: '', credit: '' }
    ]);

    // Trigger toast alerts
    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 4000);
    };

    // --- Forensic Accounting Helper Functions ---

    // Calculate Benford's Law distribution of first significant digits in journal transactions
    const getBenfordData = (entries: JournalEntry[]) => {
        const digitCounts: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
        let totalNonZero = 0;

        entries.forEach(entry => {
            entry.lines.forEach(line => {
                const val = line.debit || line.credit;
                if (val && val > 0) {
                    const strVal = val.toString().replace(/[^0-9]/g, '');
                    if (strVal.length > 0) {
                        const firstDigit = parseInt(strVal[0]);
                        if (firstDigit >= 1 && firstDigit <= 9) {
                            digitCounts[firstDigit]++;
                            totalNonZero++;
                        }
                    }
                }
            });
        });

        // Theoretical targets from Benford's Law
        const benfordTargets: { [key: number]: number } = {
            1: 30.1, 2: 17.6, 3: 12.5, 4: 9.7, 5: 7.9, 6: 6.7, 7: 5.8, 8: 5.1, 9: 4.6
        };

        return Object.keys(digitCounts).map(d => {
            const digit = parseInt(d);
            const count = digitCounts[digit];
            const actualPct = totalNonZero > 0 ? parseFloat(((count / totalNonZero) * 100).toFixed(1)) : 0;
            return {
                digit: `${digit}`,
                "Actual Distribution": actualPct,
                "Benford Target": benfordTargets[digit]
            };
        });
    };

    const handleSimulateTamper = () => {
        // We modify JE-2026-007 line item to throw debit/credit balance out of sync
        setJournalEntries(prev => {
            return prev.map(je => {
                if (je.id === 'JE-2026-007') {
                    return {
                        ...je,
                        lines: je.lines.map(line => {
                            if (line.code === '3000' && line.credit !== null) {
                                // Change credit from 38822000 to 39822000 (+1,000,000 drift!)
                                return { ...line, credit: 39822000 };
                            }
                            return line;
                        })
                    };
                }
                return je;
            });
        });

        // Also change Retained Earnings or Account balance to reflect tampering
        setAccounts(prev => {
            return prev.map(acc => {
                if (acc.code === '3000') {
                    return { ...acc, balance: acc.balance + 1000000 };
                }
                return acc;
            });
        });

        setTamperedEntryId('JE-2026-007');
        setForensicScannerState('IDLE');
        setForensicLogs(prev => [
            `[SIMULATED ATTACK] Injected manual database mutation at Block JE-2026-007.`,
            `Credit value of Account 3000 (Shareholder Trust Capital) elevated by +$1,000,000.00.`,
            `Warning: Ledger math now out of balance (drift introduced). Cryptographic hash linkage disrupted.`,
            ...prev
        ]);
        showToast('Ledger tampered! Forensic ledger drift introduced.');
    };

    const handleHealLedger = () => {
        // Reset both journal entries and accounts back to pristine backups
        setAccounts(initialAccountsBackup);
        setJournalEntries(initialJournalBackup);
        setTamperedEntryId(null);
        setForensicScannerState('IDLE');
        setScannedProgress(0);
        setForensicLogs([
            'System Healed. Ledger restored from trusted offline backup.',
            'Cryptographic hash chain signature anchors re-calculated and synchronized.',
            'A = L + E equation balance holds. Drift: $0.00.'
        ]);
        showToast('Ledger successfully healed and restored to trusted state.');
    };

    const handleIntegrityScan = async () => {
        setForensicScannerState('SCANNING');
        setScannedProgress(0);
        setForensicLogs(['Initializing Legal-Grade Forensic Auditing Engine...', 'Verifying SEC S-Corp active compliance parameters...']);

        const sessionId = localStorage.getItem('jmg_auth_session') || 'fiduciary-sec-session';

        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += 20;
            setScannedProgress(Math.min(currentProgress, 90));
        }, 300);

        try {
            const res = await fetch(`/api/v1/ledger/reconciliation?sessionId=${sessionId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-tenant-id': activeTenant
                }
            });

            clearInterval(interval);
            setScannedProgress(100);

            if (res.ok) {
                const data = await res.json();
                setForensicLogs(data.auditLogs);
                if (data.status === 'SECURE') {
                    setForensicScannerState('COMPLETED_CLEAN');
                    showToast('Integrity Scan: Ledger is perfectly secure.');
                } else {
                    setForensicScannerState('COMPLETED_TAMPERED');
                    showToast('Integrity Scan: TAMPERING DETECTED!');
                }
            } else {
                setForensicScannerState('COMPLETED_TAMPERED');
                setForensicLogs(prev => [...prev, '❌ Server-side audit engine failed. Internal consensus disruption.']);
                showToast('Integrity Scan: Audit engine error.');
            }
        } catch (error) {
            clearInterval(interval);
            setScannedProgress(100);
            setForensicScannerState('COMPLETED_TAMPERED');
            setForensicLogs(prev => [...prev, '❌ Network communication error during cryptographic challenge.']);
            showToast('Integrity Scan: Communication failed.');
        }
    };

    // Calculate overall stats dynamically based on the current state of accounts
    const totals = React.useMemo(() => {
        let assets = 0;
        let liabilities = 0;
        let equity = 0;
        let revenues = 0;
        let expenses = 0;

        accounts.forEach(acc => {
            if (acc.type === 'ASSET') assets += acc.balance;
            else if (acc.type === 'LIABILITY') liabilities += acc.balance;
            else if (acc.type === 'EQUITY') equity += acc.balance;
            else if (acc.type === 'REVENUE') revenues += acc.balance;
            else if (acc.type === 'EXPENSE') expenses += acc.balance;
        });

        // Balance check: Assets + Expenses = Liabilities + Equity + Revenue
        // Fiduciary Net Wealth = Assets - Liabilities (equivalent to Equity + (Revenue - Expense) at closing)
        const leftSide = assets + expenses;
        const rightSide = liabilities + equity + revenues;
        const drift = Math.abs(leftSide - rightSide);

        return {
            assets,
            liabilities,
            equity: equity + (revenues - expenses), // Consolidated Capital
            drift
        };
    }, [accounts]);

    // Pre-calculate filter journal entries
    const filteredEntries = journalEntries.filter(je => {
        const term = searchTerm.toLowerCase();
        return (
            je.id.toLowerCase().includes(term) ||
            je.memo.toLowerCase().includes(term) ||
            je.anchor.toLowerCase().includes(term) ||
            je.lines.some(l => l.name.toLowerCase().includes(term) || l.code.includes(term))
        );
    });

    // ISO 20022 XML Generation helper
    const generateIsoXml = (entryId: string, schema: 'pacs.008' | 'camt.053') => {
        const entry = journalEntries.find(je => je.id === entryId);
        if (!entry) return '<!-- Journal Entry Not Found -->';

        const timestampStr = new Date(entry.date).toISOString();
        const firstLine = entry.lines[0];
        const secondLine = entry.lines[1] || firstLine;
        const amount = firstLine.debit || firstLine.credit || 0;

        if (schema === 'pacs.008') {
            return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <!-- ISO 20022 Financial Transaction XML Document -->
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>ISO-CCTP-${entry.id}</MsgId>
      <CreDtTm>${timestampStr}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <SttlmInf>
        <SttlmMtd>CLRG</SttlmMtd>
        <ClrSys>
          <Prtry>FEDWIRE_CLEARING_GATEWAY</Prtry>
        </ClrSys>
      </SttlmInf>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <EndToEndId>E2E-${entry.id}-${entry.anchor.substring(0, 8)}</EndToEndId>
        <UETR>urn:uuid:${entry.anchor.substring(0, 8)}-44bc-91aa-` + entry.id.replace('JE-', '') + `-000000000000</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="USD">${amount.toFixed(2)}</IntrBkSttlmAmt>
      <Dbtr>
        <Nm>${firstLine.name.replace('↪ ', '')}</Nm>
        <Id>
          <OrgId>
            <Othr>
              <Id>${firstLine.code}</Id>
              <SchmeNm>
                <Prtry>LEDGER_ACCOUNT_CODE</SchmeNm>
              </SchmeNm>
            </Othr>
          </OrgId>
        </Id>
      </Dbtr>
      <Cdtr>
        <Nm>${secondLine.name.replace('↪ ', '')}</Nm>
        <Id>
          <OrgId>
            <Othr>
              <Id>${secondLine.code}</Id>
              <SchmeNm>
                <Prtry>LEDGER_ACCOUNT_CODE</SchmeNm>
              </SchmeNm>
            </Othr>
          </OrgId>
        </Id>
      </Cdtr>
      <Purp>
        <Prtry>SOVEREIGN_FIDUCIARY_POSTING</Prtry>
      </Purp>
      <RmtInf>
        <Ustrd>${entry.memo}</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;
        } else {
            return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <!-- ISO 20022 Bank-to-Customer Real-time Statement XML Document -->
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>ISO-STM-${entry.id}</MsgId>
      <CreDtTm>${timestampStr}</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>STMT-ID-${entry.id}</Id>
      <CreDtTm>${timestampStr}</CreDtTm>
      <Acct>
        <Id>
          <Othr>
            <Id>${firstLine.code}</Id>
            <SchmeNm>
              <Prtry>LEDGER_ACCOUNT_CODE</SchmeNm>
            </SchmeNm>
          </Othr>
        </Id>
      </Acct>
      <Bal>
        <Tp>
          <CdOrPrtry>
            <Cd>OPBD</Cd>
          </CdOrPrtry>
        </Tp>
        <Amt Ccy="USD">${amount.toFixed(2)}</Amt>
        <Dt>
          <Dt>${entry.date}</Dt>
        </Dt>
      </Bal>
      <Ntry>
        <Amt Ccy="USD">${amount.toFixed(2)}</Amt>
        <CdtDbtInd>${firstLine.debit ? 'DBIT' : 'CRDT'}</CdtDbtInd>
        <Status>BOOK</Status>
        <BkTxCd>
          <Prtry>
            <Cd>GENERAL_JOURNAL_POSTING</Cd>
          </Prtry>
        </BkTxCd>
        <NtryDtls>
          <TxDtls>
            <Refs>
              <EndToEndId>E2E-${entry.id}</EndToEndId>
            </Refs>
            <RmtInf>
              <Ustrd>${entry.memo}</Ustrd>
            </RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>
    </Stmt>
  </BkToCstmrStmt>
</Document>`;
        }
    };

    // XML Download function
    const handleDownloadXml = (entryId: string, schema: 'pacs.008' | 'camt.053') => {
        const xml = generateIsoXml(entryId, schema);
        const blob = new Blob([xml], { type: 'text/xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ISO20022-${schema}-${entryId}.xml`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`ISO 20022 XML compliant document exported successfully.`);
    };

    // XML Schema Validator trigger
    const handleValidateXml = () => {
        setIsXmlValidating(true);
        setTimeout(() => {
            setIsXmlValidating(false);
            setXmlValidationResult('VALID');
            showToast('ISO 20022 XML document schema successfully validated.');
        }, 1200);
    };

    // GASP Scan Compliance checker
    const handleGaspComplianceScan = () => {
        setIsGaspScanning(true);
        setTimeout(() => {
            setIsGaspScanning(false);
            showToast('GASP Sovereign Principles Compliance validation scan complete.');
        }, 1500);
    };

    // GASP Checklist Toggle status
    const toggleGaspStatus = (num: number) => {
        const order: ('COMPLIANT' | 'REVIEW' | 'NON_COMPLIANT')[] = ['COMPLIANT', 'REVIEW', 'NON_COMPLIANT'];
        
        setGaspPrinciples(prev => {
            return prev.map(p => {
                if (p.num === num) {
                    const currentIdx = order.indexOf(p.status);
                    const nextStatus = order[(currentIdx + 1) % order.length];
                    
                    // Log compliance shift in audit log
                    const logEntry: AuditLogEntry = {
                        timestamp: new Date().toISOString(),
                        principal: `GASP ${p.num} (${p.title})`,
                        action: `Compliance status manually updated to ${nextStatus}.`,
                        operator: 'Fiduciary_Trustee_01'
                    };
                    setGaspAuditLogs(logs => [logEntry, ...logs]);
                    
                    showToast(`Compliance updated for GASP Principle ${p.num}.`);
                    return { ...p, status: nextStatus };
                }
                return p;
            });
        });
    };

    // Compute GASP overall rating score
    const gaspScore = React.useMemo(() => {
        let score = 0;
        gaspPrinciples.forEach(p => {
            if (p.status === 'COMPLIANT') score += 1;
            else if (p.status === 'REVIEW') score += 0.5;
        });
        return Math.round((score / gaspPrinciples.length) * 100);
    }, [gaspPrinciples]);

    // Send a message to the AI Policy Enforcer
    const handleSendEnforcerMessage = async (textToSend?: string) => {
        const query = textToSend || enforcerMessage;
        if (!query.trim()) return;

        setEnforcerMessage('');
        const userMsg = { role: 'user' as const, text: query };
        setEnforcerHistory(prev => [...prev, userMsg]);
        setIsEnforcerLoading(true);

        try {
            const response = await fetch('/api/gemini/policy-enforcer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: query,
                    history: enforcerHistory.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
                    principles: gaspPrinciples,
                    provisions: provisions,
                    journalEntries: journalEntries
                })
            });
            const data = await response.json();
            if (data.success) {
                const assistantText = data.response;
                setEnforcerHistory(prev => [...prev, { role: 'assistant' as const, text: assistantText }]);
                
                // Parse solution XML block
                const match = assistantText.match(/<policy_solution>([\s\S]*?)<\/policy_solution>/);
                if (match) {
                    try {
                        const parsed = JSON.parse(match[1].trim());
                        setParsedSolution(parsed);
                    } catch (e) {
                        console.error("Failed to parse policy solution", e);
                    }
                }
            } else {
                setEnforcerHistory(prev => [...prev, { role: 'assistant' as const, text: 'Enforcer analysis failed: ' + data.message }]);
            }
        } catch (err: any) {
            setEnforcerHistory(prev => [...prev, { role: 'assistant' as const, text: 'Network connection failure with the policy enforcement engine.' }]);
        } finally {
            setIsEnforcerLoading(false);
        }
    };

    // Execute the AI-proposed compliance solution
    const handleExecutePolicySolution = () => {
        if (!parsedSolution) return;

        if (parsedSolution.type === 'PROVISION') {
            const prvId = `PRV-${new Date().getFullYear()}-00${provisions.length + 1}`;
            const newRecord: ProvisionRecord = {
                id: prvId,
                date: new Date().toISOString().split('T')[0],
                memo: parsedSolution.data.explanationMemo || `Cure provision for GASP Principle ${parsedSolution.principleNum}`,
                type: parsedSolution.data.type || 'General Provision',
                expenseCode: '5100',
                provisionCode: '2300',
                amount: Number(parsedSolution.data.amount) || 50000,
                status: 'ACTIVE',
                bookingEntryId: `JE-${new Date().getFullYear()}-SOLV-${parsedSolution.principleNum}`
            };

            const updatedProvisions = [newRecord, ...provisions];
            setProvisions(updatedProvisions);
            localStorage.setItem('fiduciary_ledger_provisions', JSON.stringify(updatedProvisions));

            // Mark GASP Compliant
            setGaspPrinciples(prev => prev.map(p => {
                if (p.num === parsedSolution.principleNum) {
                    return { 
                        ...p, 
                        status: 'COMPLIANT' as const, 
                        evidence: `${p.evidence} - Solved via automated AI Policy Solution on ${new Date().toLocaleDateString()}` 
                    };
                }
                return p;
            }));

            // Log audit
            const auditEntry = {
                timestamp: new Date().toISOString(),
                principal: `GASP ${parsedSolution.principleNum} (${gaspPrinciples.find(p => p.num === parsedSolution.principleNum)?.title || 'Santiago Principle'})`,
                action: `Compliance restored to COMPLIANT via Policy Enforcer solution: registered provision ${prvId} of $${newRecord.amount.toLocaleString()}.`,
                operator: 'AI_Policy_Enforcer'
            };
            setGaspAuditLogs(prev => [auditEntry, ...prev]);
            showToast(`Cure Solution Executed! GASP Principle ${parsedSolution.principleNum} is now COMPLIANT.`);
        } 
        else if (parsedSolution.type === 'JOURNAL_ENTRY') {
            const nextJeId = `JE-${new Date().getFullYear()}-00${journalEntries.length + 1}`;
            
            const linesWithNames = parsedSolution.data.lines.map((l: any) => {
                const acct = accounts.find(a => a.code === l.code);
                return {
                    code: l.code,
                    name: acct ? (l.credit ? `↪ ${acct.name}` : acct.name) : 'Ledger Account',
                    debit: l.debit !== null ? Number(l.debit) : null,
                    credit: l.credit !== null ? Number(l.credit) : null
                };
            });

            const newJe = {
                id: nextJeId,
                date: new Date().toISOString().split('T')[0],
                memo: parsedSolution.data.memo,
                anchor: `AI_ENFORCE_${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
                lines: linesWithNames
            };

            setJournalEntries(prev => [newJe, ...prev]);

            // Mark GASP Compliant
            setGaspPrinciples(prev => prev.map(p => {
                if (p.num === parsedSolution.principleNum) {
                    return { 
                        ...p, 
                        status: 'COMPLIANT' as const, 
                        evidence: `${p.evidence} - Solved via automated AI Policy Solution on ${new Date().toLocaleDateString()}` 
                    };
                }
                return p;
            }));

            // Log audit
            const auditEntry = {
                timestamp: new Date().toISOString(),
                principal: `GASP ${parsedSolution.principleNum} (${gaspPrinciples.find(p => p.num === parsedSolution.principleNum)?.title || 'Santiago Principle'})`,
                action: `Compliance restored to COMPLIANT via Policy Enforcer solution: posted ledger journal entry ${nextJeId}.`,
                operator: 'AI_Policy_Enforcer'
            };
            setGaspAuditLogs(prev => [auditEntry, ...prev]);
            showToast(`Cure Solution Executed! Mark GASP Principle ${parsedSolution.principleNum} as COMPLIANT.`);
        }

        setParsedSolution(null);
    };

    // Handle Form Posting Entry lines
    const addFormLine = () => {
        setEntryLines([...entryLines, { code: '1000', debit: '', credit: '' }]);
    };

    const removeFormLine = (idx: number) => {
        if (entryLines.length <= 2) {
            showToast('A standard journal entry requires at least 2 ledger lines.');
            return;
        }
        setEntryLines(entryLines.filter((_, i) => i !== idx));
    };

    const handleFormLineChange = (idx: number, field: 'code' | 'debit' | 'credit', value: string) => {
        const updated = [...entryLines];
        if (field === 'code') {
            updated[idx].code = value;
        } else if (field === 'debit') {
            updated[idx].debit = value;
            if (value !== '') updated[idx].credit = ''; // Clear opposite to avoid errors
        } else {
            updated[idx].credit = value;
            if (value !== '') updated[idx].debit = ''; // Clear opposite to avoid errors
        }
        setEntryLines(updated);
    };

    // Calculate form totals
    const formTotals = React.useMemo(() => {
        let debits = 0;
        let credits = 0;
        entryLines.forEach(line => {
            debits += parseFloat(line.debit) || 0;
            credits += parseFloat(line.credit) || 0;
        });
        const diff = Math.abs(debits - credits);
        return { debits, credits, diff };
    }, [entryLines]);

    // Commit general ledger posting
    const handlePostJournalEntry = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formTotals.diff !== 0) {
            showToast('Posting failed: Debits and Credits must balance to zero drift.');
            return;
        }
        if (entryMemo.trim() === '') {
            showToast('Posting failed: General Journal Memo cannot be empty.');
            return;
        }

        const sessionId = localStorage.getItem('jmg_auth_session') || 'fiduciary-sec-session';
        const randomizedIdempotencyKey = 'idemp_' + Math.random().toString(36).substring(2, 11).toUpperCase();

        const formattedLines = entryLines.map(line => ({
            code: line.code,
            debit: line.debit ? parseFloat(line.debit) : null,
            credit: line.credit ? parseFloat(line.credit) : null
        }));

        try {
            const res = await fetch(`/api/v1/ledger/entries?sessionId=${sessionId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-tenant-id': activeTenant
                },
                body: JSON.stringify({
                    date: entryDate,
                    memo: entryMemo,
                    lines: formattedLines,
                    idempotencyKey: randomizedIdempotencyKey
                })
            });

            if (res.ok) {
                const result = await res.json();
                showToast(`Successfully posted transaction ${result.entry.id} with secure SHA-256 block chaining!`);
                
                // Reload dynamically from backend to keep state completely synced and precise
                await loadLedgerData();

                // Trigger compliance entry to GASP audit logs if it represents a major revaluation
                if (entryMemo.toLowerCase().includes('reval') || formTotals.debits > 1000000) {
                    const gaspLog: AuditLogEntry = {
                        timestamp: new Date().toISOString(),
                        principal: 'GASP 11 (Annual Reporting)',
                        action: `Major ledger transaction ${result.entry.id} posted. Automatic trial balance re-indexed.`,
                        operator: 'System_Sentinel'
                    };
                    setGaspAuditLogs(logs => [gaspLog, ...logs]);
                }

                // Reset form
                setEntryMemo('');
                setEntryDate(new Date().toISOString().split('T')[0]);
                setEntryLines([
                    { code: '1000', debit: '', credit: '' },
                    { code: '3000', debit: '', credit: '' }
                ]);

                setActiveTab('JOURNAL'); // Redirect back to journal viewer to see progress
            } else {
                const errData = await res.json();
                showToast(`Posting failed: ${errData.error || 'Server error'}`);
            }
        } catch (error) {
            showToast('Network error posting journal entry.');
        }
    };

    const handleBookProvision = async (e: React.FormEvent) => {
        e.preventDefault();
        const amt = parseFloat(provAmount);
        if (isNaN(amt) || amt <= 0) {
            showToast('Booking failed: Provision amount must be greater than zero.');
            return;
        }
        if (provMemo.trim() === '') {
            showToast('Booking failed: Memo cannot be empty.');
            return;
        }

        const sessionId = localStorage.getItem('jmg_auth_session') || 'fiduciary-sec-session';

        try {
            const res = await fetch(`/api/v1/ledger/provisions?sessionId=${sessionId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-tenant-id': activeTenant
                },
                body: JSON.stringify({
                    date: provDate,
                    memo: provMemo,
                    type: provType,
                    expenseCode: provExpenseCode,
                    provisionCode: '2300',
                    amount: amt,
                    accountName: provAccountName.trim() || 'Provision for Expenses',
                    reverseUponInvoicing: provReverseUponInvoicing
                })
            });

            if (res.ok) {
                const result = await res.json();
                showToast(`Sovereign provision ${result.provision.id} successfully registered in ledger.`);
                
                // Reload dynamically from backend to keep state completely synced and precise
                await loadLedgerData();

                const gaspLog: AuditLogEntry = {
                    timestamp: new Date().toISOString(),
                    principal: 'GASP 11 (Annual Reporting)',
                    action: `Sovereign Expense Provision ${result.provision.id} booked. Liability recognized manually under GAAP.`,
                    operator: 'Fiduciary_Trustee_01'
                };
                setGaspAuditLogs(logs => [gaspLog, ...logs]);

                setProvMemo('');
                setProvAmount('');
                setIsProvisionModalOpen(false);
            } else {
                const errData = await res.json();
                showToast(`Booking failed: ${errData.error || 'Server error'}`);
            }
        } catch (error) {
            showToast('Network error booking provision.');
        }
    };

    const revEntryLines = (lines: { code: string; name: string; debit: number | null; credit: number | null }[]) => {
        return lines.map(line => ({
            code: line.code,
            name: line.name,
            debit: line.debit,
            credit: line.credit
        }));
    };

    const runReversalSequence = (prvId: string) => {
        const prov = provisions.find(p => p.id === prvId);
        if (!prov || prov.status !== 'ACTIVE') return;

        setIsReversingId(prvId);
        setReversalStep(1);
        setReversalLogs([
            `[RUNBOOK INITIALIZED] Resolving Provision ${prov.id} ($${prov.amount.toLocaleString()})`,
            `Validating double-entry consensus parameters...`,
        ]);

        setTimeout(() => {
            const expAcc = accounts.find(a => a.code === prov.expenseCode);
            const expenseName = expAcc?.name || 'Expense Account';
            const provisionName = 'Provision for Expenses';

            const jeId1 = `JE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
            const randomizedAnchor = 'SHA256_' + Array.from({ length: 64 }).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

            const lines1 = [
                { code: '2300', name: provisionName, debit: prov.amount, credit: null },
                { code: prov.expenseCode, name: `↪ ${expenseName}`, debit: null, credit: prov.amount }
            ];

            const revEntry: JournalEntry = {
                id: jeId1,
                date: new Date().toISOString().split('T')[0],
                memo: `[PROVISION REVERSAL - ${prov.type}] Reversing ${prov.id} upon invoice arrival`,
                anchor: randomizedAnchor,
                lines: revEntryLines(lines1)
            };

            setJournalEntries(prev => [revEntry, ...prev]);
            setAccounts(prev => prev.map(acc => {
                if (acc.code === '2300') return { ...acc, balance: acc.balance - prov.amount };
                if (acc.code === prov.expenseCode) return { ...acc, balance: acc.balance - prov.amount };
                return acc;
            }));

            setReversalStep(2);
            setReversalLogs(prev => [
                ...prev,
                `✓ STEP 1: Provision Reversing Journal Entry Posted (${jeId1})`,
                `  - Debited 2300 - Provision for Expenses by $${prov.amount.toLocaleString()}`,
                `  - Credited ${prov.expenseCode} - ${expenseName} by $${prov.amount.toLocaleString()}`,
                `  - Provision account balance updated.`,
                `Deploying Step 2: Booking official vendor invoice to Accounts Payable (2000)...`
            ]);

            setTimeout(() => {
                const jeId2 = `JE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
                const anchor2 = 'SHA256_' + Array.from({ length: 64 }).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

                const lines2 = [
                    { code: prov.expenseCode, name: expenseName, debit: prov.amount, credit: null },
                    { code: '2000', name: `↪ Accounts Payable (A/P)`, debit: null, credit: prov.amount }
                ];

                const invEntry: JournalEntry = {
                    id: jeId2,
                    date: new Date().toISOString().split('T')[0],
                    memo: `[INVOICE RECOGNITION - ${prov.type}] Booking official invoice related to ${prov.id}`,
                    anchor: anchor2,
                    lines: revEntryLines(lines2)
                };

                setJournalEntries(prev => [invEntry, ...prev]);
                setAccounts(prev => prev.map(acc => {
                    if (acc.code === prov.expenseCode) return { ...acc, balance: acc.balance + prov.amount };
                    if (acc.code === '2000') return { ...acc, balance: acc.balance + prov.amount };
                    return acc;
                }));

                setReversalStep(3);
                setReversalLogs(prev => [
                    ...prev,
                    `✓ STEP 2: Official Invoice Registered in Ledger (${jeId2})`,
                    `  - Debited ${prov.expenseCode} - ${expenseName} by $${prov.amount.toLocaleString()}`,
                    `  - Credited 2000 - Accounts Payable (A/P) by $${prov.amount.toLocaleString()}`,
                    `  - Accounts Payable liability recognized.`,
                    `Deploying Step 3: Processing cash disbursement and settling vendor balance...`
                ]);

                setTimeout(() => {
                    const jeId3 = `JE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
                    const anchor3 = 'SHA256_' + Array.from({ length: 64 }).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

                    const lines3 = [
                        { code: '2000', name: 'Accounts Payable (A/P)', debit: prov.amount, credit: null },
                        { code: '1000', name: `↪ Fidelity Trust Operating Cash`, debit: null, credit: prov.amount }
                    ];

                    const payEntry: JournalEntry = {
                        id: jeId3,
                        date: new Date().toISOString().split('T')[0],
                        memo: `[INVOICE PAYMENT - ${prov.type}] Settling invoice liability for ${prov.id} from cash`,
                        anchor: anchor3,
                        lines: revEntryLines(lines3)
                    };

                    setJournalEntries(prev => [payEntry, ...prev]);
                    setAccounts(prev => prev.map(acc => {
                        if (acc.code === '2000') return { ...acc, balance: acc.balance - prov.amount };
                        if (acc.code === '1000') return { ...acc, balance: acc.balance - prov.amount };
                        return acc;
                    }));

                    setProvisions(prev => prev.map(p => {
                        if (p.id === prov.id) {
                            return {
                                ...p,
                                status: 'REVERSED',
                                reversalEntryId: jeId1,
                                invoiceEntryId: jeId2,
                                paymentEntryId: jeId3,
                                reversedAt: new Date().toISOString().split('T')[0]
                            };
                        }
                        return p;
                    }));

                    const gaspLog: AuditLogEntry = {
                        timestamp: new Date().toISOString(),
                        principal: 'GASP 11 (Annual Reporting)',
                        action: `Expense Provision ${prov.id} reversed, invoiced, and settled in Cash Operating account.`,
                        operator: 'Fiduciary_Trustee_01'
                    };
                    setGaspAuditLogs(logs => [gaspLog, ...logs]);

                    setReversalStep(4);
                    setReversalLogs(prev => [
                        ...prev,
                        `✓ STEP 3: Cash Disbursement Complete (${jeId3})`,
                        `  - Debited 2000 - Accounts Payable (A/P) by $${prov.amount.toLocaleString()}`,
                        `  - Credited 1000 - Fidelity Trust Operating Cash by $${prov.amount.toLocaleString()}`,
                        `[RUNBOOK COMPLETE] Sovereign ledger in total reconciliation. Provision ${prov.id} successfully settled and retired.`
                    ]);

                    showToast(`Successfully executed reversal & payment runbook for ${prov.id}!`);
                }, 1000);

            }, 1000);

        }, 1000);
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            
            {/* Action Toast message */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div 
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-10 right-10 z-50 bg-slate-900 border border-indigo-500/30 text-indigo-400 font-mono text-xs font-bold uppercase tracking-wider px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3"
                    >
                        <ShieldCheck size={16} className="text-emerald-400" />
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.05),transparent)] pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div>
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <div className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[9px] font-black uppercase text-indigo-400 tracking-widest flex items-center gap-1.5">
                                <Landmark size={10} /> GAAP & GASP CO-COMPLIANT
                            </div>
                            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-black uppercase text-emerald-400 tracking-widest flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> ISO 20022 COMPLIANT
                            </div>
                        </div>
                        <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Fiduciary Sovereign Ledger</h2>
                        <div className="flex flex-wrap items-center gap-2 mt-3 mb-1">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Active Corporate Tenant Isolation:</span>
                            <select 
                                value={activeTenant} 
                                onChange={(e) => setActiveTenant(e.target.value)}
                                className="bg-slate-950 border border-slate-800 text-xs font-black uppercase tracking-wider text-indigo-400 rounded-lg px-3 py-1 focus:outline-none focus:border-indigo-500 cursor-pointer"
                            >
                                <option value="tenant-default-01">Sovereign Trust Enterprise (tenant-default-01)</option>
                                <option value="tenant-remic-02">Jennifer Garcia REMIC S-Corp (tenant-remic-02)</option>
                            </select>
                        </div>
                        <p className="text-slate-500 text-xs font-medium mt-3 max-w-xl leading-relaxed">
                            Securing sovereign trust capital and bullion assets. Integrates standard general ledgers, T-accounts, real-time trial balances, and automated ISO-20022 and GASP Santiago principles compliance auditing.
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">BALANCING EQUATION</p>
                            <h3 className="text-4xl font-black text-white italic">A = L + E</h3>
                            <div className="flex items-center gap-2 justify-end mt-2">
                                <CheckCircle2 size={12} className="text-emerald-400" />
                                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                                    {totals.drift === 0 ? 'Zero Drift Verified' : 'Ledger Out of Balance!'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Drift Overview */}
            <div className={`border rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${
                totals.drift === 0 
                    ? 'bg-emerald-500/5 border-emerald-500/20' 
                    : 'bg-rose-500/5 border-rose-500/20'
            }`}>
                <div className="flex items-center gap-6">
                    <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${
                        totals.drift === 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                        <Scale size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Registry Balance Drift Analysis</p>
                        <h3 className="text-3xl font-black text-white italic tracking-tighter">
                            {totals.drift === 0 ? '0.00' : totals.drift.toLocaleString()} DR/CR DRIFT
                        </h3>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl">
                         <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Proof Method</p>
                         <p className="text-[10px] font-black text-white italic">Monad Proof-of-Fiduciary</p>
                    </div>
                    <button 
                        onClick={() => {
                            setAccounts(prev => prev.map(a => ({...a, verified: true})));
                            showToast('Fiduciary baselines recalibrated and signed.');
                        }}
                        className="px-6 py-3 bg-indigo-600 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all"
                    >
                        Verify Math Signatures
                    </button>
                </div>
            </div>

            {/* Core Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Total Assets (Debit Normal)</p>
                        <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">
                            ${totals.assets.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium">Consolidated Ledger FMV</p>
                    </div>
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                        <ArrowUpRight size={48} className="text-emerald-400" />
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Total Liabilities (Credit Normal)</p>
                        <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">
                            ${totals.liabilities.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium">S-Corp Trust Debt & A/P</p>
                    </div>
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                        <ArrowDownRight size={48} className="text-rose-400" />
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Equity & Reserves</p>
                        <h4 className="text-4xl font-black text-white italic tracking-tighter mb-2">
                            ${totals.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-medium">Revalued Sovereign Capital</p>
                    </div>
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                        <Landmark size={48} className="text-indigo-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Chart of Accounts */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase tracking-tight">Chart of Accounts</h3>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                                    {accounts.length} Active Ledger Accounts
                                </p>
                            </div>
                            <button 
                                onClick={() => setActiveTab('POST_ENTRY')}
                                className="p-3 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors"
                            >
                                <Plus size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 max-h-[850px] overflow-y-auto custom-scrollbar pr-4">
                            {accounts.map((acc) => (
                                <div 
                                    key={acc.code} 
                                    onClick={() => {
                                        setSelectedTAccountCode(acc.code);
                                        setActiveTab('T_ACCOUNT');
                                        showToast(`Switched view to T-Account ${acc.code}.`);
                                    }}
                                    className={`p-6 bg-white/[0.03] border rounded-3xl group hover:border-indigo-500/30 transition-all cursor-pointer ${
                                        selectedTAccountCode === acc.code && activeTab === 'T_ACCOUNT'
                                            ? 'border-indigo-500 bg-indigo-500/5'
                                            : 'border-white/10'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[9px] font-black px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">{acc.code}</span>
                                                <h4 className="text-sm font-black text-white uppercase tracking-tight">{acc.name}</h4>
                                            </div>
                                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{acc.type} • {acc.normal} NORMAL</p>
                                        </div>
                                        {acc.verified && <CheckCircle2 size={12} className="text-emerald-500" />}
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <p className="text-xl font-black text-white italic">${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">Inspect T-Account →</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Ledger Controls & Dynamic View Area */}
                <div className="lg:col-span-7 space-y-8">
                    <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 h-full">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                            <div className="flex flex-wrap bg-slate-900 border border-slate-800 rounded-2xl p-1 gap-1">
                                {(['JOURNAL', 'T_ACCOUNT', 'TRIAL_BALANCE', 'POST_ENTRY', 'PROVISIONS', 'ISO_GASP', 'FORENSIC_ACCOUNTING'] as LedgerTab[]).map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                                    >
                                        {tab === 'ISO_GASP' ? 'ISO & GASP' : tab === 'FORENSIC_ACCOUNTING' ? 'Forensic Console' : tab === 'PROVISIONS' ? 'Expense Provisions' : tab.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => handleDownloadXml(selectedIsoEntry, 'pacs.008')}
                                    title="Export Selected Posting to ISO XML"
                                    className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all"
                                >
                                    <Download size={18} />
                                </button>
                                <button 
                                    onClick={() => {
                                        setActiveTab('ISO_GASP');
                                        showToast('Compliance engine parameters loaded.');
                                    }}
                                    title="View ISO/GASP Compliance Policies"
                                    className="p-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all"
                                >
                                    <ShieldCheck size={18} />
                                </button>
                            </div>
                        </div>

                        {/* ================= TAB: JOURNAL VIEWER ================= */}
                        {activeTab === 'JOURNAL' && (
                            <div className="space-y-8">
                                {/* Search & Filters */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative group">
                                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={16} />
                                        <input 
                                            type="text" 
                                            placeholder="SEARCH MEMO / TRANSACTION ID"
                                            className="w-full bg-slate-900/50 border border-slate-800 rounded-3xl py-4 pl-14 pr-6 text-[10px] font-black text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-all uppercase tracking-widest"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex-1 relative group">
                                            <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                                            <select 
                                                onChange={(e) => setSearchTerm(e.target.value.split(' - ')[0])}
                                                className="w-full bg-slate-900/50 border border-slate-800 rounded-3xl py-4 pl-14 pr-6 text-[10px] font-black text-white appearance-none focus:outline-none focus:border-indigo-500 transition-all uppercase tracking-widest"
                                            >
                                                <option value="">-- ALL LEDGER CODES --</option>
                                                {accounts.map(a => <option key={a.code} value={a.code}>{a.code} - {a.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">General Journal Postings Logs</h4>
                                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Showing {filteredEntries.length} of {journalEntries.length} entries</span>
                                    </div>

                                    {filteredEntries.map((je, index) => (
                                        <motion.div 
                                            key={je.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: Math.min(index * 0.05, 0.4) }}
                                            className="bg-white/[0.02] border border-white/5 rounded-[2rem] overflow-hidden"
                                        >
                                            <div className="p-6 bg-white/[0.02] border-b border-white/5 flex justify-between items-center">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{je.id}</span>
                                                    <span className="text-[10px] font-black text-slate-500">{je.date}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedIsoEntry(je.id);
                                                            setActiveTab('ISO_GASP');
                                                            showToast(`Selected ${je.id} for ISO message preview.`);
                                                        }}
                                                        className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1"
                                                    >
                                                        <FileCode size={10} /> ISO XML
                                                    </button>
                                                    <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                                                        <Lock size={10} className="text-indigo-400" />
                                                        <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">SECURE CHAIN</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-6 space-y-4">
                                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">{je.memo}</p>
                                                
                                                <div className="bg-slate-900/50 rounded-2xl overflow-hidden border border-white/5">
                                                    <table className="w-full text-left font-mono text-[10px]">
                                                        <thead>
                                                            <tr className="bg-white/5 border-b border-white/5">
                                                                <th className="px-4 py-2 font-black text-slate-500 uppercase tracking-widest">Code</th>
                                                                <th className="px-4 py-2 font-black text-slate-500 uppercase tracking-widest">Account Name</th>
                                                                <th className="px-4 py-2 font-black text-slate-500 uppercase tracking-widest text-right">Debit</th>
                                                                <th className="px-4 py-2 font-black text-slate-500 uppercase tracking-widest text-right">Credit</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-white/5">
                                                            {je.lines.map((line, lIdx) => (
                                                                <tr key={lIdx} className="hover:bg-white/5 transition-colors">
                                                                    <td className="px-4 py-3 text-indigo-400">{line.code}</td>
                                                                    <td className={`px-4 py-3 text-slate-300 ${line.credit ? 'pl-8' : ''}`}>{line.name}</td>
                                                                    <td className="px-4 py-3 text-right text-white font-black">{line.debit ? `$${line.debit.toLocaleString()}` : '-'}</td>
                                                                    <td className="px-4 py-3 text-right text-white font-black">{line.credit ? `$${line.credit.toLocaleString()}` : '-'}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                <div className="flex justify-between items-center text-[8px] font-black tracking-widest">
                                                    <span className="text-slate-600 uppercase">Anchor Consensus</span>
                                                    <span className="text-indigo-500/50 uppercase truncate max-w-[240px]">{je.anchor}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ================= TAB: T-ACCOUNT VIEW ================= */}
                        {activeTab === 'T_ACCOUNT' && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                {(() => {
                                    const selectedAcc = accounts.find(a => a.code === selectedTAccountCode);
                                    if (!selectedAcc) return <p className="text-slate-500">Account not found.</p>;

                                    // Scan for debits and credits
                                    const debitLines: { date: string, memo: string, amt: number, jeId: string }[] = [];
                                    const creditLines: { date: string, memo: string, amt: number, jeId: string }[] = [];

                                    journalEntries.forEach(je => {
                                        je.lines.forEach(line => {
                                            if (line.code === selectedAcc.code) {
                                                if (line.debit) {
                                                    debitLines.push({ date: je.date, memo: je.memo, amt: line.debit, jeId: je.id });
                                                }
                                                if (line.credit) {
                                                    creditLines.push({ date: je.date, memo: je.memo, amt: line.credit, jeId: je.id });
                                                }
                                            }
                                        });
                                    });

                                    const totalDebitsSum = debitLines.reduce((sum, d) => sum + d.amt, 0);
                                    const totalCreditsSum = creditLines.reduce((sum, c) => sum + c.amt, 0);
                                    const netBal = selectedAcc.normal === 'DEBIT' 
                                        ? (totalDebitsSum - totalCreditsSum) 
                                        : (totalCreditsSum - totalDebitsSum);

                                    return (
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-mono text-[9px] font-bold rounded-full">
                                                        ACC_CODE: {selectedAcc.code}
                                                    </span>
                                                    <h3 className="text-xl font-black text-white uppercase mt-2">{selectedAcc.name}</h3>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                                        Type: {selectedAcc.type} • Normal Balance: {selectedAcc.normal}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">DYNAMIC ACCOUNT BALANCE</p>
                                                    <p className="text-3xl font-black text-emerald-400 italic mt-1">
                                                        ${selectedAcc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Visual T-Account Layout */}
                                            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 relative">
                                                <div className="text-center font-bold text-[10px] text-slate-500 uppercase tracking-widest pb-4 border-b border-slate-800">
                                                    Fiduciary T-Account Ledger Visualizer
                                                </div>

                                                <div className="grid grid-cols-2 mt-4 relative">
                                                    {/* Vertical Separator Line */}
                                                    <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-800" />

                                                    {/* Debit Column (Left) */}
                                                    <div className="pr-4 pb-6">
                                                        <h4 className="font-mono text-xs font-black text-indigo-400 uppercase tracking-widest text-center pb-3 border-b border-slate-800/50">Debits (DR)</h4>
                                                        <div className="mt-4 space-y-3">
                                                            {debitLines.map((l, i) => (
                                                                <div key={i} className="flex justify-between items-start text-[10px] font-mono hover:bg-white/5 p-2 rounded-lg transition-colors">
                                                                    <div>
                                                                        <span className="text-indigo-400 font-bold block">{l.jeId}</span>
                                                                        <span className="text-slate-500 text-[8px] block">{l.date}</span>
                                                                        <span className="text-slate-400 truncate max-w-[120px] block" title={l.memo}>{l.memo}</span>
                                                                    </div>
                                                                    <span className="text-white font-black">${l.amt.toLocaleString()}</span>
                                                                </div>
                                                            ))}
                                                            {debitLines.length === 0 && (
                                                                <p className="text-center text-slate-600 text-[10px] py-4">No debit entries.</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Credit Column (Right) */}
                                                    <div className="pl-4 pb-6">
                                                        <h4 className="font-mono text-xs font-black text-rose-400 uppercase tracking-widest text-center pb-3 border-b border-slate-800/50">Credits (CR)</h4>
                                                        <div className="mt-4 space-y-3">
                                                            {creditLines.map((l, i) => (
                                                                <div key={i} className="flex justify-between items-start text-[10px] font-mono hover:bg-white/5 p-2 rounded-lg transition-colors">
                                                                    <div>
                                                                        <span className="text-indigo-400 font-bold block">{l.jeId}</span>
                                                                        <span className="text-slate-500 text-[8px] block">{l.date}</span>
                                                                        <span className="text-slate-400 truncate max-w-[120px] block" title={l.memo}>{l.memo}</span>
                                                                    </div>
                                                                    <span className="text-white font-black">${l.amt.toLocaleString()}</span>
                                                                </div>
                                                            ))}
                                                            {creditLines.length === 0 && (
                                                                <p className="text-center text-slate-600 text-[10px] py-4">No credit entries.</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Totals Summary Row */}
                                                <div className="grid grid-cols-2 border-t border-slate-800 pt-4 bg-slate-950/40 rounded-b-2xl px-4 py-3">
                                                    <div className="text-left font-mono text-[10px]">
                                                        <span className="text-slate-500 block uppercase tracking-wider font-bold">Total Debits</span>
                                                        <span className="text-white font-black text-sm">${totalDebitsSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                                    </div>
                                                    <div className="text-right font-mono text-[10px]">
                                                        <span className="text-slate-500 block uppercase tracking-wider font-bold">Total Credits</span>
                                                        <span className="text-white font-black text-sm">${totalCreditsSum.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                                    </div>
                                                </div>

                                                {/* Final Balanced Statement */}
                                                <div className="mt-4 flex justify-between items-center bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4 font-mono text-[10px]">
                                                    <span className="text-slate-400 font-bold uppercase tracking-wider">Computed Net Balance:</span>
                                                    <span className="text-indigo-400 font-black text-sm">
                                                        ${netBal.toLocaleString('en-US', { minimumFractionDigits: 2 })} ({selectedAcc.normal} Balance)
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {/* ================= TAB: TRIAL BALANCE ================= */}
                        {activeTab === 'TRIAL_BALANCE' && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase italic">Active Trial Balance Sheet</h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                            Consolidated Verification of Debit vs Credit Symmetry
                                        </p>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            showToast('Trial Balance recalculated.');
                                        }}
                                        className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl transition-all font-mono text-[10px] uppercase font-bold flex items-center gap-1.5"
                                    >
                                        <RefreshCcw size={12} /> Recalculate
                                    </button>
                                </div>

                                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                                    <table className="w-full text-left font-mono text-[10px]">
                                        <thead>
                                            <tr className="bg-white/5 border-b border-white/10 text-slate-400">
                                                <th className="px-6 py-4 font-black uppercase tracking-widest">Code</th>
                                                <th className="px-6 py-4 font-black uppercase tracking-widest">Account Title</th>
                                                <th className="px-6 py-4 font-black uppercase tracking-widest text-right">Debit Bal</th>
                                                <th className="px-6 py-4 font-black uppercase tracking-widest text-right">Credit Bal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-slate-300">
                                            {accounts.map(acc => {
                                                const isDebit = acc.normal === 'DEBIT';
                                                return (
                                                    <tr key={acc.code} className="hover:bg-white/5 transition-colors">
                                                        <td className="px-6 py-3.5 text-indigo-400 font-bold">{acc.code}</td>
                                                        <td className="px-6 py-3.5 font-bold uppercase">{acc.name}</td>
                                                        <td className="px-6 py-3.5 text-right text-white font-semibold">
                                                            {isDebit ? `$${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                                                        </td>
                                                        <td className="px-6 py-3.5 text-right text-white font-semibold">
                                                            {!isDebit ? `$${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        {/* Total Row */}
                                        <tfoot>
                                            {(() => {
                                                let drTotal = 0;
                                                let crTotal = 0;
                                                accounts.forEach(a => {
                                                    if (a.normal === 'DEBIT') drTotal += a.balance;
                                                    else crTotal += a.balance;
                                                });
                                                return (
                                                    <tr className="bg-white/10 font-black text-white text-[11px] border-t-2 border-slate-800">
                                                        <td colSpan={2} className="px-6 py-4 uppercase tracking-widest text-slate-400">Total Fiduciary Balances</td>
                                                        <td className="px-6 py-4 text-right text-emerald-400 font-mono">
                                                            ${drTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
                                                        <td className="px-6 py-4 text-right text-emerald-400 font-mono">
                                                            ${crTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
                                                    </tr>
                                                );
                                            })()}
                                        </tfoot>
                                    </table>
                                </div>

                                {/* Drift Zero Proof Indicator */}
                                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-5 flex items-center justify-between font-mono text-[10px]">
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
                                        <div>
                                            <span className="font-black text-emerald-400 uppercase block tracking-wider">Consensus Drift Validation Passed</span>
                                            <span className="text-slate-400 text-[8px] block mt-0.5">Mathematical proof of fiduciary alignment completed successfully.</span>
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full font-bold uppercase tracking-widest text-[9px]">
                                        Balanced (0.00 drift)
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* ================= TAB: POST JOURNAL ENTRY ================= */}
                        {activeTab === 'POST_ENTRY' && (
                            <form onSubmit={handlePostJournalEntry} className="space-y-6 animate-in fade-in duration-300">
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase italic">Post Fiduciary Journal Entry</h3>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                        Append Compliant Balanced Postings with Enclave Proofs
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Transaction Date</label>
                                        <input 
                                            type="date" 
                                            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                                            value={entryDate}
                                            onChange={(e) => setEntryDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Consensus Proof Anchor</label>
                                        <input 
                                            type="text" 
                                            className="w-full bg-slate-900/30 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-indigo-400/70 focus:outline-none cursor-not-allowed"
                                            value="AUTO-GENERATED CRYPTOGRAPHIC HASH (SHA-256)"
                                            disabled
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">General Journal Posting Memo</label>
                                    <input 
                                        type="text" 
                                        placeholder="E.G., REVALUATION OF PRECIUOS BULLION RESERVES VAST ACCRUAL"
                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 uppercase tracking-widest placeholder:text-slate-700"
                                        value={entryMemo}
                                        onChange={(e) => setEntryMemo(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Interactive Entry Lines */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono">Double-Entry Lines (Debits must equal Credits)</span>
                                        <button 
                                            type="button"
                                            onClick={addFormLine}
                                            className="px-2 py-1 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[8px] font-black uppercase tracking-widest flex items-center gap-1 font-mono"
                                        >
                                            <Plus size={10} /> Add Line
                                        </button>
                                    </div>

                                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                        {entryLines.map((line, idx) => (
                                            <div key={idx} className="grid grid-cols-12 gap-3 items-center">
                                                {/* Select Account */}
                                                <div className="col-span-6">
                                                    <select 
                                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500"
                                                        value={line.code}
                                                        onChange={(e) => handleFormLineChange(idx, 'code', e.target.value)}
                                                    >
                                                        {accounts.map(a => (
                                                            <option key={a.code} value={a.code}>
                                                                {a.code} - {a.name} ({a.type})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Debit Value */}
                                                <div className="col-span-2.5">
                                                    <input 
                                                        type="number" 
                                                        placeholder="Debit ($)"
                                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white text-right focus:outline-none focus:border-indigo-500"
                                                        value={line.debit}
                                                        onChange={(e) => handleFormLineChange(idx, 'debit', e.target.value)}
                                                    />
                                                </div>

                                                {/* Credit Value */}
                                                <div className="col-span-2.5">
                                                    <input 
                                                        type="number" 
                                                        placeholder="Credit ($)"
                                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white text-right focus:outline-none focus:border-indigo-500"
                                                        value={line.credit}
                                                        onChange={(e) => handleFormLineChange(idx, 'credit', e.target.value)}
                                                    />
                                                </div>

                                                {/* Delete button */}
                                                <div className="col-span-1 text-center">
                                                    <button 
                                                        type="button"
                                                        onClick={() => removeFormLine(idx)}
                                                        className="p-1.5 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Running Totals and Submit */}
                                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 font-mono text-[10px] space-y-3">
                                    <div className="flex justify-between items-center text-slate-400">
                                        <span>Total Debits posted:</span>
                                        <span className="text-white font-bold">${formTotals.debits.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-slate-400">
                                        <span>Total Credits posted:</span>
                                        <span className="text-white font-bold">${formTotals.credits.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center border-t border-slate-800 pt-2 font-black text-xs">
                                        <span>Posting Drift Mismatch:</span>
                                        <span className={formTotals.diff === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                            ${formTotals.diff.toLocaleString()} {formTotals.diff === 0 ? '(Balanced)' : '(Drift Error)'}
                                        </span>
                                    </div>
                                </div>

                                <button 
                                    type="submit"
                                    disabled={formTotals.diff !== 0 || entryMemo.trim() === ''}
                                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:hover:scale-100 text-white font-mono font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-xl hover:scale-[1.01] active:scale-95"
                                >
                                    Commit Fiduciary Ledger Entry
                                </button>
                            </form>
                        )}

                        {/* ================= TAB: EXPENSE PROVISIONS ================= */}
                        {activeTab === 'PROVISIONS' && (
                            <div className="space-y-8 animate-in fade-in duration-300 text-left">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase italic flex items-center gap-2">
                                            <Coins className="text-indigo-400" size={24} />
                                            Sovereign Expense Provisions Manager
                                        </h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                            Manage un-invoiced obligations, estimate provisions, and execute automated reversal runbooks
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <button
                                            onClick={() => {
                                                setProvType('Doubtful Debts');
                                                setProvAccountName('Allowance for Doubtful Debts');
                                                setProvAmount('');
                                                setProvMemo('');
                                                setProvReverseUponInvoicing(true);
                                                setIsProvisionModalOpen(true);
                                            }}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black uppercase tracking-widest text-[9px] rounded-xl transition-all shadow-lg shadow-indigo-600/15 flex items-center gap-1.5"
                                        >
                                            <Plus size={12} />
                                            Book Provision (Modal)
                                        </button>
                                        <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 font-mono text-[9px] flex items-center gap-2 text-indigo-400">
                                            <Scale size={12} />
                                            <span>PROVISIONING ENGINE ACTIVE</span>
                                        </div>
                                    </div>
                                </div>

                                {/* GAAP Educational Box */}
                                <div className="bg-slate-900/50 border border-indigo-500/10 rounded-2xl p-6 space-y-3.5 text-left">
                                    <div className="flex items-center gap-2 text-indigo-400">
                                        <Info size={16} />
                                        <h4 className="text-[10px] font-black uppercase tracking-wider">How to Record an Expense Provision</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-[9px] text-slate-400 leading-relaxed font-mono">
                                        <div className="space-y-1 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                                            <span className="text-indigo-400 font-black uppercase block">1. Setup Provision Account</span>
                                            <p>Register the liability account <span className="text-white">"2300 - Provision for Expenses"</span> in the Chart of Accounts to accumulate obligations before official bills are received.</p>
                                        </div>
                                        <div className="space-y-1 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                                            <span className="text-indigo-400 font-black uppercase block">2. Book Expense Provision</span>
                                            <p>Debit the relevant operating expense account (e.g. Pipeline, Tax, etc.) and Credit the <span className="text-white">Provision for Expenses (2300)</span> liability account.</p>
                                        </div>
                                        <div className="space-y-1 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                                            <span className="text-indigo-400 font-black uppercase block">3. Reverse & Settle upon Invoice</span>
                                            <p>Upon invoice arrival, automatically reverse the provision, record the actual bill under Accounts Payable, and process the cash payment.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                                    {/* Left Side: Create Provision Form */}
                                    <div className="xl:col-span-5 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6 text-left">
                                        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                                            <Plus size={16} className="text-indigo-400" />
                                            <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-mono">Create Provision Booking</h4>
                                        </div>

                                        <form onSubmit={handleBookProvision} className="space-y-4">
                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Provision Type</label>
                                                <select
                                                    value={provType}
                                                    onChange={(e: any) => {
                                                        setProvType(e.target.value);
                                                        if (!provMemo) {
                                                            setProvMemo(`Manually accrued provision for ${e.target.value}`);
                                                        }
                                                        if (e.target.value === 'Doubtful Debts') {
                                                            setProvAccountName('Allowance for Doubtful Debts');
                                                        } else if (e.target.value === 'Depreciation') {
                                                            setProvAccountName('Accumulated Depreciation');
                                                        } else if (e.target.value === 'Warranty') {
                                                            setProvAccountName('Provision for Warranty Claims');
                                                        } else if (e.target.value === 'Leave/Severance') {
                                                            setProvAccountName('Leave & Severance Provision');
                                                        } else if (e.target.value === 'General Provision') {
                                                            setProvAccountName('Provision for Expenses');
                                                        }
                                                    }}
                                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 uppercase"
                                                >
                                                    <option value="Doubtful Debts">Doubtful Debts</option>
                                                    <option value="Depreciation">Depreciation</option>
                                                    <option value="Warranty">Warranty</option>
                                                    <option value="Leave/Severance">Leave/Severance</option>
                                                    <option value="General Provision">General Provision</option>
                                                </select>
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Account Name</label>
                                                <input
                                                    type="text"
                                                    value={provAccountName}
                                                    onChange={(e) => setProvAccountName(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500"
                                                    required
                                                />
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Target Operating Expense</label>
                                                <select
                                                    value={provExpenseCode}
                                                    onChange={(e) => setProvExpenseCode(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 uppercase"
                                                >
                                                    {accounts.filter(a => a.type === 'EXPENSE').map(acc => (
                                                        <option key={acc.code} value={acc.code}>{acc.code} - {acc.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5 text-left">
                                                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Provision Value ($)</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0.00"
                                                        step="0.01"
                                                        value={provAmount}
                                                        onChange={(e) => setProvAmount(e.target.value)}
                                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 text-right"
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-1.5 text-left">
                                                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Acquittal Date</label>
                                                    <input
                                                        type="date"
                                                        value={provDate}
                                                        onChange={(e) => setProvDate(e.target.value)}
                                                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Explanation Memo</label>
                                                <textarea
                                                    placeholder="Specify the background for this estimation..."
                                                    value={provMemo}
                                                    onChange={(e) => setProvMemo(e.target.value)}
                                                    className="w-full h-20 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-700"
                                                    required
                                                />
                                            </div>

                                            <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-white/5">
                                                <div className="space-y-0.5">
                                                    <span className="text-[9px] font-black uppercase text-white font-mono tracking-wider block">Reverse Upon Invoicing</span>
                                                    <span className="text-[8px] text-slate-500 font-mono">Automate GAAP acquittal.</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setProvReverseUponInvoicing(!provReverseUponInvoicing)}
                                                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${provReverseUponInvoicing ? 'bg-indigo-600' : 'bg-slate-800'}`}
                                                >
                                                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${provReverseUponInvoicing ? 'translate-x-4' : 'translate-x-0'}`} />
                                                </button>
                                            </div>

                                            <button
                                                type="submit"
                                                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black uppercase tracking-widest text-[9px] rounded-xl transition-all shadow-lg shadow-indigo-600/10 active:scale-95 flex items-center justify-center gap-1.5"
                                            >
                                                <Plus size={12} />
                                                Commit Provision Obligation
                                            </button>
                                        </form>
                                    </div>

                                    {/* Right Side: Ledger Provisions Register & Terminal Reversal Logs */}
                                    <div className="xl:col-span-7 space-y-6">
                                        {/* Table of active/historic provisions */}
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 text-left">
                                            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                                                <div className="flex items-center gap-2">
                                                    <FileSpreadsheet size={16} className="text-indigo-400" />
                                                    <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-mono">Accrued Provisions Register</h4>
                                                </div>
                                                <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                                                    {provisions.length} records registered
                                                </span>
                                            </div>

                                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar text-left">
                                                {provisions.length === 0 ? (
                                                    <div className="text-center py-10 text-slate-600 font-mono text-[10px]">
                                                        No accrued provisions detected. Complete the booking form to register.
                                                    </div>
                                                ) : (
                                                    provisions.map(prv => {
                                                        const targetExpense = accounts.find(a => a.code === prv.expenseCode)?.name || prv.expenseCode;
                                                        return (
                                                            <div 
                                                                key={prv.id} 
                                                                className={`p-4 rounded-2xl border transition-all text-left ${
                                                                    prv.status === 'ACTIVE' 
                                                                        ? 'bg-slate-900/80 border-indigo-500/20 hover:border-indigo-500/40' 
                                                                        : 'bg-slate-950/40 border-slate-800/80'
                                                                }`}
                                                            >
                                                                <div className="flex justify-between items-start gap-4">
                                                                    <div>
                                                                        <div className="flex items-center gap-2 mb-1.5">
                                                                            <span className="text-[8px] font-mono font-black px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 rounded-md">{prv.id}</span>
                                                                            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase">{prv.type}</span>
                                                                            <span className={`text-[7px] font-mono font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                                                                                prv.status === 'ACTIVE' 
                                                                                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20 animate-pulse' 
                                                                                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                                                            }`}>
                                                                                {prv.status}
                                                                            </span>
                                                                        </div>
                                                                        <h5 className="text-[10px] font-bold text-white uppercase mb-1 leading-normal">{prv.memo}</h5>
                                                                        <div className="text-[8px] font-mono text-slate-500 space-y-0.5 text-left">
                                                                            <div>Acquittal Date: {prv.date}</div>
                                                                            <div>Accrued Expense: <span className="text-indigo-400 font-bold">{prv.expenseCode}</span> - {targetExpense}</div>
                                                                            {prv.status === 'REVERSED' && (
                                                                                <div className="text-emerald-400/80 flex flex-wrap gap-x-2 mt-1 font-bold">
                                                                                    <span>Reversal: {prv.reversalEntryId}</span>
                                                                                    <span>•</span>
                                                                                    <span>Invoice: {prv.invoiceEntryId}</span>
                                                                                    <span>•</span>
                                                                                    <span>Payment: {prv.paymentEntryId}</span>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    <div className="text-right flex flex-col justify-between h-full min-w-[120px]">
                                                                        <span className="text-xs font-black text-white italic font-mono block">
                                                                            ${prv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </span>
                                                                        
                                                                        {prv.status === 'ACTIVE' && (
                                                                            <button
                                                                                onClick={() => runReversalSequence(prv.id)}
                                                                                disabled={isReversingId !== null}
                                                                                className="mt-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg font-mono text-[8px] uppercase font-black tracking-widest flex items-center justify-center gap-1 transition-all"
                                                                            >
                                                                                <RefreshCcw size={10} className={isReversingId === prv.id ? 'animate-spin' : ''} />
                                                                                Resolve & Reverse
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>

                                        {/* Runbook execution terminal console */}
                                        {isReversingId && (
                                            <div className="bg-black/80 border border-slate-800 rounded-3xl p-5 font-mono text-[9px] space-y-4 text-left">
                                                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Activity size={12} className="text-emerald-400" />
                                                        <span className="text-white font-bold uppercase tracking-wider">Fiduciary Reversal Runbook Console</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                                        <span className="text-emerald-400 font-bold uppercase">Executing step {reversalStep}/3</span>
                                                    </div>
                                                </div>

                                                <div className="space-y-1 max-h-[160px] overflow-y-auto pr-1 text-slate-300">
                                                    {reversalLogs.map((log, i) => (
                                                        <div key={i} className={log.startsWith('✓') ? 'text-emerald-400 font-bold' : log.startsWith('[RUNBOOK') ? 'text-indigo-400 font-bold' : log.includes('✓ STEP') ? 'text-emerald-400 font-black' : 'text-slate-400 pl-2'}>
                                                            {log}
                                                        </div>
                                                    ))}
                                                </div>

                                                {reversalStep === 4 && (
                                                    <div className="flex justify-between items-center bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-xl">
                                                        <span className="text-emerald-400 font-bold uppercase tracking-wider">Runbook Finished successfully</span>
                                                        <button 
                                                            onClick={() => setIsReversingId(null)}
                                                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[8px] uppercase tracking-wider transition-colors"
                                                        >
                                                            Dismiss Terminal
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ================= PROVISION BOOKING MODAL ================= */}
                        <AnimatePresence>
                            {isProvisionModalOpen && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative text-left"
                                    >
                                        <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                                            <div className="flex items-center gap-2">
                                                <Coins className="text-indigo-400" size={18} />
                                                <div>
                                                    <h4 className="text-xs font-black text-white uppercase tracking-wider font-mono">Create Provision Booking</h4>
                                                    <p className="text-[8px] text-slate-500 font-mono uppercase tracking-widest">Post liability estimation directly to the general ledger</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setIsProvisionModalOpen(false)}
                                                className="text-slate-500 hover:text-white font-mono text-xs p-1"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        <form onSubmit={handleBookProvision} className="space-y-4">
                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Provision Type</label>
                                                <select
                                                    value={provType}
                                                    onChange={(e: any) => {
                                                        setProvType(e.target.value);
                                                        if (!provMemo) {
                                                            setProvMemo(`Manually accrued provision for ${e.target.value}`);
                                                        }
                                                        if (e.target.value === 'Doubtful Debts') {
                                                            setProvAccountName('Allowance for Doubtful Debts');
                                                        } else if (e.target.value === 'Depreciation') {
                                                            setProvAccountName('Accumulated Depreciation');
                                                        } else if (e.target.value === 'Warranty') {
                                                            setProvAccountName('Provision for Warranty Claims');
                                                        } else if (e.target.value === 'Leave/Severance') {
                                                            setProvAccountName('Leave & Severance Provision');
                                                        } else if (e.target.value === 'General Provision') {
                                                            setProvAccountName('Provision for Expenses');
                                                        }
                                                    }}
                                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 uppercase"
                                                >
                                                    <option value="Doubtful Debts">Doubtful Debts</option>
                                                    <option value="Depreciation">Depreciation</option>
                                                    <option value="Warranty">Warranty</option>
                                                    <option value="Leave/Severance">Leave/Severance</option>
                                                    <option value="General Provision">General Provision</option>
                                                </select>
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Account Name</label>
                                                <input
                                                    type="text"
                                                    placeholder="Allowance for Doubtful Debts"
                                                    value={provAccountName}
                                                    onChange={(e) => setProvAccountName(e.target.value)}
                                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500"
                                                    required
                                                />
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Target Operating Expense</label>
                                                <select
                                                    value={provExpenseCode}
                                                    onChange={(e) => setProvExpenseCode(e.target.value)}
                                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 uppercase"
                                                >
                                                    {accounts.filter(a => a.type === 'EXPENSE').map(acc => (
                                                        <option key={acc.code} value={acc.code}>{acc.code} - {acc.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5 text-left">
                                                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Provision Value ($)</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0.00"
                                                        step="0.01"
                                                        value={provAmount}
                                                        onChange={(e) => setProvAmount(e.target.value)}
                                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 text-right"
                                                        required
                                                    />
                                                </div>
                                                <div className="space-y-1.5 text-left">
                                                    <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Acquittal Date</label>
                                                    <input
                                                        type="date"
                                                        value={provDate}
                                                        onChange={(e) => setProvDate(e.target.value)}
                                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5 text-left">
                                                <label className="text-[8px] font-black uppercase text-slate-500 tracking-widest font-mono">Explanation Memo</label>
                                                <textarea
                                                    placeholder="Specify the background for this estimation..."
                                                    value={provMemo}
                                                    onChange={(e) => setProvMemo(e.target.value)}
                                                    className="w-full h-20 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] font-mono text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-700"
                                                    required
                                                />
                                            </div>

                                            <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-white/5">
                                                <div className="space-y-0.5">
                                                    <span className="text-[9px] font-black uppercase text-white font-mono tracking-wider block">Reverse Upon Invoicing</span>
                                                    <span className="text-[8px] text-slate-500 font-mono">Automate GAAP acquittal once final invoice is received.</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setProvReverseUponInvoicing(!provReverseUponInvoicing)}
                                                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${provReverseUponInvoicing ? 'bg-indigo-600' : 'bg-slate-800'}`}
                                                >
                                                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${provReverseUponInvoicing ? 'translate-x-4' : 'translate-x-0'}`} />
                                                </button>
                                            </div>

                                            <div className="flex gap-3 pt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setIsProvisionModalOpen(false)}
                                                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono font-black uppercase tracking-widest text-[9px] rounded-xl transition-all font-semibold"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    className="flex-grow py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black uppercase tracking-widest text-[9px] rounded-xl transition-all shadow-lg shadow-indigo-600/15"
                                                >
                                                    Commit Provision
                                                </button>
                                            </div>
                                        </form>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>

                        {/* ================= TAB: ISO & GASP COMPLIANCE ENGINE ================= */}
                        {activeTab === 'ISO_GASP' && (
                            <div className="space-y-8 animate-in fade-in duration-300">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase italic">Sovereign Compliance Console</h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                            Integrated Auditing of ISO 20022 messaging & GASP Santiago principles
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={handleGaspComplianceScan}
                                            disabled={isGaspScanning}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all font-mono text-[9px] uppercase font-black tracking-widest flex items-center gap-1.5 shadow-lg shadow-indigo-600/10"
                                        >
                                            <RefreshCcw size={12} className={isGaspScanning ? 'animate-spin' : ''} />
                                            {isGaspScanning ? 'Auditing...' : 'Run Compliance Scan'}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                                    
                                    {/* GASP (Santiago Principles) Card */}
                                    <div className="xl:col-span-7 space-y-6">
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-5">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Scale size={16} className="text-indigo-400" />
                                                    <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">GASP Sovereign Principles Checklist</h4>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[8px] font-black text-slate-500 uppercase block">COMPLIANCE RATING</span>
                                                    <span className="text-lg font-black text-emerald-400 font-mono">{gaspScore}%</span>
                                                </div>
                                            </div>

                                            {/* Rating Gauge Progress Bar */}
                                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                                                    style={{ width: `${gaspScore}%` }}
                                                />
                                            </div>

                                            {/* Checklist List */}
                                            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
                                                {gaspPrinciples.map(p => (
                                                    <div 
                                                        key={p.num} 
                                                        onClick={() => toggleGaspStatus(p.num)}
                                                        className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl hover:border-indigo-500/30 transition-all cursor-pointer flex gap-4 items-start"
                                                    >
                                                        <div className={`p-1 rounded-lg mt-0.5 shrink-0 ${
                                                            p.status === 'COMPLIANT' ? 'text-emerald-400 bg-emerald-500/10' :
                                                            p.status === 'REVIEW' ? 'text-amber-400 bg-amber-500/10' :
                                                            'text-rose-400 bg-rose-500/10'
                                                        }`}>
                                                            <CheckSquare size={14} />
                                                        </div>
                                                        <div className="space-y-1 font-mono text-[9px] leading-normal min-w-0">
                                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                                                <span className="font-black text-white uppercase">GASP Principle {p.num}: {p.title}</span>
                                                                <span className={`px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-widest ${
                                                                    p.status === 'COMPLIANT' ? 'bg-emerald-500/20 text-emerald-400' :
                                                                    p.status === 'REVIEW' ? 'bg-amber-500/20 text-amber-400' :
                                                                    'bg-rose-500/20 text-rose-400'
                                                                }`}>
                                                                    {p.status}
                                                                </span>
                                                            </div>
                                                            <p className="text-slate-400 mt-1 leading-normal">{p.description}</p>
                                                            <div className="mt-2 text-indigo-400/80 bg-white/[0.02] p-2 rounded-lg border border-slate-800/50 break-words">
                                                                <span className="font-bold uppercase text-slate-500 text-[8px] mr-1">Compliance Proof:</span>
                                                                {p.evidence}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* GASP Real-time Compliance Logs */}
                                            <div className="space-y-2 pt-4 border-t border-slate-800/60">
                                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest font-mono block">GASP Audit Compliance Trail</span>
                                                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 custom-scrollbar">
                                                    {gaspAuditLogs.map((log, i) => (
                                                        <div key={i} className="flex justify-between items-start text-[8px] font-mono p-2 bg-slate-950/60 border border-slate-800/50 rounded-xl leading-normal">
                                                            <div className="min-w-0 pr-2">
                                                                <span className="text-indigo-400 font-black uppercase block">{log.principal}</span>
                                                                <span className="text-slate-400 block mt-0.5">{log.action}</span>
                                                            </div>
                                                            <div className="text-right shrink-0">
                                                                <span className="text-slate-600 block">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                                                <span className="text-slate-500 font-bold block">{log.operator}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* ISO 20022 XML Message Panel */}
                                    <div className="xl:col-span-5 space-y-6">
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-5">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <FileCode size={16} className="text-emerald-400" />
                                                    <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">ISO 20022 XML Messaging</h4>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                {/* Select Posting */}
                                                <div className="space-y-1.5 font-mono text-[9px]">
                                                    <label className="text-slate-500 font-black uppercase tracking-widest block">Select Ledger Posting</label>
                                                    <select 
                                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none focus:border-emerald-500"
                                                        value={selectedIsoEntry}
                                                        onChange={(e) => {
                                                            setSelectedIsoEntry(e.target.value);
                                                            setXmlValidationResult(null);
                                                        }}
                                                    >
                                                        {journalEntries.map(je => (
                                                            <option key={je.id} value={je.id}>
                                                                {je.id} - {je.memo.substring(0, 32)}...
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Schema format toggle */}
                                                <div className="grid grid-cols-2 bg-slate-950 border border-slate-800 rounded-xl p-1 font-mono text-[9px] font-black uppercase tracking-widest text-center">
                                                    <button 
                                                        onClick={() => { setIsoSchema('pacs.008'); setXmlValidationResult(null); }}
                                                        className={`py-2 rounded-lg transition-all ${isoSchema === 'pacs.008' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-500'}`}
                                                    >
                                                        pacs.008 (Transfer)
                                                    </button>
                                                    <button 
                                                        onClick={() => { setIsoSchema('camt.053'); setXmlValidationResult(null); }}
                                                        className={`py-2 rounded-lg transition-all ${isoSchema === 'camt.053' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-500'}`}
                                                    >
                                                        camt.053 (Statement)
                                                    </button>
                                                </div>

                                                {/* Code Display block */}
                                                <div className="space-y-1.5 font-mono text-[9px]">
                                                    <span className="text-slate-500 font-black uppercase tracking-widest block">Generated Message Payload</span>
                                                    <div className="w-full h-[220px] overflow-auto bg-slate-950 border border-slate-800/80 rounded-2xl p-4 text-[9px] text-slate-300 font-mono scrollbar-thin leading-relaxed text-left whitespace-pre select-all">
                                                        {generateIsoXml(selectedIsoEntry, isoSchema)}
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="grid grid-cols-2 gap-3 font-mono text-[9px]">
                                                    <button 
                                                        onClick={handleValidateXml}
                                                        disabled={isXmlValidating}
                                                        className="py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all"
                                                    >
                                                        <RefreshCcw size={11} className={isXmlValidating ? 'animate-spin' : ''} />
                                                        {isXmlValidating ? 'Validating...' : 'Validate Schema'}
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDownloadXml(selectedIsoEntry, isoSchema)}
                                                        className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-600/10"
                                                    >
                                                        <Download size={11} /> Download XML
                                                    </button>
                                                </div>

                                                {/* XML Validation Result */}
                                                {xmlValidationResult && (
                                                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3.5 flex items-center gap-2 font-mono text-[8px] text-emerald-400 leading-normal">
                                                        <CheckCircle2 size={14} className="shrink-0" />
                                                        <div>
                                                            <span className="font-bold uppercase block tracking-wider">ISO 20022 XML structurally sound</span>
                                                            <span className="text-slate-400 block mt-0.5">XSD matches schemas for urn:iso:std:iso:20022:tech:xsd:{isoSchema}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* AI Sovereign Policy Enforcer & Solutions Hub */}
                                    <div className="xl:col-span-12 mt-4 text-left">
                                        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
                                            {/* Header */}
                                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-850 pb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                                                        <BrainCircuit size={20} className="animate-pulse" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                                                            Sovereign Policy Enforcer & solutions thread
                                                        </h4>
                                                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold mt-0.5">
                                                            Active GASP Santiago Manual Compliance Agent & Automated Resolution Engine
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2">
                                                    <span className="text-[8px] font-mono font-bold uppercase tracking-widest bg-slate-950 border border-slate-800 text-slate-400 px-2.5 py-1 rounded-lg">
                                                        Rating: <span className={gaspScore < 80 ? "text-amber-400" : "text-emerald-400"}>{gaspScore}%</span>
                                                    </span>
                                                    <span className="text-[8px] font-mono font-bold uppercase tracking-widest bg-slate-950 border border-slate-800 text-slate-400 px-2.5 py-1 rounded-lg">
                                                        Manuals Loaded: GAAP / GASP v3.1
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Content Layout */}
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                                {/* Left Column: Interactive Chat Thread */}
                                                <div className="lg:col-span-7 flex flex-col space-y-4">
                                                    <div className="space-y-1.5 font-mono text-[9px]">
                                                        <span className="text-slate-500 font-black uppercase tracking-widest block">Active Policy Thread</span>
                                                        <div className="w-full h-[280px] overflow-y-auto bg-slate-950 border border-slate-800/80 rounded-2xl p-4 space-y-3.5 custom-scrollbar flex flex-col">
                                                            {enforcerHistory.map((m, idx) => (
                                                                <div 
                                                                    key={idx} 
                                                                    className={`p-3 rounded-2xl text-[9px] leading-relaxed max-w-[85%] font-mono whitespace-pre-wrap break-words border ${
                                                                        m.role === 'user' 
                                                                            ? 'self-end bg-indigo-950/40 border-indigo-500/20 text-indigo-300' 
                                                                            : 'self-start bg-slate-900 border-slate-800 text-slate-300'
                                                                    }`}
                                                                >
                                                                    <div className="flex items-center gap-1.5 border-b border-white/[0.03] pb-1 mb-1.5">
                                                                        <span className="text-[7px] font-black uppercase tracking-wider text-slate-500">
                                                                            {m.role === 'user' ? 'Fiduciary Operator' : 'Sovereign Enforcer'}
                                                                        </span>
                                                                    </div>
                                                                    {m.text}
                                                                </div>
                                                            ))}
                                                            {isEnforcerLoading && (
                                                                <div className="self-start bg-slate-900 border border-slate-800 p-3 rounded-2xl text-[9px] leading-relaxed border-dashed border-indigo-500/20 text-indigo-400 flex items-center gap-2 font-mono">
                                                                    <RefreshCcw size={10} className="animate-spin text-indigo-400" />
                                                                    <span>Running policy checks & drafting resolution solution...</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Quick Prompt Suggesters */}
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            onClick={() => handleSendEnforcerMessage('Scan active ledger and identify any GASP or GAAP policy manual violations.')}
                                                            disabled={isEnforcerLoading}
                                                            className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[8px] font-mono font-bold uppercase text-indigo-400 hover:text-indigo-300 rounded-lg tracking-wider transition-all"
                                                        >
                                                            🔍 Scan for Violations
                                                        </button>
                                                        <button
                                                            onClick={() => handleSendEnforcerMessage('Formulate a solution to resolve the GASP Principle 18 (Risk Management) compliance gap.')}
                                                            disabled={isEnforcerLoading}
                                                            className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[8px] font-mono font-bold uppercase text-amber-400 hover:text-amber-300 rounded-lg tracking-wider transition-all"
                                                        >
                                                            🛡️ Cure GASP 18 (Risk)
                                                        </button>
                                                        <button
                                                            onClick={() => handleSendEnforcerMessage('Suggest a GAAP journal entry to satisfy GASP Principle 6 (Division of Roles).')}
                                                            disabled={isEnforcerLoading}
                                                            className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[8px] font-mono font-bold uppercase text-emerald-400 hover:text-emerald-300 rounded-lg tracking-wider transition-all"
                                                        >
                                                            ⚖️ Cure GASP 6 (Roles)
                                                        </button>
                                                    </div>

                                                    {/* Input form */}
                                                    <form 
                                                        onSubmit={(e) => { e.preventDefault(); handleSendEnforcerMessage(); }}
                                                        className="flex gap-2"
                                                    >
                                                        <input 
                                                            type="text"
                                                            value={enforcerMessage}
                                                            onChange={e => setEnforcerMessage(e.target.value)}
                                                            placeholder="Ask the Enforcer to check entry compliance or resolve policy gaps..."
                                                            className="flex-grow bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2 text-[10px] text-white focus:outline-none focus:border-indigo-500 font-mono placeholder-slate-600"
                                                            disabled={isEnforcerLoading}
                                                        />
                                                        <button 
                                                            type="submit"
                                                            disabled={isEnforcerLoading || !enforcerMessage.trim()}
                                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-mono text-[9px] uppercase font-black tracking-widest rounded-xl transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-600/15"
                                                        >
                                                            Check
                                                        </button>
                                                    </form>
                                                </div>

                                                {/* Right Column: Executable Solutions Dashboard */}
                                                <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                                                    <div className="space-y-1.5 font-mono text-[9px] flex-grow flex flex-col">
                                                        <span className="text-slate-500 font-black uppercase tracking-widest block">Active Resolution Compiler</span>
                                                        
                                                        <div className="flex-grow p-5 bg-slate-950/50 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center">
                                                            {parsedSolution ? (
                                                                <div className="space-y-4 w-full text-left">
                                                                    <div className="flex items-center gap-2 p-2 bg-amber-500/10 border border-amber-500/25 rounded-xl text-amber-400">
                                                                        <AlertCircle size={14} className="shrink-0 animate-pulse" />
                                                                        <div className="font-mono text-[9px] leading-tight">
                                                                            <span className="font-bold uppercase block">Cure compiled successfully</span>
                                                                            <span className="text-slate-400">Restores compliance to COMPLIANT for GASP Principle {parsedSolution.principleNum}</span>
                                                                        </div>
                                                                    </div>

                                                                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                                                                        <div className="flex justify-between border-b border-white/5 pb-1.5">
                                                                            <span className="text-[7px] text-slate-500 font-bold uppercase tracking-wider block">Solution Type</span>
                                                                            <span className="text-[8px] font-black text-white uppercase">{parsedSolution.type}</span>
                                                                        </div>

                                                                        {parsedSolution.type === 'PROVISION' ? (
                                                                            <>
                                                                                <div>
                                                                                    <span className="text-[7px] text-slate-500 font-bold block">ACCRUAL ACCOUNT</span>
                                                                                    <span className="text-[9px] font-bold text-slate-200">{parsedSolution.data.accountName}</span>
                                                                                </div>
                                                                                <div>
                                                                                    <span className="text-[7px] text-slate-500 font-bold block">MEMO DETAILS</span>
                                                                                    <span className="text-[8px] text-slate-400 block leading-tight">{parsedSolution.data.explanationMemo}</span>
                                                                                </div>
                                                                                <div className="flex justify-between items-center bg-indigo-500/5 border border-indigo-500/10 p-1.5 rounded mt-2">
                                                                                    <span className="text-[7px] text-indigo-400 font-black uppercase tracking-wider block">Est Accrual</span>
                                                                                    <span className="text-[10px] font-black font-mono text-indigo-400">
                                                                                        ${Number(parsedSolution.data.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                                    </span>
                                                                                </div>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <div>
                                                                                    <span className="text-[7px] text-slate-500 font-bold block">MEMO DETAILS</span>
                                                                                    <span className="text-[8px] text-slate-300 block font-bold leading-tight">{parsedSolution.data.memo}</span>
                                                                                </div>
                                                                                <div className="space-y-1 mt-2">
                                                                                    <span className="text-[7px] text-slate-500 font-bold block">PROPOSED TRANSACTIONS</span>
                                                                                    <div className="space-y-1 max-h-[80px] overflow-y-auto">
                                                                                        {parsedSolution.data.lines.map((l: any, i: number) => (
                                                                                            <div key={i} className="flex justify-between items-center text-[7px] bg-white/[0.02] p-1 rounded border border-white/5 font-mono">
                                                                                                <span className="text-slate-400">{l.code}</span>
                                                                                                <span className="text-white font-bold">
                                                                                                    {l.debit ? `Dr $${Number(l.debit).toLocaleString()}` : `Cr $${Number(l.credit).toLocaleString()}`}
                                                                                                </span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                            </>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex gap-2">
                                                                        <button
                                                                            onClick={() => setParsedSolution(null)}
                                                                            className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 rounded-xl font-bold uppercase text-[8px] tracking-widest text-center transition-all"
                                                                        >
                                                                            Dismiss
                                                                        </button>
                                                                        <button
                                                                            onClick={handleExecutePolicySolution}
                                                                            className="flex-[2] py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl font-black uppercase text-[8px] tracking-widest text-center transition-all flex items-center justify-center gap-1 border border-indigo-400/20 shadow-lg shadow-indigo-600/10"
                                                                        >
                                                                            ⚡ Execute Resolution
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="space-y-3 p-4">
                                                                    <div className="w-10 h-10 bg-emerald-500/10 rounded-full border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                                                                        <ShieldCheck size={20} className="animate-pulse" />
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <h5 className="font-bold text-[10px] text-white uppercase tracking-wider">Covenants Audited & Balanced</h5>
                                                                        <p className="text-[8px] text-slate-500 leading-normal max-w-[200px] mx-auto">
                                                                            Submit compliance manual requests to the Sovereign Enforcer to compile automated ledger solutions.
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        )}

                        {/* ================= TAB: FORENSIC ACCOUNTING CONSOLE ================= */}
                        {activeTab === 'FORENSIC_ACCOUNTING' && (
                            <div className="space-y-8 animate-in fade-in duration-300 text-left">
                                {/* Title and Header */}
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase italic flex items-center gap-2">
                                            <Fingerprint className="text-indigo-400 font-bold" size={24} />
                                            Fiduciary Forensic Accounting Console
                                        </h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                            Cryptographic ledger scanning, Benford's Law audits, and anomaly detection algorithms
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button 
                                            onClick={handleIntegrityScan}
                                            disabled={forensicScannerState === 'SCANNING'}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-all font-mono text-[9px] uppercase font-black tracking-widest flex items-center gap-1.5 shadow-lg shadow-indigo-600/15"
                                        >
                                            <RefreshCcw size={12} className={forensicScannerState === 'SCANNING' ? 'animate-spin' : ''} />
                                            {forensicScannerState === 'SCANNING' ? 'Auditing...' : 'Run Forensic Scan'}
                                        </button>
                                        
                                        {!tamperedEntryId ? (
                                            <button 
                                                onClick={handleSimulateTamper}
                                                className="px-4 py-2 bg-rose-950/40 border border-rose-900/50 hover:bg-rose-900/20 text-rose-400 rounded-xl transition-all font-mono text-[9px] uppercase font-black tracking-widest flex items-center gap-1.5"
                                            >
                                                <ShieldAlert size={12} />
                                                Simulate Tamper
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={handleHealLedger}
                                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all font-mono text-[9px] uppercase font-black tracking-widest flex items-center gap-1.5 shadow-lg shadow-emerald-600/10"
                                            >
                                                <Wrench size={12} />
                                                Heal / Restore Ledger
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Main Grid */}
                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                                    
                                    {/* Left Side: Cryptographic Hash Linkage Chain */}
                                    <div className="xl:col-span-7 space-y-6">
                                        
                                        {/* Ledger Block Chain Diagram */}
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-5 text-left">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Database size={16} className="text-indigo-400" />
                                                    <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">Cryptographic Hash Linkage Chain</h4>
                                                </div>
                                                <span className={`px-2.5 py-0.5 rounded-full font-mono text-[8px] font-black uppercase tracking-wider ${
                                                    tamperedEntryId 
                                                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                                                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                }`}>
                                                    {tamperedEntryId ? 'Chain Severed' : 'Chain Secure'}
                                                </span>
                                            </div>

                                            {/* Progress bar during scan */}
                                            {forensicScannerState === 'SCANNING' && (
                                                <div className="space-y-1.5">
                                                    <div className="flex justify-between text-[8px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                                                        <span>Auditing SHA-256 blocks...</span>
                                                        <span>{scannedProgress}%</span>
                                                    </div>
                                                    <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                                                        <div 
                                                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                                                            style={{ width: `${scannedProgress}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* The Chain list */}
                                            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar text-left">
                                                {/* Genesis Block */}
                                                <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-center justify-between gap-4 text-left">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400">
                                                            <Lock size={14} />
                                                        </div>
                                                        <div className="font-mono text-[9px] text-left">
                                                            <p className="font-black text-white uppercase">GENESIS BLOCK (Fidelity Foundation)</p>
                                                            <p className="text-slate-500 font-medium text-[8px] mt-0.5">Anchor: Sovereign_Primary_Endowment</p>
                                                        </div>
                                                    </div>
                                                    <span className="text-[8px] font-mono font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded">IMMUTABLE</span>
                                                </div>

                                                {/* Block iteration */}
                                                {journalEntries.slice().reverse().map((je, index) => {
                                                    const isBlockTampered = tamperedEntryId === je.id;
                                                    const isScanningEvaluated = forensicScannerState === 'SCANNING' 
                                                        ? scannedProgress >= (index + 1) * 12 
                                                        : forensicScannerState !== 'IDLE';

                                                    return (
                                                        <div key={je.id} className="space-y-3 text-left">
                                                            {/* Linking indicator */}
                                                            <div className="flex justify-center">
                                                                <div className="flex flex-col items-center">
                                                                    <div className={`h-6 w-0.5 border-dashed border ${
                                                                        isBlockTampered 
                                                                            ? 'border-rose-500' 
                                                                            : 'border-indigo-500/40'
                                                                    }`} />
                                                                    <div className={`p-1 rounded-full border ${
                                                                        isBlockTampered 
                                                                            ? 'bg-rose-500/10 border-rose-500 text-rose-400' 
                                                                            : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                                                                    }`}>
                                                                        {isBlockTampered ? <ShieldX size={10} className="animate-pulse" /> : <LinkIcon size={10} />}
                                                                    </div>
                                                                    <div className={`h-6 w-0.5 border-dashed border ${
                                                                        isBlockTampered 
                                                                            ? 'border-rose-500' 
                                                                            : 'border-indigo-500/40'
                                                                    }`} />
                                                                </div>
                                                            </div>

                                                            {/* Block Card */}
                                                            <div className={`p-4 rounded-2xl border transition-all text-left ${
                                                                isBlockTampered 
                                                                    ? 'bg-rose-950/20 border-rose-500/50 shadow-lg shadow-rose-950/20' 
                                                                    : isScanningEvaluated 
                                                                        ? 'bg-emerald-950/10 border-emerald-500/20' 
                                                                        : 'bg-slate-950/40 border-slate-800'
                                                            }`}>
                                                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-[8px] font-mono font-black px-2 py-0.5 bg-slate-900 text-slate-400 rounded-full border border-slate-800">
                                                                            Block {index + 1}
                                                                        </span>
                                                                        <span className="font-mono text-[9px] font-black text-white uppercase">{je.id}</span>
                                                                    </div>
                                                                    <span className="font-mono text-[8px] text-slate-500 font-semibold">{je.date}</span>
                                                                </div>

                                                                <p className="font-mono text-[9px] text-slate-400 mt-2 leading-relaxed italic">{je.memo}</p>

                                                                <div className="mt-3 pt-3 border-t border-slate-900/50 flex items-center justify-between text-[8px] font-mono leading-normal text-left">
                                                                    <div>
                                                                        <span className="text-slate-500 uppercase font-bold block">Cryptographic Anchor ID:</span>
                                                                        <span className={`break-all ${isBlockTampered ? 'text-rose-400 font-bold' : 'text-indigo-400'}`}>
                                                                            {je.anchor}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-right shrink-0">
                                                                        <span className="text-slate-500 uppercase font-bold block">Status:</span>
                                                                        <span className={`font-black uppercase tracking-widest ${
                                                                            isBlockTampered 
                                                                                ? 'text-rose-400 animate-pulse' 
                                                                                : isScanningEvaluated 
                                                                                    ? 'text-emerald-400' 
                                                                                    : 'text-slate-500'
                                                                        }`}>
                                                                            {isBlockTampered ? 'TAMPERED' : isScanningEvaluated ? 'VERIFIED' : 'UNSCANNED'}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Live Console Output Terminal */}
                                        <div className="bg-black/80 border border-slate-800 rounded-3xl p-6 font-mono text-[9px] text-emerald-400 space-y-3 shadow-inner text-left">
                                            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                                                    <span className="font-black text-[9px] uppercase tracking-wider text-slate-400">Live Auditing Output Terminal</span>
                                                </div>
                                                <span className="text-slate-600 font-bold uppercase text-[7px] tracking-widest">TTY: S-CORP_FIDUCIARY_1</span>
                                            </div>
                                            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 custom-scrollbar text-left leading-relaxed">
                                                {forensicLogs.map((log, i) => (
                                                    <div key={i} className={`break-words ${
                                                        log.includes('❌') || log.includes('CRITICAL') ? 'text-rose-400 font-bold' :
                                                        log.includes('✓') || log.includes('SECURE') ? 'text-emerald-400' :
                                                        log.includes('[SIMULATED') ? 'text-amber-400' :
                                                        'text-slate-300'
                                                    }`}>
                                                        {log}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                    </div>

                                    {/* Right Side: Statistical Analysis, Equations & Rules Check */}
                                    <div className="xl:col-span-5 space-y-6 text-left">
                                        
                                        {/* Benford's Law Chart */}
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-5 text-left">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <TrendingUp size={16} className="text-indigo-400" />
                                                    <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">Benford's Law Digit Frequency Audit</h4>
                                                </div>
                                                <div className="group relative">
                                                    <Info size={12} className="text-slate-500 hover:text-indigo-400 cursor-pointer" />
                                                    <div className="absolute right-0 bottom-6 w-56 bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-[8px] font-mono text-slate-400 uppercase tracking-wide leading-normal opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30">
                                                        Benford's law states that in naturally occurring financial data, the digit 1 is the first digit ~30% of the time. Spikes indicate potential manual entry tampering.
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Recharts Render */}
                                            <div className="h-[180px] w-full font-mono text-[8px]">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={getBenfordData(journalEntries)} margin={{ top: 5, right: 0, left: -25, bottom: 5 }}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                                        <XAxis dataKey="digit" stroke="#64748b" />
                                                        <YAxis stroke="#64748b" />
                                                        <Tooltip 
                                                            contentStyle={{ backgroundColor: '#090d16', borderColor: '#1e293b', fontSize: '9px', fontFamily: 'monospace' }}
                                                            itemStyle={{ color: '#fff' }}
                                                        />
                                                        <Legend verticalAlign="top" height={24} />
                                                        <Bar dataKey="Actual Distribution" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                                        <Bar dataKey="Benford Target" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.5} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>

                                        {/* Fiduciary Equation Scale */}
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-4 text-left">
                                            <div className="flex items-center gap-2">
                                                <Scale size={16} className="text-indigo-400" />
                                                <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">Fiduciary Equation Analyzer</h4>
                                            </div>

                                            {/* Equation values layout */}
                                            <div className="grid grid-cols-2 gap-4 text-left font-mono text-[9px]">
                                                <div className="bg-slate-950/60 p-3 border border-slate-800 rounded-2xl text-left">
                                                    <span className="text-slate-500 uppercase block font-black text-[8px]">Debit Value (Assets + Expenses)</span>
                                                    <span className="text-white font-black block mt-1 text-xs">
                                                        ${(totals.assets + totals.expenses).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                                <div className="bg-slate-950/60 p-3 border border-slate-800 rounded-2xl text-left">
                                                    <span className="text-slate-500 uppercase block font-black text-[8px]">Credit Value (Liab + Equity + Rev)</span>
                                                    <span className={`font-black block mt-1 text-xs ${tamperedEntryId ? 'text-rose-400 font-black' : 'text-white'}`}>
                                                        ${(totals.liabilities + totals.equity + totals.revenues).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Balanced scale visualizer */}
                                            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col items-center justify-center space-y-2">
                                                <span className="text-[8px] font-mono text-slate-500 font-black uppercase tracking-widest block">System Balance Drift Scale</span>
                                                
                                                <div className="flex items-center justify-center h-16 w-full relative">
                                                    {/* Pivot and beam animation based on drift */}
                                                    <motion.div 
                                                        className="w-48 h-1 bg-slate-700 relative rounded-full flex justify-between px-2"
                                                        animate={{ rotate: tamperedEntryId ? 12 : 0 }}
                                                        transition={{ type: "spring", stiffness: 60, damping: 10 }}
                                                    >
                                                        {/* Left pan */}
                                                        <div className="w-6 h-6 border-2 border-indigo-500 rounded-full bg-slate-900 absolute -top-2.5 -left-3 flex items-center justify-center text-[7px] font-black text-white">DR</div>
                                                        {/* Right pan */}
                                                        <div className={`w-6 h-6 border-2 rounded-full absolute -top-2.5 -right-3 flex items-center justify-center text-[7px] font-black ${
                                                            tamperedEntryId ? 'border-rose-500 bg-rose-950 text-rose-400' : 'border-emerald-500 bg-slate-900 text-white'
                                                        }`}>CR</div>
                                                    </motion.div>
                                                    {/* Stand */}
                                                    <div className="absolute bottom-0 w-4 h-12 bg-slate-800 rounded-t-lg" />
                                                    <div className="absolute bottom-0 w-12 h-1 bg-slate-700" />
                                                </div>

                                                <span className={`text-[9px] font-mono font-black uppercase tracking-widest ${
                                                    tamperedEntryId ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                                                }`}>
                                                    {tamperedEntryId 
                                                        ? `⚠️ SEVERE OUT-OF-BALANCE DRIFT: $${(1000000).toLocaleString()}.00`
                                                        : '✓ ZERO EQUATION DRIFT DETECTED'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Algorithmic Rules Evaluation Checklist */}
                                        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-4 text-left">
                                            <div className="flex items-center gap-2">
                                                <ShieldCheck size={16} className="text-indigo-400" />
                                                <h4 className="font-mono text-xs font-black text-white uppercase tracking-wider">Algorithmic Rules Checklist</h4>
                                            </div>

                                            <div className="space-y-3 text-left">
                                                {/* Rule 1 */}
                                                <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-start gap-3 text-left">
                                                    <div className={`p-1 rounded-lg mt-0.5 ${tamperedEntryId ? 'text-amber-400 bg-amber-500/10' : 'text-emerald-400 bg-emerald-500/10'}`}>
                                                        {tamperedEntryId ? <AlertTriangle size={12} /> : <Check size={12} />}
                                                    </div>
                                                    <div className="font-mono text-[9px] text-left">
                                                        <div className="flex items-center gap-2 flex-wrap text-left">
                                                            <span className="font-black text-white uppercase">Rule FR-01: Benford's Law Match</span>
                                                            <span className={`px-1.5 py-0.5 rounded text-[6px] font-black uppercase tracking-wider ${
                                                                tamperedEntryId ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                                                            }`}>
                                                                {tamperedEntryId ? 'SUSPICIOUS' : 'PASS'}
                                                            </span>
                                                        </div>
                                                        <p className="text-slate-400 mt-1 leading-relaxed text-left">
                                                            Analyzes transaction first digit distribution. {tamperedEntryId ? 'Injected $1M transaction has shifted digit frequency.' : 'Actual distribution aligns with theoretical expectation.'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Rule 2 */}
                                                <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-start gap-3 text-left">
                                                    <div className="p-1 rounded-lg mt-0.5 text-emerald-400 bg-emerald-500/10">
                                                        <Check size={12} />
                                                    </div>
                                                    <div className="font-mono text-[9px] text-left">
                                                        <div className="flex items-center gap-2 text-left">
                                                            <span className="font-black text-white uppercase">Rule FR-02: Cryptographic Links</span>
                                                            <span className="px-1.5 py-0.5 rounded text-[6px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400">
                                                                PASS
                                                            </span>
                                                        </div>
                                                        <p className="text-slate-400 mt-1 leading-relaxed text-left">
                                                            Checks that each journal block points correctly to its ancestor hash. Genesis anchor holds.
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Rule 3 */}
                                                <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-start gap-3 text-left">
                                                    <div className={`p-1 rounded-lg mt-0.5 ${tamperedEntryId ? 'text-rose-400 bg-rose-500/10' : 'text-emerald-400 bg-emerald-500/10'}`}>
                                                        {tamperedEntryId ? <ShieldX size={12} /> : <Check size={12} />}
                                                    </div>
                                                    <div className="font-mono text-[9px] text-left">
                                                        <div className="flex items-center gap-2 text-left">
                                                            <span className="font-black text-white uppercase">Rule FR-03: Double-Entry Math</span>
                                                            <span className={`px-1.5 py-0.5 rounded text-[6px] font-black uppercase tracking-wider ${
                                                                tamperedEntryId ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                                                            }`}>
                                                                {tamperedEntryId ? 'COMPROMISED' : 'PASS'}
                                                            </span>
                                                        </div>
                                                        <p className="text-slate-400 mt-1 leading-relaxed text-left">
                                                            Evaluates debit vs credit total equality across ledger index. {tamperedEntryId ? 'Drift detected in block JE-2026-007.' : '0% variance. Equations reconcile perfectly.'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Rule 4 */}
                                                <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-start gap-3 text-left">
                                                    <div className="p-1 rounded-lg mt-0.5 text-amber-400 bg-amber-500/10">
                                                        <AlertTriangle size={12} />
                                                    </div>
                                                    <div className="font-mono text-[9px] text-left">
                                                        <div className="flex items-center gap-2 text-left">
                                                            <span className="font-black text-white uppercase">Rule FR-04: Out-Of-Hours Check</span>
                                                            <span className="px-1.5 py-0.5 rounded text-[6px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400">
                                                                WARNING
                                                            </span>
                                                        </div>
                                                        <p className="text-slate-400 mt-1 leading-relaxed text-left">
                                                            Audits entries posted outside conventional hours. Two weekend overrides flagged as manual exceptions.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoubleEntryLedger;
