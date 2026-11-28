import { safeStringify } from '../utils/safeJson';

export async function logToAuditStore(record: any) {
  console.log("[AUDIT LOG]:", safeStringify(record));
  // In a real application, this would call Firebase or another persistent store
}
