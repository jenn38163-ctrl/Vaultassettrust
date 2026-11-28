export interface Mandate {
  id: string;
  vpa: string;
  serviceName: string;
  amount: number;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly';
  status: 'ACTIVE' | 'PAUSED';
  nextDebit: string;
  lastDebited: string;
  category: string;
  assetId?: string;
}

export interface UPITransaction {
  id: string;
  settlementId: string;
  mandateId?: string;
  serviceName: string;
  amount: number;
  vpa: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  source: 'SYSTEM_HOOK' | 'MANUAL_RUN' | 'AUTOPAY_ENGINE';
  type: 'DEBIT' | 'CREDIT';
  assetId?: string;
}

class UPIService {
  private listeners: (() => void)[] = [];
  private vpa: string = 'jenn38163@paytm';
  private balance: number = 2500;
  private phoneNumber: string = '1-775-560-7088';
  private smsVerified: boolean = false;
  private smsPayload: string = '';
  private mandates: Mandate[] = [];
  private transactions: UPITransaction[] = [];

  constructor() {
    this.syncWithBackend();
    // Poll the backend every 3 seconds for real-time live HTTPS webhook update synchronization
    if (typeof window !== 'undefined') {
      setInterval(() => {
        this.syncWithBackend();
      }, 3000);
    }
  }

  public async syncWithBackend() {
    try {
      const res = await fetch('/api/paytm/wallet');
      if (res.ok) {
        const data = await res.json();
        if (data.wallet) {
          this.vpa = data.wallet.paytmVpa || 'jenn38163@paytm';
          this.balance = data.wallet.paytmBalance !== undefined ? data.wallet.paytmBalance : 2500;
          this.phoneNumber = data.wallet.phoneNumber || '1-775-560-7088';
          this.smsVerified = !!data.wallet.smsVerified;
          this.smsPayload = data.wallet.smsPayload || '';
        }
        if (data.mandates) {
          this.mandates = data.mandates;
        }
        if (data.ledger) {
          this.transactions = data.ledger.map((item: any) => ({
            id: item.id,
            settlementId: item.settlementId || `SET-UPI-${item.id.split('-').pop() || 'A1B2'}`,
            mandateId: item.mandateId,
            serviceName: item.serviceName,
            amount: item.amount,
            vpa: this.vpa,
            timestamp: item.timestamp,
            status: item.status || 'SUCCESS',
            source: item.source || 'AUTOPAY_ENGINE',
            type: item.source === 'RESERVE-FUNDING' || item.id?.includes('FUNDING') ? 'CREDIT' : 'DEBIT'
          }));
        }
        this.notify();
      }
    } catch (err: any) {
      // Log connection or offline warnings gracefully instead of triggering console.error alerts
      console.warn("UPIService: Offline or sync with backend pending:", err.message || err);
    }
  }

  public getVpa(): string {
    return this.vpa;
  }

  public getPhoneNumber(): string {
    return this.phoneNumber;
  }

  public getSmsVerified(): boolean {
    return this.smsVerified;
  }

  public getSmsPayload(): string {
    return this.smsPayload;
  }

  public async verifySmsCode(payload: string): Promise<boolean> {
    try {
      const res = await fetch('/api/paytm/wallet/verify-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload })
      });
      if (res.ok) {
        await this.syncWithBackend();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error verifying SMS on backend:", err);
      return false;
    }
  }

  public async setVpa(vpa: string) {
    this.vpa = vpa;
    try {
      const res = await fetch('/api/paytm/wallet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vpa })
      });
      if (res.ok) {
        await this.syncWithBackend();
      }
    } catch (err) {
      console.error("Error setting VPA on backend:", err);
      this.notify();
    }
  }

  public getBalance(): number {
    return this.balance;
  }

  public async setBalance(balance: number) {
    this.balance = balance;
    try {
      const res = await fetch('/api/paytm/wallet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ balance })
      });
      if (res.ok) {
        await this.syncWithBackend();
      }
    } catch (err) {
      console.error("Error setting balance on backend:", err);
      this.notify();
    }
  }

  public getMandates(): Mandate[] {
    return this.mandates;
  }

  public async addMandate(mandate: Mandate) {
    try {
      const res = await fetch('/api/paytm/mandates/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceName: mandate.serviceName,
          amount: mandate.amount,
          frequency: mandate.frequency,
          category: mandate.category,
          vpa: mandate.vpa
        })
      });
      if (res.ok) {
        await this.syncWithBackend();
      }
    } catch (err) {
      console.error("Error adding mandate to backend:", err);
    }
  }

  public async updateMandateStatus(id: string, status: 'ACTIVE' | 'PAUSED') {
    try {
      const res = await fetch('/api/paytm/mandates/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      if (res.ok) {
        await this.syncWithBackend();
      }
    } catch (err) {
      console.error("Error updating mandate status on backend:", err);
    }
  }

  public async executeMandate(id: string) {
    try {
      const res = await fetch('/api/paytm/mandates/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        await this.syncWithBackend();
        return true;
      }
      return false;
    } catch (err) {
      console.error("Error executing mandate on backend:", err);
      return false;
    }
  }

  public getTransactions(): UPITransaction[] {
    return this.transactions;
  }

  public async addTransaction(tx: any) {
    try {
      const res = await fetch('/api/webhooks/paytm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: tx.amount,
          serviceName: tx.serviceName,
          mandateId: tx.mandateId || 'GATEWAY-INTERCEPT',
          source: tx.source || 'SYSTEM_HOOK'
        })
      });
      if (res.ok) {
        await this.syncWithBackend();
      }
    } catch (err) {
      console.error("Error adding transaction webhook to backend:", err);
    }
  }

  public subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }
}

export const upiService = new UPIService();
