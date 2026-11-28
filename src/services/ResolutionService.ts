import { db } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot
} from 'firebase/firestore';
import { CorporateResolution } from '../types';

const COLLECTION_NAME = 'corporate_resolutions';

export const resolutionService = {
  async createResolution(data: Omit<CorporateResolution, 'id' | 'ratifiedAt' | 'status'>) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...data,
      ratifiedAt: new Date().toISOString(),
      status: 'RATIFIED'
    });
    return docRef.id;
  },

  subscribeResolutions(callback: (resolutions: CorporateResolution[]) => void) {
    const q = query(collection(db, COLLECTION_NAME), orderBy('ratifiedAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const resolutions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CorporateResolution[];
      callback(resolutions);
    });
  }
};
