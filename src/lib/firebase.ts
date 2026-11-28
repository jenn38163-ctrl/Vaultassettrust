import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer,
  initializeFirestore,
  terminate,
  clearIndexedDbPersistence,
  disableNetwork
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

const databaseId = (firebaseConfig as any).firestoreDatabaseId || (firebaseConfig as any).databaseId;
const isProd = (import.meta as any).env?.PROD;

if (!isProd) {
  console.log("[FIREBASE] Initializing Firestore with Database ID:", databaseId || '(default)');
}

function initDb() {
  try {
    if (databaseId) {
      try {
        return getFirestore(app, databaseId);
      } catch (e) {
        console.warn("[FIREBASE] getFirestore with databaseId failed, trying initializeFirestore:", e);
        return initializeFirestore(app, {}, databaseId);
      }
    }
    return getFirestore(app);
  } catch (e) {
    console.warn("[FIREBASE] Fallback initializing Firestore:", e);
    try {
      return initializeFirestore(app, {});
    } catch (err2) {
      console.error("[FIREBASE] Final getFirestore fallback:", err2);
      return getFirestore(app);
    }
  }
}

export const db = initDb();


export const auth = getAuth();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(timeoutMs?: number) {
  let finalTimeout = timeoutMs;
  if (finalTimeout === undefined) {
    const envVal = (import.meta as any).env?.VITE_FIRESTORE_TIMEOUT_MS;
    finalTimeout = envVal ? Number(envVal) : 1500;
  }
  try {
    // Try to get a non-existent doc from server to verify connectivity
    const checkPromise = getDocFromServer(doc(db, 'test', 'connection'));
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error(`Timeout waiting for Firestore backend (${finalTimeout}ms)`)), finalTimeout)
    );
    await Promise.race([checkPromise, timeoutPromise]);
    console.log("[FIREBASE] Connection verified successfully.");
  } catch (error: any) {
    // 404/not-found is actually a SUCCESS for connectivity
    if (error && error.code === 'not-found') {
      console.log("[FIREBASE] Connection verified (document not found, but server reached).");
      return;
    }
    
    console.warn(`[FIREBASE] Connection test failed or timed out (${finalTimeout}ms limit reached). Enabling offline-first mode by disabling network connection:`, error.message || error);
    try {
      await disableNetwork(db);
      console.log("[FIREBASE] Firestore network disabled successfully. Operating smoothly in local-first offline mode.");
    } catch (disableErr) {
      console.error("[FIREBASE] Failed to disable network:", disableErr);
    }
  }
}
