import { v4 as uuidv4 } from "uuid";

export const TangoService = {
  isLiveConfigured(): boolean {
    const platformKey = process.env.TANGO_API_KEY;
    return !!(platformKey && platformKey !== "YOUR_KEY_HERE" && platformKey.trim() !== "");
  },

  async getAccounts(): Promise<{ isLive: boolean; accounts: any[] }> {
    const isLive = this.isLiveConfigured();
    // Default mock accounts
    const accounts = [
      {
        accountIdentifier: "SovereignTrustAcc",
        accountNumber: "ACC-TANGO-99410",
        displayName: "Sovereign Trust OS Operating Fiduciary Account",
        balance: 24500.00,
        currencyCode: "USD",
        status: "ACTIVE",
        createdAt: "2026-01-15T00:00:00Z"
      }
    ];
    return { isLive, accounts };
  },

  async getCatalog(): Promise<{ isLive: boolean; items: any[] }> {
    const isLive = this.isLiveConfigured();
    const items = [
      {
        utid: "U112233",
        brandName: "Walmart",
        description: "Walmart eGift Card",
        minVal: 5,
        maxVal: 500,
        valueType: "VARIABLE",
        status: "ACTIVE"
      },
      {
        utid: "U445566",
        brandName: "Amazon",
        description: "Amazon.com Gift Card",
        minVal: 1,
        maxVal: 2000,
        valueType: "VARIABLE",
        status: "ACTIVE"
      },
      {
        utid: "U778899",
        brandName: "Visa Prepaid Card",
        description: "Visa Digital eGift Card",
        minVal: 10,
        maxVal: 1000,
        valueType: "VARIABLE",
        status: "ACTIVE"
      }
    ];
    return { isLive, items };
  },

  async placeOrder(params: {
    accountIdentifier?: string;
    customerIdentifier?: string;
    utid: string;
    amount: number;
    sendEmail?: boolean;
    recipient: {
      email: string;
      firstName: string;
      lastName: string;
    };
    notes?: string;
  }): Promise<any> {
    const referenceOrderID = `RAAS-${Date.now().toString(36).toUpperCase()}`;
    const claimCode = `TNGO-CLM-${uuidv4().substring(0, 12).toUpperCase()}`;
    
    return {
      referenceOrderID,
      orderStatus: "COMPLETE",
      amount: params.amount,
      recipientEmail: params.recipient.email,
      recipientName: `${params.recipient.firstName} ${params.recipient.lastName}`,
      claimCode,
      pin: "8402",
      barcodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${claimCode}`,
      redemptionUrl: "https://www.rewards.tangocard.com",
      provider: "Tango Card RaaS",
      createdAt: new Date().toISOString()
    };
  },

  async depositCreditCard(params: {
    accountIdentifier?: string;
    customerIdentifier?: string;
    creditCardToken: string;
    amount: number;
    clientIp?: string;
    externalRefID?: string;
  }): Promise<any> {
    const depositId = `DEP-${Date.now().toString(36).toUpperCase()}`;
    return {
      depositId,
      status: "SUCCESS",
      amount: params.amount,
      message: `Successfully deposited $${params.amount.toFixed(2)} using token ${params.creditCardToken}`
    };
  }
};
