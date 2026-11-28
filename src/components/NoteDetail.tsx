import React from 'react';
import { useParams } from 'react-router-dom';

export default function NoteDetail() {
  const { id } = useParams();
  return (
    <div className="p-8 space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Debt Note Details: {id}</h2>
      <p className="text-slate-600 text-sm">Detailed collateral and ledger status for note #{id}.</p>
    </div>
  );
}
