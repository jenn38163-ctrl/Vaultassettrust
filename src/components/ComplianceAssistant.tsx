import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, Send, X, Loader2 } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const ComplianceAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hello! I am your Compliance Assistant. How can I help you audit your transactions, generate K-1 reports, or answer compliance-related questions?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, history: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })) })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I am having trouble connecting to the backend.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen ? (
        <div className="w-80 h-96 bg-gray-900 border border-gray-700 rounded-lg shadow-xl flex flex-col overflow-hidden">
          <div className="p-3 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
            <span className="font-semibold text-white flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-400" />
              Compliance Assistant
            </span>
            <button onClick={() => setIsOpen(false)}><X size={18} className="text-gray-400" /></button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`p-2 rounded ${m.role === 'user' ? 'bg-emerald-900 text-white self-end' : 'bg-gray-700 text-gray-200 self-start'}`}>
                {m.text}
              </div>
            ))}
            {isLoading && <Loader2 className="animate-spin text-emerald-400" />}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="p-3 border-t border-gray-700 flex gap-2">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              className="flex-1 bg-gray-800 text-white rounded p-2 text-sm border border-gray-700"
              placeholder="Ask about compliance..."
            />
            <button type="submit" className="bg-emerald-600 text-white p-2 rounded"><Send size={16} /></button>
          </form>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="bg-emerald-600 text-white p-3 rounded-full shadow-lg">
          <ShieldCheck size={24} />
        </button>
      )}
    </div>
  );
};
