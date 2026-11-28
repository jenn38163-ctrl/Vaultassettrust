import crypto from 'crypto';
import { logToAuditStore } from './auditLogger'; // Assuming this persists to your locked Firestore/Storage
import { SecurityInterest } from '../types';
import { isPerfected } from '../utils/article9Logic';

export interface AuditRecord {
  requestId: string;
  timestamp: string;
  integrityHash: string; // SHA-256 of payload + context
  actorId: string;       // Service Identity
  action: string;
}

/**
 * Validates U.C.C. Article 9 compliance for security interests.
 */
export function validateUccCompliance(interests: SecurityInterest[]): boolean {
  if (!isPerfected(interests)) {
    throw new Error("Compliance Error: Security Interest not perfected under U.C.C. Article 9");
  }
  return true;
}

/**
 * Decorator to ensure UCC Article 12 "Control" standards by 
 * anchoring interactions with an immutable proof-of-input.
 */
export async function secureGeminiCall(
  payload: any, 
  userId: string, 
  action: string,
  model: any, // Pass your @google/genai model instance
  securityInterests?: SecurityInterest[] // Optional Article 9 check
) {
  if (securityInterests) {
    validateUccCompliance(securityInterests);
  }

  const requestId = crypto.randomUUID();
  const timestamp = new Date().toISOString();

  // 1. Generate Integrity Hash (Proof of Input)
  const integrityHash = crypto
    .createHash('sha256')
    .update(JSON.stringify(payload) + requestId + timestamp)
    .digest('hex');

  // 2. Execute Production Node Logic
  const response = await model.generateContent(payload);

  // 3. Immutable Anchoring
  // Log to Cloud Logging for routing to locked Storage Bucket
  console.log(JSON.stringify({
    type: 'COMPLIANCE_ANCHOR',
    requestId,
    timestamp,
    integrityHash,
    userId,
    action
  }));

  // Also persist to audit store
  await logToAuditStore({
    requestId,
    timestamp,
    integrityHash,
    userId,
    action,
    model: 'gemini-1.5-pro'
  });

  return { response, integrityHash };
}
