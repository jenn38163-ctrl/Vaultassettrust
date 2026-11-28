import React, { useState } from 'react';
import { Bot, Search, Calendar, User, CreditCard } from 'lucide-react';

export const NuiteeBookingDashboard: React.FC = () => {
    const [messages, setMessages] = useState<{role: string, text: string}[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const sendMessage = async () => {
        if (!input.trim()) return;
        const newMessages = [...messages, { role: 'user', text: input }];
        setMessages(newMessages);
        setLoading(true);
        try {
            const res = await fetch('/api/nuitee/chat', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ message: input, history: messages })
            });
            const data = await res.json();
            setMessages([...newMessages, { role: 'assistant', text: data.response }]);
        } catch (e) {
            setMessages([...newMessages, { role: 'assistant', text: 'Error' }]);
        }
        setLoading(false);
        setInput('');
    };

    return (
        <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-6">
            <h2 className="text-xl font-black text-white uppercase italic">Nuitee Travel Assistant</h2>
            <div className="h-64 overflow-y-auto bg-slate-950 p-4 rounded-xl space-y-2">
                {messages.map((m, i) => (
                    <div key={i} className={`text-xs ${m.role === 'user' ? 'text-indigo-300 text-right' : 'text-slate-300'}`}>{m.text}</div>
                ))}
            </div>
            <div className="flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)} className="flex-grow p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white" />
                <button onClick={sendMessage} className="p-2 bg-indigo-600 rounded-lg text-white"><Bot size={16} /></button>
            </div>
        </div>
    );
};
