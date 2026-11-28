
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, Timestamp, orderBy } from 'firebase/firestore';

export interface Trustee {
  id: string;
  name: string;
  role: 'Primary Trustee' | 'Co-Trustee' | 'Successor Trustee' | 'Trust Protector';
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  email: string;
  votingPower: number;
}

export interface Beneficiary {
  id: string;
  name: string;
  share: number; // percentage
  kycStatus: 'VERIFIED' | 'PENDING' | 'EXPIRED';
  totalDistributed: number;
  lastDistribution?: string;
}

export interface TrustEntity {
  id?: string;
  name: string;
  grantor: string;
  trustees: Trustee[];
  beneficiaries: Beneficiary[];
  status: 'ACTIVE' | 'DORMANT' | 'LIQUIDATED';
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, any>;
}

export const TrustService = {
  async createTrust(trust: Omit<TrustEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'trusts'), {
      ...trust,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async listTrusts(): Promise<TrustEntity[]> {
    const q = query(collection(db, 'trusts'), orderBy('name'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TrustEntity));
  },

  async getTrust(id: string): Promise<TrustEntity | null> {
    const docRef = doc(db, 'trusts', id);
    const snap = await getDoc(docRef);
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as TrustEntity) : null;
  },

  async updateTrust(id: string, updates: Partial<TrustEntity>): Promise<void> {
    const docRef = doc(db, 'trusts', id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  }
};
