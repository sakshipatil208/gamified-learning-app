import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Orbit, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function GalaxyPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);

  useEffect(() => {
    const bId = user?.studentProfile?.boardId;
    const cId = user?.studentProfile?.classId;
    const qs = bId && cId ? `?boardId=${bId}&classId=${cId}` : '';
    api.get(`/curriculum/subjects${qs}`).then((r) => {
      setSubjects(r.data);
      if (r.data[0]) selectPlanet(r.data[0]);
    }).catch(() => {});
  }, [user]);

  const selectPlanet = (s: any) => {
    setSelected(s);
    api.get(`/curriculum/chapters/by-subject/${s.id}`).then((r) => setChapters(r.data)).catch(() => setChapters([]));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-6 bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white shadow-xl border border-white/10">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold mb-1">
          <Orbit className="w-4 h-4" /> FEATURE 1: INTERACTIVE LEARNING GALAXY
        </div>
        <h1 className="font-display text-2xl md:text-3xl font-extrabold">Explore Your Subject Planets</h1>
        <p className="text-indigo-200 text-sm mt-1">Click any planet to inspect its official chapters, missions, and mastery status.</p>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 py-4">
          {subjects.map((s, idx) => (
            <motion.button
              key={s.id}
              whileHover={{ scale: 1.08, y: -6 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => selectPlanet(s)}
              className={`flex flex-col items-center p-4 rounded-3xl transition ${
                selected?.id === s.id ? 'bg-white/15 ring-2 ring-amber-300' : 'hover:bg-white/5'
              }`}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3 + idx * 0.4, repeat: Infinity }}
                className="w-20 h-20 rounded-full shadow-2xl relative flex items-center justify-center"
                style={{ background: `radial-gradient(circle at 30% 30%, #ffffff55, ${s.planetColor || '#6366f1'} 60%, #0f172a)` }}
              >
                <Sparkles className="w-6 h-6 text-white/90" />
              </motion.div>
              <div className="mt-3 font-bold text-sm text-center">{s.planetName}</div>
              <div className="text-[11px] text-indigo-200">{s.name}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="glass-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-xl font-extrabold">Planet {selected.planetName} — {selected.name}</h2>
              <p className="text-xs text-slate-500">Status: {selected.verificationStatus} • Source: {selected.sourceReference || 'Pending official import'}</p>
            </div>
            <Link to={`/curriculum?subjectId=${selected.id}`} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5">
              Open Full Subject <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {chapters.length === 0 ? (
            <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200">
              No chapters have been imported for this planet yet (marked <strong>PENDING_VERIFICATION</strong>). Administrators can import verified syllabus CSVs in the Admin Console.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {chapters.map((ch) => (
                <div key={ch.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-bold text-indigo-600">Chapter {ch.chapterNumber}</div>
                  <div className="font-bold mt-0.5">{ch.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{ch.summary}</div>
                  <div className="mt-3 space-y-1.5">
                    {(ch.topics || []).map((tp: any) => (
                      <Link key={tp.id} to={`/topic/${tp.id}`} className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold">
                        <span>{tp.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-600" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
