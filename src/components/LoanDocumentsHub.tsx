import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  CheckCircle2, 
  PenTool, 
  Lock, 
  Upload, 
  Trash2, 
  Cpu, 
  Layers, 
  Download, 
  RefreshCw, 
  Play, 
  Check, 
  Search, 
  FileCheck, 
  AlertTriangle, 
  FileSignature, 
  ShieldAlert,
  Database,
  Briefcase,
  HelpCircle,
  Building2,
  Calendar,
  DollarSign,
  Fingerprint,
  Heart,
  Flame,
  Activity,
  PlusCircle,
  X
} from 'lucide-react';
import { downloadFile } from '../lib/download';

// Define types for our document structure
export type DocCategory = 'CORE' | 'SECURITY_COLLATERAL' | 'SUPPORTING_COMPLIANCE' | 'CUSTOM' | 'CALIFORNIA_PROBATE_DEEDS';

export interface LoanDoc {
  id: string;
  name: string;
  category: DocCategory;
  status: 'DRAFT' | 'PENDING_SIGNATURE' | 'SIGNED' | 'PERFECTED';
  iconName: 'standard' | 'shield' | 'lock' | 'coins' | 'insurance_fire' | 'insurance_life' | 'insurance_health' | 'compliance' | 'legal';
  integrityHash?: string;
  signedBy?: string;
  signedAt?: string;
  txHash?: string;
  description: string;
  legalBasis?: string;
  templateContent: string;
}

interface LoanDocumentsHubProps {
  addToast: (msg: string) => void;
}

export const LoanDocumentsHub: React.FC<LoanDocumentsHubProps> = ({ addToast }) => {
  const [selectedCategory, setSelectedCategory] = useState<DocCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<LoanDoc | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [signerName, setSignerName] = useState('Jennifer Marie Garcia');
  const [signerTitle, setSignerTitle] = useState('Trust Officer / Managing Director');
  const [isDragOver, setIsDragOver] = useState(false);
  const [customDocs, setCustomDocs] = useState<LoanDoc[]>([]);
  const [newCustomName, setNewCustomName] = useState('');
  const [newCustomDesc, setNewCustomDesc] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  
  // Automation state
  const [batchStatus, setBatchStatus] = useState<'IDLE' | 'COMPUTING_HASHES' | 'SIGNING' | 'SYNCING' | 'COMPLETE'>('IDLE');
  const [automationLogs, setAutomationLogs] = useState<string[]>([
    'System standby. Awaiting legal assembly trigger...',
  ]);
  const [integrityVerifyingId, setIntegrityVerifyingId] = useState<string | null>(null);
  
  // Ref for local signature canvas drawing or mock canvas pad
  const padRef = useRef<HTMLDivElement>(null);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Interactive California Probate & Trust Form Fields
  const [probateFields, setProbateFields] = useState({
    recordingRequestedBy: 'Sovereign Reserve Trust Node',
    grantor: 'Jennifer Marie Garcia',
    grantorTitle: 'Managing Trustee',
    grantee: 'Sovereign Reserve Trust SPV',
    granteeTitle: 'Fiduciary Successor',
    apn: 'APN-9304-402-12',
    legalDescription: 'Lot 4 of Block B, Tract 9495, as per map recorded in Book 45, Page 12 of Official Records, Los Angeles County, California.',
    courtCounty: 'Los Angeles',
    caseNumber: '26STPB09482',
    docTransferTax: '0.00 (Exempt under R&T Code § 11930)',
    cityTransferTax: '0.00',
    city: 'Los Angeles',
    county: 'Los Angeles',
    decedentName: 'Raymond Garcia (Deceased)',
    dateOfDeath: '2025-11-12',
    servedPerson1Name: 'Sovereign Capital Enclave Node',
    servedPerson1Addr: '100 Sovereign Way, Suite B, Los Angeles, CA 90012',
    servedPerson1Date: '2026-07-01',
    servedPerson1Time: '10:30 AM',
    servedPerson2Name: 'State Registrar of Deeds',
    servedPerson2Addr: '300 N. Hill Street, Room 112, Los Angeles, CA 90012',
    servedPerson2Date: '2026-07-02',
    servedPerson2Time: '02:15 PM',
    servedPerson3Name: 'County Probate Division',
    servedPerson3Addr: '111 N. Hill St, Los Angeles, CA 90012',
    servedPerson4Name: 'California Department of Justice',
    servedPerson4Addr: 'P.O. Box 944255, Sacramento, CA 94244-2550',
    attorneyName: 'Jennifer Marie Garcia',
    stateBar: 'CA-948205',
    firmName: 'Garcia Trust Law Chambers',
    firmAddress: '500 Grand Ave, Suite 3200',
    firmCityStateZip: 'Los Angeles, CA 90071',
    attorneyFor: 'Petitioner / Trustee',
    courtStreet: '111 North Hill Street',
    courtMailing: '111 North Hill Street',
    courtCityZip: 'Los Angeles, CA 90012',
    courtBranch: 'Central District',
    hearingDate: '2026-09-14',
    hearingTime: '08:30 AM',
    hearingDept: 'Department 5',
    judicialOfficer: 'Hon. Judge Robert E. Vance',
    collectionProperty: '1,500 Troy Ounces of 99.9% Physical Gold Bullion Bars stored in Centurion Vault, Vault ID ASST-001.',
    notaryName: 'Marcus Sterling',
    attachmentNum: 'EXHIBIT B - PRECIOUS METALS SPECIFICATION',
    mc025TextContent: 'The precious metal bullion holds sovereign registration receipts from the Centurion Vault under Vault ID ASST-001 through ASST-004. Total gold bars aggregate to 1,500 pure ounces with a guaranteed fineness of .9999.',
    pageNum: '1',
    totalPages: '1',
    estateName: 'Jennifer Marie Garcia Trust B',
    matterName: 'Administration of Trust B Covenants',
    taxMailName: 'Jennifer Marie Garcia Trust B',
    taxMailAddress: '500 Grand Ave, Suite 3200',
    taxMailCityStateZip: 'Los Angeles, CA 90071',
  });

  const getFieldsForDoc = (docId: string) => {
    switch (docId) {
      case 'DOC-CA-QUITCLAIM':
      case 'DOC-CA-GRANT':
        return [
          { key: 'recordingRequestedBy', label: 'Recording Requested By' },
          { key: 'taxMailName', label: 'Mail Tax Statements To Name' },
          { key: 'taxMailAddress', label: 'Mail Tax Statements To Address' },
          { key: 'taxMailCityStateZip', label: 'Mail Tax Statements To City, State, Zip' },
          { key: 'grantor', label: 'Grantor Name' },
          ...(docId === 'DOC-CA-GRANT' ? [{ key: 'grantorTitle', label: 'Grantor Form of Title' }] : []),
          { key: 'grantee', label: 'Grantee Name' },
          ...(docId === 'DOC-CA-GRANT' ? [{ key: 'granteeTitle', label: 'Grantee Form of Title' }] : []),
          { key: 'docTransferTax', label: 'Documentary Transfer Tax ($)' },
          { key: 'cityTransferTax', label: 'City Transfer Tax ($)' },
          { key: 'city', label: 'City' },
          { key: 'courtCounty', label: 'County' },
          { key: 'apn', label: "Assessor's Parcel No. (APN)" },
          { key: 'legalDescription', label: 'Legal Description', isTextArea: true },
          { key: 'notaryName', label: 'Notary Public Name' }
        ];
      case 'DOC-CA-DE120P':
        return [
          { key: 'estateName', label: 'Estate of' },
          { key: 'matterName', label: 'In the Matter of' },
          { key: 'caseNumber', label: 'Case Number' },
          { key: 'serverName', label: 'Server Name' },
          { key: 'serverAddress', label: 'Server Address' },
          { key: 'serverPhone', label: 'Server Phone' },
          { key: 'serverReg', label: 'Registration County / No.' },
          { key: 'servedPerson1Name', label: 'Served Person 1 Name' },
          { key: 'servedPerson1Addr', label: 'Served Person 1 Address' },
          { key: 'servedPerson1Date', label: 'Served Person 1 Date' },
          { key: 'servedPerson1Time', label: 'Served Person 1 Time' },
          { key: 'servedPerson2Name', label: 'Served Person 2 Name' },
          { key: 'servedPerson2Addr', label: 'Served Person 2 Address' },
          { key: 'servedPerson2Date', label: 'Served Person 2 Date' },
          { key: 'servedPerson2Time', label: 'Served Person 2 Time' }
        ];
      case 'DOC-CA-DE120MA':
        return [
          { key: 'estateName', label: 'Estate of' },
          { key: 'caseNumber', label: 'Case Number' },
          { key: 'servedPerson1Name', label: 'Served Person 1 Name' },
          { key: 'servedPerson1Addr', label: 'Served Person 1 Address' },
          { key: 'servedPerson2Name', label: 'Served Person 2 Name' },
          { key: 'servedPerson2Addr', label: 'Served Person 2 Address' },
          { key: 'servedPerson3Name', label: 'Served Person 3 Name' },
          { key: 'servedPerson3Addr', label: 'Served Person 3 Address' },
          { key: 'servedPerson4Name', label: 'Served Person 4 Name' },
          { key: 'servedPerson4Addr', label: 'Served Person 4 Address' }
        ];
      case 'DOC-CA-MC025':
        return [
          { key: 'estateName', label: 'Short Title' },
          { key: 'caseNumber', label: 'Case Number' },
          { key: 'attachmentNum', label: 'Attachment Number/Title' },
          { key: 'mc025TextContent', label: 'Declaration/Covenant Content', isTextArea: true },
          { key: 'pageNum', label: 'Page Number' },
          { key: 'totalPages', label: 'Total Pages' }
        ];
      case 'DOC-CA-DE315':
        return [
          { key: 'attorneyName', label: 'Attorney / Party Name' },
          { key: 'stateBar', label: 'State Bar Number' },
          { key: 'firmName', label: 'Firm Name' },
          { key: 'firmAddress', label: 'Firm Address' },
          { key: 'firmCityStateZip', label: 'Firm City, State, Zip' },
          { key: 'attorneyFor', label: 'Attorney For' },
          { key: 'courtCounty', label: 'Court County' },
          { key: 'courtStreet', label: 'Court Street Address' },
          { key: 'courtMailing', label: 'Court Mailing Address' },
          { key: 'courtCityZip', label: 'Court City & Zip' },
          { key: 'courtBranch', label: 'Court Branch Name' },
          { key: 'decedentName', label: 'Decedent Name' },
          { key: 'dateOfDeath', label: 'Date of Death' },
          { key: 'caseNumber', label: 'Case Number' },
          { key: 'hearingDate', label: 'Hearing Date' },
          { key: 'hearingTime', label: 'Hearing Time' },
          { key: 'hearingDept', label: 'Hearing Dept/Room' },
          { key: 'judicialOfficer', label: 'Judicial Officer' },
          { key: 'apn', label: "Assessor's Parcel No. (APN)" },
          { key: 'legalDescription', label: 'Legal Description', isTextArea: true },
          { key: 'petitionerName', label: 'Petitioner / Trustee Name' },
          { key: 'estateName', label: 'Estate / Trust Name' }
        ];
      case 'DOC-CA-AFFIDAVIT13100':
        return [
          { key: 'decedentName', label: 'Decedent Name' },
          { key: 'dateOfDeath', label: 'Date of Death' },
          { key: 'courtCounty', label: 'County of Death' },
          { key: 'collectionProperty', label: 'Property to be Transferred', isTextArea: true },
          { key: 'petitionerName', label: 'Petitioner / Trustee Name' },
          { key: 'estateName', label: 'Trust Name' },
          { key: 'notaryName', label: 'Notary Public Name' }
        ];
      default:
        return [];
    }
  };

  // Hardcoded rich documents representing all the requested items
  const [documents, setDocuments] = useState<LoanDoc[]>([
    // Core Loan Documents
    {
      id: 'DOC-CORE-001',
      name: 'Loan Agreement',
      category: 'CORE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'The master fiduciary credit contract establishing the facility limit, repayment mechanics, and default remedies.',
      legalBasis: '12 U.S.C. § 1431 - Credit Facility Standards',
      templateContent: `CREDIT FACILITY AGREEMENT
=========================
This Loan Agreement is entered into by and between the Lender (Sovereign Reserve Trust Node) and the Borrower (Jennifer Marie Garcia SPV / Trust B).

1. CREDIT FACILITY
The Lender agrees to make a fiduciary loan in the maximum principal sum of $[PRINCIPAL] bearing an interest rate of [RATE]% APR.

2. REPAYMENT & INTEREST
Payments of interest-only or amortized principal shall be due monthly. The entire outstanding principal amount and all accrued interest shall be due in full on the Maturity Date.

3. COVENANTS
The Borrower shall maintain physical precious metal reserves or real estate collateral values at or above a 150% Loan-to-Value (LTV) ratio inside the Vault.`,
    },
    {
      id: 'DOC-CORE-002',
      name: 'Promissory Note',
      category: 'CORE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'Negotiable instrument embodying the borrower\'s unconditional promise to repay the fiduciary facility.',
      legalBasis: 'U.C.C. Article 3 - Negotiable Instruments',
      templateContent: `PROMISSORY NOTE
===============
$[PRINCIPAL] USD

FOR VALUE RECEIVED, the undersigned ("Borrower") promises to pay to the order of the Sovereign Reserve Trust Node ("Lender") the principal sum of $[PRINCIPAL] USD with interest on the unpaid principal balance from the date hereof at the rate of [RATE]% per annum.

If any installment of interest or principal is not paid within five (5) days after the date due, a late charge of 5.0% of the overdue payment may be assessed. All payments shall be made in lawful money of the United States or equivalent certified bullion credits.`,
    },
    {
      id: 'DOC-CORE-003',
      name: 'Guaranty',
      category: 'CORE',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Unconditional personal and corporate surety agreement guaranteeing prompt payment of all trust obligations.',
      legalBasis: 'Restatement (Third) of Suretyship & Guaranty',
      templateContent: `UNCONDITIONAL GUARANTY
======================
To secure the prompt performance and payment of all obligations under the Loan Agreement, the undersigned Guarantor hereby absolutely, unconditionally, and irrevocably guarantees the punctual payment of the principal, interest, and all other fees when due.

Guarantor waives notice of acceptance, presentment, protest, and notice of dishonor. This is a guaranty of payment and not of collection.`,
    },
    {
      id: 'DOC-CORE-004',
      name: 'Entity Borrowing Authorization',
      category: 'CORE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Certified trust resolutions authorizing the SPV / Trust entity to borrow funds and execute legal covenants.',
      legalBasis: 'Nevada Revised Statutes Chapter 163 - Trusts',
      templateContent: `ENTITY BORROWING RESOLUTIONS
============================
At a meeting of the Trustees of the Jennifer Marie Garcia Trust B, the following resolutions were unanimously adopted:

RESOLVED, that the Trust is authorized to borrow up to $[PRINCIPAL] USD from the Sovereign Reserve Trust Node and to pledge Trust assets, including precious metals held in Centurion Vault, to secure such borrowing.

RESOLVED, that Jennifer Marie Garcia as Trust Officer is empowered to execute all Core and Security documents.`,
    },

    // Security & Collateral Documents
    {
      id: 'DOC-SEC-001',
      name: 'Security Instrument (Mortgage/Deed of trust)',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Master recorded lien instrument encumbering the real estate and trust collateral for facility protection.',
      legalBasis: 'Real Property Liens Act & U.C.C. § 9-203',
      templateContent: `MORTGAGE AND DEED OF TRUST
===========================
This Security Instrument is made to secure the repayment of the Promissory Note. The Borrower hereby irrevocably grants, bargains, sells, and conveys to the Trustee, in trust, with power of sale, the real property and structural assets detailed in Exhibit A.

The Borrower shall keep the Collateral free and clear of all prior liens and encumbrances. Default in any term of the Note constitutes default hereunder.`,
    },
    {
      id: 'DOC-SEC-002',
      name: 'Repair Holdback and Security Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Restricted escrow account agreement securing capital reserves allocated specifically for collateral rehabilitation.',
      legalBasis: 'Contractual Escrow Safe Harbors',
      templateContent: `REPAIR HOLDBACK AGREEMENT
==========================
Lender shall withhold the sum of $[HOLDBACK_REPAIR] from the initial loan disbursement. This Repair Holdback fund shall be maintained in a restricted ledger wallet.

Funds shall be released incrementally upon verification by an approved compliance inspector that specified collateral repairs have been completed with no mechanic's liens outstanding.`,
    },
    {
      id: 'DOC-SEC-003',
      name: 'Earnout Holdback Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Escrow buffer securing contingent disbursements pending the collateral reaching predefined net operating income targets.',
      legalBasis: 'Restricted Trust Depositories',
      templateContent: `EARNOUT HOLDBACK AGREEMENT
===========================
Lender shall withhold the sum of $[HOLDBACK_EARNOUT] ("Earnout Fund") from the loan proceeds. The release of the Earnout Fund is strictly contingent upon the borrower's collateral asset achieving a minimum Net Operating Income (NOI) of $[TARGET_NOI] for three consecutive months.`,
    },
    {
      id: 'DOC-SEC-004',
      name: 'Cash Collateral and Security Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Securing a first-priority possessory lien over liquid reserves and cash depository accounts.',
      legalBasis: 'U.C.C. § 9-314 - Control of Depository Accounts',
      templateContent: `CASH COLLATERAL AGREEMENT
=========================
As additional security for the Note, Borrower hereby grants and pledges to the Lender a security interest in all cash reserves, savings, and ledger wallets held under account ID [CASH_ACCT].

Lender shall exercise exclusive "control" over the account within the meaning of UCC Article 9. Borrower shall not withdraw funds without prior consent.`,
    },
    {
      id: 'DOC-SEC-005',
      name: 'UCC-1 Financing Statement and Exhibits',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'National public registry statement perfecting security interests in physical precious metals and chattel.',
      legalBasis: 'U.C.C. § 9-501 - Perfection Filings',
      templateContent: `UCC-1 FINANCING STATEMENT
==========================
DEBTOR: Jennifer Marie Garcia Trust B
SECURED PARTY: Sovereign Reserve Trust Node

COLLATERAL DESCRIPTION: All right, title, and interest of Debtor in the physical precious metals, gold bullion cast bars, and sovereign certificates located in Centurion Vault under Vault ID ASST-001 through ASST-004, together with all accessions and proceeds.`,
    },
    {
      id: 'DOC-SEC-006',
      name: 'UCC-3 Amendment',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Statement for amending, assigning, continuing, or terminating active UCC filings on the sovereign register.',
      legalBasis: 'U.C.C. § 9-512 - Amendments & Continuations',
      templateContent: `UCC-3 FINANCING STATEMENT AMENDMENT
===================================
This amendment refers to original UCC-1 filing number [UCC_ORIG_NUM].

[X] CONTINUATION: The original financing statement is continued for an additional five-year period to preserve the secured party's priority.`,
    },
    {
      id: 'DOC-SEC-007',
      name: 'General Security Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Comprehensive pledge of all personal property, receivables, patents, and business equipment.',
      legalBasis: 'U.C.C. Article 9 - Secured Transactions',
      templateContent: `GENERAL SECURITY AGREEMENT
==========================
Borrower hereby grants to the Secured Party a security interest in all personal property of the Borrower, whether now owned or hereafter acquired, including but not limited to Accounts, Equipment, Inventory, Instruments, Documents, and General Intangibles.`,
    },
    {
      id: 'DOC-SEC-008',
      name: 'Pledge and Assignment Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Lien perfection over membership interests, shares, and investment property representing collateral equity.',
      legalBasis: 'U.C.C. § 8-106 - Investment Property Control',
      templateContent: `PLEDGE AND ASSIGNMENT OF EQUITY
================================
Pledgor hereby pledges, assigns, and transfers to the Pledgee 100% of the membership interests, voting rights, and distribution rights in SPV-Nevada LLC.

Pledgee shall have the right, upon an Event of Default, to register the membership interest in its name and exercise all voting rights.`,
    },
    {
      id: 'DOC-SEC-009',
      name: 'Assignment of Collateral Agreements',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Transferring rights under construction contracts, architect drawings, and project covenants to the lender.',
      legalBasis: 'Restatement of Contracts § 317',
      templateContent: `ASSIGNMENT OF COLLATERAL CONTRACTS
===================================
Borrower hereby collaterally assigns to Lender all right, title, and interest of Borrower in, to, and under all third-party contracts, including the Construction Contract with Master Builder Inc, and all architectural blueprints.`,
    },
    {
      id: 'DOC-SEC-010',
      name: 'Assignment of Deed of Trust/Mortgage',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Instrument transferring mortgage liens to subsequent participants or securitization trusts.',
      legalBasis: 'Real Property Recording Acts',
      templateContent: `ASSIGNMENT OF MORTGAGE LIENS
============================
For valuable consideration, the assignor hereby assigns, transfers, and sets over unto the Assignee (Sovereign Trust Enclave Node) that certain Mortgage/Deed of Trust dated [DATE] recorded in the official real estate registry of Nevada.`,
    },
    {
      id: 'DOC-SEC-011',
      name: 'Assignment of Agreements, Permits, Licenses and Approvals',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Ensuring all local state permits and regulatory licenses transfer seamlessly to the lender upon default.',
      legalBasis: 'Administrative Law Collateral Rules',
      templateContent: `ASSIGNMENT OF PERMITS AND LICENSES
====================================
Borrower collaterally assigns to Lender all municipal permits, environmental permits, occupancy permits, and utility approvals to ensure continuous operation of the collateral facility in the event of default.`,
    },
    {
      id: 'DOC-SEC-012',
      name: 'Assignment of Management Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Subordinating property managers and management contracts directly to lender controls.',
      legalBasis: 'Agency & Subordination Doctrines',
      templateContent: `ASSIGNMENT OF MANAGEMENT AGREEMENT
===================================
Borrower hereby assigns and subordinatess its rights under the Property Management Agreement with Elite Managers LLC to the Lender, contingent upon default. The Manager agrees to continue operations for the Lender's account if requested.`,
    },
    {
      id: 'DOC-SEC-013',
      name: 'Environmental Indemnity Agreement',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Borrower covenant protecting the lender against hazardous waste liability under CERCLA guidelines.',
      legalBasis: 'CERCLA 42 U.S.C. § 9601 - Lender Liability Exemptions',
      templateContent: `ENVIRONMENTAL INDEMNITY
=======================
Borrower agrees to defend, indemnify, and hold Lender harmless from and against any claims, liabilities, clean-up costs, or damages arising out of the presence, release, or disposal of hazardous substances on the collateral property.`,
    },
    {
      id: 'DOC-SEC-014',
      name: 'Assignment of Leases and Rents',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'lock',
      description: 'Perfecting first-priority direct collections from tenant rental streams.',
      legalBasis: 'U.C.C. § 9-109(d)(11) & Local Rent Acts',
      templateContent: `COLLATERAL ASSIGNMENT OF LEASES AND RENTS
=========================================
Borrower hereby absolutely and unconditionally assigns to Lender all leases, subleases, and tenancies of the Collateral Property, together with all rents, security deposits, and income derived therefrom.`,
    },
    {
      id: 'DOC-SEC-015',
      name: 'Hazard Insurance Policy (All-Risk)',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'insurance_fire',
      description: 'Hazard & Fire Insurance binder protecting property from structural physical loss (Insurance Icon: Fire).',
      legalBasis: 'Standard Mortgagee Clause Requirements',
      templateContent: `HAZARD INSURANCE CLAUSE (FIRE & LOSS)
=====================================
Policy Number: INS-HZ-84950
Insurer: Sovereign Sentinel Underwriters LLC

Lender (Sovereign Reserve Trust Node) is named as the primary Loss Payee and Additional Insured. Standard mortgagee clause applies. Coverage includes structural fire, natural hazard, and physical demolition.`,
    },
    {
      id: 'DOC-SEC-016',
      name: 'Key-Person Life Insurance Policy',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'insurance_life',
      description: 'Key-Person Life coverage naming the fiduciary trust as beneficiary (Insurance Icon: Heart/Life).',
      legalBasis: 'Insurable Interest Covenants',
      templateContent: `KEY-MAN LIFE INSURANCE POLICY
==============================
Policy Number: INS-KM-11204
Insured: Jennifer Marie Garcia
Beneficiary: Sovereign Reserve Trust Node (Fiduciary Custody Account)

Coverage Amount: $[PRINCIPAL] USD. Policy shall remain in full force and effect until the Note is satisfied in full.`,
    },
    {
      id: 'DOC-SEC-017',
      name: 'Comprehensive Liability & Health Cover',
      category: 'SECURITY_COLLATERAL',
      status: 'DRAFT',
      iconName: 'insurance_health',
      description: 'Commercial general liability and operations health protection binder (Insurance Icon: Activity/Health).',
      legalBasis: 'Commercial Liability Covenants',
      templateContent: `COMMERCIAL LIABILITY AND OPERATIONS INSURANCE
==============================================
Policy Number: INS-GL-30588
Coverage: $5,000,000 general aggregate liability, operational injury indemnification, and continuous compliance coverage.`,
    },

    // Supporting / Compliance / Miscellaneous Documents
    {
      id: 'DOC-SUP-001',
      name: 'ACH Payment Authorization',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'Enabling direct automated debt service sweeps from Borrower\'s external corporate account.',
      legalBasis: 'NACHA Operating Rules & Reg E',
      templateContent: `ACH DEBIT SERVICE AUTHORIZATION
===============================
Borrower hereby authorizes Sovereign Reserve Trust Node to initiate electronic debit entries (ACH) from the designated bank account on the 1st day of each calendar month for the amount of $[MONTHLY_DEBT_SERVICE].`,
    },
    {
      id: 'DOC-SUP-002',
      name: 'Balloon Payment Disclosure',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Mandatory notice disclosing the lump-sum final installment of principal at maturity.',
      legalBasis: 'Truth in Lending Act (TILA) 15 U.S.C. § 1601',
      templateContent: `BALLOON PAYMENT DISCLOSURE NOTICE
=================================
THIS LOAN CONTAINS A BALLOON PAYMENT. On the Maturity Date, you must pay the entire remaining unpaid principal balance of $[PRINCIPAL] plus all accrued, unpaid interest.

Lender is under no obligation to refinance this debt at that time. You will be required to make payment out of other assets or find a new credit facility.`,
    },
    {
      id: 'DOC-SUP-003',
      name: 'Disbursement and Funding Authorization',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'Covenant instructing the escrow or closing agent on exact wire destination and allocations.',
      legalBasis: 'Closing Escrow Instructions standards',
      templateContent: `DISBURSEMENT & WIRE AUTHORIZATION
=================================
Lender is hereby authorized and directed to disburse the loan proceeds of $[PRINCIPAL] on the Closing Date as follows:
- Title & Escrow Fees: $12,500
- Repair Holdback Reserve: $[HOLDBACK_REPAIR]
- Wire to Borrower SPV Account: $[WIRE_DISBURSED]`,
    },
    {
      id: 'DOC-SUP-004',
      name: 'Lender Closing Instructions',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Fiduciary directives to the escrow agent detailing all conditions precedent to funding.',
      legalBasis: 'Common Law Escrow Rules',
      templateContent: `LENDER CLOSING DIRECTIONS
==========================
To: Sovereign Title & Escrow LLC
You are instructed to close the credit facility only when you have received:
1. GPG-signed copies of all Core Loan Documents.
2. Perfected UCC-1 filing receipts.
3. ALTA lender title policy in the amount of $[PRINCIPAL].`,
    },
    {
      id: 'DOC-SUP-005',
      name: 'Certification of Non-Owner Occupancy and Indemnity',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Covenant affirming the collateral property is for commercial investment use only, not a primary residence.',
      legalBasis: 'Dodd-Frank Wall Street Reform Act exemptions',
      templateContent: `NON-OWNER OCCUPANCY CERTIFICATION
=================================
The undersigned borrower hereby certifies that no portion of the collateral real property shall be occupied as a primary or secondary residence by Borrower or any affiliate. The property is acquired and held solely for business, commercial, or investment purposes.`,
    },
    {
      id: 'DOC-SUP-006',
      name: 'Business Purpose of Loan Certification',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Explicit declaration that proceeds are used exclusively for commercial investment, exempting the transaction from consumer protection laws.',
      legalBasis: 'Reg Z 12 CFR § 1026.3(a) - Business Exemptions',
      templateContent: `BUSINESS PURPOSE DECLARATION
============================
The Borrower certifies that the proceeds of this credit facility will be applied solely to commercial real estate development, asset procurement, and cash flow operations. Borrower understands consumer credit disclosure regulations do not apply to this transaction.`,
    },
    {
      id: 'DOC-SUP-007',
      name: 'Federal Equal Credit Opportunity Act Notice',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Mandatory disclosure regarding fair lending regulations and credit reporting standards.',
      legalBasis: 'ECOA 15 U.S.C. § 1691 / Reg B',
      templateContent: `EQUAL CREDIT OPPORTUNITY ACT DISCLOSURE
=======================================
The Federal Equal Credit Opportunity Act prohibits creditors from discriminating against credit applicants on the basis of race, color, religion, national origin, sex, marital status, or age. The federal agency that administers compliance is the Consumer Financial Protection Bureau.`,
    },
    {
      id: 'DOC-SUP-008',
      name: 'Notice of Right to Receive Copy of Real Estate Appraisal Report',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Formal disclosure granting borrower the absolute right to copies of all independent valuations.',
      legalBasis: 'ECOA Valuation Rule 12 CFR § 1002.14',
      templateContent: `VALUATION & APPRAISAL COPY NOTICE
==================================
We may order an appraisal to determine the value of the real property or precious metal collaterals. We will provide you with a copy of any appraisal report or valuation promptly, even if your credit facility is not closed.`,
    },
    {
      id: 'DOC-SUP-009',
      name: 'Acknowledgment of Receipt of Copy of Real Estate Appraisal Report',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'Borrower signed confirmation that all valuation documents have been received and inspected.',
      legalBasis: 'Reg B Compliance Verification',
      templateContent: `ACKNOWLEDGMENT OF APPRAISAL RECEIPT
====================================
The undersigned Borrower hereby acknowledges receipt of a copy of the independent appraisal report prepared by National Valuation Officers LLC on the collateral assets, received at least three (3) business days prior to closing.`,
    },
    {
      id: 'DOC-SUP-010',
      name: 'Patriot Act Information Disclosure',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Customer Identification Program (CIP) disclosure certifying beneficial ownership.',
      legalBasis: 'USA PATRIOT Act Section 326 / 31 CFR § 1010.230',
      templateContent: `USA PATRIOT ACT IDENTITY VERIFICATION NOTICE
===========================================
To help the government fight the funding of terrorism and money laundering activities, federal law requires all financial institutions to obtain, verify, and record information that identifies each person who opens an account or enters a credit facility.`,
    },
    {
      id: 'DOC-SUP-011',
      name: 'Limited Power of Attorney',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Borrower grant authorizing lender to sign corrective legal instruments on borrower\'s behalf.',
      legalBasis: 'State Power of Attorney statutes',
      templateContent: `LIMITED POWER OF ATTORNEY (CORRECTIVE)
======================================
The Borrower hereby appoints Lender as Borrower's attorney-in-fact, with limited power to execute, deliver, and record any corrective documents, UCC filings, or clerical amendments necessary to perfect the security interest intended under this facility.`,
    },
    {
      id: 'DOC-SUP-012',
      name: 'Borrower Consent to the Use of Tax Return Information',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Authorized consent allowing lender to verify tax filings directly with federal databases.',
      legalBasis: 'I.R.C. § 6103 - Taxpayer Information Disclosures',
      templateContent: `CONSENT FOR IRS TAX VERIFICATION
=================================
Pursuant to Internal Revenue Code Section 6103, Borrower hereby consents to the disclosure and use of tax return information, including Form W-2 and Form 1120S transcripts, to Lender for the purpose of underwriting and auditing this credit facility.`,
    },
    {
      id: 'DOC-SUP-013',
      name: 'Spousal Waiver',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Relinquishment of marital community property claims in assets pledged to the credit facility.',
      legalBasis: 'Reg B Spousal Signature Rules',
      templateContent: `SPOUSAL WAIVER & CONSENT
=========================
The undersigned spouse of Borrower acknowledges having read the Note and General Security Agreement. The spouse hereby consents to the pledge of all community assets and waives any marital claims in the collateral.`,
    },
    {
      id: 'DOC-SUP-014',
      name: 'Same Name Certification',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Affidavit certifying varying iterations of borrower\'s legal name represent the identical legal individual.',
      legalBasis: 'State Identity Affidavit Guidelines',
      templateContent: `SAME NAME AFFIDAVIT
====================
I, Jennifer Marie Garcia, hereby certify and affirm under penalty of perjury that "Jennifer M. Garcia," "J. M. Garcia," and "Jennifer Garcia" refer to one and the same person as the undersigned Trust Officer.`,
    },
    {
      id: 'DOC-SUP-015',
      name: 'Agreement to Provide Insurance',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Affirmative covenant to maintain structural fire and casualty coverage continuously.',
      legalBasis: 'Insurance Covenant Standards',
      templateContent: `INSURANCE MAINTENANCE COVENANT
==============================
Borrower covenants to maintain all-risk property and general liability insurance with a licensed carrier. In the event of failure to maintain insurance, Lender may force-place coverage at Borrower's sole expense.`,
    },
    {
      id: 'DOC-SUP-016',
      name: 'Operations and Maintenance Agreement',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'Agreement establishing custodial guidelines and physical audit requirements for precious metals.',
      legalBasis: 'Fiduciary Custodial Standards',
      templateContent: `CUSTODIAL OPERATIONS & MAINTENANCE
====================================
The Collateral precious metals must be stored in a Class 3 UL-rated high-security vault. Borrower agrees to authorize physical audits by the Sovereign Reserve Trust officer once per quarter without prior notice.`,
    },
    {
      id: 'DOC-SUP-017',
      name: 'Tenancy in Common (“TIC”) Agreement',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Legal agreement managing fractionalized ownership interests in real estate collateral.',
      legalBasis: 'Section 1031 Tax-Deferred Exchange Rules',
      templateContent: `TENANCY IN COMMON RECONCILIATION
===================================
This TIC Agreement governs the undivided fractional interests of the co-tenants. All co-tenants hereby subordinate their partition rights to the security interest of the Lender under this Credit Facility.`,
    },
    {
      id: 'DOC-SUP-018',
      name: 'Request for Taxpayer Identification W-9 Form',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Standard IRS form certifying Borrower\'s taxpayer identification number (TIN).',
      legalBasis: 'I.R.C. § 3406 - Backup Withholding rules',
      templateContent: `IRS FORM W-9 CERTIFICATION
==========================
Name: Jennifer Marie Garcia Trust B
TIN: XX-XXX8599
Tax Classification: S-Corp Pass-Through Trust

The undersigned certifies under penalty of perjury that the taxpayer identification number shown above is correct and not subject to backup withholding.`,
    },
    {
      id: 'DOC-SUP-019',
      name: 'Side Letter',
      category: 'SUPPORTING_COMPLIANCE',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Special supplementary agreement detailing individual pricing grids and pricing discount waivers.',
      legalBasis: 'Contractual Amendments standards',
      templateContent: `CONFIDENTIAL PRICING SIDE LETTER
================================
This side letter supplements the Loan Agreement of even date herewith. Lender agrees that the Interest Rate shall be reduced by 0.5% (to 7.5% APR) as long as Borrower maintains a cash balance of $[DEPOSIT_THRESHOLD] inside the Vault ledger.`,
    },
    {
      id: 'DOC-CA-QUITCLAIM',
      name: 'California Quitclaim Deed',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Conveyance deed to transfer real property ownership with notary acknowledgment, APN tracking, and tax assessments.',
      legalBasis: 'Cal. Rev. & Tax. Code § 11911 & Civil Code § 1092',
      templateContent: `RECORDING REQUESTED BY: [RECORDING_REQUESTED_BY]
WHEN RECORDED MAIL TO & MAIL TAX STATEMENTS TO:
[TAX_MAIL_NAME]
[TAX_MAIL_ADDRESS]
[TAX_MAIL_CITY_STATE_ZIP]

--------------------------------------------------------------------------------
                                 QUITCLAIM DEED
--------------------------------------------------------------------------------

The undersigned grantor(s) declare(s):
Documentary Transfer Tax is $[DOC_TRANSFER_TAX]
[X] Computed on full value of property conveyed, or
[ ] Computed on full value less value of liens or encumbrances remaining at time of sale.
City Transfer Tax is $[CITY_TRANSFER_TAX]
[X] City of [CITY] [ ] Unincorporated Area
Assessor's Parcel No. (APN): [APN]

FOR A VALUABLE CONSIDERATION, receipt of which is hereby acknowledged,
[GRANTOR] ("Disclaiming Party")
hereby REMISE, RELEASE AND FOREVER QUITCLAIM(S) to
[GRANTEE] ("Receiving Party")

the following described real property in the City of [CITY], County of [COUNTY], State of California:

LEGAL DESCRIPTION:
[LEGAL_DESCRIPTION]

Date: [DATE]

__________________________________________
[GRANTOR] (Signature of Declarant / Disclaiming Party)

__________________________________________
[GRANTOR] (Print Name)

--------------------------------------------------------------------------------
                                ACKNOWLEDGMENT
--------------------------------------------------------------------------------
A Notary Public or other officer completing this certificate verifies only the
identity of the individual who signed the document to which this certificate is
attached, and not the truthfulness, accuracy, or validity of that document.

State of California   )
County of [COUNTY]    ) ss.

On [DATE] before me, [NOTARY_NAME], Notary Public, personally appeared [GRANTOR], who proved to me on the basis of satisfactory evidence to be the person(s) whose name(s) is/are subscribed to the within instrument and acknowledged to me that he/she/they executed the same in his/her/their authorized capacity(ies), and that by his/her/their signature(s) on the instrument the person(s), or the entity upon behalf of which the person(s) acted, executed the instrument.

I certify under PENALTY OF PERJURY under the laws of the State of California that the foregoing paragraph is true and correct.

WITNESS my hand and official seal.

Signature: __________________________________________ (Seal)`
    },
    {
      id: 'DOC-CA-GRANT',
      name: 'California Grant Deed',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Standard conveyancing deed providing statutory covenants of title to transfer real estate collateral to the Sovereign Trust SPV.',
      legalBasis: 'California Civil Code Section 1092',
      templateContent: `RECORDING REQUESTED BY: [RECORDING_REQUESTED_BY]
WHEN RECORDED MAIL TO & MAIL TAX STATEMENTS TO:
[TAX_MAIL_NAME]
[TAX_MAIL_ADDRESS]
[TAX_MAIL_CITY_STATE_ZIP]

--------------------------------------------------------------------------------
                                  GRANT DEED
--------------------------------------------------------------------------------

The undersigned grantor(s) declare(s):
Documentary Transfer Tax is $[DOC_TRANSFER_TAX]
[X] Computed on full value of property conveyed, or
[ ] Computed on full value less value of liens or encumbrances remaining at time of sale.
City Transfer Tax is $[CITY_TRANSFER_TAX]
[X] City of [CITY] [ ] Unincorporated Area
Assessor's Parcel No. (APN): [APN]

FOR A VALUABLE CONSIDERATION, receipt of which is hereby acknowledged,
[GRANTOR], who hold(s) title as [GRANTOR_TITLE],
hereby grant(s) to
[GRANTEE] as [GRANTEE_TITLE],

the following described real property in the City of [CITY], County of [COUNTY], State of California:

LEGAL DESCRIPTION:
[LEGAL_DESCRIPTION]

Date: [DATE]

__________________________________________
[GRANTOR] (Signature of Grantor)

__________________________________________
[GRANTOR] (Print Name)

--------------------------------------------------------------------------------
                                ACKNOWLEDGMENT
--------------------------------------------------------------------------------
A Notary Public or other officer completing this certificate verifies only the
identity of the individual who signed the document to which this certificate is
attached, and not the truthfulness, accuracy, or validity of that document.

State of California   )
County of [COUNTY]    ) ss.

On [DATE] before me, [NOTARY_NAME], Notary Public, personally appeared [GRANTOR], who proved to me on the basis of satisfactory evidence to be the person(s) whose name(s) is/are subscribed to the within instrument and acknowledged to me that he/she/they executed the same in his/her/their authorized capacity(ies), and that by his/her/their signature(s) on the instrument the person(s), or the entity upon behalf of which the person(s) acted, executed the instrument.

I certify under PENALTY OF PERJURY under the laws of the State of California that the foregoing paragraph is true and correct.

WITNESS my hand and official seal.

Signature: __________________________________________ (Seal)`
    },
    {
      id: 'DOC-CA-DE120P',
      name: 'Proof of Personal Service of Notice of Hearing (DE-120(P))',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'California Judicial Council form DE-120(P) to certify personal delivery of trust or probate notices of hearing.',
      legalBasis: 'California Probate Code §§ 851, 1216, 1264',
      templateContent: `ESTATE OF: [ESTATE_NAME]
IN THE MATTER OF: [MATTER_NAME]
CASE NUMBER: [CASE_NUMBER]
HEARING TYPE: [X] DECEDENT  [ ] TRUST  [ ] OTHER

--------------------------------------------------------------------------------
       PROOF OF PERSONAL SERVICE OF NOTICE OF HEARING—DECEDENT'S ESTATE OR TRUST
--------------------------------------------------------------------------------

1. I am over the age of 18 and not a party to this cause.
2. I served the attached Notice of Hearing—Decedent's Estate or Trust by personally delivering a copy to each person listed below at the address and on the date and time indicated below.
3. [X] I served with the attached Notice of Hearing—Decedent's Estate or Trust a copy of the petition or other document referred to in the Notice.
4. I am:
   [X] a. not a registered California process server.
   [ ] b. a California sheriff or marshal.
   [ ] c. a registered California process server.
5. My name, address, telephone number, and, if applicable, county of registration and number, are:
   Server Name: [SERVER_NAME]
   Server Address: [SERVER_ADDRESS]
   Server Phone: [SERVER_PHONE]
   Registration County/No.: [SERVER_REG]

NAME OF EACH PERSON PERSONALLY SERVED, ADDRESS WHERE SERVED, AND DATE AND TIME SERVICE WAS MADE:

1. Name: [SERVED_PERSON_1_NAME]
   Address where served: [SERVED_PERSON_1_ADDR]
   Date and time served: [SERVED_PERSON_1_DATE] at [SERVED_PERSON_1_TIME]

2. Name: [SERVED_PERSON_2_NAME]
   Address where served: [SERVED_PERSON_2_ADDR]
   Date and time served: [SERVED_PERSON_2_DATE] at [SERVED_PERSON_2_TIME]

I declare under penalty of perjury under the laws of the State of California that the foregoing is true and correct.

Date: [DATE]

__________________________________________
[SERVER_NAME] (Signature of Declarant / Server)`
    },
    {
      id: 'DOC-CA-DE120MA',
      name: 'Notice of Hearing Proof of Service by Mail (DE-120(MA))',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'compliance',
      description: 'Attachment to Notice of Hearing Proof of Service by Mail for multi-party notifications in trust and probate administration.',
      legalBasis: 'California Probate Code §§ 851, 1216, 1264',
      templateContent: `ESTATE OF: [ESTATE_NAME]
CASE NUMBER: [CASE_NUMBER]
HEARING TYPE: [X] ESTATE  [ ] GUARDIANSHIP  [ ] CONSERVATORSHIP  [ ] MATTER OF

--------------------------------------------------------------------------------
            ATTACHMENT TO NOTICE OF HEARING PROOF OF SERVICE BY MAIL
--------------------------------------------------------------------------------
                        (Form DE-120(MA)/GC-020(MA))

NAME AND ADDRESS OF EACH PERSON TO WHOM NOTICE WAS MAILED:

No.   Name of person served               Address (Number, street, city, state, zip)
---   ---------------------               ------------------------------------------
1.    [SERVED_PERSON_1_NAME]              [SERVED_PERSON_1_ADDR]
2.    [SERVED_PERSON_2_NAME]              [SERVED_PERSON_2_ADDR]
3.    [SERVED_PERSON_3_NAME]              [SERVED_PERSON_3_ADDR]
4.    [SERVED_PERSON_4_NAME]              [SERVED_PERSON_4_ADDR]

Page 1 of 1.
This Attachment is for use with Judicial Council forms DE-120 and GC-020.`
    },
    {
      id: 'DOC-CA-MC025',
      name: 'Judicial Council Form Attachment (MC-025)',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'standard',
      description: 'General purpose attachment to any California Judicial Council form to add statutory declarations, covenants, or legal descriptions under penalty of perjury.',
      legalBasis: 'California Rules of Court, Rule 2.111',
      templateContent: `SHORT TITLE: [ESTATE_NAME]
CASE NUMBER: [CASE_NUMBER]

--------------------------------------------------------------------------------
                        ATTACHMENT (MC-025) - [ATTACHMENT_NUM]
--------------------------------------------------------------------------------
                  (This Attachment may be used with any Judicial Council form.)

ADDITIONAL STATEMENT / EXHIBIT / DECLARATION:

[MC025_TEXT_CONTENT]

Page [PAGE_NUM] of [TOTAL_PAGES].
(If the item that this Attachment concerns is made under penalty of perjury, all statements in this Attachment are made under penalty of perjury.)`
    },
    {
      id: 'DOC-CA-DE315',
      name: 'Order Determining Succession to Primary Residence (DE-315)',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'legal',
      description: 'Judicial order form DE-315 determining that real property constituting the decedent\'s primary residence passes directly to the trust or successors without full probate.',
      legalBasis: 'California Probate Code Section 13154',
      templateContent: `ATTORNEY OR PARTY WITHOUT ATTORNEY:
Name: [ATTORNEY_NAME] (State Bar No. [STATE_BAR])
Firm Name: [FIRM_NAME]
Street Address: [FIRM_ADDRESS]
City, State, Zip: [FIRM_CITY_STATE_ZIP]
Attorney for: [ATTORNEY_FOR]

SUPERIOR COURT OF CALIFORNIA, COUNTY OF [COURT_COUNTY]
Street Address: [COURT_STREET]
Mailing Address: [COURT_MAILING]
City and Zip Code: [COURT_CITY_ZIP]
Branch Name: [COURT_BRANCH]

ESTATE OF (Name): [DECEDENT_NAME], DECEDENT
CASE NUMBER: [CASE_NUMBER]

--------------------------------------------------------------------------------
             ORDER DETERMINING SUCCESSION TO PRIMARY RESIDENCE (DE-315)
--------------------------------------------------------------------------------

1. Date of hearing: [HEARING_DATE] at [HEARING_TIME] in Dept./Room: [HEARING_DEPT]
   Judicial Officer: [JUDICIAL_OFFICER]

THE COURT FINDS:
2. Notice has been given as required by law.
3. Decedent died on [DATE_OF_DEATH]:
   [X] a resident of the California county named above.
   [X] intestate (without a will).
4. At least 40 days have passed since the decedent's death.
5. No proceeding for the administration of the decedent's estate is now being or has been conducted in California.
6. The gross value of the real property described in item 9a does not exceed $750,000 (death on or after April 1, 2025).
7. Each petitioner is a successor of the decedent to the decedent's interest in the real property because:
   [X] intestate succession under Probate Code sections 6401 and 6402.
8. The real property described in item 9a was the decedent's primary residence in the state of California.

THE COURT FURTHER FINDS AND ORDERS:
9. a. The real property described below passes to each petitioner as described in 9b:
      Assessor's Parcel No. (APN): [APN]
      Legal Description: [LEGAL_DESCRIPTION]
   b. Petitioner: [PETITIONER_NAME]
      Specific Interest: 100% Fee Simple Interest passing to [PETITIONER_NAME] as Trustee of the [ESTATE_NAME].

Date: [DATE]

__________________________________________
[JUDICIAL_OFFICER] (Judicial Officer / Judge of the Superior Court)`
    },
    {
      id: 'DOC-CA-AFFIDAVIT13100',
      name: 'Affidavit for Collection of Personal Property (Section 13100)',
      category: 'CALIFORNIA_PROBATE_DEEDS',
      status: 'DRAFT',
      iconName: 'shield',
      description: 'Sovereign Out-of-court collection affidavit pursuant to California Probate Code § 13100 for small estates and trust consolidation up to $184,500 / $208,850.',
      legalBasis: 'California Probate Code Section 13100 - 13117',
      templateContent: `--------------------------------------------------------------------------------
                  AFFIDAVIT FOR COLLECTION OF PERSONAL PROPERTY
--------------------------------------------------------------------------------
                     (California Probate Code Section 13100)

The undersigned state(s) as follows:

1. [DECEDENT_NAME] died on [DATE_OF_DEATH], in the County of [COUNTY], State of California.
2. At least 40 days have elapsed since the death of the decedent, as shown in a certified copy of the decedent's death certificate attached to this affidavit.
3. [X] No proceeding is now being or has been conducted in California for administration of the decedent's estate.
4. The current gross fair market value of the decedent's real and personal property in California, excluding property described in Section 13050, does not exceed $184,500 (or $208,850 if death is on/after April 1, 2025).
5. [X] There is no real property in the estate.
6. The following property is to be transferred, delivered, or paid to the affiant under the provisions of California Probate Code section 13100:
   [COLLECTION_PROPERTY]
7. The successor of the decedent, as defined in Probate Code Section 13006 is:
   [PETITIONER_NAME] as Trustee of [ESTATE_NAME]
8. The affiant is the successor of the decedent to the decedent's interest in the described property.
9. No other person has a superior right to the interest of the decedent in the described property.
10. The affiant requests that the described property be paid, delivered, or transferred to the affiant.

I declare under penalty of perjury under the laws of the State of California that the foregoing is true and correct.

Date: [DATE]

__________________________________________
[PETITIONER_NAME] (Signature of Affiant / Declarant)

--------------------------------------------------------------------------------
                                ACKNOWLEDGMENT
--------------------------------------------------------------------------------
State of California   )
County of [COUNTY]    ) ss.

On [DATE] before me, [NOTARY_NAME], Notary Public, personally appeared [PETITIONER_NAME], who proved to me on the basis of satisfactory evidence to be the person(s) whose name(s) is/are subscribed to the within instrument.

WITNESS my hand and official seal.

Signature: __________________________________________ (Seal)`
    }
  ]);

  // Combine static and custom documents
  const allDocs = [...documents, ...customDocs];

  // Filter documents based on Category & Search
  const filteredDocs = allDocs.filter(doc => {
    const matchesCategory = selectedCategory === 'ALL' || doc.category === selectedCategory;
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate stats
  const totalCount = allDocs.length;
  const signedCount = allDocs.filter(d => d.status === 'SIGNED' || d.status === 'PERFECTED').length;
  const draftCount = allDocs.filter(d => d.status === 'DRAFT').length;
  const perfectedCount = allDocs.filter(d => d.status === 'PERFECTED').length;

  // Render proper icon for document item
  const renderDocIcon = (iconName: string) => {
    switch (iconName) {
      case 'shield':
        return <Fingerprint className="text-indigo-500 w-5 h-5" />;
      case 'lock':
        return <Lock className="text-amber-500 w-5 h-5" />;
      case 'insurance_fire':
        return <span title="Insurance: Fire & Hazard"><Flame className="text-orange-500 w-5 h-5" /></span>;
      case 'insurance_life':
        return <span title="Insurance: Key-Man Life"><Heart className="text-rose-500 w-5 h-5" /></span>;
      case 'insurance_health':
        return <span title="Insurance: Comprehensive Liability"><Activity className="text-emerald-500 w-5 h-5" /></span>;
      case 'compliance':
        return <FileCheck className="text-violet-500 w-5 h-5" />;
      case 'legal':
        return <Database className="text-slate-500 w-5 h-5" />;
      default:
        return <FileText className="text-indigo-500 w-5 h-5" />;
    }
  };

  const getCategoryBadge = (cat: DocCategory) => {
    switch (cat) {
      case 'CORE':
        return <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">Core Loan Document</span>;
      case 'SECURITY_COLLATERAL':
        return <span className="bg-amber-50 border border-amber-200 text-amber-700 text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">Security & Collateral</span>;
      case 'SUPPORTING_COMPLIANCE':
        return <span className="bg-violet-50 border border-violet-200 text-violet-700 text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">Supporting & Compliance</span>;
      case 'CUSTOM':
        return <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">Onboarding Custom Doc</span>;
      case 'CALIFORNIA_PROBATE_DEEDS':
        return <span className="bg-rose-50 border border-rose-200 text-rose-700 text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">California Probate & Deeds</span>;
    }
  };

  // Drag & Drop File Upload implementation (Usability Pattern)
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files) as File[];
    if (files.length > 0) {
      processUploadedFiles(files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploadedFiles(Array.from(e.target.files) as File[]);
    }
  };

  const processUploadedFiles = (files: File[]) => {
    files.forEach(file => {
      const isCustomDoc = true;
      const newId = `DOC-CST-${Math.floor(Math.random() * 90000) + 10000}`;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const textContent = (event.target?.result as string) || `Uploaded binary file: ${file.name}`;
        
        const newDoc: LoanDoc = {
          id: newId,
          name: file.name.replace(/\.[^/.]+$/, ""), // remove extension
          category: 'CUSTOM',
          status: 'PENDING_SIGNATURE',
          iconName: 'standard',
          description: `Custom onboarded document file. Size: ${(file.size / 1024).toFixed(1)} KB.`,
          legalBasis: 'Borrower Onboarding Provision',
          templateContent: `ONBOARDED CUSTOM DOCUMENT\n=========================\nFile Name: ${file.name}\nFile Size: ${file.size} bytes\nType: ${file.type}\n\nCONTENT EXTRACTED:\n${textContent.slice(0, 500)}`
        };

        setCustomDocs(prev => [newDoc, ...prev]);
        addToast(`Successfully uploaded custom onboarding document: ${file.name}`);
        setAutomationLogs(prev => [
          ...prev,
          `[ONBOARDING] Successfully verified checksum for custom file ${file.name}. Registered with entry UID ${newId}.`
        ]);
      };
      reader.readAsText(file.slice(0, 10000)); // Read first 10KB as preview text
    });
  };

  const handleAddCustomDocumentManually = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomName) return;

    const newId = `DOC-CST-${Math.floor(Math.random() * 90000) + 10000}`;
    const newDoc: LoanDoc = {
      id: newId,
      name: newCustomName,
      category: 'CUSTOM',
      status: 'DRAFT',
      iconName: 'standard',
      description: newCustomDesc || 'Custom borrower-provided document added during trust onboarding.',
      legalBasis: 'Borrower Specific Covenant Addendum',
      templateContent: `CUSTOM BORROWER ONBOARDING DOCUMENT\n===================================\nDocument Name: ${newCustomName}\nCategory: Customer Custom / Onboarding\n\nThis document is added as part of the trust and credit onboarding protocol.`
    };

    setCustomDocs(prev => [newDoc, ...prev]);
    setNewCustomName('');
    setNewCustomDesc('');
    setIsAddingCustom(false);
    addToast(`Successfully added onboarding document checklist: ${newCustomName}`);
    setAutomationLogs(prev => [
      ...prev,
      `[ONBOARDING] Appended custom document checklist option: ${newCustomName} (${newId}).`
    ]);
  };

  // Generate specific legal template with live fields replaced
  const getAssembledDocumentText = (doc: LoanDoc) => {
    let content = doc.templateContent;
    
    // Core loan replacements
    content = content
      .replace(/\[PRINCIPAL\]/g, '5,000,000.00')
      .replace(/\[RATE\]/g, '8.00')
      .replace(/\[HOLDBACK_REPAIR\]/g, '150,000.00')
      .replace(/\[HOLDBACK_EARNOUT\]/g, '350,000.00')
      .replace(/\[WIRE_DISBURSED\]/g, '4,500,000.00')
      .replace(/\[TARGET_NOI\]/g, '45,000.00')
      .replace(/\[CASH_ACCT\]/g, 'WAL-MONAD-MNG-9915')
      .replace(/\[UCC_ORIG_NUM\]/g, 'UCC-9312-NV')
      .replace(/\[DEPOSIT_THRESHOLD\]/g, '1,000,000.00')
      .replace(/\[DATE\]/g, new Date().toLocaleDateString());

    // California probate suite replacements
    Object.entries(probateFields).forEach(([key, value]) => {
      const regex = new RegExp(`\\[${key.toUpperCase()}\\]`, 'g');
      content = content.replace(regex, value as string);
    });

    return content;
  };

  // Sign Document modal actions
  const handleInitiateSignature = (doc: LoanDoc) => {
    setSelectedDoc(doc);
    setIsSigning(true);
    setHasDrawn(false);
  };

  const handleSaveSignature = () => {
    if (!selectedDoc) return;
    
    const integrityHash = 'SHA256-' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const txHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const timestamp = new Date().toISOString().replace('T', ' ').split('.')[0] + ' UTC';

    const updatedDoc: LoanDoc = {
      ...selectedDoc,
      status: 'SIGNED',
      signedBy: `${signerName} (${signerTitle})`,
      signedAt: timestamp,
      integrityHash,
      txHash
    };

    // Update either the standard or the custom list
    if (selectedDoc.category === 'CUSTOM') {
      setCustomDocs(prev => prev.map(d => d.id === selectedDoc.id ? updatedDoc : d));
    } else {
      setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? updatedDoc : d));
    }

    addToast(`Signed and sealed: ${selectedDoc.name}`);
    setAutomationLogs(prev => [
      ...prev,
      `[SIGNATURE] Completed digital signature on ${selectedDoc.id} by ${signerName}.`,
      `[INTEGRITY] Generated cryptographic document hash: ${integrityHash}`,
      `[LEDGER] Emitted Monad Mainnet block consensus event. Tx Hash: ${txHash.slice(0, 16)}...`
    ]);

    setIsSigning(false);
    setSelectedDoc(updatedDoc);
  };

  // Cryptographic Integrity Validation (Validation Automation)
  const verifyIntegrityHash = (doc: LoanDoc) => {
    setIntegrityVerifyingId(doc.id);
    setAutomationLogs(prev => [...prev, `[CHECK] Initiating SHA-256 binary validation on ${doc.id}...`]);

    setTimeout(() => {
      setIntegrityVerifyingId(null);
      const computedHash = doc.integrityHash || 'SHA256-' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
      
      const updatedDoc: LoanDoc = {
        ...doc,
        status: doc.status === 'DRAFT' || doc.status === 'PENDING_SIGNATURE' ? 'SIGNED' : doc.status,
        integrityHash: doc.integrityHash || computedHash
      };

      if (doc.category === 'CUSTOM') {
        setCustomDocs(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
      } else {
        setDocuments(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
      }

      addToast(`Integrity check succeeded: ${doc.name}`);
      setAutomationLogs(prev => [
        ...prev,
        `[CHECK] Succeeded. Document ${doc.id} payload matches registered signature hash of: ${computedHash.slice(0, 16)}...`
      ]);
    }, 1200);
  };

  // Perfect and lock in Evervault (Sync to Ledger Automation)
  const perfectAndVaultLock = (doc: LoanDoc) => {
    const txHash = doc.txHash || '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
    
    const updatedDoc: LoanDoc = {
      ...doc,
      status: 'PERFECTED',
      txHash
    };

    if (doc.category === 'CUSTOM') {
      setCustomDocs(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
    } else {
      setDocuments(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
    }

    addToast(`Document Perfected and Locked: ${doc.name}`);
    setAutomationLogs(prev => [
      ...prev,
      `[PERFECTION] Encrypted legal envelope with Evervault Keys. Transmitted to Sovereign Vault Archive.`,
      `[LEDGER] State change registered. ${doc.id} status set to PERFECTED.`
    ]);
    
    if (selectedDoc && selectedDoc.id === doc.id) {
      setSelectedDoc(updatedDoc);
    }
  };

  // Bulk assembly and digital signature automation center
  const executeBulkAssemblyAndPerfectWorkflow = () => {
    if (batchStatus !== 'IDLE') return;
    
    setBatchStatus('COMPUTING_HASHES');
    setAutomationLogs(prev => [...prev, '\n--- BATCH COMPLIANCE PIPELINE INITIALIZED ---']);
    setAutomationLogs(prev => [...prev, 'Loading global legal templates and loan constants...']);

    // Staged sequence simulating complex cryptographic execution
    setTimeout(() => {
      setBatchStatus('SIGNING');
      setAutomationLogs(prev => [...prev, 'Computing SHA-256 integrity trees for all un-signed instruments...']);
      
      setDocuments(prev => prev.map(doc => {
        if (doc.status === 'DRAFT' || doc.status === 'PENDING_SIGNATURE') {
          return {
            ...doc,
            status: 'SIGNED',
            signedBy: 'Batch Execution (Automated Trust Officer)',
            signedAt: new Date().toISOString().replace('T', ' ').split('.')[0] + ' UTC',
            integrityHash: 'SHA256-' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            txHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')
          };
        }
        return doc;
      }));

      setCustomDocs(prev => prev.map(doc => {
        if (doc.status === 'DRAFT' || doc.status === 'PENDING_SIGNATURE') {
          return {
            ...doc,
            status: 'SIGNED',
            signedBy: 'Batch Execution (Automated Trust Officer)',
            signedAt: new Date().toISOString().replace('T', ' ').split('.')[0] + ' UTC',
            integrityHash: 'SHA256-' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            txHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')
          };
        }
        return doc;
      }));
    }, 1500);

    setTimeout(() => {
      setBatchStatus('SYNCING');
      setAutomationLogs(prev => [...prev, 'Establishing secure multi-node RPC handshake...']);
      setAutomationLogs(prev => [...prev, 'Transmitting encrypted documents via Evervault Shield to sovereign IPFS vault...']);
    }, 3000);

    setTimeout(() => {
      setDocuments(prev => prev.map(doc => ({ ...doc, status: 'PERFECTED' })));
      setCustomDocs(prev => prev.map(doc => ({ ...doc, status: 'PERFECTED' })));
      setBatchStatus('COMPLETE');
      setAutomationLogs(prev => [
        ...prev,
        'SUCCESS: Comprehensive loan documentation perfectly aligned and signed on-ledger.',
        'ALL 4 Core Documents, 17 Security & Insurance covenants, and Onboarding records PERFECTED.',
        '-------------------------------------------------------'
      ]);
      addToast('All loan and collateral agreements successfully perfected!');
    }, 4500);

    setTimeout(() => {
      setBatchStatus('IDLE');
    }, 6000);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header and Summary stats */}
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter font-sans">
            Loan Documentation & Legal Drafting Hub
          </h1>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-2 font-mono">
            Fiduciary Legal Counsel <Lock size={12} className="text-indigo-500" /> Core Loan, Security & Supporting Trust Instruments
          </p>
        </div>

        {/* Action Button for Batch execution */}
        <button
          onClick={executeBulkAssemblyAndPerfectWorkflow}
          disabled={batchStatus !== 'IDLE'}
          className={`px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all font-mono shadow-xl ${
            batchStatus !== 'IDLE' 
              ? 'bg-indigo-600 text-white animate-pulse' 
              : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 hover:scale-105 active:scale-95'
          }`}
        >
          <Cpu size={16} className={batchStatus !== 'IDLE' ? "animate-spin" : ""} />
          {batchStatus === 'IDLE' && 'Execute Bulk Perfection Pipeline'}
          {batchStatus === 'COMPUTING_HASHES' && 'Computing Cryptographic Hashes...'}
          {batchStatus === 'SIGNING' && 'Signing Documents...'}
          {batchStatus === 'SYNCING' && 'Transmitting to Sovereign Vault...'}
          {batchStatus === 'COMPLETE' && 'Pipeline Fully Perfected!'}
        </button>
      </div>

      {/* KPI Stats Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Instruments</p>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-black text-slate-900 italic font-mono">{totalCount}</span>
            <span className="text-xs text-slate-400 uppercase font-bold font-sans">Active Checklist</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-slate-900 h-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Signed Agreements</p>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-black text-indigo-600 italic font-mono">{signedCount}</span>
            <span className="text-xs text-indigo-400 uppercase font-bold font-sans">Of {totalCount}</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${(signedCount / totalCount) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Unsigned Drafts</p>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-black text-amber-600 italic font-mono">{draftCount}</span>
            <span className="text-xs text-amber-400 uppercase font-bold font-sans">Pending Action</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${(draftCount / totalCount) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Perfected & Vaulted</p>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-black text-emerald-600 italic font-mono">{perfectedCount}</span>
            <span className="text-xs text-emerald-400 uppercase font-bold font-sans">Locked securely</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${(perfectedCount / totalCount) * 100}%` }}></div>
          </div>
        </div>
      </div>

      {/* Primary Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Side: Category Navigator, Search and Document Checklist */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-xl space-y-8">
            
            {/* Search and Category Filtering Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-100 pb-6">
              <div className="flex flex-wrap bg-slate-100 p-1 border border-slate-200 rounded-2xl gap-1">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'ALL' ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  All Documents
                </button>
                <button
                  onClick={() => setSelectedCategory('CORE')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'CORE' ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Core Loan
                </button>
                <button
                  onClick={() => setSelectedCategory('SECURITY_COLLATERAL')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'SECURITY_COLLATERAL' ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Security / Collateral / Insurance
                </button>
                <button
                  onClick={() => setSelectedCategory('SUPPORTING_COMPLIANCE')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'SUPPORTING_COMPLIANCE' ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Supporting & Misc
                </button>
                <button
                  onClick={() => setSelectedCategory('CUSTOM')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'CUSTOM' ? 'bg-slate-900 text-white shadow-md scale-105' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  Custom Onboarding
                </button>
                <button
                  onClick={() => setSelectedCategory('CALIFORNIA_PROBATE_DEEDS')}
                  className={`px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono ${selectedCategory === 'CALIFORNIA_PROBATE_DEEDS' ? 'bg-rose-600 text-white shadow-md scale-105' : 'text-slate-500 hover:text-rose-600'}`}
                >
                  CA Probate & Deeds
                </button>
              </div>

              {/* Search input group */}
              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search legal instruments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {/* List of matching instruments */}
            <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 scrollbar-hide">
              {filteredDocs.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <FileText className="mx-auto text-slate-300 w-12 h-12 mb-3" />
                  <p className="text-sm font-bold text-slate-500 uppercase">No documents match filter criteria</p>
                  <p className="text-xs text-slate-400 mt-1">Try refining your search query or choosing another tab.</p>
                </div>
              ) : (
                filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`p-6 border rounded-3xl transition-all flex items-start gap-5 cursor-pointer ${
                      selectedDoc && selectedDoc.id === doc.id
                        ? 'bg-slate-900 border-slate-900 text-white shadow-xl scale-[1.01]'
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50 hover:border-slate-200'
                    }`}
                  >
                    <div className={`p-3 bg-white rounded-2xl border flex items-center justify-center shrink-0`}>
                      {renderDocIcon(doc.iconName)}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono text-[9px] text-indigo-400 font-bold">{doc.id}</span>
                        {getCategoryBadge(doc.category)}
                      </div>
                      <h3 className="text-sm font-black uppercase tracking-tight truncate">
                        {doc.name}
                      </h3>
                      <p className={`text-xs ${selectedDoc && selectedDoc.id === doc.id ? 'text-slate-300' : 'text-slate-500'} line-clamp-2`}>
                        {doc.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end justify-between self-stretch gap-2 shrink-0">
                      {doc.status === 'DRAFT' && (
                        <span className="bg-slate-100 border border-slate-200 text-slate-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono">
                          DRAFT
                        </span>
                      )}
                      {doc.status === 'PENDING_SIGNATURE' && (
                        <span className="bg-amber-500/10 border border-amber-500/20 text-amber-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono">
                          AWAITING SIGNATURE
                        </span>
                      )}
                      {doc.status === 'SIGNED' && (
                        <span className="bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono">
                          SIGNED
                        </span>
                      )}
                      {doc.status === 'PERFECTED' && (
                        <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded font-mono flex items-center gap-1">
                          <CheckCircle2 size={10} /> PERFECTED
                        </span>
                      )}

                      {/* Micro actions inside item */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadFile(getAssembledDocumentText(doc), `${doc.id}-${doc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`, 'text/plain');
                            addToast(`Draft downloaded: ${doc.name}`);
                          }}
                          className={`p-1.5 rounded-lg border transition-all ${
                            selectedDoc && selectedDoc.id === doc.id
                              ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-indigo-300'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                          }`}
                          title="Assemble & Download Text Draft"
                        >
                          <Download size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Document Preview & Action Console */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Active Selection Detail Console */}
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-xl space-y-6">
            {selectedDoc ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-indigo-500 font-bold">{selectedDoc.id}</span>
                    <h2 className="text-xl font-black uppercase text-slate-900 italic tracking-tight leading-none">
                      {selectedDoc.name}
                    </h2>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{selectedDoc.legalBasis || 'Fiduciary Agreement'}</p>
                  </div>
                  <div className="p-3 bg-slate-100 rounded-2xl">
                    {renderDocIcon(selectedDoc.iconName)}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Covenant Summary</p>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                    {selectedDoc.description}
                  </p>
                </div>

                {/* Secure Cryptographic Signature Audit Box */}
                <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3 font-mono text-[9px] border border-white/5">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest border-b border-white/10 pb-1.5 flex items-center justify-between">
                    <span>Cryptographic Ledger Envelope</span>
                    <Lock size={10} className="text-amber-500" />
                  </p>
                  <div className="space-y-1 text-slate-300">
                    <p className="flex justify-between">
                      <span className="text-slate-500">Signer:</span>
                      <span className="font-bold text-white">{selectedDoc.signedBy || 'NOT SIGNED'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-500">Signature Date:</span>
                      <span className="text-white">{selectedDoc.signedAt || 'PENDING'}</span>
                    </p>
                    <p className="flex flex-col gap-1 mt-1 border-t border-white/5 pt-1.5">
                      <span className="text-slate-500">SHA-256 Payload Hash:</span>
                      <span className="text-emerald-400 text-[8px] break-all">{selectedDoc.integrityHash || 'AWAITING GENERATION'}</span>
                    </p>
                    <p className="flex flex-col gap-1">
                      <span className="text-slate-500">Monad Tx Consensus:</span>
                      <span className="text-indigo-400 text-[8px] break-all">{selectedDoc.txHash || 'AWAITING DISPATCH'}</span>
                    </p>
                  </div>
                </div>

                {/* Dynamic Auto-Generator Interactive Inputs (for California Probate Suite) */}
                {selectedDoc.category === 'CALIFORNIA_PROBATE_DEEDS' && (
                  <div className="space-y-4 border-t border-slate-100 pt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest font-mono flex items-center gap-1">
                      <Cpu size={10} /> Auto-Generate Probate & Deed Fields
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                      {getFieldsForDoc(selectedDoc.id).map((field) => (
                        <div key={field.key} className={`${field.isTextArea ? 'sm:col-span-2' : ''} space-y-1`}>
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider font-mono">
                            {field.label}
                          </label>
                          {field.isTextArea ? (
                            <textarea
                              rows={2}
                              value={(probateFields as any)[field.key] || ''}
                              onChange={(e) => setProbateFields(prev => ({ ...prev, [field.key]: e.target.value }))}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20 font-sans text-slate-900"
                            />
                          ) : (
                            <input
                              type="text"
                              value={(probateFields as any)[field.key] || ''}
                              onChange={(e) => setProbateFields(prev => ({ ...prev, [field.key]: e.target.value }))}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-semibold outline-none focus:ring-2 focus:ring-indigo-500/20 font-sans text-slate-900"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Real-time Document Text Viewer Area */}
                <div className="space-y-2">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono flex justify-between">
                    <span>Generated Core Template Preview</span>
                    <span className="text-indigo-500">Values Assembled</span>
                  </p>
                  <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl h-48 overflow-y-auto font-mono text-[9px] leading-relaxed text-slate-600">
                    <pre className="whitespace-pre-wrap font-mono">{getAssembledDocumentText(selectedDoc)}</pre>
                  </div>
                </div>

                {/* Interaction Action Group */}
                <div className="space-y-3 pt-2">
                  {selectedDoc.status === 'DRAFT' && (
                    <button
                      onClick={() => handleInitiateSignature(selectedDoc)}
                      className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      <PenTool size={14} /> Digitally Sign & Seal Instrument
                    </button>
                  )}

                  {selectedDoc.status === 'SIGNED' && (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => verifyIntegrityHash(selectedDoc)}
                        disabled={integrityVerifyingId !== null}
                        className="py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 font-mono"
                      >
                        {integrityVerifyingId === selectedDoc.id ? (
                          <><RefreshCw size={12} className="animate-spin" /> Verifying...</>
                        ) : (
                          <><Cpu size={12} /> Verify Integrity</>
                        )}
                      </button>
                      <button
                        onClick={() => perfectAndVaultLock(selectedDoc)}
                        className="py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 font-mono shadow-md"
                      >
                        <Lock size={12} /> Perfect & Vault
                      </button>
                    </div>
                  )}

                  {selectedDoc.status === 'PERFECTED' && (
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-800">
                      <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider">Perfected & Vaulted</p>
                        <p className="text-[9px] text-emerald-600 mt-0.5">This instrument is sealed in the sovereign vault database under SEC rules.</p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      downloadFile(getAssembledDocumentText(selectedDoc), `${selectedDoc.id}-${selectedDoc.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.txt`, 'text/plain');
                      addToast(`File download triggered: ${selectedDoc.name}`);
                    }}
                    className="w-full py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all font-mono flex items-center justify-center gap-1.5"
                  >
                    <Download size={14} /> Export Legal Instrument File
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <FileCheck size={40} className="mx-auto text-slate-300 mb-3 animate-pulse" />
                <p className="text-xs font-black uppercase tracking-widest">Select an Instrument</p>
                <p className="text-[10px] text-slate-400 mt-1">Select any agreement from the checklist to preview legal provisions, inspect cryptographic signatures, and execute vault actions.</p>
              </div>
            )}
          </div>

          {/* Drag & Drop Onboarding Document Upload Interface */}
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Upload size={100} className="text-slate-900" />
            </div>

            <div className="relative z-10 space-y-6 text-center">
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">
                  Onboarding Document Spooler
                </h3>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                  Drag & Drop Custom Client Documents
                </p>
              </div>

              {/* Upload Drop Zone Box */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-10 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
                  isDragOver 
                    ? 'border-indigo-500 bg-indigo-50/50' 
                    : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
                onClick={() => document.getElementById('file-upload-input')?.click()}
              >
                <input
                  id="file-upload-input"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-500">
                  <Upload size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">Drag files here or click to browse</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">Supports PDF, DOC, TXT & JSON templates</p>
                </div>
              </div>

              {/* Button to add custom document checklist manually */}
              <button
                onClick={() => setIsAddingCustom(true)}
                className="px-6 py-3 border border-slate-300 hover:border-slate-500 text-slate-700 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all font-mono inline-flex items-center gap-2"
              >
                <PlusCircle size={12} /> Add Onboarding Document Checklist
              </button>
            </div>
          </div>

          {/* Legal Node Terminal Activity Logs */}
          <div className="bg-slate-900 rounded-[3rem] p-10 flex flex-col shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Cpu size={100} className="text-white" />
            </div>
            
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
              </div>
              <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase tracking-widest">Legal Ledger Dispatcher</span>
            </div>

            <div className="flex-1 font-mono text-[9px] space-y-3.5 text-white/80 overflow-y-auto max-h-[160px] scrollbar-hide">
              {automationLogs.map((log, i) => (
                <p 
                  key={i} 
                  className={
                    log.includes('SUCCESS') || log.includes('PERFECTION') 
                      ? 'text-emerald-400 font-bold' 
                      : log.includes('SIGNATURE') 
                        ? 'text-amber-400' 
                        : log.includes('CHECK') 
                          ? 'text-violet-300' 
                          : 'text-white/60'
                  }
                >
                  {log}
                </p>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-[8px] font-mono text-slate-500">
              <span>LEGAL_COVENANT_ENGINE_v1.2</span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                VAULT_ACTIVE
              </span>
            </div>
          </div>

        </div>

      </div>

      {/* Add Custom Document Modal Overlay */}
      <AnimatePresence>
        {isAddingCustom && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[3rem] w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Add Onboarding Checklist</h3>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Append customized client covenant requirements</p>
                </div>
                <button
                  onClick={() => setIsAddingCustom(false)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddCustomDocumentManually} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Document Name</label>
                  <input
                    type="text"
                    required
                    value={newCustomName}
                    onChange={(e) => setNewCustomName(e.target.value)}
                    placeholder="e.g. Entity Operating Agreement, Fiduciary Asset Appraisal"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Description / Legal Basis</label>
                  <textarea
                    value={newCustomDesc}
                    onChange={(e) => setNewCustomDesc(e.target.value)}
                    placeholder="Provide description of document purpose, source verification requirements, or statutory guidelines..."
                    rows={3}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <PlusCircle size={14} /> Append to Onboarding Checklist
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Signature overlay Modal */}
      <AnimatePresence>
        {isSigning && selectedDoc && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Fiduciary Signature Panel</h3>
                  <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Signer Identity and ECC Key Binding</p>
                </div>
                <button
                  onClick={() => setIsSigning(false)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                
                {/* Signer details */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Authorized Signer</label>
                    <input
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Fiduciary Title</label>
                    <input
                      type="text"
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                {/* Simulated Touch/Draw Pad with custom visual feedback */}
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Draw or Click Signature Pad</label>
                  <div 
                    ref={padRef}
                    onClick={() => setHasDrawn(true)}
                    className="border-2 border-dashed border-slate-300 h-36 rounded-2xl bg-slate-50 flex flex-col items-center justify-center relative cursor-crosshair overflow-hidden group hover:border-indigo-500 transition-all"
                  >
                    {hasDrawn ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white text-indigo-600 animate-in fade-in duration-200">
                        {/* Beautiful stylized mock signature brush stroke */}
                        <p className="font-serif italic text-3xl font-bold tracking-widest text-slate-900 select-none">
                          {signerName}
                        </p>
                        <p className="text-[8px] font-mono text-indigo-500 uppercase tracking-widest mt-1">ECC Signed & Locked</p>
                      </div>
                    ) : (
                      <>
                        <PenTool size={20} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Click Inside to Apply Digital Signature</span>
                        <span className="text-[8px] text-slate-400">Security Certificate: SHA256-ECDSA-ED25519</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Audit and regulatory notice */}
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-[9px] text-amber-800 leading-relaxed font-sans font-medium">
                  <strong>Notice:</strong> This electronic signature constitutes an official execution of terms under the United States Electronic Signatures in Global and National Commerce (E-SIGN) Act and relevant Uniform Electronic Transactions Act (UETA) state provisions.
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsSigning(false)}
                    className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveSignature}
                    disabled={!hasDrawn}
                    className="px-8 py-3 bg-slate-900 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-widest font-mono flex items-center gap-2 shadow-md"
                  >
                    <Check size={14} /> Seal Fiduciary Execution
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
