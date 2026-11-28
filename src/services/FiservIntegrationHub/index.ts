import { CredentialManager } from './CredentialManager';
import { OAuthManager } from './OAuthManager';
import { CorrelationManager } from './CorrelationManager';
import { ErrorNormalizer } from './ErrorNormalizer';
import { logger } from '../FirestoreService';

export class FiservIntegrationHub {
  public credentialManager: CredentialManager;
  public oauthManager: OAuthManager;
  public correlationManager: CorrelationManager;
  public errorNormalizer: ErrorNormalizer;

  constructor() {
    this.credentialManager = new CredentialManager();
    this.oauthManager = new OAuthManager(this.credentialManager);
    this.correlationManager = new CorrelationManager();
    this.errorNormalizer = new ErrorNormalizer();
  }

  async executeApiCall(product: string, endpoint: string, method: string = 'GET', body?: any) {
    const token = await this.oauthManager.getAccessToken(product);
    const config = this.credentialManager.getConfig(product);
    const url = `${config.baseUrl}${endpoint}`;
    const correlationId = this.correlationManager.generateCorrelationId();

    logger.info(`[FISERV-HUB] Executing ${method} ${url} [${correlationId}]`);

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`,
      'Api-Key': config.apiKey,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'x-correlation-id': correlationId
    };

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error(`[FISERV-HUB] API Call Failed: ${response.status}`, { endpoint, error: errorText, correlationId });
        throw new Error(`Fiserv API Call Failed (${product}): ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (err: any) {
      throw this.errorNormalizer.normalizeError(err);
    }
  }

  async getProductStatus(product: string) {
    if (!this.credentialManager.isConfigured(product)) {
      return {
        status: `FISERV_${product}_DISCONNECTED`,
        environment: 'UNKNOWN',
        message: `Fiserv ${product} credentials not detected in environment.`
      };
    }

    try {
      await this.oauthManager.getAccessToken(product);
      const config = this.credentialManager.getConfig(product);
      const isProd = config.environment === 'PRODUCTION';
      
      return {
        status: isProd ? `FISERV_${product}_PRODUCTION_CONNECTED` : `FISERV_${product}_CERTIFICATION_CONNECTED`,
        environment: config.environment,
        message: `Successfully established OAuth 2.0 connection to Fiserv ${product} ${config.environment} environment.`
      };
    } catch (err: any) {
      return {
        status: `FISERV_${product}_CONNECTION_ERROR`,
        environment: 'UNKNOWN',
        message: `Connection attempt failed: ${err.message}`
      };
    }
  }
}

export const fiservIntegrationHub = new FiservIntegrationHub();
