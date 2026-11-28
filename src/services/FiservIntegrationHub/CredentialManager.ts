export interface FiservProductConfig {
  environment: 'CERTIFICATION' | 'PRODUCTION';
  clientId: string;
  clientSecret: string;
  apiKey: string;
  tokenUrl: string;
  baseUrl: string;
}

export class CredentialManager {
  private configs: Map<string, FiservProductConfig> = new Map();

  constructor() {
    // Banking Hub (Account A)
    this.configs.set('BANKING_HUB', {
      environment: (process.env.FISERV_BH_ENV as any) || 'CERTIFICATION',
      clientId: process.env.FISERV_BH_CLIENT_ID || '',
      clientSecret: process.env.FISERV_BH_CLIENT_SECRET || '',
      apiKey: process.env.FISERV_BH_API_KEY || '',
      tokenUrl: process.env.FISERV_BH_TOKEN_URL || 'https://cert.api.fiservapps.com/oauth2/token',
      baseUrl: process.env.FISERV_BH_BASE_URL || 'https://cert.api.fiservapps.com'
    });

    // Payments (Account A)
    this.configs.set('PAYMENTS', {
      environment: (process.env.FISERV_PAYMENTS_ENV as any) || 'CERTIFICATION',
      clientId: process.env.FISERV_PAYMENTS_CLIENT_ID || '',
      clientSecret: process.env.FISERV_PAYMENTS_CLIENT_SECRET || '',
      apiKey: process.env.FISERV_PAYMENTS_API_KEY || '',
      tokenUrl: process.env.FISERV_PAYMENTS_TOKEN_URL || 'https://cert.api.fiservapps.com/oauth2/token',
      baseUrl: process.env.FISERV_PAYMENTS_BASE_URL || 'https://cert.api.fiservapps.com'
    });

    // Embedded Finance (Account B)
    this.configs.set('EMBEDDED_FINANCE', {
      environment: (process.env.FISERV_EF_ENV as any) || 'PRODUCTION',
      clientId: process.env.FISERV_EF_CLIENT_ID || '',
      clientSecret: process.env.FISERV_EF_CLIENT_SECRET || '',
      apiKey: process.env.FISERV_EF_API_KEY || '',
      tokenUrl: process.env.FISERV_EF_TOKEN_URL || 'https://emfi.fiservapis.com/oauth2/token',
      baseUrl: process.env.FISERV_EF_BASE_URL || 'https://emfi.fiservapis.com'
    });

    // Issuer Solutions (Account B)
    this.configs.set('ISSUER_SOLUTIONS', {
      environment: (process.env.FISERV_IS_ENV as any) || 'CERTIFICATION',
      clientId: process.env.FISERV_IS_CLIENT_ID || '',
      clientSecret: process.env.FISERV_IS_CLIENT_SECRET || '',
      apiKey: process.env.FISERV_IS_API_KEY || '',
      tokenUrl: process.env.FISERV_IS_TOKEN_URL || 'https://cert.api.fiservapps.com/oauth2/token',
      baseUrl: process.env.FISERV_IS_BASE_URL || 'https://cert.api.fiservapps.com'
    });
  }

  getConfig(product: string): FiservProductConfig {
    const config = this.configs.get(product);
    if (!config) throw new Error(`Product ${product} not configured`);
    return config;
  }

  isConfigured(product: string): boolean {
    const config = this.configs.get(product);
    return Boolean(config && config.clientId && config.clientSecret && config.apiKey);
  }

  updateConfig(product: string, newConfig: Partial<FiservProductConfig>) {
    const current = this.getConfig(product);
    this.configs.set(product, { ...current, ...newConfig });
  }
}
