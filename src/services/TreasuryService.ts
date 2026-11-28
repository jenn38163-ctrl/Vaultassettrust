
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, Timestamp, orderBy } from 'firebase/firestore';

export type TreasuryAccountType = 'CASH' | 'BANK' | 'STABLECOIN' | 'DIGITAL_VAULT' | 'INVESTMENT' | 'INTERNAL_TRUST';

export interface TreasuryAccount {
  id?: string;
  name: string;
  type: TreasuryAccountType;
  identifier: string; // e.g. Routing/Wallet address
  network: string; // e.g. JPM, Ethereum, Internal
  balance: number;
  currency: string;
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  lastReconciledAt?: string;
}

export interface TreasuryTransfer {
  id?: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
  memo: string;
  status: 'PENDING' | 'PROCESSING' | 'SETTLED' | 'FAILED';
  workflowId?: string;
  timestamp: string;
}

export const TreasuryService = {
  async listAccounts(): Promise<TreasuryAccount[]> {
    const q = query(collection(db, 'treasury_accounts'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TreasuryAccount));
  },

  async initiateTransfer(transfer: Omit<TreasuryTransfer, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'treasury_transfers'), {
      ...transfer,
      status: 'PENDING',
      timestamp: new Date().toISOString()
    });
    return docRef.id;
  },

  async getTransfers(): Promise<TreasuryTransfer[]> {
    const q = query(collection(db, 'treasury_transfers'), orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TreasuryTransfer));
  }
};
