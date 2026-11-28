import { v4 as uuidv4 } from 'uuid';

export class CorrelationManager {
  generateCorrelationId(): string {
    return `STOS-${uuidv4()}`;
  }
}
