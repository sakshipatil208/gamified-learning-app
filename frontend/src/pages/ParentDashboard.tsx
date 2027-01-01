import React, { useEffect, useState } from 'react';
import { Users, Shield, Plus, Printer } from 'lucide-react';
import { api } from '../lib/api';

export default function ParentDashboard() {
  const [children, setChildren] = useState<any[]>([]);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/parent/children').then((r) => setChildren(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const linkChild = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/parent/link-child', { studentCode: code });
      setCode(''); setMsg('Child account linked securely!'); load();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Could not link child.');
    }
  };

  const toggleControl = async (studentId: number, patch: Record<string, any>) => {
    await api.put(`/parent/children/${studentId}/controls`, patch);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" /> Parent Dashboard & Safety Controls
          </h1>
          <p className="text-sm text-slate-500">Monitor progress, learning time, strengths/weak areas & manage DPDP consent</p>
        </div>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5">
          <Printer className="w-4 h-4" /> Print Report
        </button>
      </div>

      <form onSubmit={linkChild} className="glass-card p-4 flex flex-wrap gap-3 items-center">
        <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Enter child student code (e.g. EQ-DEMO05)"
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
        <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Link Child
        </button>
        {msg && <span className="text-xs font-semibold text-emerald-600">{msg}</span>}
      </form>

      {children.length === 0 ? (
        <div className="glass-card p-6 text-sm text-slate-500">No children linked yet. Enter a student code (like <strong>EQ-DEMO05</strong>) above!</div>
      ) : (
        children.map((ch) => (
          <div key={ch.studentId} className="glass-card p-6 space-y-5">
            <div className="flex flex-wrap justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold">{ch.fullName}</h2>
                <p className="text-xs text-slate-500">{ch.className} • {ch.boardName} • Code: {ch.studentCode}</p>
              </div>
              <div className="flex gap-3 text-center">
                <div className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40"><div className="font-extrabold">{ch.xp}</div><div className="text-[10px]">XP</div></div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40"><div className="font-extrabold">{ch.completedLessons}</div><div className="text-[10px]">Lessons</div></div>
                <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40"><div className="font-extrabold">{ch.averageQuizScore}%</div><div className="text-[10px]">Avg Quiz</div></div>
                <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"><div className="font-extrabold">{ch.totalLearningMinutes}m</div><div className="text-[10px]">Time</div></div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs font-bold uppercase text-emerald-600 mb-2">Strengths</h3>
                {ch.strengths.length === 0 ? <p className="text-xs text-slate-500">Complete quizzes to reveal strengths.</p> : (
                  <div className="flex flex-wrap gap-1.5">{ch.strengths.map((s: any, i: number) => <span key={i} className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">{s.topic} ({Math.round(s.score)}%)</span>)}</div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase text-rose-600 mb-2">Needs Revision</h3>
                {ch.weakAreas.length === 0 ? <p className="text-xs text-slate-500">No weak areas flagged yet!</p> : (
                  <div className="flex flex-wrap gap-1.5">{ch.weakAreas.map((w: any, i: number) => <span key={i} className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold">{w.topic} ({Math.round(w.score)}%)</span>)}</div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold flex items-center gap-1.5 mb-3"><Shield className="w-4 h-4 text-emerald-500" /> Parental Controls & Privacy Consent (DPDP)</h3>
              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={ch.aiTutorEnabled} onChange={(e) => toggleControl(ch.studentId, { aiTutorEnabled: e.target.checked })} />
                  Enable Safe AI Tutor
                </label>
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={ch.notificationsEnabled} onChange={(e) => toggleControl(ch.studentId, { notificationsEnabled: e.target.checked })} />
                  Allow Learning Notifications
                </label>
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" checked={ch.parentalConsentGiven} onChange={(e) => toggleControl(ch.studentId, { parentalConsentGiven: e.target.checked })} />
                  Parental Consent Verified
                </label>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
