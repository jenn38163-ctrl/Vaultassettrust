import { Router, Request, Response } from 'express';
import { 
  getDb, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc 
} from '../services/FirestoreService';
import { authenticateToken } from '../middleware/auth';
import { logger } from '../services/FirestoreService';

export const governanceRouter = Router();

// Mount the authentication middleware so all actions are tied to a validated identity
governanceRouter.use(authenticateToken);

// --- SEED / IN-MEMORY FALLBACK DATA STORE ---
// This acts as both the seed payload for Firestore AND the local state fallback to ensure high-availability
let localEntities = [
  { id: 'ent-001', legal_name: 'Sentinel Trust LLC', entity_type: 'Trust', jurisdiction: 'Nevada', formation_date: '2024-03-12', status: 'ACTIVE' },
  { id: 'ent-002', legal_name: 'Jennifer-Marie Garcia Remic Inc.', entity_type: 'S-Corp', jurisdiction: 'Delaware', formation_date: '2025-01-15', status: 'ACTIVE' }
];

let localRoles = [
  { id: 'rol-001', entity_id: 'ent-001', user_id: 'usr-jgarcia-816', role_type: 'Owner', authority_scope: { maxApprovalAmount: 10000000, requiresSecondApproval: false }, start_date: '2024-03-12', status: 'ACTIVE' },
  { id: 'rol-002', entity_id: 'ent-001', user_id: 'usr-sarah-trustee', role_type: 'Trustee', authority_scope: { maxApprovalAmount: 1000000, requiresSecondApproval: true }, start_date: '2024-03-12', status: 'ACTIVE' },
  { id: 'rol-003', entity_id: 'ent-002', user_id: 'usr-legal-counsel', role_type: 'Counsel', authority_scope: { maxApprovalAmount: 0, requiresSecondApproval: false }, start_date: '2025-01-15', status: 'ACTIVE' }
];

let localAssets = [
  { id: 'asst-001', entity_id: 'ent-001', asset_type: 'Gold Bullion', asset_name: '1 kg Perth Mint Gold Cast Bar', valuation: 82340.00, custody_reference: 'Reno Depot - Vault B', status: 'ACTIVE' },
  { id: 'asst-002', entity_id: 'ent-001', asset_type: 'Platinum Bullion', asset_name: '50 oz Valcambi Platinum Bar', valuation: 48210.00, custody_reference: 'Reno Depot - Cage A', status: 'ACTIVE' }
];

let localIPAssets = [
  { id: 'ip-001', entity_id: 'ent-002', name: 'Sovereign Trust OS Core', category: 'SOFTWARE', version: '1.2.0', creation_date: '2025-06-10', ownership_status: 'OWNED', valuation: 5000000.00, repository_reference: 'github.com/sovereign-trust/core' }
];

let localDocuments = [
  { id: 'doc-001', entity_id: 'ent-001', document_type: 'Trust Deed', document_hash: 'sha256-8a9d1c9e8310c81d89b3f3a21bcfd9e8', version: '1.0', approval_status: 'APPROVED', expiration_date: '2036-03-12' },
  { id: 'doc-002', entity_id: 'ent-002', document_type: 'Corporate Resolution 2026-01', document_hash: 'sha256-4b8c9d2e1320cf12a4b563720cf12bc', version: '1.0', approval_status: 'APPROVED', expiration_date: '2027-01-15' }
];

let localWorkflows = [
  { id: 'wf-001', entity_id: 'ent-001', workflow_type: 'STABLECOIN_SETTLEMENT', current_stage: 'Compliance Review', status: 'PENDING', approval_chain: [{ step: 1, role: 'Trustee', status: 'APPROVED', actor: 'sarah.trustee' }, { step: 2, role: 'Counsel', status: 'PENDING', actor: 'legal.counsel' }] }
];

// --- SEED DATABASE ON BOOTSTRAP ---
let isSeeded = false;
async function ensureDbSeeded() {
  if (isSeeded) return;
  try {
    const db = getDb();
    if (!db) return;

    // Check entities
    const entSnap = await getDocs(collection(db, 'governance_entities'));
    if (entSnap.empty) {
      logger.info('Seeding governance_entities into Firestore...');
      for (const ent of localEntities) {
        await setDoc(doc(collection(db, 'governance_entities'), ent.id), ent);
      }
    }
    
    // Check roles
    const rolesSnap = await getDocs(collection(db, 'governance_roles'));
    if (rolesSnap.empty) {
      logger.info('Seeding governance_roles into Firestore...');
      for (const role of localRoles) {
        await setDoc(doc(collection(db, 'governance_roles'), role.id), role);
      }
    }

    // Check assets
    const assetsSnap = await getDocs(collection(db, 'governance_assets'));
    if (assetsSnap.empty) {
      logger.info('Seeding governance_assets into Firestore...');
      for (const asset of localAssets) {
        await setDoc(doc(collection(db, 'governance_assets'), asset.id), asset);
      }
    }

    // Check IP
    const ipSnap = await getDocs(collection(db, 'ip_assets'));
    if (ipSnap.empty) {
      logger.info('Seeding ip_assets into Firestore...');
      for (const ip of localIPAssets) {
        await setDoc(doc(collection(db, 'ip_assets'), ip.id), ip);
      }
    }

    // Check documents
    const docSnap = await getDocs(collection(db, 'legal_documents'));
    if (docSnap.empty) {
      logger.info('Seeding legal_documents into Firestore...');
      for (const document of localDocuments) {
        await setDoc(doc(collection(db, 'legal_documents'), document.id), document);
      }
    }

    // Check workflows
    const wfSnap = await getDocs(collection(db, 'governance_workflows'));
    if (wfSnap.empty) {
      logger.info('Seeding governance_workflows into Firestore...');
      for (const wf of localWorkflows) {
        await setDoc(doc(collection(db, 'governance_workflows'), wf.id), wf);
      }
    }

    isSeeded = true;
    logger.info('Sovereign Trust OS Governance & Legal Control Plane initialized and seeded.');
  } catch (err: any) {
    logger.warn(`Dynamic seeding failed (running in offline mode): ${err.message}`);
  }
}

// Log audit events directly to the centralized audit registry
async function logGovernanceAuditEvent(action: string, metadata: any, actor: string) {
  try {
    const db = getDb();
    const entry = {
      id: `GOV-AUD-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      type: 'GOVERNANCE_MUTATION',
      actor,
      message: `${action} initiated by ${actor}`,
      metadata,
      source: 'GovernanceControlPlane',
      status: 'VERIFIED'
    };
    
    logger.info(`[GOVERNANCE-AUDIT] ${entry.message}`, { action, metadata, actor });
    
    if (db) {
      await addDoc(collection(db, 'audit_logs'), entry);
    }
  } catch (err: any) {
    logger.error(`Failed to register governance audit event: ${err.message}`);
  }
}

// Helper to handle safe operations
const safeOperation = async (fn: () => Promise<any>, fallback: any) => {
  await ensureDbSeeded();
  try {
    const db = getDb();
    if (db) {
      return await fn();
    }
  } catch (err: any) {
    logger.warn(`Firestore unavailable, falling back to local storage: ${err.message}`);
  }
  return typeof fallback === 'function' ? fallback() : fallback;
};

// --- API ENDPOINTS ---

// 1. Entities Management
governanceRouter.get('/entities', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'governance_entities'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localEntities);
  res.json(data);
});

governanceRouter.post('/entities', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const newEntity = {
    id: req.body.id || `ent-${Math.random().toString(36).substring(2, 7)}`,
    legal_name: req.body.legalName || req.body.legal_name,
    entity_type: req.body.entityType || req.body.entity_type,
    jurisdiction: req.body.jurisdiction || 'US',
    formation_date: req.body.formationDate || req.body.formation_date || new Date().toISOString().split('T')[0],
    status: req.body.status || 'ACTIVE'
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'governance_entities'), newEntity.id), newEntity);
  }, () => {
    localEntities.push(newEntity);
  });

  await logGovernanceAuditEvent('CREATE_ENTITY', newEntity, actor);
  res.json({ status: 'CREATED', entity: newEntity });
});

// 2. Roles/Authority Management
governanceRouter.get('/roles', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'governance_roles'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localRoles);
  res.json(data);
});

governanceRouter.post('/roles', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const newRole = {
    id: req.body.id || `rol-${Math.random().toString(36).substring(2, 7)}`,
    entity_id: req.body.entityId || req.body.entity_id,
    user_id: req.body.userId || req.body.user_id,
    role_type: req.body.roleType || req.body.role_type,
    authority_scope: req.body.authorityScope || req.body.authority_scope || { maxApprovalAmount: 100000, requiresSecondApproval: true },
    start_date: req.body.startDate || req.body.start_date || new Date().toISOString().split('T')[0],
    status: 'ACTIVE'
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'governance_roles'), newRole.id), newRole);
  }, () => {
    localRoles.push(newRole);
  });

  await logGovernanceAuditEvent('ASSIGN_ROLE', newRole, actor);
  res.json({ status: 'ASSIGNED', role: newRole });
});

// 3. Asset Registry
governanceRouter.get('/assets', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'governance_assets'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localAssets);
  res.json(data);
});

governanceRouter.post('/assets', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const newAsset = {
    id: req.body.id || `asst-${Math.random().toString(36).substring(2, 7)}`,
    entity_id: req.body.entityId || req.body.entity_id,
    asset_type: req.body.assetType || req.body.asset_type,
    asset_name: req.body.assetName || req.body.asset_name,
    valuation: Number(req.body.valuation || 0),
    custody_reference: req.body.custodyReference || req.body.custody_reference || 'TBD',
    status: 'ACTIVE'
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'governance_assets'), newAsset.id), newAsset);
  }, () => {
    localAssets.push(newAsset);
  });

  await logGovernanceAuditEvent('REGISTER_ASSET', newAsset, actor);
  res.json({ status: 'REGISTERED', asset: newAsset });
});

// 4. IP Registry
governanceRouter.get('/ip', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'ip_assets'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localIPAssets);
  res.json(data);
});

governanceRouter.post('/ip', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const newIP = {
    id: req.body.id || `ip-${Math.random().toString(36).substring(2, 7)}`,
    entity_id: req.body.entityId || req.body.entity_id || 'ent-002',
    name: req.body.name,
    category: req.body.category || 'SOFTWARE',
    version: req.body.version || '1.0',
    creation_date: req.body.creationDate || req.body.creation_date || new Date().toISOString().split('T')[0],
    ownership_status: req.body.ownershipStatus || req.body.ownership_status || 'OWNED',
    valuation: Number(req.body.valuation || 0),
    repository_reference: req.body.repositoryReference || req.body.repository_reference || ''
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'ip_assets'), newIP.id), newIP);
  }, () => {
    localIPAssets.push(newIP);
  });

  await logGovernanceAuditEvent('REGISTER_IP_ASSET', newIP, actor);
  res.json({ status: 'REGISTERED', ip: newIP });
});

// 5. Legal Document Vault
governanceRouter.get('/documents', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'legal_documents'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localDocuments);
  res.json(data);
});

governanceRouter.post('/documents', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const newDoc = {
    id: req.body.id || `doc-${Math.random().toString(36).substring(2, 7)}`,
    entity_id: req.body.entityId || req.body.entity_id || 'ent-001',
    document_type: req.body.documentType || req.body.document_type || 'Contract',
    document_hash: req.body.documentHash || req.body.document_hash || 'sha256-' + Math.random().toString(36).substring(2, 18),
    version: req.body.version || '1.0',
    approval_status: req.body.approvalStatus || req.body.approval_status || 'PENDING',
    expiration_date: req.body.expirationDate || req.body.expiration_date || ''
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'legal_documents'), newDoc.id), newDoc);
  }, () => {
    localDocuments.push(newDoc);
  });

  await logGovernanceAuditEvent('REGISTER_LEGAL_DOCUMENT', newDoc, actor);
  res.json({ status: 'REGISTERED', document: newDoc });
});

// 6. Workflows Engine
governanceRouter.get('/workflows', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'governance_workflows'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }, localWorkflows);
  res.json(data);
});

governanceRouter.post('/workflows', async (req: Request, res: Response) => {
  const actor = req.user?.email || req.user?.userId || 'unknown-actor';
  const tenantId = req.user?.tenantId || 'tenant-default-01';
  const initiatorUserId = req.user?.userId || actor;
  const newWf = {
    id: req.body.id || `wf-${Math.random().toString(36).substring(2, 7)}`,
    tenantId,
    initiatorUserId,
    initiatorActor: actor,
    entity_id: req.body.entityId || req.body.entity_id || 'ent-001',
    workflow_type: req.body.workflowType || req.body.workflow_type || 'TRUST_AMENDMENT',
    current_stage: req.body.currentStage || req.body.current_stage || 'Draft',
    status: 'PENDING',
    approval_chain: req.body.approvalChain || req.body.approval_chain || [
      { step: 1, role: 'Trustee', status: 'PENDING', actor: '' }
    ]
  };

  await safeOperation(async () => {
    const db = getDb();
    await setDoc(doc(collection(db, 'governance_workflows'), newWf.id), newWf);
  }, () => {
    localWorkflows.push(newWf);
  });

  await logGovernanceAuditEvent('INITIATE_WORKFLOW', newWf, actor);
  res.json({ status: 'PENDING_APPROVAL', workflow: newWf });
});

governanceRouter.post('/approve', async (req: Request, res: Response) => {
  const actor = req.user?.email || req.user?.userId || 'unknown-actor';
  const currentUserId = req.user?.userId;
  const currentTenantId = req.user?.tenantId;
  const { workflowId, step } = req.body;
  
  let targetWf: any = null;

  await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'governance_workflows'));
    const matches = snap.docs.filter(d => d.id === workflowId);
    if (matches.length > 0) {
      targetWf = { id: matches[0].id, ...matches[0].data() };
    }
  }, () => {
    const match = localWorkflows.find(w => w.id === workflowId);
    if (match) targetWf = match;
  });

  if (!targetWf) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  // Cross-tenant protection
  if (targetWf.tenantId && currentTenantId && targetWf.tenantId !== currentTenantId) {
    return res.status(403).json({ error: 'Access Denied: Cross-tenant workflow approval forbidden.' });
  }

  // Separation of Duties: Initiator cannot approve their own workflow
  if (
    (targetWf.initiatorUserId && currentUserId && targetWf.initiatorUserId === currentUserId) ||
    (targetWf.initiatorActor && actor && targetWf.initiatorActor === actor)
  ) {
    return res.status(403).json({
      error: 'Access Denied: Separation of Duties Violation: Transaction initiator cannot approve their own workflow.'
    });
  }

  // Apply approval
  if (targetWf.approval_chain) {
    targetWf.approval_chain = targetWf.approval_chain.map((c: any) => {
      if (!step || c.step === Number(step)) {
        return { ...c, status: 'APPROVED', actor };
      }
      return c;
    });
    const allApproved = targetWf.approval_chain.every((c: any) => c.status === 'APPROVED');
    if (allApproved) {
      targetWf.status = 'COMPLETED';
      targetWf.current_stage = 'ARCHIVED';
    } else {
      targetWf.current_stage = 'Reviewing';
    }

    await safeOperation(async () => {
      const db = getDb();
      await setDoc(doc(collection(db, 'governance_workflows'), targetWf.id), targetWf);
    }, () => {
      const idx = localWorkflows.findIndex(w => w.id === targetWf.id);
      if (idx !== -1) localWorkflows[idx] = targetWf;
    });
  }

  await logGovernanceAuditEvent('APPROVE_WORKFLOW_STEP', { workflowId, step, actor }, actor);
  res.json({ success: true, workflow: targetWf });
});

// --- COMPATIBILITY PORTS FOR EXISTING UI ---

// GET /compliance/readiness
governanceRouter.get('/compliance/readiness', async (req: Request, res: Response) => {
  res.json({
    frameworks: [
      { id: 'SOC2', name: 'SOC 2 Type II', score: 82, status: 'IN_PROGRESS', lastAudit: '2026-05-12' },
      { id: 'ISO27001', name: 'ISO 27001:2022', score: 78, status: 'GAP_ANALYSIS', lastAudit: '2026-06-01' },
      { id: 'GDPR', name: 'GDPR / Data Privacy', score: 91, status: 'COMPLIANT', lastAudit: '2026-04-20' },
      { id: 'FATF', name: 'FATF Travel Rule', score: 85, status: 'VERIFIED', lastAudit: '2026-07-01' }
    ],
    controls: [
      { id: 'AC-1', title: 'Access Control Policy', status: 'PASS', framework: 'SOC2' },
      { id: 'AC-2', title: 'MFA Enforcement', status: 'PASS', framework: 'SOC2' },
      { id: 'SD-1', title: 'Segregation of Duties', status: 'FAIL', framework: 'ISO27001' },
      { id: 'IR-1', title: 'Incident Response Plan', status: 'PASS', framework: 'SOC2' }
    ]
  });
});

// GET /rbac/permissions
governanceRouter.get('/rbac/permissions', async (req: Request, res: Response) => {
  res.json({
    roles: [
      { name: 'SYSTEM_ADMIN', permissions: ['ALL'], level: 'ROOT' },
      { name: 'TRUST_OFFICER', permissions: ['TRUST_READ', 'TRUST_WRITE', 'DOC_APPROVE'], level: 'OPERATIONAL' },
      { name: 'TREASURY_MANAGER', permissions: ['TX_INITIATE', 'TX_CANCEL', 'LIQUIDITY_READ'], level: 'FINANCIAL' },
      { name: 'COMPLIANCE_OFFICER', permissions: ['AUDIT_READ', 'KYC_APPROVE', 'POLICY_WRITE'], level: 'GOVERNANCE' },
      { name: 'AUDITOR', permissions: ['READ_ONLY_ACCESS'], level: 'EXTERNAL' }
    ]
  });
});

// GET /approvals/pending
governanceRouter.get('/approvals/pending', async (req: Request, res: Response) => {
  res.json({
    pending: [
      { 
        id: 'APP-901', 
        type: 'STABLECOIN_SETTLEMENT', 
        resource: 'TX-8822', 
        initiatedBy: 'sarah.trustee', 
        amount: 500000, 
        timestamp: new Date().toISOString(),
        requiredApprovals: 2,
        currentApprovals: 1
      },
      { 
        id: 'APP-902', 
        type: 'TRUST_AMENDMENT', 
        resource: 'Sterling Family Trust', 
        initiatedBy: 'legal.counsel', 
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        requiredApprovals: 3,
        currentApprovals: 1
      }
    ]
  });
});

// GET /reports/regulatory
governanceRouter.get('/reports/regulatory', async (req: Request, res: Response) => {
  res.json({
    available: [
      { id: 'SAR-2026-Q3', type: 'Suspicious Activity Report', status: 'DRAFT', date: '2026-07-15' },
      { id: 'TAX-1041-Q2', type: 'Fiduciary Income Tax (1041)', status: 'FILED', date: '2026-06-15' },
      { id: 'AUM-INST-01', type: 'Institutional AUM Disclosure', status: 'FINAL', date: '2026-07-10' }
    ]
  });
});

// POST /approvals/submit
governanceRouter.post('/approvals/submit', async (req: Request, res: Response) => {
  const actor = req.user?.email || 'unknown-actor';
  const { approvalId, action, comment } = req.body;
  logger.info('Governance approval action', { approvalId, action, comment });
  
  await logGovernanceAuditEvent('UI_APPROVAL_SUBMIT', { approvalId, action, comment }, actor);
  res.json({ status: 'PROCESSED', action, timestamp: new Date().toISOString() });
});

// GET /audit - Direct exposure of full governance event audit log
governanceRouter.get('/audit', async (req: Request, res: Response) => {
  const data = await safeOperation(async () => {
    const db = getDb();
    const snap = await getDocs(collection(db, 'audit_logs'));
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter((log: any) => log.type === 'GOVERNANCE_MUTATION')
      .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, []);
  res.json(data);
});
