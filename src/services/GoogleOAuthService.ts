import { getAccessToken } from './FirebaseAuth';

export interface ScopeStatus {
  hasDriveAccess: boolean;
  hasGmailAccess: boolean;
  hasSheetsAccess: boolean;
  hasFormsAccess: boolean;
  hasDocsAccess: boolean;
  hasTasksAccess: boolean;
}

export const googleOAuthService = {
  async verifyScopePermissions(): Promise<ScopeStatus> {
    const token = await getAccessToken();
    if (!token) {
      return {
        hasDriveAccess: false,
        hasGmailAccess: false,
        hasSheetsAccess: false,
        hasFormsAccess: false,
        hasDocsAccess: false,
        hasTasksAccess: false
      };
    }

    try {
      const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${token}`);
      if (!res.ok) {
        return {
          hasDriveAccess: false,
          hasGmailAccess: false,
          hasSheetsAccess: false,
          hasFormsAccess: false,
          hasDocsAccess: false,
          hasTasksAccess: false
        };
      }
      const data = await res.json();
      const scopeStr = (data.scope || '') as string;
      const scopes = scopeStr.split(' ');

      return {
        hasDriveAccess: scopes.some(s => s.includes('drive')),
        hasGmailAccess: scopes.some(s => s.includes('gmail') || s.includes('mail')),
        hasSheetsAccess: scopes.some(s => s.includes('spreadsheets') || s.includes('drive')),
        hasFormsAccess: scopes.some(s => s.includes('forms') || s.includes('drive')),
        hasDocsAccess: scopes.some(s => s.includes('documents') || s.includes('drive')),
        hasTasksAccess: scopes.some(s => s.includes('tasks'))
      };
    } catch {
      return {
        hasDriveAccess: false,
        hasGmailAccess: false,
        hasSheetsAccess: false,
        hasFormsAccess: false,
        hasDocsAccess: false,
        hasTasksAccess: false
      };
    }
  }
};
