import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { api } from '../lib/api';

export default function SearchPage() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<any>({ subjects: [], chapters: [], topics: [], quizzes: [], games: [] });

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/search?q=${encodeURIComponent(q)}`).then((r) => setRes(r.data)).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="glass-card p-4 flex items-center gap-3">
        <SearchIcon className="w-5 h-5 text-slate-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search subjects, chapters, topics, quizzes, or game worlds..."
          className="flex-1 bg-transparent text-sm outline-none" />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="glass-card p-5">
          <h2 className="font-bold text-sm mb-3">Topics ({res.topics.length})</h2>
          <div className="space-y-2">{res.topics.map((tp: any) => (
            <Link key={tp.id} to={`/topic/${tp.id}`} className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 text-sm font-semibold">{tp.title}</Link>
          ))}</div>
        </div>
        <div className="glass-card p-5">
          <h2 className="font-bold text-sm mb-3">Game Worlds ({res.games.length})</h2>
          <div className="space-y-2">{res.games.map((g: any) => (
            <Link key={g.id} to="/games" className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-amber-50 text-sm font-semibold">{g.title} <span className="text-xs text-slate-500">• {g.category}</span></Link>
          ))}</div>
        </div>
      </div>
    </div>
  );
}
