import { getAccessToken } from './FirebaseAuth';

export interface GoogleDocInfo {
  id: string;
  name: string;
  mimeType: string;
}

export const googleDocsService = {
  /**
   * Fetches Google Documents from user's Google Drive
   */
  async fetchDocuments(): Promise<GoogleDocInfo[]> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const q = encodeURIComponent("mimeType='application/vnd.google-apps.document' and trashed=false");
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=10&orderBy=modifiedTime desc`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      throw new Error('Failed to fetch Google Documents from Drive');
    }

    const data = await res.json();
    return data.files || [];
  },

  /**
   * Creates a new Google Document with initial text content
   */
  async createDocument(title: string, initialContent?: string): Promise<{ documentId: string, title: string, webViewLink: string }> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    // 1. Create the empty Google Doc
    const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title
      })
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      console.error('Create Doc error:', errText);
      throw new Error(`Failed to create Google Document: ${createRes.statusText}`);
    }

    const docData = await createRes.json();
    const documentId = docData.documentId;

    // 2. If we have initial content, write it to the document
    if (initialContent) {
      const writeRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: initialContent
              }
            }
          ]
        })
      });

      if (!writeRes.ok) {
        console.warn('Failed to insert initial content into document, but document was created.');
      }
    }

    // 3. Get the webViewLink of the document so the user can open it
    const fileRes = await fetch(`https://www.googleapis.com/drive/v3/files/${documentId}?fields=webViewLink`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    let webViewLink = `https://docs.google.com/document/d/${documentId}/edit`;
    if (fileRes.ok) {
      const fileData = await fileRes.json();
      webViewLink = fileData.webViewLink || webViewLink;
    }

    return {
      documentId,
      title,
      webViewLink
    };
  }
};
