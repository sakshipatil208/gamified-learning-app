import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, AlertTriangle, CheckCircle2, ArrowRight, FileCheck, X, Printer, Clock, Layers } from 'lucide-react';
import { api } from '../lib/api';
import { DEMO_BOARDS, DEMO_CLASSES, DEMO_SUBJECTS, DEMO_CHAPTERS } from '../lib/demoFallback';

export default function CurriculumPage() {
  const [params] = useSearchParams();
  const [boards, setBoards] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [boardId, setBoardId] = useState<string>('');
  const [classId, setClassId] = useState<string>('');
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [coverage, setCoverage] = useState<any>(null);
  const [modalSubject, setModalSubject] = useState<any>(null);
  const [modalChapters, setModalChapters] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    api.get('/curriculum/boards').then((r) => setBoards(r.data)).catch(() => setBoards(DEMO_BOARDS));
    api.get('/curriculum/classes').then((r) => setClasses(r.data)).catch(() => setClasses(DEMO_CLASSES));
    api.get('/curriculum/coverage').then((r) => setCoverage(r.data)).catch(() => setCoverage({
      totalSubjects: DEMO_SUBJECTS.length, verifiedTopics: 5, pendingVerificationTopics: 1, lessonCoveragePercent: 83.3,
    }));
  }, []);

  useEffect(() => {
    const qs = new URLSearchParams();
    if (boardId) qs.set('boardId', boardId);
    if (classId) qs.set('classId', classId);
    api.get(`/curriculum/subjects?${qs.toString()}`).then((r) => {
      setSubjects(r.data);
      const qSub = params.get('subjectId');
      const target = (qSub && r.data.find((s: any) => String(s.id) === qSub)) || r.data[0];
      if (target) loadChapters(target);
      else { setSelectedSubject(null); setChapters([]); }
    }).catch(() => {
      const filtered = DEMO_SUBJECTS.filter((s) =>
        (!boardId || String(s.board.id) === boardId) && (!classId || String(s.academicClass.id) === classId));
      setSubjects(filtered);
      if (filtered[0]) loadChapters(filtered[0]);
      else { setSelectedSubject(null); setChapters([]); }
    });
  }, [boardId, classId, params]);

  const loadChapters = (s: any) => {
    setSelectedSubject(s);
    api.get(`/curriculum/chapters/by-subject/${s.id}`)
      .then((r) => setChapters(r.data))
      .catch(() => setChapters(DEMO_CHAPTERS[s.id] || []));
  };

  const openSyllabusModal = (s: any) => {
    setSelectedSubject(s);
    setModalSubject(s);
    setModalLoading(true);
    api.get(`/curriculum/chapters/by-subject/${s.id}`)
      .then((r) => { setChapters(r.data); setModalChapters(r.data); })
      .catch(() => { const dc = DEMO_CHAPTERS[s.id] || []; setChapters(dc); setModalChapters(dc); })
      .finally(() => setModalLoading(false));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setModalSubject(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" /> Curriculum Explorer
          </h1>
          <p className="text-sm text-slate-500">Nursery to 10th Standard • Official syllabus tracking (never invents missing chapters)</p>
        </div>

        <div className="flex gap-2">
          <select value={boardId} onChange={(e) => setBoardId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
            <option value="">All Boards</option>
            {boards.map((b) => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}
          </select>
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
            <option value="">All Classes (Nursery–10th)</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {coverage && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass-card p-4">
            <div className="text-xs text-slate-500">Total Subjects</div>
            <div className="text-2xl font-extrabold">{coverage.totalSubjects}</div>
          </div>
          <div className="glass-card p-4">
            <div className="text-xs text-slate-500">Verified Topics</div>
            <div className="text-2xl font-extrabold text-emerald-600">{coverage.verifiedTopics}</div>
          </div>
          <div className="glass-card p-4">
            <div className="text-xs text-slate-500">Pending Verification</div>
            <div className="text-2xl font-extrabold text-amber-600">{coverage.pendingVerificationTopics}</div>
          </div>
          <div className="glass-card p-4">
            <div className="text-xs text-slate-500">Lesson Coverage</div>
            <div className="text-2xl font-extrabold text-indigo-600">{coverage.lessonCoveragePercent}%</div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card p-4 space-y-2 max-h-[540px] overflow-y-auto">
          <h2 className="font-bold text-sm px-1 mb-2">Subjects ({subjects.length}) <span className="text-[10px] font-normal text-slate-400">• Double-click for full syllabus</span></h2>
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => loadChapters(s)}
              onDoubleClick={() => openSyllabusModal(s)}
              title="Double-click to open full syllabus"
              className={`w-full text-left p-3 rounded-xl border transition select-none ${
                selectedSubject?.id === s.id
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{s.name}</span>
                {s.verificationStatus === 'VERIFIED'
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  : <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{s.board?.code} • {s.academicClass?.name} • {s.verificationStatus}</div>
            </button>
          ))}
        </div>

        <div className="glass-card p-5 lg:col-span-2">
          {!selectedSubject ? (
            <div className="text-sm text-slate-500">Select a subject to inspect its chapters and topics.</div>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="font-display text-xl font-extrabold">{selectedSubject.name}</h2>
                <p className="text-xs text-slate-500">
                  {selectedSubject.board?.name} • {selectedSubject.academicClass?.name} • Source: {selectedSubject.sourceReference || 'Pending official import'}
                </p>
              </div>

              {chapters.length === 0 ? (
                <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
                  <strong>Pending Verification:</strong> Official chapters for this subject have not been imported yet. EduQuest never fabricates official syllabus entries. Use Admin Console → CSV Import to load verified chapters and topics.
                </div>
              ) : (
                chapters.map((ch) => (
                  <div key={ch.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-sm">Chapter {ch.chapterNumber}: {ch.title}</div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{ch.verificationStatus}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{ch.summary}</p>
                    <div className="mt-3 space-y-2">
                      {(ch.topics || []).map((tp: any) => (
                        <Link
                          key={tp.id}
                          to={`/topic/${tp.id}`}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
                        >
                          <div>
                            <div className="text-sm font-semibold flex items-center gap-2">
                              <FileCheck className="w-4 h-4 text-indigo-600" />
                              {tp.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {tp.difficulty} • {tp.estimatedMinutes} min • Lesson: {tp.hasLesson ? 'Ready' : 'Pending'} • Quiz: {tp.hasQuiz ? 'Ready' : 'Pending'}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-indigo-600" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Double-Click Full Syllabus Modal */}
      <AnimatePresence>
        {modalSubject && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setModalSubject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[85vh] bg-white dark:bg-cosmos-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="p-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-100 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Full Subject Syllabus • {modalSubject.board?.code} • {modalSubject.academicClass?.name}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold mt-1">{modalSubject.name}</h2>
                  {(modalSubject.nameMr || modalSubject.nameHi) && (
                    <div className="text-xs text-indigo-100 mt-0.5">
                      {modalSubject.nameMr ? `मराठी: ${modalSubject.nameMr}` : ''} {modalSubject.nameHi ? `• हिंदी: ${modalSubject.nameHi}` : ''}
                    </div>
                  )}
                  <div className="text-[11px] text-indigo-100/90 mt-1">
                    Planet: <strong>{modalSubject.planetName}</strong> • Status: <strong>{modalSubject.verificationStatus}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => window.print()} className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition" title="Print Syllabus">
                    <Printer className="w-4 h-4" />
                  </button>
                  <button onClick={() => setModalSubject(null)} className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition" title="Close (Esc)">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                {modalLoading ? (
                  <div className="text-sm text-slate-500 py-8 text-center">Loading syllabus...</div>
                ) : modalChapters.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                    <div className="font-bold text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" /> Official Syllabus Pending Verification
                    </div>
                    <p className="text-xs text-amber-800/90 dark:text-amber-200/90 leading-relaxed">
                      Detailed chapters for <strong>{modalSubject.name}</strong> ({modalSubject.board?.name} — {modalSubject.academicClass?.name}) have not been imported yet. EduQuest never fabricates official syllabus entries. Administrators can upload a verified CSV in the <strong>Admin Console</strong> to populate every chapter and topic.
                    </p>
                  </div>
                ) : (
                  modalChapters.map((ch) => (
                    <div key={ch.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-indigo-600 uppercase">Chapter {ch.chapterNumber}</div>
                          <div className="font-display font-bold text-base">{ch.title}</div>
                          {(ch.titleMr || ch.titleHi) && (
                            <div className="text-[11px] text-slate-500">{ch.titleMr} {ch.titleHi ? `• ${ch.titleHi}` : ''}</div>
                          )}
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          ch.verificationStatus === 'VERIFIED'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {ch.verificationStatus}
                        </span>
                      </div>
                      {ch.summary && <p className="text-xs text-slate-600 dark:text-slate-300">{ch.summary}</p>}
                      <div className="space-y-2 pt-1">
                        {(ch.topics || []).map((tp: any) => (
                          <Link
                            key={tp.id}
                            to={`/topic/${tp.id}`}
                            onClick={() => setModalSubject(null)}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-transparent hover:border-indigo-300 transition"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-semibold flex items-center gap-2">
                                <FileCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                                <span className="truncate">{tp.topicOrder}. {tp.title}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                                <span>{tp.difficulty}</span>
                                <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {tp.estimatedMinutes} min</span>
                                <span>• Lesson: {tp.hasLesson ? 'Ready' : 'Pending'}</span>
                                <span>• Quiz: {tp.hasQuiz ? 'Ready' : 'Pending'}</span>
                              </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
