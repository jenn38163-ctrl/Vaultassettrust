import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, getDocs } from 'firebase/firestore';
import { ShieldCheck, Plus, FileText, AlertTriangle } from 'lucide-react';

interface Policy {
  id: string;
  authorizedUserId: string;
  actionType: string;
  limit: number;
  requiresInvoice: boolean;
}

const WhitelistApprovalHub: React.FC = () => {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPolicies = async () => {
      const q = query(collection(db, 'approval_policies'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Policy));
      setPolicies(data);
      setLoading(false);
    };
    fetchPolicies();
  }, []);

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-black text-slate-900 text-xl tracking-tight uppercase italic flex items-center gap-2">
            <ShieldCheck className="text-indigo-500" /> Whitelist Approval Hub
        </h3>
        <button className="px-4 py-2 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-lg uppercase tracking-widest flex items-center gap-2">
            <Plus size={14} /> Add Policy
        </button>
      </div>
      
      {loading ? (
        <p>Loading policies...</p>
      ) : (
        <div className="space-y-4">
          {policies.map(policy => (
            <div key={policy.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
              <div>
                <p className="text-sm font-bold text-slate-900">{policy.actionType}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Limit: ${policy.limit.toLocaleString()}</p>
              </div>
              {policy.requiresInvoice && (
                <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded text-[9px] font-black uppercase">
                    <AlertTriangle size={10} /> Invoice Required
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WhitelistApprovalHub;
