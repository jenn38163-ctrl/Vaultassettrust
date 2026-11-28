import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';

export interface SecurityEvent {
  actionLabel: string;
  status: 'success' | 'failure';
  timestamp: any;
  metadata?: Record<string, any>;
}

export const logSecurityEvent = async (event: Omit<SecurityEvent, 'timestamp'>) => {
  try {
    const securityLogsCollection = collection(db, 'security_audit_logs');
    const docRef = doc(securityLogsCollection);
    await setDoc(docRef, {
      ...event,
      timestamp: serverTimestamp(),
    });
    console.log('[SECURITY EVENT LOGGED]:', event.actionLabel, event.status);
  } catch (error) {
    console.error('[SECURITY EVENT LOG ERROR]:', error);
  }
};
