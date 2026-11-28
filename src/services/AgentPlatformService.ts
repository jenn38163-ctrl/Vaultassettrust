
import { collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, getDocs, where, Timestamp, doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface SystemState {
  id?: string;
  cpu: number;
  memory: number;
  disk: number;
  responseTime: number;
  anomalyScore: number;
  timestamp: any;
}

export interface AssetFundingFlow {
  id: string;
  assetName: string;
  stage: 'CLAIMED' | 'INSTITUTION_VERIFICATION' | 'STATEMENT_RETRIEVAL' | 'OWNERSHIP_VERIFICATION' | 'COLLATERAL_ELIGIBILITY' | 'FUNDING_READINESS';
  status: 'PENDING' | 'COMPLETED' | 'ERROR';
  score?: number;
  lastUpdate: any;
}

export interface DeploymentEvent {
  id: string;
  service: string;
  version: string;
  status: 'SUCCESS' | 'FAILED' | 'ROLLBACK';
  timestamp: any;
}

export interface Incident {
  id: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  rootCause: string;
  fix: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVING' | 'RESOLVED';
  createdAt: any;
}

export interface RemediationHistory {
  id: string;
  incidentId: string;
  action: string;
  result: string;
  timestamp: any;
}

export interface HEMSMetrics {
  pue: number; // Power Usage Effectiveness
  tempC: number;
  powerDrawW: number;
  fanSpeedRpm: number;
  renewableMix: number;
  carbonGrams: number;
  timestamp: any;
}

class AgentPlatformService {
  private collectionSystemState = 'system_state';
  private collectionIncidents = 'incidents';
  private collectionRemediation = 'remediation_history';
  private collectionAssetFlow = 'asset_funding_flow';

  constructor() {
    this.startMonitoringLoop();
  }

  private startMonitoringLoop() {
    // Execute real-time monitoring every 15 seconds
    setInterval(async () => {
      const metrics = this.getSystemMetrics();
      await this.logSystemState(metrics);
      this.checkForDrift(metrics);
    }, 15000);
  }

  private getSystemMetrics() {
    const baseCpu = 25;
    const baseMem = 45;
    // Inject occasional drift
    const drift = Math.random() > 0.90;
    const cpu = baseCpu + (drift ? Math.random() * 50 : Math.random() * 5);
    const memory = baseMem + (drift ? Math.random() * 30 : Math.random() * 3);
    return {
      cpu,
      memory,
      disk: 65,
      responseTime: 45 + (drift ? Math.random() * 200 : Math.random() * 10),
      anomalyScore: (cpu + memory) / 2 > 60 ? 0.7 + Math.random() * 0.3 : Math.random() * 0.2
    };
  }

  private async logSystemState(metrics: Omit<SystemState, 'timestamp'>) {
    try {
      // Use setDoc with a pre-generated ID to make the operation idempotent and avoid "Document already exists" errors during retries
      const docRef = doc(collection(db, this.collectionSystemState));
      await setDoc(docRef, {
        ...metrics,
        timestamp: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, this.collectionSystemState);
    }
  }

  private async checkForDrift(current: Omit<SystemState, 'timestamp'>) {
    const baseline = { cpu: 30, memory: 50 };
    let score = 0;

    if (current.cpu > baseline.cpu * 1.5) score += 1;
    if (current.memory > baseline.memory * 1.5) score += 1;

    if (score >= 1) {
      await this.triggerIncident(current);
    }
  }

  private async triggerIncident(metrics: any) {
    try {
      const incident: Omit<Incident, 'id'> = {
        severity: metrics.cpu > 70 ? 'CRITICAL' : 'HIGH',
        title: metrics.cpu > 70 ? 'Resource Exhaustion Detected' : 'Anomalous Drift Detected',
        description: `System drift score: ${metrics.cpu > 70 ? 2 : 1}. CPU is at ${metrics.cpu.toFixed(1)}%.`,
        rootCause: 'Identifying via Root Cause Agent...',
        fix: 'Pending remediation strategy...',
        status: 'OPEN',
        createdAt: serverTimestamp()
      };

      const docRef = doc(collection(db, this.collectionIncidents));
      await setDoc(docRef, incident);
      
      // Execute Root Cause & Remediation Agent flow immediately
      await this.runRootCauseAgent(docRef.id, metrics);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, this.collectionIncidents);
    }
  }

  private async runRootCauseAgent(id: string, metrics: any) {
    const cause = metrics.cpu > 70 ? 'Process leak in backend core' : 'Unoptimized query execution';
    const fix = metrics.cpu > 70 ? 'Restart service' : 'Clear cache & Rotate logs';
    
    // Update incident with root cause
    await this.logRemediation(id, `Analyzing metrics for incident ${id}... Root Cause identified as ${cause}. Recommendation: ${fix}.`, 'SUCCESS');
    
    // Auto-remediate immediately
    await this.executeRemediation(id, fix);
  }

  private async executeRemediation(incidentId: string, action: string) {
    await this.logRemediation(incidentId, `Action: ${action} executed by Remediation Agent.`, 'SUCCESS');
  }

  private async logRemediation(incidentId: string, action: string, result: string) {
    try {
      const docRef = doc(collection(db, this.collectionRemediation));
      await setDoc(docRef, {
        incidentId,
        action,
        result,
        timestamp: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, this.collectionRemediation);
    }
  }

  public subscribeSystemState(callback: (states: SystemState[]) => void) {
    const q = query(collection(db, this.collectionSystemState), orderBy('timestamp', 'desc'), limit(20));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as SystemState)));
    });
  }

  public subscribeIncidents(callback: (incidents: Incident[]) => void) {
    const q = query(collection(db, this.collectionIncidents), orderBy('createdAt', 'desc'), limit(10));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Incident)));
    });
  }

  public subscribeRemediationHistory(callback: (history: RemediationHistory[]) => void) {
    const q = query(collection(db, this.collectionRemediation), orderBy('timestamp', 'desc'), limit(10));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as RemediationHistory)));
    });
  }

  public subscribeAssetFlow(callback: (assets: AssetFundingFlow[]) => void) {
    const q = query(collection(db, this.collectionAssetFlow), orderBy('lastUpdate', 'desc'));
    return onSnapshot(q, (snap) => {
      if (snap.empty) {
        callback([]);
        return;
      }
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as AssetFundingFlow)));
    });
  }

  public subscribeHEMS(callback: (metrics: HEMSMetrics) => void) {
    // Simulated environmental data stream
    const interval = setInterval(() => {
      callback({
        pue: 1.02 + Math.random() * 0.08,
        tempC: 28 + Math.random() * 12,
        powerDrawW: 420 + Math.random() * 120,
        fanSpeedRpm: 2600 + Math.random() * 600,
        renewableMix: 75 + Math.random() * 20,
        carbonGrams: 110 + Math.random() * 30,
        timestamp: new Date()
      });
    }, 4000);
    return () => clearInterval(interval);
  }
}

export const agentPlatformService = new AgentPlatformService();
