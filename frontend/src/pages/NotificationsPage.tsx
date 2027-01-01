import React, { useEffect, useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { api } from '../lib/api';

export default function NotificationsPage() {
  const [list, setList] = useState<any[]>([]);
  const load = () => api.get('/users/notifications').then((r) => setList(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const markRead = async (id: number) => {
    await api.post(`/users/notifications/${id}/read`);
    load();
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="font-display text-2xl font-extrabold flex items-center gap-2"><Bell className="w-6 h-6 text-indigo-600" /> Notifications</h1>
      {list.length === 0 ? (
        <div className="glass-card p-6 text-sm text-slate-500">You are all caught up!</div>
      ) : list.map((n) => (
        <div key={n.id} className={`glass-card p-4 flex items-start justify-between gap-4 ${n.readFlag ? 'opacity-60' : ''}`}>
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">{n.category}</span>
            <h2 className="font-bold text-sm mt-1">{n.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
          </div>
          {!n.readFlag && (
            <button onClick={() => markRead(n.id)} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1 shrink-0">
              <Check className="w-3.5 h-3.5" /> Read
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
