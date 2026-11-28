
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, Timestamp, orderBy } from 'firebase/firestore';

export interface ApprovalRequest {
  id?: string;
  type: string;
  entityId: string;
  action: string;
  amount?: number;
  requiredSignatures: number;
  currentSignatures: string[]; // User IDs or Emails
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export const WorkflowEngineService = {
  async createRequest(request: Omit<ApprovalRequest, 'id' | 'createdAt' | 'updatedAt' | 'currentSignatures' | 'status'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'approval_requests'), {
      ...request,
      currentSignatures: [],
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async listPending(): Promise<ApprovalRequest[]> {
    const q = query(collection(db, 'approval_requests'), where('status', '==', 'PENDING'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ApprovalRequest));
  },

  async approveRequest(id: string, userId: string): Promise<void> {
    const docRef = doc(db, 'approval_requests', id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as ApprovalRequest;
      if (!data.currentSignatures.includes(userId)) {
        const newSigs = [...data.currentSignatures, userId];
        const newStatus = newSigs.length >= data.requiredSignatures ? 'APPROVED' : 'PENDING';
        await updateDoc(docRef, {
          currentSignatures: newSigs,
          status: newStatus,
          updatedAt: new Date().toISOString()
        });
      }
    }
  }
};
