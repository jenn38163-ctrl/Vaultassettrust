
import { db } from '../lib/firebase';
import { collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc, Timestamp, orderBy } from 'firebase/firestore';

export type AssetClass = 'BANK_ACCOUNT' | 'REAL_ESTATE' | 'VEHICLE' | 'PRECIOUS_METALS' | 'SECURITIES' | 'CRYPTOCURRENCY' | 'STABLECOIN' | 'PRIVATE_BUSINESS' | 'INTELLECTUAL_PROPERTY';

export interface ValuationRecord {
  timestamp: string;
  value: number;
  source: string;
}

export interface AssetRecord {
  id?: string;
  name: string;
  class: AssetClass;
  description: string;
  custodian: string;
  location: string;
  currentValue: number;
  valuationHistory: ValuationRecord[];
  ownershipHistory: { timestamp: string; owner: string; event: string }[];
  status: 'VERIFIED' | 'PENDING' | 'DISPUTED';
  documents: { name: string; url: string; timestamp: string }[];
  createdAt: string;
  updatedAt: string;
}

export const AssetService = {
  async registerAsset(asset: Omit<AssetRecord, 'id' | 'createdAt' | 'updatedAt' | 'valuationHistory' | 'ownershipHistory'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'assets'), {
      ...asset,
      valuationHistory: [{ timestamp: new Date().toISOString(), value: asset.currentValue, source: 'Initial Registration' }],
      ownershipHistory: [{ timestamp: new Date().toISOString(), owner: 'Initial Registry', event: 'Asset Onboarded' }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async listAssets(): Promise<AssetRecord[]> {
    const q = query(collection(db, 'assets'), orderBy('name'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AssetRecord));
  },

  async updateValuation(id: string, value: number, source: string): Promise<void> {
    const docRef = doc(db, 'assets', id);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as AssetRecord;
      const history = data.valuationHistory || [];
      history.push({ timestamp: new Date().toISOString(), value, source });
      await updateDoc(docRef, {
        currentValue: value,
        valuationHistory: history,
        updatedAt: new Date().toISOString()
      });
    }
  }
};
