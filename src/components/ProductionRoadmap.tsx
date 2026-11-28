import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Flag, 
    ShieldCheck, 
    Server, 
    ShieldAlert, 
    Zap, 
    FileCheck, 
    Cpu, 
    Binary, 
    Lock,
    Globe,
    Activity,
    ChevronRight,
    Search,
    Landmark,
    FileText,
    BookOpen,
    Code,
    Sparkles,
    CheckCircle2,
    Workflow,
    RefreshCw,
    Network,
    Terminal,
    ArrowRight,
    Download,
    Database,
    Gauge
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface Phase {
    id: number;
    title: string;
    description: string;
    items: { label: string; details: string; icon: React.ReactNode }[];
    status: 'COMPLETED' | 'IN_PROGRESS' | 'LOCKED';
}

const phases: Phase[] = [
    {
        id: 1,
        title: 'Agency Authority & Lineage',
        description: 'Binding the software agent to an authorized entity or program agency.',
        status: 'COMPLETED',
        items: [
            { label: 'Secure an ALC', details: ' 공식 Agency Location Code (ALC) registration with Fiscal Accounting.', icon: <Landmark size={14} /> },
            { label: 'SAM Classification', details: 'Shared Accounting Module fund movement configuration (SF 1151 flows).', icon: <Binary size={14} /> }
        ]
    },
    {
        id: 2,
        title: 'Technical Infrastructure & Hardening',
        description: 'Migration to a dedicated federal deployment environment.',
        status: 'IN_PROGRESS',
        items: [
            { label: 'Federal Cloud Hosting', details: 'FedRAMP-compliant deployment (GovCloud).', icon: <Server size={14} /> },
            { label: 'Mutual TLS (mTLS)', details: 'Certificate-based authentication & PKI CSR generation.', icon: <Lock size={14} /> }
        ]
    },
    {
        id: 3,
        title: 'Regulatory Compliance Testing',
        description: 'QA Integration Sandbox and Security Authorization.',
        status: 'LOCKED',
        items: [
            { label: 'Bureau QA Pipeline', details: 'ISO 20022 and USSGL mapping compliance verification.', icon: <Activity size={14} /> },
            { label: 'ATO Authorization', details: 'FISMA/FedRAMP security assessment for Authority to Operate.', icon: <ShieldAlert size={14} /> }
        ]
    },
    {
        id: 4,
        title: 'Production Gate Activation',
        description: 'Whitelist activation and live ledger transmission.',
        status: 'LOCKED',
        items: [
            { label: 'Endpoint Whitelisting', details: 'Formal network onboarding to production gateways.', icon: <Globe size={14} /> },
            { label: 'Live IGT Routing', details: 'Transmitting actual IPAC instructions and Judgment Fund vouchers.', icon: <Zap size={14} /> }
        ]
    }
];

// --- BLUEPRINT DATA ---
interface BlueprintSection {
    id: string;
    title: string;
    content: string[];
    subPoints?: { label: string; items: string[] }[];
}

const blueprintSections: BlueprintSection[] = [
    {
        id: "sec-1",
        title: "1. Security Objectives",
        content: [
            "The platform is designed to incorporate safety, integrity, and regulatory compliance throughout the system lifecycle (security by design).",
            "Protect customer and organizational data from unauthorized disclosure, modification, or exposure.",
            "Prevent unauthorized access across system boundaries through cryptographic gating and network isolation.",
            "Detect and respond to security incidents in near real-time through telemetry and the Self-Healing system.",
            "Maintain detailed, append-only, tamper-evident audit trails for all actions.",
            "Support and adhere to applicable regulatory and contractual obligations (SOC 2, ISO 27001, FedRAMP, etc.)."
        ]
    },
    {
        id: "sec-2",
        title: "2. Zero Trust Principles",
        content: [
            "No user, node, or microservice is implicitly trusted based on network topology or physical enclave location.",
            "Every request is dynamically evaluated on five core dimensions:"
        ],
        subPoints: [
            {
                label: "Zero Trust Trust Signals",
                items: [
                    "Authenticated identity: Rigorous identity verification using multi-factor credentials.",
                    "Authorized role and permissions: Cryptographically bound tenant-level permissions.",
                    "Tenant isolation: Complete logical partition and database compartmentation.",
                    "Device & session trust signals: Hardware fingerprints and session velocity checks.",
                    "Context: Source IP whitelist status, network pathway security, and transaction limits."
                ]
            }
        ]
    },
    {
        id: "sec-3",
        title: "3. Identity & Access Management",
        content: [
            "Dual-layered authorization framework combining Role-Based Access Control (RBAC) and Attribute-Based Access Control (ABAC).",
            "Authentication Requirements: Mandatory Multi-Factor Authentication (MFA), strong password constraints, session expiration, and device registration.",
            "Example enforcement sequence:"
        ],
        subPoints: [
            {
                label: "RBAC/ABAC Evaluation Pipeline",
                items: [
                    "Role: Treasury Officer.",
                    "Capability: Approved to authorize treasury transfers.",
                    "Attribute constraint: Strictly isolated to Tenant A records only.",
                    "Velocity limit: Individual transfer cap of $5,000,000 without multi-sig escalation."
                ]
            }
        ]
    },
    {
        id: "sec-4",
        title: "4. Privileged Access",
        content: [
            "Administrative operations require strict, separate authorization enclaves and separate accounts.",
            "No administrative action is allowed on standard user sessions."
        ],
        subPoints: [
            {
                label: "Operations Requiring MFA and Approval Workflows",
                items: [
                    "User provisioning and privilege assignments.",
                    "Global role changes and ACL overrides.",
                    "High-value treasury disbursements and wire releases.",
                    "Platform configuration and environment variables.",
                    "Security policy and firewall whitelist modifications."
                ]
            }
        ]
    },
    {
        id: "sec-5",
        title: "5. Encryption",
        content: [
            "Strict cryptographic baselines enforced across the entire application ecosystem.",
            "Data in Transit: TLS 1.2+ (TLS 1.3 preferred) with HTTPS, HSTS, and secure/HttpOnly cookies.",
            "Data at Rest: AES-256 encryption for customer databases, financial ledgers, uploaded documents, tokens, and storage backups.",
            "Key Management: Keys managed via hardware-backed Key Management Services (KMS) or High-Security Modules (HSM)."
        ]
    },
    {
        id: "sec-6",
        title: "6. Secrets Management",
        content: [
            "Zero plaintext credentials inside source code, configuration files, or public repositories.",
            "All secrets (database credentials, private keys, API tokens) reside in managed enclaves with automatic rotation policies."
        ]
    },
    {
        id: "sec-7",
        title: "7. Logging & Audit",
        content: [
            "Every significant application action is captured in an append-only, tamper-evident audit ledger.",
            "Each audit record records: User ID, Tenant ID, Timestamp, IP Address, Action Performed, Target Resource, and Security Outcome."
        ]
    },
    {
        id: "sec-8",
        title: "8. API Security",
        content: [
            "Every API endpoint enforces strict Gateway authentication.",
            "Mandatory controls: JWT validation, granular role validation, rate limiting, payload schema size limits, and structured error responses to prevent footprinting."
        ]
    },
    {
        id: "sec-9",
        title: "9. Payment Security",
        content: [
            "Payment rails are shielded by automated checks to prevent processing anomalies.",
            "Controls: Real-time webhook signature verification, mandatory idempotency keys for all requests, encrypted transaction references, and multi-signature authorization loops."
        ]
    },
    {
        id: "sec-10",
        title: "10. Document Security",
        content: [
            "All document uploads undergo background virus scanning, end-to-end encryption, automatic version history, checksum validation, and role-based access checks."
        ]
    },
    {
        id: "sec-11",
        title: "11. Network Security",
        content: [
            "Layered network defense with Cloudflare Web Application Firewall (WAF) rule sets, DDoS protection, secure API gateway, IP whitelists, private microservice networking, and strict segment boundaries."
        ]
    },
    {
        id: "sec-12",
        title: "12. Monitoring & Detection",
        content: [
            "Continuous tracking of security metrics: login failures, privilege shifts, API error rates, traffic spikes, ledger reconciliations, and payment anomalies."
        ]
    },
    {
        id: "sec-13",
        title: "13. Backup & Recovery",
        content: [
            "Automated nightly backups, fully encrypted at rest, stored in separate geo-isolated enclaves, and tested periodically to satisfy rigorous Recovery Time (RTO) and Recovery Point (RPO) objectives."
        ]
    },
    {
        id: "sec-14",
        title: "14. Business Continuity",
        content: [
            "Formal incident runbooks for cloud service outages, database failovers, active degradation, and security incidents. Key roles are backed by failover personnel schemas."
        ]
    },
    {
        id: "sec-15",
        title: "15. Secure Development Lifecycle",
        content: [
            "Every code modification undergoes automated static analysis, dependency vulnerability scans, peer review, dynamic sandbox testing, and official security sign-off before deployment."
        ]
    },
    {
        id: "sec-16",
        title: "16. Compliance Mapping",
        content: [
            "Designed to map directly to core institutional compliance frameworks:",
            "- SOC 2 (Security, Availability, Confidentiality)",
            "- ISO/IEC 27001 (Information Security Management Systems)",
            "- PCI DSS (Payment Card Industry Data Security)",
            "- GDPR / CCPA (Personal Data Protection and Privacy)"
        ]
    },
    {
        id: "sec-17",
        title: "17. Incident Response",
        content: [
            "Standardized 7-step incident response program: Detection, Triage, Isolation, Investigation, Eradication, Recovery, and Post-Mortem Assessment."
        ]
    },
    {
        id: "sec-18",
        title: "18. Production Readiness Checklist",
        content: [
            "Verify all gates are active before transitioning to production:",
            "1. Multi-Factor Authentication enabled across all enclaves.",
            "2. RBAC/ABAC matrices fully validated against policy.",
            "3. Audit logging operational with immutable ledger verification.",
            "4. Central telemetry and monitoring dashboards active.",
            "5. Encryption-at-rest keys verified in HSM.",
            "6. Disaster recovery and business continuity plans signed."
        ]
    }
];

// --- API & MICROSERVICE DATA ---
interface Endpoint {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;
    desc: string;
}

interface ServiceSpec {
    name: string;
    description: string;
    endpoints: Endpoint[];
    features: string[];
    sampleRequest?: string;
    sampleResponse?: string;
}

const apiServices: ServiceSpec[] = [
    {
        name: "API Gateway",
        description: "The secure outer boundary for all inbound client traffic. Acts as the Single Point of Entry (SPE).",
        features: [
            "mTLS & TLS 1.3 Termination",
            "JWT validation & token extraction",
            "Rate limiting & DDoS shielding",
            "Gateway-level audit logging",
            "Dynamic path-based microservice routing"
        ],
        endpoints: [
            { method: "GET", path: "/api/v1/*", desc: "Proxies requests to corresponding downstream microservice" }
        ],
        sampleRequest: "GET /api/v1/trusts HTTP/1.1\nHost: api.sovereign.os\nAuthorization: Bearer <JWT_TOKEN>",
        sampleResponse: "HTTP/1.1 200 OK\nContent-Type: application/json\nX-Gateway-Latency: 1.8ms"
    },
    {
        name: "Identity Service",
        description: "Manages user registration, secure authentication, multi-factor enclaves, and active user session states.",
        features: [
            "MFA validation (TOTP / WebAuthn)",
            "JWT token minting & private key signing",
            "Password complexity policy enforcement",
            "RBAC / ABAC role and attribute mapping"
        ],
        endpoints: [
            { method: "POST", path: "/auth/login", desc: "Primary authentication path" },
            { method: "POST", path: "/auth/logout", desc: "Revokes active session token" },
            { method: "POST", path: "/auth/register", desc: "Creates a new user profile" },
            { method: "POST", path: "/auth/mfa/verify", desc: "Verifies second-factor credential" },
            { method: "GET", path: "/users/me", desc: "Returns active user context & permissions" }
        ],
        sampleRequest: "POST /auth/login HTTP/1.1\n{\n  \"username\": \"t_officer_jenn\",\n  \"password\": \"********\"\n}",
        sampleResponse: "{\n  \"status\": \"MFA_REQUIRED\",\n  \"mfa_token\": \"mfa_t_9921ad\"\n}"
    },
    {
        name: "Tenant Service",
        description: "Enforces strict organization logical boundaries, isolated config pools, and branding rules.",
        features: [
            "Cryptographic multi-tenant separation",
            "Custom branding schema storage",
            "Subscription and quota gating"
        ],
        endpoints: [
            { method: "GET", path: "/tenants", desc: "Lists accessible tenants for active user" },
            { method: "POST", path: "/tenants", desc: "Provisions a new isolated tenant" },
            { method: "PUT", path: "/tenants/{id}", desc: "Modifies tenant configurations" }
        ]
    },
    {
        name: "Trust Service",
        description: "Handles fiduciary structures, trust creation, trustee mapping, and beneficiary parameters.",
        features: [
            "Fiduciary rule enforcement",
            "Beneficiary record encryption",
            "Automatic distribution schedule checking"
        ],
        endpoints: [
            { method: "GET", path: "/trusts", desc: "Retrieves active trusts for tenant" },
            { method: "POST", path: "/trusts", desc: "Provisions a new trust entity" },
            { method: "GET", path: "/trusts/{id}/assets", desc: "Lists assets linked to the trust" }
        ],
        sampleRequest: "POST /trusts HTTP/1.1\n{\n  \"name\": \"Garcia Fiduciary Trust\",\n  \"grantor\": \"Jennifer Garcia\",\n  \"type\": \"IRREVOCABLE\"\n}",
        sampleResponse: "{\n  \"id\": \"trust-992-slv\",\n  \"status\": \"ACTIVE\",\n  \"certifiedAt\": \"2026-07-18\"\n}"
    },
    {
        name: "Treasury Service",
        description: "Monitors internal ledger accounts, real-time cash balances, liquidity levels, and double-entry reconciliation.",
        features: [
            "Unified cash position monitoring",
            "Double-entry bookkeeping validation",
            "Liquidity pool reserve tracking"
        ],
        endpoints: [
            { method: "GET", path: "/treasury/accounts", desc: "Retrieves active treasury pools" },
            { method: "POST", path: "/treasury/transfer", desc: "Triggers inter-pool ledger transfer" },
            { method: "GET", path: "/treasury/ledger", desc: "Returns unified financial balance sheet" }
        ]
    },
    {
        name: "Banking Service",
        description: "Manages partner institution relationships, settlement flows, and ACH/SEPA payment triggers.",
        features: [
            "External institution authentication",
            "Settlement batch compiling",
            "Direct Fedwire connection triggers"
        ],
        endpoints: [
            { method: "GET", path: "/bank/accounts", desc: "Lists mapped corporate bank accounts" },
            { method: "POST", path: "/bank/settlements", desc: "Submits transaction settlement block" }
        ]
    },
    {
        name: "Payments Service",
        description: "Executes client-side payments, processes refund logs, and authenticates payment gateway webhooks.",
        features: [
            "Idempotency key enforcement",
            "Real-time fraud score verification",
            "Gateway-agnostic routing"
        ],
        endpoints: [
            { method: "POST", path: "/payments", desc: "Disburses or requests a payment flow" },
            { method: "POST", path: "/payments/webhooks", desc: "Accepts payment gateway updates securely" }
        ]
    },
    {
        name: "Asset Registry",
        description: "Secures ownership, serial verification, and historical valuations of tangible/digital assets.",
        features: [
            "GS1 GIAI identifier formatting verification",
            "Audit logging of custody transfers",
            "Valuation history tracking"
        ],
        endpoints: [
            { method: "GET", path: "/assets", desc: "Retrieves complete physical and digital assets" },
            { method: "POST", path: "/assets", desc: "Registers new capital asset into custody" }
        ]
    },
    {
        name: "Compliance Service",
        description: "Analyzes transactions, logs cases, calculates risk scores, and routes files for regulatory reviews.",
        features: [
            "Anti-Money Laundering (AML) scoring",
            "Know Your Customer (KYC) state checking",
            "Structured case assignment queue"
        ],
        endpoints: [
            { method: "GET", path: "/compliance/cases", desc: "Lists open compliance review tickets" },
            { method: "POST", path: "/compliance/review", desc: "Triggers immediate audit loop on account" }
        ]
    },
    {
        name: "Tax Service",
        description: "Generates automated 1099 filings, Schedule K-1 allocations, and monitors digital federal reporting files.",
        features: [
            "Automated IRS XML packet compiling",
            "Schedule K-1 dividend distribution splitting",
            "Tax-basis tracking ledger"
        ],
        endpoints: [
            { method: "GET", path: "/tax/records", desc: "Lists active tax record ledgers" },
            { method: "POST", path: "/tax/filings", desc: "Submits regulatory file package to IRS schema" }
        ]
    },
    {
        name: "Reporting Service",
        description: "Compiles system data into formal, tamper-evident regulatory documents (PDF, CSV, Excel).",
        features: [
            "Dynamic PDF styling with standard tables",
            "Cryptographic report hashing"
        ],
        endpoints: [
            { method: "GET", path: "/reports", desc: "Retrieves catalog of previous reports" },
            { method: "POST", path: "/reports", desc: "Compiles a new custom report on-demand" }
        ]
    },
    {
        name: "Notification Service",
        description: "Dispatches transactional notifications across SMS, email, secure webhooks, and push channels.",
        features: [
            "Failed-delivery retries with exponential backoff",
            "Encrypted template compiling"
        ],
        endpoints: [
            { method: "POST", path: "/notifications/email", desc: "Sends encrypted notification email" }
        ]
    },
    {
        name: "Audit Service",
        description: "Immutable, append-only logger verifying that all platform actions are recorded cryptographically.",
        features: [
            "Ledger-hash chaining of logs",
            "Tamper alert triggers"
        ],
        endpoints: [
            { method: "GET", path: "/audit/ledger", desc: "Retrieves complete system audit logs" }
        ]
    },
    {
        name: "Workflow Service",
        description: "Orchestrates multi-step, multi-signature, and time-locked approval processes.",
        features: [
            "Approval policy enforcement",
            "SLA countdown timers"
        ],
        endpoints: [
            { method: "POST", path: "/workflow/approve", desc: "Submits user signature to active workflow" }
        ]
    },
    {
        name: "Event Bus",
        description: "Asynchronous, event-driven message pipeline (e.g. RabbitMQ/Kafka) connecting microservices securely.",
        features: [
            "Transactional outbox pattern verification",
            "Guaranteed once-and-only-once delivery"
        ],
        endpoints: [
            { method: "POST", path: "/events/publish", desc: "Publishes internal system-state event" }
        ]
    }
];

interface DBTable {
    name: string;
    description: string;
    columns: { name: string; type: string; constraints?: string; desc: string }[];
}

const dbSchema: DBTable[] = [
    {
        name: "users",
        description: "Stores user profiles, credential hashes, tenant isolation tags, and multi-factor flags.",
        columns: [
            { name: "user_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique identifier for the user" },
            { name: "email", type: "VARCHAR(255)", constraints: "UNIQUE, NOT NULL", desc: "User primary login email" },
            { name: "password_hash", type: "VARCHAR(255)", constraints: "NOT NULL", desc: "Securely salted password hash" },
            { name: "status", type: "VARCHAR(50)", constraints: "NOT NULL", desc: "User status (e.g. Active, Pending)" },
            { name: "tenant_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES tenants", desc: "Logical tenant association code" },
            { name: "mfa_enabled", type: "BOOLEAN", constraints: "DEFAULT FALSE", desc: "Multi-factor authentication gate active" },
            { name: "last_login", type: "TIMESTAMP", desc: "Date & time of last verified authentication" },
            { name: "created_at", type: "TIMESTAMP", desc: "Creation record timestamp" }
        ]
    },
    {
        name: "tenants",
        description: "Defines multi-tenant logical boundaries, organizing organizations by country and timezone.",
        columns: [
            { name: "tenant_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique tenant identifier" },
            { name: "organization_name", type: "VARCHAR(255)", constraints: "NOT NULL", desc: "Legal entity name" },
            { name: "type", type: "VARCHAR(100)", desc: "Type of tenant structure (Fiduciary, Institutional)" },
            { name: "country", type: "VARCHAR(100)", desc: "Primary base nation jurisdiction" },
            { name: "timezone", type: "VARCHAR(100)", desc: "Corporate default timezone setting" },
            { name: "status", type: "VARCHAR(50)", desc: "Setup status (Active, Pending)" },
            { name: "created_at", type: "TIMESTAMP", desc: "Tenant setup completion timestamp" }
        ]
    },
    {
        name: "roles",
        description: "Security role declarations mapped to platform feature gates.",
        columns: [
            { name: "role_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique role identifier" },
            { name: "role_name", type: "VARCHAR(100)", constraints: "UNIQUE, NOT NULL", desc: "Role name (e.g. Admin, Fiduciary Officer)" },
            { name: "description", type: "TEXT", desc: "Detailed permission description" }
        ]
    },
    {
        name: "user_roles",
        description: "Many-to-many join mapping user accounts to corresponding security roles.",
        columns: [
            { name: "user_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES users", desc: "Assigned user identifier" },
            { name: "role_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES roles", desc: "Assigned role identifier" },
            { name: "assigned_by", type: "UUID", desc: "Admin user who authorized this role assignment" },
            { name: "assigned_at", type: "TIMESTAMP", desc: "Action execution timestamp" }
        ]
    },
    {
        name: "trusts",
        description: "Fiduciary trust structures, mapping grantor, trustee, and beneficiaries within specified legal jurisdictions.",
        columns: [
            { name: "trust_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique trust index ID" },
            { name: "trust_name", type: "VARCHAR(255)", constraints: "NOT NULL", desc: "Official trust name" },
            { name: "grantor", type: "VARCHAR(255)", desc: "Settlor / creator of trust funds" },
            { name: "trustee", type: "VARCHAR(255)", desc: "Assigned trustee corporation or agent" },
            { name: "beneficiary", type: "VARCHAR(255)", desc: "Named recipient of trust distributions" },
            { name: "jurisdiction", type: "VARCHAR(100)", desc: "Specific legal court jurisdiction" },
            { name: "status", type: "VARCHAR(50)", desc: "Active, Closed, Pending Audit" },
            { name: "created_at", type: "TIMESTAMP", desc: "Trust official setup date" }
        ]
    },
    {
        name: "trust_assets",
        description: "Tracks physical or digital assets assigned under fiduciary custody of a specific trust.",
        columns: [
            { name: "asset_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Asset record tracking key" },
            { name: "trust_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES trusts", desc: "Link to owner trust structure" },
            { name: "asset_type", type: "VARCHAR(100)", desc: "Asset classification (e.g. Real Estate, Crypto, Stocks)" },
            { name: "asset_value", type: "DECIMAL(20,2)", desc: "Latest certified market valuation" },
            { name: "valuation_date", type: "TIMESTAMP", desc: "Timestamp of latest asset evaluation" },
            { name: "status", type: "VARCHAR(50)", desc: "Asset condition (Active, Sold, In-Transit)" }
        ]
    },
    {
        name: "treasury_accounts",
        description: "Tracks physical bank balances, routing credentials, and active financial currency holdings.",
        columns: [
            { name: "account_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Ledger account ID" },
            { name: "bank_name", type: "VARCHAR(255)", desc: "Federal/Partner bank host" },
            { name: "currency", type: "VARCHAR(3)", desc: "ISO currency code (USD, EUR)" },
            { name: "balance", type: "DECIMAL(24,4)", desc: "Reconciled ledger dollar balance" },
            { name: "status", type: "VARCHAR(50)", desc: "Account clearance status" }
        ]
    },
    {
        name: "treasury_transactions",
        description: "Immutable transaction records tracking cash transfers, wire flows, and settlement records.",
        columns: [
            { name: "transaction_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Transaction trace node" },
            { name: "account_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES treasury_accounts", desc: "Source treasury pool" },
            { name: "amount", type: "DECIMAL(24,4)", desc: "Transfer total value" },
            { name: "currency", type: "VARCHAR(3)", desc: "Transaction currency" },
            { name: "type", type: "VARCHAR(50)", desc: "Transaction type (ACH, Wire, Internal)" },
            { name: "status", type: "VARCHAR(50)", desc: "Transaction state (Settled, Processing, Failed)" },
            { name: "approval_status", type: "VARCHAR(50)", desc: "Multi-Sig compliance state" },
            { name: "created_at", type: "TIMESTAMP", desc: "System execution timestamp" }
        ]
    },
    {
        name: "payments",
        description: "Client-initiated payments, reference codes, methods, and status tracker.",
        columns: [
            { name: "payment_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique payment tracking reference" },
            { name: "payer", type: "VARCHAR(255)", desc: "Originator sender profile" },
            { name: "payee", type: "VARCHAR(255)", desc: "Intended recipient" },
            { name: "amount", type: "DECIMAL(20,2)", desc: "Dollar value executed" },
            { name: "currency", type: "VARCHAR(3)", desc: "Payment currency designation" },
            { name: "method", type: "VARCHAR(100)", desc: "Payment mechanism (ACH, Fedwire, SEPA)" },
            { name: "status", type: "VARCHAR(50)", desc: "Payment outcome (Approved, Processing, Declined)" },
            { name: "reference", type: "VARCHAR(100)", desc: "Bank tracking identifier token" },
            { name: "created_at", type: "TIMESTAMP", desc: "Initiation date and time" }
        ]
    },
    {
        name: "audit_log",
        description: "Strict, append-only security logs recording non-repudiable audit events.",
        columns: [
            { name: "audit_id", type: "UUID", constraints: "PRIMARY KEY", desc: "Unique index of audit record" },
            { name: "user_id", type: "UUID", constraints: "FOREIGN KEY REFERENCES users", desc: "Triggering user profile" },
            { name: "action", type: "VARCHAR(255)", desc: "Administrative actions logged" },
            { name: "resource", type: "VARCHAR(100)", desc: "Target microservice domain" },
            { name: "resource_id", type: "VARCHAR(100)", desc: "Identifier of modified records" },
            { name: "ip_address", type: "VARCHAR(45)", desc: "Client connection IP address" },
            { name: "device", type: "VARCHAR(255)", desc: "Client browser profile fingerprint" },
            { name: "timestamp", type: "TIMESTAMP", desc: "Trusted UTC server timestamp" },
            { name: "success", type: "BOOLEAN", desc: "Indication of compliance result" }
        ]
    }
];

const ProductionRoadmap: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'timeline' | 'blueprint' | 'api_spec' | 'database'>('timeline');
    
    // Blueprint search & navigation
    const [blueprintSearch, setBlueprintSearch] = useState('');
    const [selectedBlueprintSection, setSelectedBlueprintSection] = useState<string>('sec-1');

    // API Spec search & navigation
    const [apiSearch, setApiSearch] = useState('');
    const [selectedService, setSelectedService] = useState<string>('API Gateway');
    const [showSampleToggle, setShowSampleToggle] = useState<boolean>(true);

    // Database search & navigation
    const [dbSearch, setDbSearch] = useState('');
    const [selectedTable, setSelectedTable] = useState<string>('users');

    const filteredBlueprint = blueprintSections.filter(sec => 
        sec.title.toLowerCase().includes(blueprintSearch.toLowerCase()) ||
        sec.content.some(c => c.toLowerCase().includes(blueprintSearch.toLowerCase()))
    );

    const filteredApiServices = apiServices.filter(svc => 
        svc.name.toLowerCase().includes(apiSearch.toLowerCase()) ||
        svc.description.toLowerCase().includes(apiSearch.toLowerCase()) ||
        svc.features.some(f => f.toLowerCase().includes(apiSearch.toLowerCase()))
    );

    const filteredDbTables = dbSchema.filter(tbl =>
        tbl.name.toLowerCase().includes(dbSearch.toLowerCase()) ||
        tbl.description.toLowerCase().includes(dbSearch.toLowerCase()) ||
        tbl.columns.some(col => col.name.toLowerCase().includes(dbSearch.toLowerCase()))
    );

    // Dynamic PDF Download using jsPDF
    const downloadSecurityBlueprintPDF = () => {
        const doc = new jsPDF();
        let yPos = 20;

        // Cover Page / Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text("SOVEREIGN TRUST OS", 20, yPos);
        yPos += 10;

        doc.setFontSize(16);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(79, 70, 229); // Indigo
        doc.text("Security & Compliance Blueprint v1.0", 20, yPos);
        yPos += 15;

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // Slate-500
        doc.text("Version: 1.0", 20, yPos);
        yPos += 5;
        doc.text("Classification: Confidential - Production Security Baseline", 20, yPos);
        yPos += 10;

        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.5);
        doc.line(20, yPos, 190, yPos);
        yPos += 15;

        // Section contents
        blueprintSections.forEach((sec) => {
            if (yPos > 260) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.setTextColor(15, 23, 42);
            doc.text(sec.title, 20, yPos);
            yPos += 8;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(51, 65, 85); // Slate-700

            sec.content.forEach((line) => {
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                }
                const splitText = doc.splitTextToSize(line, 170);
                doc.text(splitText, 20, yPos);
                yPos += (splitText.length * 5) + 2;
            });

            if (sec.subPoints) {
                sec.subPoints.forEach((sub) => {
                    if (yPos > 270) {
                        doc.addPage();
                        yPos = 20;
                    }
                    doc.setFont("helvetica", "bold");
                    doc.text(sub.label + ":", 25, yPos);
                    yPos += 6;
                    doc.setFont("helvetica", "normal");

                    sub.items.forEach((item) => {
                        if (yPos > 270) {
                            doc.addPage();
                            yPos = 20;
                        }
                        const splitItem = doc.splitTextToSize(`- ${item}`, 160);
                        doc.text(splitItem, 30, yPos);
                        yPos += (splitItem.length * 5) + 1;
                    });
                    yPos += 4;
                });
            }
            yPos += 6;
        });

        doc.save("sovereign_trust_os_security_blueprint.pdf");
    };

    const downloadApiSpecPDF = () => {
        const doc = new jsPDF();
        let yPos = 20;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42);
        doc.text("SOVEREIGN TRUST OS", 20, yPos);
        yPos += 10;

        doc.setFontSize(16);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(79, 70, 229);
        doc.text("API & Microservice Specification v1.0", 20, yPos);
        yPos += 15;

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text("Version: 1.0", 20, yPos);
        yPos += 5;
        doc.text("Target: Enterprise Production Environment", 20, yPos);
        yPos += 10;

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(20, yPos, 190, yPos);
        yPos += 15;

        apiServices.forEach((svc) => {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(15, 23, 42);
            doc.text(svc.name, 20, yPos);
            yPos += 8;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(51, 65, 85);

            const splitDesc = doc.splitTextToSize(svc.description, 170);
            doc.text(splitDesc, 20, yPos);
            yPos += (splitDesc.length * 5) + 4;

            doc.setFont("helvetica", "bold");
            doc.text("Core Capabilities:", 20, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");

            svc.features.forEach((feat) => {
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                }
                const splitFeat = doc.splitTextToSize(`- ${feat}`, 160);
                doc.text(splitFeat, 25, yPos);
                yPos += (splitFeat.length * 5) + 1;
            });
            yPos += 4;

            doc.setFont("helvetica", "bold");
            doc.text("Key Endpoints:", 20, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");

            svc.endpoints.forEach((ep) => {
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                }
                const epText = `[${ep.method}] ${ep.path} - ${ep.desc}`;
                const splitEp = doc.splitTextToSize(epText, 160);
                doc.text(splitEp, 25, yPos);
                yPos += (splitEp.length * 5) + 2;
            });

            yPos += 10;
        });

        doc.save("sovereign_trust_os_api_specification.pdf");
    };

    const downloadDbSchemaPDF = () => {
        const doc = new jsPDF();
        let yPos = 20;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42);
        doc.text("SOVEREIGN TRUST OS", 20, yPos);
        yPos += 10;

        doc.setFontSize(16);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(79, 70, 229);
        doc.text("Master Database Design Specification v1.0", 20, yPos);
        yPos += 15;

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text("Version: 1.0", 20, yPos);
        yPos += 5;
        doc.text("Target: Relational PostgreSQL Schema", 20, yPos);
        yPos += 10;

        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.5);
        doc.line(20, yPos, 190, yPos);
        yPos += 15;

        dbSchema.forEach((tbl) => {
            if (yPos > 240) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(15, 23, 42);
            doc.text(`TABLE: ${tbl.name}`, 20, yPos);
            yPos += 8;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(51, 65, 85);

            const splitDesc = doc.splitTextToSize(tbl.description, 170);
            doc.text(splitDesc, 20, yPos);
            yPos += (splitDesc.length * 5) + 4;

            doc.setFont("helvetica", "bold");
            doc.text("Columns & Constraints:", 20, yPos);
            yPos += 6;
            doc.setFont("helvetica", "normal");

            tbl.columns.forEach((col) => {
                if (yPos > 270) {
                    doc.addPage();
                    yPos = 20;
                }
                const constraintStr = col.constraints ? ` [${col.constraints}]` : "";
                const colText = `${col.name} (${col.type})${constraintStr} - ${col.desc}`;
                const splitCol = doc.splitTextToSize(colText, 160);
                doc.text(splitCol, 25, yPos);
                yPos += (splitCol.length * 5) + 2;
            });

            yPos += 10;
        });

        doc.save("sovereign_trust_os_db_specification.pdf");
    };

    const selectedBlueSec = blueprintSections.find(s => s.id === selectedBlueprintSection) || blueprintSections[0];
    const selectedSvcDetails = apiServices.find(s => s.name === selectedService) || apiServices[0];
    const selectedTableDetails = dbSchema.find(t => t.name === selectedTable) || dbSchema[0];

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Hero Header */}
            <div className="bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Flag size={300} />
                </div>
                <div className="relative z-10 max-w-3xl space-y-6">
                    <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-400">
                        <ShieldCheck size={12} /> Federal Onboarding Protocol
                    </div>
                    <h2 className="text-5xl font-black italic uppercase tracking-tighter leading-none">
                        Sovereign Trust OS <br/> Spec Hub
                    </h2>
                    <p className="text-slate-400 font-medium leading-relaxed max-w-2xl text-xs md:text-sm">
                        Access and download the baseline architecture blueprints, microservice contracts, security frameworks, and institutional launch timelines.
                    </p>

                    {/* Navigation Tabs */}
                    <div className="flex gap-2 p-1 bg-slate-800/80 border border-slate-700/50 rounded-2xl w-fit mt-6">
                        <button 
                            onClick={() => setActiveTab('timeline')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                activeTab === 'timeline' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Flag size={12} /> Onboarding Roadmap
                        </button>
                        <button 
                            onClick={() => setActiveTab('database')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                activeTab === 'database' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Database size={12} /> Database Schema
                        </button>
                        <button 
                            onClick={() => setActiveTab('blueprint')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                activeTab === 'blueprint' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Lock size={12} /> Security Blueprint
                        </button>
                        <button 
                            onClick={() => setActiveTab('api_spec')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                activeTab === 'api_spec' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Code size={12} /> API & Services contract
                        </button>
                    </div>
                </div>
            </div>

            {/* TAB CONTENTS */}
            <AnimatePresence mode="wait">
                {activeTab === 'timeline' && (
                    <motion.div 
                        key="tab-timeline"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-10"
                    >
                        {/* Production Readiness Score Dashboard */}
                        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8">
                            <div className="lg:col-span-4 flex flex-col justify-between p-6 bg-slate-900 text-white rounded-[2rem] relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-5">
                                    <Gauge size={180} />
                                </div>
                                <div className="z-10">
                                    <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-1 rounded">
                                        Audit Status: Active
                                    </span>
                                    <h3 className="text-3xl font-black italic uppercase tracking-tighter mt-4 leading-none">
                                        Production <br/> Readiness
                                    </h3>
                                    <p className="text-[10px] text-slate-400 mt-2 font-medium leading-relaxed">
                                        Assessment of the current Sovereign Trust OS codebase against strict ISO/IEC 27001, FedRAMP High, and SOC 2 Trust Services Criteria.
                                    </p>
                                </div>
                                <div className="z-10 mt-8">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-6xl font-black tracking-tighter text-emerald-400">60%</span>
                                        <span className="text-xs font-bold text-slate-400 font-mono">/ 100%</span>
                                    </div>
                                    <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">Estimated Overall Readiness</p>
                                    <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: '60%' }} />
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-8 space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 font-mono">
                                        Audit Readiness Scorecard
                                    </h4>
                                    <span className="text-[8px] font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">
                                        12 Capabilities Analyzed
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { name: "Architecture", score: 90, color: "bg-emerald-500 text-emerald-600 border-emerald-100 bg-emerald-50" },
                                        { name: "Frontend", score: 85, color: "bg-emerald-500 text-emerald-600 border-emerald-100 bg-emerald-50" },
                                        { name: "Documentation", score: 80, color: "bg-emerald-500 text-emerald-600 border-emerald-100 bg-emerald-50" },
                                        { name: "Database Model", score: 70, color: "bg-amber-500 text-amber-600 border-amber-100 bg-amber-50" },
                                        { name: "Backend APIs", score: 65, color: "bg-amber-500 text-amber-600 border-amber-100 bg-amber-50" },
                                        { name: "Authentication", score: 60, color: "bg-amber-500 text-amber-600 border-amber-100 bg-amber-50" },
                                        { name: "Production Gateway", score: 50, color: "bg-amber-500 text-amber-600 border-amber-100 bg-amber-50" },
                                        { name: "Authorization (RBAC)", score: 40, color: "bg-rose-500 text-rose-600 border-rose-100 bg-rose-50" },
                                        { name: "Audit Logging", score: 30, color: "bg-rose-500 text-rose-600 border-rose-100 bg-rose-50" },
                                        { name: "Monitoring & Alarms", score: 25, color: "bg-rose-500 text-rose-600 border-rose-100 bg-rose-50" },
                                        { name: "Automated Testing", score: 20, color: "bg-rose-500 text-rose-600 border-rose-100 bg-rose-50" },
                                        { name: "CI/CD Orchestration", score: 20, color: "bg-rose-500 text-rose-600 border-rose-100 bg-rose-50" }
                                    ].map((cat, idx) => (
                                        <div key={idx} className="space-y-1.5 p-3.5 border border-slate-100 rounded-2xl bg-slate-50/50">
                                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tight">
                                                <span className="text-slate-700">{cat.name}</span>
                                                <span className={`px-2 py-0.5 rounded font-mono text-[8px] ${cat.color}`}>
                                                    {cat.score}%
                                                </span>
                                            </div>
                                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full ${cat.color.split(' ')[0]}`} style={{ width: `${cat.score}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Timeline / Stepper */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            {phases.map((phase) => (
                                <div 
                                    key={phase.id}
                                    className={`p-8 rounded-[2.5rem] border transition-all ${
                                        phase.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-100' :
                                        phase.status === 'IN_PROGRESS' ? 'bg-white border-indigo-200 shadow-xl' :
                                        'bg-slate-50 border-slate-200 opacity-60'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-6">
                                        <span className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs ${
                                            phase.status === 'COMPLETED' ? 'bg-emerald-500 text-white' :
                                            phase.status === 'IN_PROGRESS' ? 'bg-indigo-600 text-white animate-pulse' :
                                            'bg-slate-200 text-slate-500'
                                        }`}>
                                            0{phase.id}
                                        </span>
                                        <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded ${
                                            phase.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                                            phase.status === 'IN_PROGRESS' ? 'bg-indigo-100 text-indigo-700' :
                                            'bg-slate-200 text-slate-500'
                                        }`}>
                                            {phase.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter leading-tight mb-2">
                                        {phase.title}
                                    </h4>
                                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-6">
                                        {phase.description}
                                    </p>
                                    <div className="space-y-3 pt-6 border-t border-slate-200/50">
                                        {phase.items.map((item, i) => (
                                            <div key={i} className="flex gap-3">
                                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                                    phase.status === 'LOCKED' ? 'bg-slate-100 text-slate-400' : 'bg-white shadow-sm text-indigo-500'
                                                }`}>
                                                    {item.icon}
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-slate-800 uppercase tracking-tight">{item.label}</p>
                                                    <p className="text-[8px] text-slate-400 font-medium leading-tight">{item.details}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Bottom Actions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                            <div className="p-10 bg-white border border-slate-200 rounded-[3rem] shadow-xl flex flex-col justify-between">
                                <div>
                                    <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter mb-4">Security & Compliance Blueprint</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed font-medium mb-8">
                                        Contains deep outlines on Zero Trust, MFA gates, KMS/HSM mapping, payment loops, and append-only cryptographic log ledgers.
                                    </p>
                                </div>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => setActiveTab('blueprint')}
                                        className="px-6 py-4 border border-slate-200 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 active:scale-95 transition-all flex items-center gap-2"
                                    >
                                        View Online <BookOpen size={14} />
                                    </button>
                                    <button 
                                        onClick={downloadSecurityBlueprintPDF}
                                        className="px-6 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                                    >
                                        Download PDF <Download size={14} />
                                    </button>
                                </div>
                            </div>

                            <div className="p-10 bg-indigo-600 rounded-[3rem] shadow-xl text-white overflow-hidden relative group flex flex-col justify-between">
                                <div className="absolute bottom-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                                    <Cpu size={120} />
                                </div>
                                <div>
                                    <h4 className="text-xl font-black uppercase italic tracking-tighter mb-4">API contract & specifications</h4>
                                    <p className="text-xs text-indigo-100 leading-relaxed font-medium mb-8">
                                        View full documentation for the 15 independent microservices linked with the central API gateway and enterprise ledger hooks.
                                    </p>
                                </div>
                                <div className="flex gap-4 z-10">
                                    <button 
                                        onClick={() => setActiveTab('api_spec')}
                                        className="px-6 py-4 bg-indigo-750 border border-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2"
                                    >
                                        Explore API <Code size={14} />
                                    </button>
                                    <button 
                                        onClick={downloadApiSpecPDF}
                                        className="px-6 py-4 bg-white text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-2xl"
                                    >
                                        Download PDF <Download size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* BLUEPRINT DOCUMENT READ ROOM */}
                {activeTab === 'blueprint' && (
                    <motion.div 
                        key="tab-blueprint"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        {/* Sidebar: Navigation List */}
                        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-6 h-[600px] flex flex-col">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                        <Lock size={12} /> Security Index
                                    </h5>
                                    <button 
                                        onClick={downloadSecurityBlueprintPDF}
                                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                                        title="Download PDF Blueprint"
                                    >
                                        <Download size={14} />
                                    </button>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="text"
                                        placeholder="Search security controls..."
                                        value={blueprintSearch}
                                        onChange={(e) => setBlueprintSearch(e.target.value)}
                                        className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                                    />
                                    <Search className="absolute right-3.5 top-3 text-slate-500" size={12} />
                                </div>
                            </div>

                            {/* Section index links */}
                            <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredBlueprint.map((sec) => (
                                    <button 
                                        key={sec.id}
                                        onClick={() => setSelectedBlueprintSection(sec.id)}
                                        className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between ${
                                            selectedBlueprintSection === sec.id 
                                                ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-400' 
                                                : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="text-[10px] font-black tracking-tight truncate uppercase italic">
                                            {sec.title}
                                        </span>
                                        <ChevronRight size={12} className={selectedBlueprintSection === sec.id ? 'text-indigo-400' : 'text-slate-600'} />
                                    </button>
                                ))}
                                {filteredBlueprint.length === 0 && (
                                    <div className="text-center py-10 text-[10px] text-slate-600 font-mono">
                                        No matching protocols found
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Content Area: Main reading pane */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[2.5rem] p-10 h-[600px] overflow-y-auto shadow-sm flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div>
                                        <span className="text-[8px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded uppercase tracking-widest">
                                            Confidential - Production Baseline
                                        </span>
                                        <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter mt-2 font-sans">
                                            {selectedBlueSec.title}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">
                                        Sovereign Trust OS v1.0
                                    </span>
                                </div>

                                <div className="space-y-4 text-slate-600 text-xs leading-relaxed font-medium">
                                    {selectedBlueSec.content.map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))}
                                </div>

                                {selectedBlueSec.subPoints && selectedBlueSec.subPoints.map((sub, sIdx) => (
                                    <div key={sIdx} className="bg-slate-50 border border-slate-200/60 rounded-2xl p-6 mt-6 space-y-3">
                                        <h6 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                                            <Sparkles size={12} className="text-indigo-500" /> {sub.label}
                                        </h6>
                                        <ul className="space-y-2">
                                            {sub.items.map((item, iIdx) => (
                                                <li key={iIdx} className="flex gap-2.5 text-[10px] text-slate-600 leading-normal">
                                                    <span className="text-indigo-500 font-black">✓</span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>

                            {/* Section Footer Actions */}
                            <div className="pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-mono mt-8">
                                <span>Secured by Sentinel Hardware Enclave</span>
                                <button 
                                    onClick={downloadSecurityBlueprintPDF}
                                    className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-bold transition-all"
                                >
                                    Export Segment PDF <Download size={12} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* DATABASE SCHEMA EXPLORER */}
                {activeTab === 'database' && (
                    <motion.div 
                        key="tab-database"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        {/* Sidebar: Table List */}
                        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-6 h-[600px] flex flex-col">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                        <Database size={12} /> Database Index
                                    </h5>
                                    <button 
                                        onClick={downloadDbSchemaPDF}
                                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                                        title="Download Master DB Specification PDF"
                                    >
                                        <Download size={14} />
                                    </button>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="text"
                                        placeholder="Search schema tables..."
                                        value={dbSearch}
                                        onChange={(e) => setDbSearch(e.target.value)}
                                        className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                                    />
                                    <Search className="absolute right-3.5 top-3 text-slate-500" size={12} />
                                </div>
                            </div>

                            {/* Section index links */}
                            <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredDbTables.map((tbl) => (
                                    <button 
                                        key={tbl.name}
                                        onClick={() => setSelectedTable(tbl.name)}
                                        className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between ${
                                            selectedTable === tbl.name 
                                                ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-400' 
                                                : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="text-[10px] font-black tracking-tight truncate uppercase italic font-mono">
                                            {tbl.name}
                                        </span>
                                        <span className="text-[8px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-500">
                                            {tbl.columns.length} Cols
                                        </span>
                                    </button>
                                ))}
                                {filteredDbTables.length === 0 && (
                                    <div className="text-center py-10 text-[10px] text-slate-600 font-mono">
                                        No matching tables found
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Content Area: Table details */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[2.5rem] p-10 h-[600px] overflow-y-auto shadow-sm flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div>
                                        <span className="text-[8px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded uppercase tracking-widest font-mono">
                                            PostgreSQL Schema Specification
                                        </span>
                                        <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter mt-2 font-mono">
                                            {selectedTableDetails.name}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">
                                        Sovereign Trust OS DB Spec
                                    </span>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {selectedTableDetails.description}
                                </p>

                                <div className="space-y-4">
                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-mono">
                                        Schema Columns & Type Constraints
                                    </h5>
                                    <div className="space-y-2">
                                        {selectedTableDetails.columns.map((col, idx) => (
                                            <div key={idx} className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-mono font-black text-slate-800">
                                                        {col.name}
                                                    </span>
                                                    <span className="text-[9px] font-mono bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded">
                                                        {col.type}
                                                    </span>
                                                    {col.constraints && (
                                                        <span className="text-[8px] font-mono bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded font-bold uppercase">
                                                            {col.constraints}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-[10px] text-slate-500 font-medium">
                                                    {col.desc}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Section Footer Actions */}
                            <div className="pt-8 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-mono mt-8">
                                <span>Multi-Tenant Logically Isolated Schema Mapping</span>
                                <button 
                                    onClick={downloadDbSchemaPDF}
                                    className="flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-bold transition-all"
                                >
                                    Export Full Database Schema PDF <Download size={12} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* API & MICROSERVICE SPECIFICATION EXPLORER */}
                {activeTab === 'api_spec' && (
                    <motion.div 
                        key="tab-apispec"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                    >
                        {/* Left column: service registry */}
                        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 space-y-6 h-[600px] flex flex-col">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h5 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                        <Code size={12} /> Services Registry
                                    </h5>
                                    <button 
                                        onClick={downloadApiSpecPDF}
                                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                                        title="Download PDF API Contract"
                                    >
                                        <Download size={14} />
                                    </button>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="text"
                                        placeholder="Filter service API..."
                                        value={apiSearch}
                                        onChange={(e) => setApiSearch(e.target.value)}
                                        className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                                    />
                                    <Search className="absolute right-3.5 top-3 text-slate-500" size={12} />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                                {filteredApiServices.map((svc) => (
                                    <button 
                                        key={svc.name}
                                        onClick={() => setSelectedService(svc.name)}
                                        className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between ${
                                            selectedService === svc.name 
                                                ? 'bg-indigo-600/15 border border-indigo-500/30 text-indigo-400' 
                                                : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="text-[10px] font-black tracking-tight truncate uppercase">
                                            {svc.name}
                                        </span>
                                        <span className="text-[8px] font-mono bg-slate-800 px-1.5 py-0.5 rounded text-slate-500">
                                            {svc.endpoints.length} API
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right column: service endpoint documentation & playground */}
                        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 text-white rounded-[2.5rem] p-10 h-[600px] overflow-y-auto flex flex-col justify-between">
                            <div className="space-y-8">
                                <div className="flex items-start justify-between border-b border-slate-800 pb-6">
                                    <div>
                                        <span className="text-[8px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded uppercase tracking-widest font-mono">
                                            Microservice Node Protocol
                                        </span>
                                        <h3 className="text-3xl font-black uppercase italic tracking-tighter mt-2 font-sans text-white">
                                            {selectedSvcDetails.name}
                                        </h3>
                                        <p className="text-[11px] text-slate-400 mt-2 font-medium leading-relaxed max-w-xl">
                                            {selectedSvcDetails.description}
                                        </p>
                                    </div>
                                    <span className="text-[9px] font-mono text-slate-600 bg-slate-950 px-3 py-1.5 rounded-full border border-slate-800">
                                        RESTful API Gateway Target
                                    </span>
                                </div>

                                {/* Endpoint Lists */}
                                <div className="space-y-4">
                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">
                                        Interface Endpoints
                                    </h5>
                                    <div className="space-y-3">
                                        {selectedSvcDetails.endpoints.map((ep, eIdx) => (
                                            <div key={eIdx} className="bg-slate-950 border border-slate-850 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <span className={`text-[9px] font-black font-mono px-2.5 py-1 rounded-lg shrink-0 ${
                                                        ep.method === 'GET' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                                                        ep.method === 'POST' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                        ep.method === 'PUT' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                                    }`}>
                                                        {ep.method}
                                                    </span>
                                                    <span className="text-[11px] font-mono font-black text-slate-200">
                                                        {ep.path}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-medium">
                                                    {ep.desc}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Features Panel */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950 border border-slate-850/60 rounded-[1.5rem] p-6">
                                    <div>
                                        <h5 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 font-mono mb-3">
                                            Service Features
                                        </h5>
                                        <ul className="space-y-2">
                                            {selectedSvcDetails.features.map((feat, fIdx) => (
                                                <li key={fIdx} className="flex items-center gap-2 text-[10px] text-slate-300">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Mock request response */}
                                    {selectedSvcDetails.sampleRequest && (
                                        <div>
                                            <div className="flex justify-between items-center mb-3">
                                                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 font-mono">
                                                    Interactive contract schema
                                                </h5>
                                                <button 
                                                    onClick={() => setShowSampleToggle(!showSampleToggle)}
                                                    className="text-[9px] font-mono text-indigo-400 hover:underline"
                                                >
                                                    View {showSampleToggle ? 'Response' : 'Request'}
                                                </button>
                                            </div>
                                            <pre className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-[9px] font-mono text-emerald-400 overflow-x-auto">
                                                <code>
                                                    {showSampleToggle ? selectedSvcDetails.sampleRequest : selectedSvcDetails.sampleResponse}
                                                </code>
                                            </pre>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Section Footer */}
                            <div className="pt-8 border-t border-slate-850 flex justify-between items-center text-[9px] text-slate-600 font-mono mt-8">
                                <span>State verification: API is fully isolated within local context</span>
                                <button 
                                    onClick={downloadApiSpecPDF}
                                    className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-black transition-all"
                                >
                                    Download Full API Contract PDF <Download size={12} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProductionRoadmap;

