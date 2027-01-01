import React, { useEffect, useState } from 'react';
import { Bot, Send, ShieldCheck, Lightbulb } from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../context/I18nContext';

export default function AiTutorPage() {
  const { lang } = useI18n();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [hintOnly, setHintOnly] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/ai/history').then((r) => setMessages(r.data)).catch(() => {});
  }, []);

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg) return;
    setBusy(true); setInput('');
    setMessages((m) => [...m, { role: 'USER', message: msg }]);
    try {
      const { data } = await api.post('/ai/chat', { message: msg, language: lang, hintOnly });
      setMessages((m) => [...m, { role: 'ASSISTANT', message: data.reply, safetyFlag: data.safetyFlag }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'ASSISTANT', message: e.response?.data?.message || 'Unable to reach AI Tutor.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Bot className="w-6 h-6 text-purple-600" /> AI Personal Learning Assistant
          </h1>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Child-safe • Curriculum-grounded • Prompt-injection protected
          </p>
        </div>
        <button
          onClick={() => setHintOnly((h) => !h)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
            hintOnly ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          <Lightbulb className="w-4 h-4" /> Hint-First Mode: {hintOnly ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['Explain fractions simply', 'How does photosynthesis work?', 'Explain Newton’s force formula', 'Summarize my topic'].map((q) => (
          <button key={q} onClick={() => send(q)} className="px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100">
            {q}
          </button>
        ))}
      </div>

      <div className="glass-card p-4 h-[440px] flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.length === 0 && (
            <div className="text-center text-sm text-slate-500 py-16">
              Ask any study question in English, Marathi, or Hindi! Turn on Hint-First mode to think step by step.
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[82%] p-3.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === 'USER'
                  ? 'bg-indigo-600 text-white rounded-br-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-sm'
              }`}>
                {m.message}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your safe AI study buddy..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button disabled={busy} className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm flex items-center gap-1.5">
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
