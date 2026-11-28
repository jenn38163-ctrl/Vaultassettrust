import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Loader2, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const PaymentAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hello! I am your AI Payment Assistant. I can help you orchestrate payments across RTP, FedNow, ACH, and Fedwire. What type of live payments would you like to make right now?' }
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
      const response = await fetch('/api/v2/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input, 
          context: {
            module: 'PAYMENTS',
            availableRails: ['RTP', 'FedNow', 'ACH', 'Fedwire'],
            history: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }))
          }
        })
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.response || data.message || 'I processed your request.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I am having trouble connecting to the payment intelligence backend.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <AnimatePresence>
        {isOpen ? (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-[350px] h-[450px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <span className="font-bold text-white flex items-center gap-2 text-sm tracking-wide">
                <DollarSign size={18} className="text-emerald-400" />
                AI Payment Assistant
              </span>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[85%] text-sm ${
                    m.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-br-none' 
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="p-3 rounded-2xl bg-slate-800 text-emerald-400 border border-slate-700 rounded-bl-none">
                    <Loader2 className="animate-spin" size={16} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
              <input 
                value={input}
                onChange={e => setInput(e.target.value)}
                className="flex-1 bg-slate-900 text-slate-200 rounded-xl px-4 py-2 text-sm border border-slate-700 focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="Ask about routing or payments..."
              />
              <button type="submit" disabled={isLoading || !input.trim()} className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white p-2 rounded-xl transition-colors">
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)} 
            className="bg-emerald-600 text-white p-4 rounded-full shadow-lg shadow-emerald-900/50"
          >
            <DollarSign size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
