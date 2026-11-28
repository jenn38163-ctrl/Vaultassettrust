import { 
  collection, addDoc, onSnapshot, query, orderBy, 
  updateDoc, doc, getDocs, getDoc, where, limit, runTransaction 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface Card {
  id: string;
  pan: string;
  lastFour: string;
  expiry: string;
  cvv: string;
  brand: 'Visa' | 'Mastercard';
  type: 'Credit' | 'Debit' | 'Virtual';
  balance: number;
  limit: number;
  status: 'Active' | 'Locked' | 'Closed';
  cardHolder: string;
  created_at: string;
  pin?: string;
  agreementSigned?: boolean;
  agreementSignedAt?: string;
  agreementSignature?: string;
  billingAddress?: string;
  email?: string;
  phone?: string;
  pinned?: boolean;
}

export interface CardTransaction {
  id: string;
  cardId: string;
  type: 'DEBIT' | 'CREDIT' | 'PAYOUT' | 'LOAD' | 'VOUCHER_REDEEM';
  amount: number;
  merchant?: string;
  description: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'FRAUD_REPORTED';
  timestamp: string;
}

export interface Voucher {
  id: string;
  code: string;
  amount: number;
  status: 'ACTIVE' | 'REDEEMED' | 'EXPIRED';
  created_at: string;
}

class CardService {
  private cards: Card[] = [];
  private transactions: CardTransaction[] = [];
  private vouchers: Voucher[] = [];

  constructor() {
    // No seeding of mock data
  }

  public subscribeCards(callback: (cards: Card[]) => void) {
    return onSnapshot(collection(db, 'cards'), (snap) => {
      this.cards = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Card));
      callback(this.cards);
    }, (error) => {
      console.warn('CardService: subscribeCards error', error);
    });
  }

  public subscribeTransactions(callback: (txs: CardTransaction[]) => void) {
    const q = query(collection(db, 'card_transactions'), orderBy('timestamp', 'desc'), limit(50));
    return onSnapshot(q, (snap) => {
      this.transactions = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CardTransaction));
      callback(this.transactions);
    }, (error) => {
      console.warn('CardService: subscribeTransactions error', error);
    });
  }

  public subscribeVouchers(callback: (vouchers: Voucher[]) => void) {
    return onSnapshot(collection(db, 'vouchers'), (snap) => {
      this.vouchers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voucher));
      callback(this.vouchers);
    }, (error) => {
      console.warn('CardService: subscribeVouchers error', error);
    });
  }

  public getCards(): Card[] {
    return this.cards;
  }

  public getTransactions(): CardTransaction[] {
    return this.transactions;
  }

  public getVouchers(): Voucher[] {
    return this.vouchers;
  }

  public async createCard(card: Omit<Card, 'id' | 'created_at'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'cards'), {
        ...card,
        created_at: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'cards');
      throw error;
    }
  }

  public async loadCard(cardId: string, amount: number): Promise<boolean> {
    try {
      await runTransaction(db, async (transaction) => {
        const cardDoc = await transaction.get(doc(db, 'cards', cardId));
        if (!cardDoc.exists()) throw new Error("Card not found");
        
        const newBalance = (cardDoc.data().balance || 0) + amount;
        transaction.update(doc(db, 'cards', cardId), { balance: newBalance });
        
        const txRef = doc(collection(db, 'card_transactions'));
        transaction.set(txRef, {
          cardId,
          type: 'LOAD',
          amount,
          description: 'Manual Load',
          status: 'COMPLETED',
          timestamp: new Date().toISOString()
        });
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'card_transactions');
      return false;
    }
  }

  public async payoutCard(cardId: string, amount: number): Promise<boolean> {
    try {
      await runTransaction(db, async (transaction) => {
        const cardDoc = await transaction.get(doc(db, 'cards', cardId));
        if (!cardDoc.exists()) throw new Error("Card not found");
        const balance = cardDoc.data().balance || 0;
        if (balance < amount) throw new Error("Insufficient funds");
        
        transaction.update(doc(db, 'cards', cardId), { balance: balance - amount });
        
        const txRef = doc(collection(db, 'card_transactions'));
        transaction.set(txRef, {
          cardId,
          type: 'PAYOUT',
          amount,
          description: 'Fund Payout',
          status: 'COMPLETED',
          timestamp: new Date().toISOString()
        });
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'card_transactions');
      return false;
    }
  }

  public async redeemVoucher(code: string, cardId: string): Promise<boolean> {
    try {
      const q = query(collection(db, 'vouchers'), where('code', '==', code), where('status', '==', 'ACTIVE'), limit(1));
      const voucherSnap = await getDocs(q);
      if (voucherSnap.empty) return false;
      
      const voucherDoc = voucherSnap.docs[0];
      const voucherData = voucherDoc.data();

      await runTransaction(db, async (transaction) => {
        const cardDoc = await transaction.get(doc(db, 'cards', cardId));
        if (!cardDoc.exists()) throw new Error("Card not found");
        
        transaction.update(doc(db, 'cards', cardId), { balance: (cardDoc.data().balance || 0) + voucherData.amount });
        transaction.update(voucherDoc.ref, { status: 'REDEEMED' });
        
        const txRef = doc(collection(db, 'card_transactions'));
        transaction.set(txRef, {
          cardId,
          type: 'VOUCHER_REDEEM',
          amount: voucherData.amount,
          description: `Voucher Redeem: ${code}`,
          status: 'COMPLETED',
          timestamp: new Date().toISOString()
        });
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'card_transactions');
      return false;
    }
  }

  public async lockCard(cardId: string): Promise<boolean> {
    try {
      const cardDoc = doc(db, 'cards', cardId);
      const snap = await getDoc(cardDoc);
      if (!snap.exists()) return false;
      const currentStatus = snap.data().status;
      await updateDoc(cardDoc, {
        status: currentStatus === 'Locked' ? 'Active' : 'Locked'
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'cards');
      return false;
    }
  }

  public async togglePinCard(cardId: string, pinned: boolean): Promise<boolean> {
    try {
      const cardDocRef = doc(db, 'cards', cardId);
      await updateDoc(cardDocRef, { pinned });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'cards');
      return false;
    }
  }

  public async updateCardholderInfo(cardId: string, info: { cardHolder: string; email?: string; phone?: string; billingAddress?: string }): Promise<boolean> {
    try {
      const cardDocRef = doc(db, 'cards', cardId);
      await updateDoc(cardDocRef, { ...info });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'cards');
      return false;
    }
  }

  public async updatePin(cardId: string, pin: string): Promise<boolean> {
    try {
      const cardDocRef = doc(db, 'cards', cardId);
      await updateDoc(cardDocRef, { pin });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'cards');
      return false;
    }
  }

  public async signAgreement(cardId: string, signature: string): Promise<boolean> {
    try {
      const cardDocRef = doc(db, 'cards', cardId);
      await updateDoc(cardDocRef, {
        agreementSigned: true,
        agreementSignedAt: new Date().toISOString(),
        agreementSignature: signature
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'cards');
      return false;
    }
  }

  public async reportFraud(txId: string): Promise<boolean> {
    try {
      const txDocRef = doc(db, 'card_transactions', txId);
      const docSnap = await getDoc(txDocRef);
      const currentDesc = docSnap.exists() ? (docSnap.data().description || '') : '';
      await updateDoc(txDocRef, {
        status: 'FRAUD_REPORTED',
        description: currentDesc.includes('[FRAUD]') ? currentDesc : `[FRAUD] ${currentDesc}`
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'card_transactions');
      return false;
    }
  }

  public async triggerTestTransaction(cardId: string, merchant: string, amount: number, type: 'DEBIT' | 'CREDIT'): Promise<boolean> {
    try {
      await runTransaction(db, async (transaction) => {
        const cardDocRef = doc(db, 'cards', cardId);
        const cardDoc = await transaction.get(cardDocRef);
        if (!cardDoc.exists()) throw new Error("Card not found");
        
        const balance = cardDoc.data().balance || 0;
        let newBalance = balance;
        if (type === 'DEBIT') {
          if (balance < amount) throw new Error("Insufficient funds");
          newBalance = balance - amount;
        } else {
          newBalance = balance + amount;
        }
        
        transaction.update(cardDocRef, { balance: newBalance });
        
        const txRef = doc(collection(db, 'card_transactions'));
        transaction.set(txRef, {
          cardId,
          type,
          amount,
          merchant,
          description: `${merchant}`,
          status: 'COMPLETED',
          timestamp: new Date().toISOString()
        });
      });
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'card_transactions');
      return false;
    }
  }
}

export const cardService = new CardService();
