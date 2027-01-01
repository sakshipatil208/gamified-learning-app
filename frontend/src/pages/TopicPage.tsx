import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2, AlertTriangle, Volume2, ArrowLeft, ArrowRight,
  RotateCcw, Sparkles, BookOpen, Award,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const safeJson = (s: any, fallback: any) => {
  try { return s ? JSON.parse(s) : fallback; } catch { return fallback; }
};

export default function TopicPage() {
  const { topicId } = useParams();
  const { refreshUser } = useAuth();
  const [data, setData] = useState<any>(null);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    api.get(`/learning/topic/${topicId}`).then((r) => setData(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, [topicId]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(u);
    }
  };

  const markComplete = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.post(`/learning/topic/${topicId}/complete`, { timeSpentSeconds: 180 });
      setMsg(res.rewarded
        ? `Lesson Completed! +${res.xpEarned} XP & +${res.coinsEarned} Coins earned. Take the Final Assessment below to reach MASTERED!`
        : 'Lesson marked completed! Take the Final Assessment to boost mastery.');
      load();
      refreshUser();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Could not update progress.');
    } finally {
      setBusy(false);
    }
  };

  if (!data) return <div className="p-8 text-sm text-slate-500">Loading 20-section Topic Learning Engine...</div>;

  const { topic, lesson, quizzes, mastery, progress, contentPendingVerification } = data;
  const objectives = safeJson(lesson?.objectivesJson, []);
  const examples = safeJson(lesson?.realLifeExamplesJson, []);
  const defs = safeJson(lesson?.definitionsJson, []);
  const formulas = safeJson(lesson?.formulasJson, []);
  const steps = safeJson(lesson?.stepByStepExamplesJson, []);
  const flashcards = safeJson(lesson?.flashcardsJson, []);
  const mistakes = safeJson(lesson?.commonMistakesJson, []);
  const easyQ = safeJson(lesson?.easyQuestionsJson, []);
  const medQ = safeJson(lesson?.mediumQuestionsJson, []);
  const advQ = safeJson(lesson?.advancedQuestionsJson, []);
  const worksheet = safeJson(lesson?.worksheetJson, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/curriculum" className="text-xs font-semibold text-indigo-600 flex items-center gap-1 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Curriculum
        </Link>
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
            contentPendingVerification ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
          }`}>
            {contentPendingVerification ? 'PENDING VERIFICATION' : 'VERIFIED TOPIC'}
          </span>
          {mastery && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Mastery: {mastery.masteryLevel} ({Math.round(mastery.masteryScore)}%)
            </span>
          )}
        </div>
      </div>

      {/* Topic Header */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
        <div className="text-xs font-semibold text-indigo-100">
          {topic.chapter?.subject?.name} • Chapter {topic.chapter?.chapterNumber}: {topic.chapter?.title}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
          <h1 className="font-display text-2xl md:text-3xl font-extrabold">{topic.title}</h1>
          {lesson?.simpleExplanation && (
            <button onClick={() => speak(`${topic.title}. ${lesson.simpleExplanation}`)} className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Listen (Voice Guide)
            </button>
          )}
        </div>
        <p className="text-xs text-indigo-100 mt-2">
          Opening a lesson records <strong>EXPLORING (10%)</strong>. Completing the lesson reaches <strong>PRACTICING (40%)</strong>. Passing the Final Assessment (≥75%) unlocks <strong>MASTERED</strong>!
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
          {msg}
        </div>
      )}

      {!lesson ? (
        <div className="glass-card p-6 border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
            <div>
              <h2 className="font-bold text-base">Official Lesson Pending Verification</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                This topic exists in the syllabus tracker, and its 20-section lesson content has not yet been imported or verified by an administrator.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* 1. Introduction & 2. Objectives */}
            <section className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-indigo-600">1. Topic Introduction</h2>
              <p className="text-sm leading-relaxed">{lesson.introduction}</p>
              <h3 className="font-display font-bold text-sm text-indigo-600 pt-2">2. Learning Objectives</h3>
              <ul className="list-disc list-inside text-sm space-y-1 text-slate-600 dark:text-slate-300">
                {objectives.map((o: string, i: number) => <li key={i}>{o}</li>)}
              </ul>
            </section>

            {/* 3. Simple & 4. Detailed Explanation */}
            <section className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-emerald-600">3. Simple Explanation</h2>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-sm font-medium leading-relaxed">{lesson.simpleExplanation}</div>
              <h2 className="font-display font-bold text-base text-indigo-600 pt-2">4. Detailed Explanation</h2>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{lesson.detailedExplanation}</p>
            </section>

            {/* 5. Visual & 6. Animation */}
            <section className="glass-card p-5">
              <h2 className="font-display font-bold text-base text-purple-600 mb-2">5. Visual Explanation & 6. Concept Animation</h2>
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 flex flex-col sm:flex-row items-center gap-4">
                <motion.div
                  animate={{ scale: [1, 1.12, 1], rotate: [0, 8, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center shrink-0 shadow-lg"
                >
                  <Sparkles className="w-8 h-8" />
                </motion.div>
                <p className="text-sm text-slate-700 dark:text-slate-200">{lesson.visualExplanation}</p>
              </div>
            </section>

            {/* 7. Real-Life Examples, 8. Definitions, 9. Formulas */}
            <section className="glass-card p-5 space-y-4">
              <div>
                <h2 className="font-display font-bold text-base text-amber-600 mb-2">7. Real-Life Examples</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {examples.map((ex: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-xs">
                      <div className="font-bold text-amber-800 dark:text-amber-300">{ex.term}</div>
                      <div className="mt-0.5 text-slate-600 dark:text-slate-300">{ex.example}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-indigo-600 mb-2">8. Important Definitions</h2>
                <div className="space-y-2">
                  {defs.map((d: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                      <strong>{d.term}:</strong> {d.definition}
                    </div>
                  ))}
                </div>
              </div>
              {formulas.length > 0 && (
                <div>
                  <h2 className="font-display font-bold text-base text-pink-600 mb-2">9. Key Formulas</h2>
                  {formulas.map((f: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-pink-50 dark:bg-pink-950/30 font-mono text-sm font-bold text-pink-800 dark:text-pink-200">
                      {f.name}: {f.formula}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 10. Step-by-Step Examples */}
            <section className="glass-card p-5">
              <h2 className="font-display font-bold text-base text-indigo-600 mb-3">10. Step-by-Step Worked Example</h2>
              <div className="space-y-2">
                {steps.map((st: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">{st.step}</span>
                    <span>{st.text}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 11-15 Questions & Challenge */}
            <section className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-indigo-600">11. Interactive Practice & 12–15. Tiered Questions</h2>
              <div className="grid sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                  <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">12. Easy</div>
                  {easyQ.map((q: string, i: number) => <p key={i}>{q}</p>)}
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                  <div className="font-bold text-amber-700 dark:text-amber-300 mb-1">13. Medium</div>
                  {medQ.map((q: string, i: number) => <p key={i}>{q}</p>)}
                </div>
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30">
                  <div className="font-bold text-rose-700 dark:text-rose-300 mb-1">14. Advanced</div>
                  {advQ.map((q: string, i: number) => <p key={i}>{q}</p>)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs font-medium">
                <strong>15. Topic Challenge:</strong> Explain this topic in your own words to our AI Tutor in Hint-First mode!
              </div>
            </section>

            {/* 17-19 Worksheet, Common Mistakes, Summary */}
            <section className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base">17. Practice Worksheet</h2>
              <ul className="list-disc list-inside text-sm space-y-1">
                {worksheet.map((w: string, i: number) => <li key={i}>{w}</li>)}
              </ul>
              <h2 className="font-display font-bold text-base text-rose-600 pt-2">18. Common Mistakes to Avoid</h2>
              <ul className="list-disc list-inside text-sm space-y-1 text-rose-700 dark:text-rose-300">
                {mistakes.map((m: string, i: number) => <li key={i}>{m}</li>)}
              </ul>
              <h2 className="font-display font-bold text-base text-emerald-600 pt-2">19. Topic Summary</h2>
              <p className="text-sm font-medium p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">{lesson.summary}</p>
            </section>
          </div>

          {/* Right Sidebar: 16. Flashcards & 20. Final Assessment */}
          <div className="space-y-5">
            <div className="glass-card p-5">
              <h2 className="font-display font-bold text-base mb-3 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-indigo-600" /> 16. Revision Flashcards
              </h2>
              <div className="space-y-2.5">
                {flashcards.map((fc: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                    className="w-full p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 text-left text-xs transition hover:border-indigo-400"
                  >
                    <div className="text-[10px] font-bold uppercase text-indigo-500 mb-1">
                      {flipped[i] ? 'Answer (Tap to flip)' : 'Question (Tap to reveal)'}
                    </div>
                    <div className="font-semibold text-sm">{flipped[i] ? fc.back : fc.front}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" /> Complete Lesson
              </h2>
              <button
                onClick={markComplete}
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress?.lessonCompleted ? 'Lesson Completed ✓' : 'Mark Lesson Complete (+35 XP)'}
              </button>
            </div>

            <div className="glass-card p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-purple-600">20. Final Topic Assessment</h2>
              {(quizzes || []).length === 0 ? (
                <p className="text-xs text-slate-500">No assessment quiz attached yet.</p>
              ) : (
                quizzes.map((q: any) => (
                  <Link
                    key={q.id}
                    to={`/quizzes?quizId=${q.id}`}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold transition"
                  >
                    <span>Start: {q.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
