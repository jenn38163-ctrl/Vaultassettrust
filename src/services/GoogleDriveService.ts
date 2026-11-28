import { getAccessToken } from './FirebaseAuth';

export const googleDriveService = {
  async backupDocument(fileName: string, content: string, mimeType = 'text/plain'): Promise<{ id: string; name: string }> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated.');

    const metadata = {
      name: fileName,
      mimeType: mimeType
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([content], { type: mimeType }));

    const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: form
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Drive backup failed: ${err}`);
    }

    return await res.json();
  },

  async syncAuditReport(report: any): Promise<any> {
    const fileName = `AuditReport_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`;
    return this.backupDocument(fileName, JSON.stringify(report, null, 2), 'application/json');
  },

  async syncSecurityLogs(logs: any[]): Promise<any> {
    const fileName = `SecurityLogs_${new Date().toISOString().split('T')[0]}_${Date.now()}.json`;
    return this.backupDocument(fileName, JSON.stringify(logs, null, 2), 'application/json');
  },

  async syncFiduciaryCertificate(htmlContent: string): Promise<any> {
    const fileName = `FiduciaryCertificate_${new Date().toISOString().split('T')[0]}_${Date.now()}.html`;
    return this.backupDocument(fileName, htmlContent, 'text/html');
  }
};
