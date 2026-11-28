import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore';

export interface MtlsHandshakeResult {
  id?: string;
  timestamp: any;
  nodeId: string;
  nodeName: string;
  status: 'SUCCESS' | 'FAILURE';
  latency: number;
  attempts: number;
  errorMessage?: string;
}

class MtlsService {
  private COLLECTION_NAME = 'mtls_connection_history';

  public async performHandshake(nodeId: string, nodeName: string, retries: number = 3): Promise<MtlsHandshakeResult> {
    let currentAttempt = 0;
    
    const attemptHandshake = async (): Promise<{ success: boolean; latency: number; error?: string }> => {
      currentAttempt++;
      // Simulate a real handshake with potential failure
      return new Promise((resolve) => {
        const isSuccess = Math.random() > 0.3; // 70% success rate for simulation
        const latency = Math.floor(Math.random() * 200) + 50;
        
        setTimeout(() => {
          if (isSuccess) {
            resolve({ success: true, latency });
          } else {
            resolve({ success: false, latency, error: 'Handshake timeout or certificate mismatch' });
          }
        }, 1000);
      });
    };

    let result: { success: boolean; latency: number; error?: string } = { success: false, latency: 0 };

    for (let i = 0; i <= retries; i++) {
      result = await attemptHandshake();
      if (result.success) break;
      
      if (i < retries) {
        const backoff = Math.pow(2, i) * 1000;
        console.log(`[mTLS] Attempt ${i + 1} failed. Retrying in ${backoff}ms...`);
        await new Promise(resolve => setTimeout(resolve, backoff));
      }
    }

    const handshakeResult: MtlsHandshakeResult = {
      nodeId,
      nodeName,
      timestamp: serverTimestamp(),
      status: result.success ? 'SUCCESS' : 'FAILURE',
      latency: result.latency,
      attempts: currentAttempt,
      errorMessage: result.error
    };

    try {
      await addDoc(collection(db, this.COLLECTION_NAME), handshakeResult);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, this.COLLECTION_NAME);
    }

    return handshakeResult;
  }

  public subscribeToHistory(callback: (history: MtlsHandshakeResult[]) => void) {
    const q = query(
      collection(db, this.COLLECTION_NAME),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      const history = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MtlsHandshakeResult[];
      callback(history);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, this.COLLECTION_NAME);
    });
  }
}

export const mtlsService = new MtlsService();
