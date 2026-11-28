import { getAccessToken } from './FirebaseAuth';

export interface BookkeepingEntry {
  rowNum: number; // 1-based index in the sheet
  date: string;
  description: string;
  referenceId: string;
  amount: number;
  status: string;
}

export const googleSheetsService = {
  /**
   * Searches for an existing "Sentinel Treasury Reconciliation Ledger" sheet in the user's Google Drive.
   */
  async findReconciliationSheet(): Promise<{ id: string; name: string } | null> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const q = encodeURIComponent("name='Sentinel Treasury Reconciliation Ledger' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&spaces=drive`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) throw new Error('Failed to search Drive for Google Sheets');
    const data = await res.json();

    if (data.files && data.files.length > 0) {
      return { id: data.files[0].id, name: data.files[0].name };
    }
    return null;
  },

  /**
   * Creates and initializes a new "Sentinel Treasury Reconciliation Ledger" Google Sheet with preloaded bookkeeping entries.
   */
  async createAndInitializeSheet(): Promise<string> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    // 1. Create Spreadsheet
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        properties: {
          title: 'Sentinel Treasury Reconciliation Ledger'
        },
        sheets: [
          {
            properties: {
              title: 'Manual Bookkeeping'
            }
          }
        ]
      })
    });

    if (!createRes.ok) {
      const errorText = await createRes.text();
      console.error('Failed to create sheet', errorText);
      throw new Error('Failed to create Treasury Google Sheet');
    }

    const sheetData = await createRes.json();
    const spreadsheetId = sheetData.spreadsheetId;

    // 2. Initialize with Bookkeeping records
    const initialRows = [
      ['Date', 'Description', 'Reference ID', 'Amount (USD)', 'Status'],
      ['2026-06-20', 'Institutional Liquidity Seeding (BFS Ref: 001)', 'TXN-99812-A', '50000000.00', 'RECONCILED'],
      ['2026-06-21', 'Strategic Sovereign Debt Purchase', 'TXN-99815-B', '-12500000.00', 'RECONCILED'],
      ['2026-06-21', 'Fiduciary Maintenance Fee Allocation', 'TXN-99819-C', '-150000.00', 'PENDING'],
      ['2026-06-22', 'Unrecorded Manual Reserve Outflow', 'TXN-99825-M', '-2500000.00', 'PENDING'], // Mismatch/discrepancy (not in system)
      ['2026-06-23', 'Escrow Account Inter-bank Settlement', 'TXN-MOCK-999', '185000.00', 'PENDING'], // Discrepancy
      ['2026-06-24', 'Fiduciary Custody Inflow Variance', 'TXN-99812-A', '50010000.00', 'PENDING'] // Value mismatch (System has 50M, sheet has 50.01M)
    ];

    const writeRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent('Manual Bookkeeping!A1:E7')}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range: 'Manual Bookkeeping!A1:E7',
          majorDimension: 'ROWS',
          values: initialRows
        })
      }
    );

    if (!writeRes.ok) {
      throw new Error('Failed to write initial entries to Treasury Google Sheet');
    }

    return spreadsheetId;
  },

  /**
   * Fetches all bookkeeping rows from a designated Google Sheet.
   */
  async fetchBookkeepingData(spreadsheetId: string): Promise<BookkeepingEntry[]> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent('Manual Bookkeeping!A2:E100')}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    if (!res.ok) {
      throw new Error('Failed to fetch values from Google Sheet. Verify that the "Manual Bookkeeping" tab exists.');
    }

    const data = await res.json();
    const rows = data.values || [];

    return rows.map((row: any[], index: number) => {
      // Row number in sheet is index + 2 (since we started at A2)
      return {
        rowNum: index + 2,
        date: row[0] || '',
        description: row[1] || '',
        referenceId: row[2] || '',
        amount: parseFloat(row[3] || '0') || 0,
        status: row[4] || 'PENDING'
      };
    });
  },

  /**
   * Appends a new bookkeeping row to the sheet.
   */
  async appendBookkeepingEntry(
    spreadsheetId: string,
    entry: Omit<BookkeepingEntry, 'rowNum'>
  ): Promise<void> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent('Manual Bookkeeping!A:E')}:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          majorDimension: 'ROWS',
          values: [[entry.date, entry.description, entry.referenceId, entry.amount.toString(), entry.status]]
        })
      }
    );

    if (!res.ok) {
      throw new Error('Failed to append entry to Google Sheet');
    }
  },

  /**
   * Updates the status of a specific row in the Google Sheet.
   */
  async updateRowStatus(
    spreadsheetId: string,
    rowNum: number,
    status: 'RECONCILED' | 'PENDING'
  ): Promise<void> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    const range = `Manual Bookkeeping!E${rowNum}`;
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range,
          majorDimension: 'ROWS',
          values: [[status]]
        })
      }
    );

    if (!res.ok) {
      throw new Error(`Failed to update status on row ${rowNum}`);
    }
  },

  /**
   * Finds an existing "Fidelity Capital Allocations Ledger" sheet or creates a new one, then writes the budget allocation categories to it.
   */
  async exportFidelityBudgetAllocations(
    categories: any[],
    totalBudget: number
  ): Promise<string> {
    const token = await getAccessToken();
    if (!token) throw new Error('Google Workspace not authenticated. Please sign in.');

    // 1. Search for existing sheet
    const q = encodeURIComponent("name='Fidelity Capital Allocations Ledger' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
    const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&spaces=drive`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    let spreadsheetId = '';
    if (searchRes.ok) {
      const data = await searchRes.json();
      if (data.files && data.files.length > 0) {
        spreadsheetId = data.files[0].id;
      }
    }

    // 2. If it doesn't exist, create it
    if (!spreadsheetId) {
      const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          properties: {
            title: 'Fidelity Capital Allocations Ledger'
          },
          sheets: [
            {
              properties: {
                title: 'Capital Allocations'
              }
            }
          ]
        })
      });

      if (!createRes.ok) {
        throw new Error('Failed to create Fidelity Capital Allocations spreadsheet');
      }
      const sheetData = await createRes.json();
      spreadsheetId = sheetData.spreadsheetId;
    }

    // 3. Construct rows
    const rows = [
      ['Fidelity Capital Allocations Ledger', '', '', '', '', '', ''],
      ['Total Provisioned Budget (USD)', totalBudget.toString(), '', '', '', '', ''],
      ['Last Exported Timestamp', new Date().toISOString(), '', '', '', '', ''],
      [], // blank row
      ['Category ID', 'Category Name', 'Stream Type', 'Allocated (USD)', 'Target (USD)', 'Progress (%)', 'Description'],
    ];

    categories.forEach(cat => {
      const progress = cat.target > 0 ? ((cat.allocated / cat.target) * 100).toFixed(1) : '0.0';
      rows.push([
        cat.id,
        cat.name,
        cat.type,
        cat.allocated.toString(),
        cat.target.toString(),
        `${progress}%`,
        cat.description
      ]);
    });

    // 4. Overwrite sheet contents (Capital Allocations tab)
    const range = 'Capital Allocations!A1:G100';
    const writeRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range,
          majorDimension: 'ROWS',
          values: rows
        })
      }
    );

    if (!writeRes.ok) {
      throw new Error('Failed to update Fidelity Capital Allocations spreadsheet values');
    }

    return spreadsheetId;
  }
};
