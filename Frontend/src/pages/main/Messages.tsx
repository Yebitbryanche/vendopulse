import React, { useState } from 'react';
import { Send, Bot } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';

export const Messages: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, sender: 'buyer', text: 'Hello! Is the Vitamin C Glow Serum still in stock?' },
    {
      id: 2,
      sender: 'ai',
      text: 'Yes! GlamByNadia has 14 units in stock at 8,500 XAF with same-day delivery in Molyko & Great Soppo.',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), sender: 'buyer', text: input }]);
    setInput('');
  };

  return (
    <MainLayout>
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-[72vh] shadow-xs">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">GlamByNadia Store Chat</h2>
            <p className="text-[11px] text-purple-600 flex items-center gap-1 mt-0.5">
              <Bot className="w-3.5 h-3.5" /> RAG AI Store Assistant Active
            </p>
          </div>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-gray-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.sender === 'buyer'
                  ? 'ml-auto bg-purple-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-800'
              }`}
            >
              {msg.sender === 'ai' && (
                <span className="block text-[10px] font-bold text-purple-600 mb-1">
                  AI Store Assistant
                </span>
              )}
              {msg.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-200 flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask about price, stock, or delivery..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl bg-gray-100 px-3.5 py-2 text-sm focus:bg-white focus:border-purple-600 focus:outline-none border border-transparent"
          />
          <button
            type="submit"
            className="rounded-xl bg-purple-600 p-2.5 text-white hover:bg-purple-700 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </MainLayout>
  );
};