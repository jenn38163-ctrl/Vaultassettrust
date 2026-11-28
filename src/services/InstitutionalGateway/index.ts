import { SettlementAdapter } from './SettlementAdapter';
import { CGWAdapter } from './CGWAdapter';
import { PayrollAdapter } from './PayrollAdapter';
import { fiservIntegrationHub } from '../FiservIntegrationHub';

export class InstitutionalGateway {
  public settlement: SettlementAdapter;
  public cgw: CGWAdapter;
  public payroll: PayrollAdapter;
  public fiserv: typeof fiservIntegrationHub;

  constructor() {
    this.settlement = new SettlementAdapter();
    this.cgw = new CGWAdapter();
    this.payroll = new PayrollAdapter();
    this.fiserv = fiservIntegrationHub;
  }
}

export const institutionalGateway = new InstitutionalGateway();
