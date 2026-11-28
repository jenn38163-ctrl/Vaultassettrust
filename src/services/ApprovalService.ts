import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';

export interface ApprovalCheckResult {
  allowed: boolean;
  reason?: string;
}

export const ApprovalService = {
  async checkTransaction(userId: string, actionType: string, amount: number, hasInvoice: boolean): Promise<ApprovalCheckResult> {
    // 1. Check for invoice requirement
    if (amount > 1000 && !hasInvoice) {
      return { allowed: false, reason: 'Transactions over $1000 require an invoice/bill.' };
    }

    // 2. Check for annual limit (this is a simplified check)
    // In a production app, this would query the aggregate spend for the current year.
    // For now, we return allowed if no other constraints.
    return { allowed: true };
  },

  async recordTransaction(userId: string, amount: number, type: string, invoiceAttached: boolean) {
    await addDoc(collection(db, 'financial_transactions'), {
      userId,
      amount,
      type,
      timestamp: Timestamp.now(),
      invoiceAttached
    });
  }
};
