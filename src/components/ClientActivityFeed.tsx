import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CreditCard, FileText, Shield } from 'lucide-react';

interface Activity {
  id: string;
  type: 'TRANSACTION' | 'DOCUMENT' | 'AUDIT';
  description: string;
  timestamp: string;
}

export default function ClientActivityFeed({ clientId }: { clientId: string }) {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    // In a real app, this would combine multiple sub-collections.
    // For now, we mock some activity as we don't have the data seeding logic.
    setActivities([
      { id: '1', type: 'TRANSACTION', description: 'Transaction processed: $5,000', timestamp: new Date().toISOString() },
      { id: '2', type: 'DOCUMENT', description: 'Invoice uploaded: #INV-001', timestamp: new Date().toISOString() },
      { id: '3', type: 'AUDIT', description: 'Compliance audit passed', timestamp: new Date().toISOString() },
    ]);
  }, [clientId]);

  return (
    <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
      <h3 className="text-sm font-bold text-slate-200 mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((act) => (
          <div key={act.id} className="flex gap-3 text-xs">
            <div className="p-2 bg-slate-700 rounded-full">
              {act.type === 'TRANSACTION' && <CreditCard className="w-3 h-3" />}
              {act.type === 'DOCUMENT' && <FileText className="w-3 h-3" />}
              {act.type === 'AUDIT' && <Shield className="w-3 h-3" />}
            </div>
            <div>
              <p className="text-slate-200">{act.description}</p>
              <p className="text-slate-500">{new Date(act.timestamp).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
