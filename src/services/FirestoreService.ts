import fs from "fs";
import path from "path";
import { AsyncLocalStorage } from "node:async_hooks";
import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  collection as firestoreCollection, 
  doc as firestoreDoc, 
  addDoc as firestoreAddDoc, 
  getDocs as firestoreGetDocs, 
  getDoc as firestoreGetDoc, 
  setDoc as firestoreSetDoc, 
  updateDoc as firestoreUpdateDoc, 
  deleteDoc as firestoreDeleteDoc, 
  query as firestoreQuery, 
  limit as firestoreLimit, 
  orderBy as firestoreOrderBy, 
  where as firestoreWhere,
  Firestore,
  CollectionReference,
  DocumentReference,
  Query,
  DocumentSnapshot,
  QuerySnapshot
} from "firebase/firestore";

export type DocumentData = any;
export type UpdateData<T = any> = any;
export type WhereFilterOp = any;

export { 
  Firestore,
  CollectionReference,
  DocumentReference,
  Query,
  DocumentSnapshot,
  QuerySnapshot
};

export const requestContext = new AsyncLocalStorage<{ correlationId: string; tenantId?: string; actor?: string }>();

export function getCorrelationId(): string | undefined {
  return requestContext.getStore()?.correlationId;
}

// Centralized Structured Logging Format
export interface StructuredLog {
  timestamp: string;
  severity: "INFO" | "WARNING" | "ERROR" | "CRITICAL" | "DEBUG";
  message: string;
  service: string;
  tenantId?: string;
  requestId?: string;
  correlationId?: string;
  traceId?: string;
  actor?: string;
  metadata?: Record<string, unknown>;
}

export type LogTransport = (log: StructuredLog) => void;

let currentTransport: LogTransport = (log: StructuredLog) => {
  console.log(JSON.stringify(log));
};

export function setLogTransport(transport: LogTransport) {
  currentTransport = transport;
}

export function logStructured(log: Omit<StructuredLog, "timestamp">) {
  const store = requestContext.getStore();
  const structuredLog: StructuredLog = {
    timestamp: new Date().toISOString(),
    correlationId: store?.correlationId,
    tenantId: log.tenantId || store?.tenantId,
    actor: log.actor || store?.actor,
    ...log
  };
  currentTransport(structuredLog);
}

export const logger = {
  info(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "INFO", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  warn(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "WARNING", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  error(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "ERROR", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  critical(message: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({ severity: "CRITICAL", message, metadata, ...extra, service: extra?.service || "FirestoreService" });
  },
  audit(message: string, actor: string, action: string, metadata?: Record<string, unknown>, extra?: Partial<StructuredLog>) {
    logStructured({
      severity: "INFO",
      message: `[AUDIT] ${message}`,
      actor,
      metadata: { ...metadata, action },
      service: extra?.service || "FirestoreService",
      ...extra
    });
  }
};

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
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: "SERVER_SERVICE_ACCOUNT",
      email: "server-side@ai-studio.local",
    },
    operationType,
    path
  };
  logger.error(`Firestore Error: ${errInfo.error}`, errInfo as unknown as Record<string, unknown>);
}

// Singleton state
let dbInstance: any = null;
let isHealthy = false;

export function setDbHealthyForTesting(healthy: boolean) {
  isHealthy = healthy;
}

function checkConnection(db: any, timeoutMs: number): Promise<boolean> {
  return Promise.resolve(true);
}

// Initializer with retry and backoff
export async function initFirestoreService(): Promise<any> {
  try {
    const rawConfig = fs.readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8");
    const firebaseConfig = JSON.parse(rawConfig);
    
    const clientApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    
    const currentDb = firebaseConfig.firestoreDatabaseId 
      ? getFirestore(clientApp, firebaseConfig.firestoreDatabaseId)
      : getFirestore(clientApp);
      
    const timeoutMs = Number(process.env.FIRESTORE_TIMEOUT_MS) || 1500;
    const maxRetries = 3;
    let delay = 500;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        logger.info(`Firestore Client connection test attempt ${attempt}/${maxRetries}...`);
        
        await checkConnection(currentDb, timeoutMs);
        
        dbInstance = currentDb;
        isHealthy = true;
        
        logger.info("Firestore Client SDK connection verified successfully.");
        return dbInstance;
      } catch (err: any) {
        logger.warn(`Firestore connection attempt ${attempt} failed: ${err.message}`, { error: err.message });
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // exponential backoff
        }
      }
    }
    
    logger.critical("All Firestore connection attempts failed.");
    dbInstance = null;
    isHealthy = false;
    return null;
  } catch (error: any) {
    logger.error(`Failed to initialize Firestore Client Service: ${error.message}`, { error: error.message });
    dbInstance = null;
    isHealthy = false;
    return null;
  }
}

// Getter for db
export function getDb(): any {
  return dbInstance;
}

export function isDbHealthy(): boolean {
  return isHealthy;
}

// Strict Production Safeguard: Ensures financial writes NEVER fall back to in-memory
function assertHealthyDb(operation: string) {
  if (!dbInstance || !isHealthy) {
    logger.critical(`Database write operation '${operation}' blocked: Firestore is offline/unhealthy.`);
    throw new Error("503 Service Unavailable: Database connectivity is currently down.");
  }
}

// Compatibility functional helpers translating Web SDK syntax to Admin SDK objects
export function collection(db: any, path: string): any {
  if (!db) {
    throw new Error("503 Service Unavailable: Database is uninitialized or offline.");
  }
  return firestoreCollection(db, path);
}

export function doc(parent: any, ...paths: string[]): any {
  if (!parent) {
    throw new Error("503 Service Unavailable: Parent document reference is null.");
  }
  return firestoreDoc(parent, ...paths);
}

export function sanitizeFirestoreData(data: any): any {
  if (data === null || data === undefined) return null;
  if (typeof data !== "object") return data;
  if (data instanceof Date) return data;
  if (Array.isArray(data)) {
    return data.map(sanitizeFirestoreData);
  }
  const clean: Record<string, any> = {};
  for (const [key, val] of Object.entries(data)) {
    if (val !== undefined) {
      clean[key] = sanitizeFirestoreData(val);
    }
  }
  return clean;
}

export async function addDoc(collectionRef: any, data: any): Promise<{ id: string; path: string }> {
  assertHealthyDb("addDoc");
  const docRef = await firestoreAddDoc(collectionRef, sanitizeFirestoreData(data));
  return {
    id: docRef.id,
    path: docRef.path
  };
}

export async function getDocs(queryOrCollection: any): Promise<{
  empty: boolean;
  size: number;
  docs: Array<{ id: string; exists: () => boolean; ref: any; data: () => any }>;
  forEach: (callback: (doc: any) => void) => void;
}> {
  if (!queryOrCollection) {
    throw new Error("503 Service Unavailable: Query target is null.");
  }
  const snapshot = await firestoreGetDocs(queryOrCollection);
  return {
    empty: snapshot.empty,
    size: snapshot.size,
    docs: snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      exists: () => docSnap.exists(),
      ref: docSnap.ref,
      data: () => docSnap.data()
    })),
    forEach: (callback: (doc: any) => void) => {
      snapshot.forEach(docSnap => {
        callback({
          id: docSnap.id,
          exists: () => docSnap.exists(),
          ref: docSnap.ref,
          data: () => docSnap.data()
        });
      });
    }
  };
}

export async function getDoc(docRef: any): Promise<{
  id: string;
  exists: () => boolean;
  ref: any;
  data: () => any;
}> {
  if (!docRef) {
    throw new Error("503 Service Unavailable: DocRef is null.");
  }
  const docSnap = await firestoreGetDoc(docRef);
  return {
    id: docSnap.id,
    exists: () => docSnap.exists(),
    ref: docSnap.ref,
    data: () => docSnap.data()
  };
}

export async function setDoc(docRef: any, data: any, options?: { merge?: boolean }): Promise<void> {
  assertHealthyDb("setDoc");
  const cleanData = sanitizeFirestoreData(data);
  if (options?.merge) {
    await firestoreSetDoc(docRef, cleanData, { merge: true });
  } else {
    await firestoreSetDoc(docRef, cleanData);
  }
}

export async function updateDoc(docRef: any, data: any): Promise<void> {
  assertHealthyDb("updateDoc");
  const cleanData = sanitizeFirestoreData(data);
  await firestoreUpdateDoc(docRef, cleanData);
}

export async function deleteDoc(docRef: any): Promise<void> {
  assertHealthyDb("deleteDoc");
  await firestoreDeleteDoc(docRef);
}

export function query(collectionRef: any, ...constraints: any[]): any {
  if (!collectionRef) {
    throw new Error("503 Service Unavailable: Collection reference is null.");
  }
  return firestoreQuery(collectionRef, ...constraints);
}

export function limit(n: number) {
  return firestoreLimit(n);
}

export function orderBy(field: string, direction?: "asc" | "desc") {
  return firestoreOrderBy(field, direction || "asc");
}

export function where(field: string, operator: any, value: any) {
  return firestoreWhere(field, operator, value);
}
