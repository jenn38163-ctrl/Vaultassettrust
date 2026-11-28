import { AuditEnvelope, AuditEventType, PayoutCard, PayoutTransaction } from '../types';

interface SystemState {
  tokenHolders: Array<{ id: string; name: string; role: string }>;
  debtInstruments: Array<{ id: string; name: string; value: number }>;
  payoutCards: PayoutCard[];
  payoutTransactions: PayoutTransaction[];
  auditLogs: AuditEnvelope[];
}

const defaultState: SystemState = {
  tokenHolders: [
    { id: '1', name: 'Lillian', role: 'Fiduciary Beneficiary' },
    { id: '2', name: 'Gabriella', role: 'Fiduciary Beneficiary' },
    { id: '3', name: 'Seian', role: 'Fiduciary Beneficiary' }
  ],
  debtInstruments: [
    { id: 'd1', name: 'Canonical Debt Note Series A', value: 25000000 },
    { id: 'd2', name: 'Canonical Debt Note Series B', value: 15000000 }
  ],
  payoutCards: [
    {
      id: 'card_1',
      holder: 'JENNIFER-MARIE GARCIA REMIC',
      lastFour: '4821',
      status: 'Active',
      balance: 450000,
      pockets: [
        { id: 'p1', name: 'Operating Reserve', balance: 250000 },
        { id: 'p2', name: 'Tax Reserve', balance: 200000 }
      ]
    },
    {
      id: 'card_2',
      holder: 'SOVEREIGN TRUST NODE 02',
      lastFour: '8812',
      status: 'Active',
      balance: 180000,
      pockets: [
        { id: 'p3', name: 'Fiduciary Distribution', balance: 180000 }
      ]
    }
  ],
  payoutTransactions: [
    {
      id: 'tx_101',
      cardId: 'card_1',
      type: 'POCKET_DEPOSIT',
      amount: 250000,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      details: { source: 'Waterfall Sweep', status: 'Completed', channel: 'FedNow' }
    },
    {
      id: 'tx_102',
      cardId: 'card_1',
      type: 'PAYMENT_SETTLED',
      amount: 12500,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      details: { merchant: 'Fiserv Merchant Settlement', authCode: 'AUTH_882' }
    },
    {
      id: 'tx_103',
      cardId: 'card_2',
      type: 'NETWORK_TOKEN_PROVISIONED',
      amount: 0,
      timestamp: new Date(Date.now() - 14400000).toISOString(),
      details: { tokenRef: 'tok_mq_982a17f', status: 'Active' }
    }
  ],
  auditLogs: [
    {
      id: 'log_1',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      type: AuditEventType.SYSTEM_ACCESS,
      eventType: AuditEventType.SYSTEM_ACCESS,
      txHash: '0x168db2fd91a45e77b2190822fa9831c51a0293e8',
      blockNumber: 12560847,
      network: 'MONAD MAINNET',
      gasUsed: '0.012 MONAD',
      origin: '0x352f...1b2f',
      destination: '0xf785...5549',
      amount: 'SYSTEM_SYNC',
      status: 'CONFIRMED',
      metadata: { session: 'SOVEREIGN_SESSION_01' }
    },
    {
      id: 'log_2',
      timestamp: new Date(Date.now() - 5400000).toISOString(),
      type: AuditEventType.TRANSFER,
      eventType: AuditEventType.TRANSFER,
      txHash: '0x3a887b1c402e9a518fbcae4912a76f220a91176e',
      blockNumber: 12560840,
      network: 'MONAD MAINNET',
      gasUsed: '0.015 MONAD',
      origin: '0x992a...81a1',
      destination: '0x352f...1b2f',
      amount: '125000 UNITS',
      status: 'CONFIRMED',
      metadata: { sweepId: 'SWEEP_2026_08' }
    }
  ]
};

class BackendCore {
  private state: SystemState = defaultState;

  public getState(): SystemState {
    return this.state;
  }

  public logTransaction(data: Partial<AuditEnvelope>): AuditEnvelope {
    const newLog: AuditEnvelope = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      type: data.type || AuditEventType.INFO,
      eventType: (data.type as AuditEventType) || AuditEventType.INFO,
      txHash: data.txHash || `0x${Math.random().toString(16).slice(2, 66)}`,
      blockNumber: data.blockNumber || 12560849,
      network: data.network || 'MONAD MAINNET',
      gasUsed: data.gasUsed || '0.012 MONAD',
      origin: data.origin || '0x352f...1b2f',
      destination: data.destination || '0xf785...5549',
      amount: data.amount || '0 UNITS',
      status: data.status || 'CONFIRMED',
      metadata: data.metadata || {},
      message: data.message || '',
      source: data.source || 'SYSTEM'
    };
    this.state.auditLogs.unshift(newLog);
    return newLog;
  }

  public executeWaterfallSweep(totalSweep: number = 125000) {
    const results = [
      { priority: 1, name: 'Trustee & Agent Fees', amount: Math.round(totalSweep * 0.01) },
      { priority: 2, name: 'Series A (Senior Notes)', amount: Math.round(totalSweep * 0.50) },
      { priority: 3, name: 'Series B (Secured Interest)', amount: Math.round(totalSweep * 0.30) },
      { priority: 4, name: 'Residual Interests', amount: Math.round(totalSweep * 0.19) }
    ];

    this.logTransaction({
      type: AuditEventType.TRANSFER,
      amount: `$${totalSweep.toLocaleString()}`,
      metadata: { sweepResults: results }
    });

    return results;
  }

  public async call(url: string, options?: RequestInit) {
    const res = await fetch(url, options);
    return res.json();
  }
}

export const backendCore = new BackendCore();

