import { getAccessToken } from './FirebaseAuth';

export interface GmailMessageInfo {
  id: string;
  snippet: string;
  internalDate: string;
}

export const gmailService = {
  /**
   * Encodes an email in RFC 2822 format into Base64URL string
   */
  encodeEmail(to: string, subject: string, bodyHtml: string): string {
    const emailLines = [
      `To: ${to}`,
      'Content-Type: text/html; charset=utf-8',
      'MIME-Version: 1.0',
      `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
      '',
      bodyHtml
    ];
    const email = emailLines.join('\r\n');
    return btoa(unescape(encodeURIComponent(email)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  },

  /**
   * Sends a real email via Google Gmail API
   */
  async sendEmail(to: string, subject: string, bodyHtml: string): Promise<string> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const raw = this.encodeEmail(to, subject, bodyHtml);

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Send Gmail error:', errText);
      throw new Error(`Failed to send email: ${res.statusText}`);
    }

    const data = await res.json();
    return data.id;
  },

  /**
   * Fetches latest 10 messages from Gmail Inbox
   */
  async fetchInbox(): Promise<GmailMessageInfo[]> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error('Failed to fetch Gmail inbox');
    const data = await res.json();

    if (!data.messages || data.messages.length === 0) {
      return [];
    }

    const messagesWithDetails = await Promise.all(
      data.messages.map(async (msg: any) => {
        const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (detailRes.ok) {
          return await detailRes.json();
        }
        return { id: msg.id, snippet: 'Failed to load details', internalDate: '0' };
      })
    );

    return messagesWithDetails;
  }
};
