import { CredentialManager } from './CredentialManager';
import { logger } from '../FirestoreService';

interface TokenState {
  accessToken: string;
  expiresAt: number;
}

export class OAuthManager {
  private tokens: Map<string, TokenState> = new Map();

  constructor(private credentialManager: CredentialManager) {}

  async getAccessToken(product: string): Promise<string> {
    const currentState = this.tokens.get(product);
    if (currentState && Date.now() < currentState.expiresAt) {
      return currentState.accessToken;
    }

    if (!this.credentialManager.isConfigured(product)) {
      throw new Error(`Fiserv ${product} Gateway is not fully configured (missing credentials).`);
    }

    const config = this.credentialManager.getConfig(product);
    const credentials = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64');
    
    logger.info(`[FISERV-OAUTH] Requesting OAuth 2.0 token for ${product} from ${config.tokenUrl}...`);

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Api-Key': config.apiKey
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`[FISERV-OAUTH] Token negotiation failed for ${product}. Status: ${response.status}`, { error: errorText });
      throw new Error(`Fiserv Token Request Failed for ${product}: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const token = data.access_token;
    const expiresIn = data.expires_in ? parseInt(data.expires_in, 10) : 3600;
    const expiresAt = Date.now() + (expiresIn - 60) * 1000;

    this.tokens.set(product, { accessToken: token, expiresAt });
    logger.info(`[FISERV-OAUTH] OAuth 2.0 Token acquired successfully for ${product}.`);
    
    return token;
  }

  getTokenState(product: string): { status: string; expiresIn: number; timeLeft: number; issuedAt: string | null; expiresAt: string | null; partialToken: string | null } {
    const currentState = this.tokens.get(product);
    const isConfigured = this.credentialManager.isConfigured(product);
    
    if (!isConfigured) return { status: 'UNCONFIGURED', expiresIn: 0, timeLeft: 0, issuedAt: null, expiresAt: null, partialToken: null };
    
    if (!currentState) return { status: 'EXPIRED', expiresIn: 0, timeLeft: 0, issuedAt: null, expiresAt: null, partialToken: null };

    const timeLeft = Math.max(0, Math.floor((currentState.expiresAt - Date.now()) / 1000));
    let status = 'ACTIVE';
    if (timeLeft === 0) status = 'EXPIRED';
    else if (timeLeft < 300) status = 'EXPIRING_SOON';

    const token = currentState.accessToken;

    return {
      status,
      expiresIn: 3600,
      timeLeft,
      issuedAt: new Date(currentState.expiresAt - 3600 * 1000).toISOString(),
      expiresAt: new Date(currentState.expiresAt).toISOString(),
      partialToken: token ? token.substring(0, 10) + '...' + token.substring(token.length - 10) : null
    };
  }
  
  forceExpireToken(product: string) {
    this.tokens.delete(product);
  }
}
