import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardCheck, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function QuizzesPage() {
  const [params] = useSearchParams();
  const { refreshUser } = useAuth();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [active, setActive] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    api.get('/quizzes').then((r) => {
      setQuizzes(r.data);
      const qid = params.get('quizId');
      if (qid) startQuiz(Number(qid));
    });
  }, [params]);

  useEffect(() => {
    if (!active || result || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => s - 1);
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [active, result, secondsLeft]);

  const startQuiz = async (quizId: number) => {
    setResult(null); setAnswers({}); setElapsed(0);
    const { data } = await api.get(`/quizzes/${quizId}`);
    setActive(data);
    setSecondsLeft((data.quiz.durationMinutes || 10) * 60);
  };

  const submit = async () => {
    if (!active) return;
    const { data } = await api.post(`/quizzes/${active.quiz.id}/submit`, { answers, timeTakenSeconds: elapsed });
    setResult(data);
    refreshUser();
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-indigo-600" /> Quiz & Examination Center
        </h1>
        <p className="text-sm text-slate-500">Timed assessments • Server-side grading • Automatic Topic Mastery & Revision recommendations</p>
      </div>

      {!active ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <div key={q.id} className="glass-card p-5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{q.quizType}</span>
                <h2 className="font-bold text-base mt-2">{q.title}</h2>
                <p className="text-xs text-slate-500 mt-1">{q.subjectName} • {q.questionCount} Questions • {q.totalMarks} Marks • {q.durationMinutes} min</p>
              </div>
              <button onClick={() => startQuiz(q.id)} className="mt-4 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                Start Quiz <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : result ? (
        <div className="space-y-5">
          <div className="glass-card p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <div className="text-xs font-semibold text-indigo-100">{active.quiz.title} — Results</div>
            <div className="text-4xl font-extrabold mt-2">{result.percentage}%</div>
            <div className="flex flex-wrap gap-4 mt-3 text-sm">
              <span>Marks: {result.marksObtained} / {result.totalMarks}</span>
              <span>Correct: {result.correctCount}</span>
              <span>Incorrect: {result.incorrectCount}</span>
              <span>Time: {formatTime(result.timeTakenSeconds)}</span>
              <span className="font-bold text-amber-300">+{result.xpEarned} XP • +{result.coinsEarned} Coins</span>
            </div>
            {result.suggestedRevisionTopics?.length > 0 && (
              <div className="mt-3 text-xs bg-white/15 rounded-xl p-3">
                Suggested Revision Topics: <strong>{result.suggestedRevisionTopics.join(', ')}</strong>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {result.review.map((r: any, idx: number) => (
              <div key={idx} className="glass-card p-4 flex items-start gap-3">
                {r.isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />}
                <div className="text-sm">
                  <div className="font-semibold">{idx + 1}. {r.prompt}</div>
                  <div className="text-xs text-slate-500 mt-1">Your answer: <strong>{r.submittedAnswer || '(skipped)'}</strong> • Correct: <strong>{r.correctAnswer}</strong></div>
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">{r.explanation}</div>
                </div>
              </div>
            ))}
          </div>

          <button onClick={() => { setActive(null); setResult(null); }} className="px-5 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-bold">
            Back to All Quizzes
          </button>
        </div>
      ) : (
        <div className="glass-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-xl font-extrabold">{active.quiz.title}</h2>
              <p className="text-xs text-slate-500">{active.questions.length} Questions • Total {active.quiz.totalMarks} Marks</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-xs font-bold">
              <Clock className="w-4 h-4" /> {formatTime(secondsLeft)}
            </div>
          </div>

          <div className="space-y-5">
            {active.questions.map((qn: any, idx: number) => {
              let opts: string[] = [];
              try { opts = qn.optionsJson ? JSON.parse(qn.optionsJson) : []; } catch { opts = []; }
              return (
                <div key={qn.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-indigo-600">
                    <span>Question {idx + 1} • {qn.questionType} • {qn.difficulty}</span>
                    <span>{qn.marks} marks</span>
                  </div>
                  <div className="font-semibold text-sm">{qn.prompt}</div>
                  {opts.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {opts.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((a) => ({ ...a, [String(qn.id)]: opt }))}
                          className={`p-3 rounded-xl border text-left text-xs font-semibold transition ${
                            answers[String(qn.id)] === opt
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      value={answers[String(qn.id)] || ''}
                      onChange={(e) => setAnswers((a) => ({ ...a, [String(qn.id)]: e.target.value }))}
                      placeholder="Type your answer..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3">
            <button onClick={() => setActive(null)} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">Cancel</button>
            <button onClick={submit} className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold">
              Submit & Grade
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
