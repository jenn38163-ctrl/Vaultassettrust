import { collection, onSnapshot, query, orderBy, limit, getDocs, where, doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Order } from '../types';

class OrderService {
  private collectionOrders = 'orders';

  public async fetchAllTransactions(orderNumber?: string): Promise<Order[]> {
    try {
      let q;
      if (orderNumber) {
        // Simple partial match simulation using where
        q = query(
          collection(db, this.collectionOrders), 
          where('orderId', '>=', orderNumber), 
          where('orderId', '<=', orderNumber + '\uf8ff'), 
          limit(50)
        );
      } else {
        q = query(collection(db, this.collectionOrders), orderBy('timestamp', 'desc'), limit(50));
      }
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...(d.data() as any) } as any as Order));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, this.collectionOrders);
      return [];
    }
  }

  public async createOrder(orderData: Omit<Order, 'orderId' | 'timestamp'>): Promise<Order | null> {
    try {
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const docRef = doc(db, this.collectionOrders, orderId);
      const newOrder = {
        ...orderData,
        orderId,
        timestamp: new Date().toISOString(),
      };
      await setDoc(docRef, newOrder);
      return newOrder as any as Order;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, this.collectionOrders);
      return null;
    }
  }

  public subscribeOrders(callback: (orders: Order[]) => void) {
    const q = query(collection(db, this.collectionOrders), orderBy('timestamp', 'desc'), limit(50));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as any as Order)));
    });
  }
}

export const orderService = new OrderService();
