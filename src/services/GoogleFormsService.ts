import { getAccessToken } from './FirebaseAuth';

export interface GoogleFormInfo {
  id: string;
  name: string;
  mimeType: string;
}

export const googleFormsService = {
  /**
   * Fetches Google Forms from user's Google Drive
   */
  async fetchForms(): Promise<GoogleFormInfo[]> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const q = encodeURIComponent("mimeType='application/vnd.google-apps.form' and trashed=false");
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=10&orderBy=modifiedTime desc`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      throw new Error('Failed to fetch Google Forms from Drive');
    }

    const data = await res.json();
    return data.files || [];
  },

  /**
   * Creates a new Google Form
   */
  async createForm(title: string): Promise<{ formId: string, title: string, responderUri: string }> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const res = await fetch('https://forms.googleapis.com/v1/forms', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        info: {
          title: title
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Create Form error:', errText);
      throw new Error(`Failed to create Google Form: ${res.statusText}`);
    }

    const data = await res.json();
    return {
      formId: data.formId,
      title: data.info.title,
      responderUri: data.responderUri
    };
  }
};
