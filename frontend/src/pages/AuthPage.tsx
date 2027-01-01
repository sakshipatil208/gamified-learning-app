import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles, ShieldCheck, ArrowRight, KeyRound, Globe, Mail, Lock,
  Eye, EyeOff, User as UserIcon, Rocket, Star, BookOpen, Gamepad2,
  Bot, Users, GraduationCap, Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n, Lang } from '../context/I18nContext';
import { api } from '../lib/api';
import { DEMO_BOARDS, DEMO_CLASSES } from '../lib/demoFallback';

const DEMO_ACCOUNTS = [
  { label: 'Student', sub: 'Class 5 • Playful', email: 'student@eduquest.demo', emoji: '👨‍🚀', color: 'from-amber-400/25 to-orange-500/25 border-amber-300/40' },
  { label: 'Explorer', sub: 'Class 8 • CBSE', email: 'explorer@eduquest.demo', emoji: '🧑‍🔬', color: 'from-sky-400/25 to-indigo-500/25 border-sky-300/40' },
  { label: 'Parent', sub: 'Controls & Reports', email: 'parent@eduquest.demo', emoji: '👪', color: 'from-emerald-400/25 to-teal-500/25 border-emerald-300/40' },
  { label: 'Teacher', sub: 'Batches & Quizzes', email: 'teacher@eduquest.demo', emoji: '🎓', color: 'from-purple-400/25 to-fuchsia-500/25 border-purple-300/40' },
  { label: 'Admin', sub: 'Syllabus & Audit', email: 'admin@eduquest.demo', emoji: '🛡️', color: 'from-rose-400/25 to-pink-500/25 border-rose-300/40' },
];

const STARS = [
  { top: '8%', left: '12%', size: 3, delay: 0 },
  { top: '18%', left: '42%', size: 2, delay: 0.6 },
  { top: '12%', left: '78%', size: 4, delay: 1.1 },
  { top: '34%', left: '9%', size: 2, delay: 0.4 },
  { top: '48%', left: '91%', size: 3, delay: 1.5 },
  { top: '72%', left: '18%', size: 3, delay: 0.9 },
  { top: '85%', left: '54%', size: 2, delay: 0.2 },
  { top: '78%', left: '84%', size: 4, delay: 1.3 },
];

export default function AuthPage() {
  const { login, register } = useAuth();
  const { t, lang, setLang } = useI18n();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('student@eduquest.demo');
  const [password, setPassword] = useState('EduQuest@123');
  const [showPw, setShowPw] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'PARENT' | 'TEACHER'>('STUDENT');
  const [boardId, setBoardId] = useState<string>('');
  const [classId, setClassId] = useState<string>('');
  const [parentalConsent, setParentalConsent] = useState(true);
  const [boards, setBoards] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoTokenShown, setDemoTokenShown] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/curriculum/boards').then((r) => {
      const list = Array.isArray(r.data) && r.data.length > 0 ? r.data : DEMO_BOARDS;
      setBoards(list);
      if (list[0]) setBoardId(String(list[0].id));
    }).catch(() => {
      setBoards(DEMO_BOARDS);
      setBoardId(String(DEMO_BOARDS[0].id));
    });
    api.get('/curriculum/classes').then((r) => {
      const list = Array.isArray(r.data) && r.data.length > 0 ? r.data : DEMO_CLASSES;
      setClasses(list);
      const c5 = list.find((c: any) => c.code === 'CLASS_5') || list[0];
      if (c5) setClassId(String(c5.id));
    }).catch(() => {
      setClasses(DEMO_CLASSES);
      const c5 = DEMO_CLASSES.find((c) => c.code === 'CLASS_5') || DEMO_CLASSES[0];
      setClassId(String(c5.id));
    });
  }, []);

  const redirectByRole = (r: string) => {
    if (r === 'PARENT') navigate('/parent');
    else if (r === 'TEACHER') navigate('/teacher');
    else if (r === 'ADMIN') navigate('/admin');
    else navigate('/student');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        redirectByRole(u.role);
      } else if (mode === 'register') {
        if (fullName.trim().length < 2) {
          setError('Please enter your full name (at least 2 characters).');
          setBusy(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters long.');
          setBusy(false);
          return;
        }
        const u = await register({
          email,
          password,
          fullName: fullName.trim(),
          role,
          preferredLanguage: lang,
          boardId: boardId ? Number(boardId) : undefined,
          classId: classId ? Number(classId) : undefined,
          parentalConsent,
        });
        redirectByRole(u.role);
      } else {
        if (!demoTokenShown) {
          const { data } = await api.post('/auth/forgot-password', { email });
          setInfo(data.message);
          if (data.demoResetToken) {
            setDemoTokenShown(data.demoResetToken);
            setResetToken(data.demoResetToken);
          }
        } else {
          const { data } = await api.post('/auth/reset-password', { token: resetToken, newPassword });
          setInfo(data.message);
          setMode('login');
          setDemoTokenShown('');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Request failed. Please check that the backend is running on port 8085.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0b1026] flex items-center justify-center p-4 lg:p-8">
      {/* Animated Cosmic Nebula Blobs */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-28 -left-28 w-[420px] h-[420px] rounded-full bg-indigo-600/35 blur-[100px]"
      />
      <motion.div
        animate={{ scale: [1, 1.2, 1], x: [0, -25, 0], y: [0, 25, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-fuchsia-600/30 blur-[110px]"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[320px] h-[320px] rounded-full bg-amber-400/15 blur-[100px]"
      />

      {/* Twinkling Stars */}
      {STARS.map((st, idx) => (
        <motion.div
          key={idx}
          animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.4, 1] }}
          transition={{ duration: 2.8 + idx * 0.3, repeat: Infinity, delay: st.delay }}
          className="pointer-events-none absolute rounded-full bg-white"
          style={{ top: st.top, left: st.left, width: st.size, height: st.size }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-6xl grid lg:grid-cols-12 rounded-[2rem] overflow-hidden shadow-[0_30px_90px_-15px_rgba(79,70,229,0.45)] border border-white/15 bg-white/5 backdrop-blur-2xl"
      >
        {/* Left Universe Showcase */}
        <div className="lg:col-span-7 p-7 sm:p-10 text-white flex flex-col justify-between bg-gradient-to-br from-indigo-600/35 via-purple-700/25 to-fuchsia-600/20 relative overflow-hidden">
          {/* Decorative Floating Planet */}
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute -right-10 top-24 w-36 h-36 rounded-full items-center justify-center shadow-2xl opacity-90 pointer-events-none"
            style={{ background: 'radial-gradient(circle at 30% 30%, #fde68a, #6366f1 55%, #1e1b4b)' }}
          >
            <div className="w-48 h-8 rounded-full border-2 border-amber-200/40 rotate-[-18deg]" />
          </motion.div>

          <div className="relative z-10">
            {/* Brand Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}lumiland-logo.jpg`}
                  alt="LumiLand Logo"
                  className="w-12 h-12 rounded-2xl object-cover shadow-lg shadow-indigo-500/40 border border-white/25"
                />
                <div>
                  <h1 className="font-display font-extrabold text-xl tracking-tight">{t('brand')}</h1>
                  <p className="text-xs text-indigo-200 font-medium">{t('tagline')}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl px-2.5 py-1.5 transition">
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Lang)}
                  className="bg-transparent text-xs font-bold text-white outline-none cursor-pointer"
                  aria-label="Language"
                >
                  <option className="text-slate-900" value="en">EN</option>
                  <option className="text-slate-900" value="mr">मराठी</option>
                  <option className="text-slate-900" value="hi">हिंदी</option>
                </select>
              </div>
            </div>

            {/* Hero Headline */}
            <div className="mt-9 max-w-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-amber-200 mb-4">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span>Nursery to 10th Standard • MSB, CBSE & More</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight">
                Where Every Lesson Feels Like an{' '}
                <span className="bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                  Adventure.
                </span>
              </h2>
              <p className="mt-4 text-sm text-indigo-100/90 leading-relaxed">
                Blast off through animated subject planets, master chapters with our 20-section learning engine, play 15 interactive game worlds, and learn safely with a multilingual AI Study Buddy.
              </p>
            </div>

            {/* Feature Pills */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { icon: Gamepad2, title: '15 Game Worlds', sub: 'XP, Coins & Combos', color: 'text-amber-300' },
                { icon: BookOpen, title: '20-Part Lessons', sub: 'Notes & Flashcards', color: 'text-emerald-300' },
                { icon: Bot, title: 'Safe AI Tutor', sub: 'EN • मराठी • हिंदी', color: 'text-pink-300' },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="p-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                    <Icon className={`w-4 h-4 ${f.color} mb-1.5`} />
                    <div className="font-bold">{f.title}</div>
                    <div className="text-[11px] text-indigo-100/75">{f.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Role Quick-Fill Cards */}
          <div className="mt-8 pt-5 border-t border-white/15 relative z-10">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] uppercase tracking-wider text-indigo-200 font-extrabold">
                Instant Demo Login (Password: EduQuest@123)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-bold">Non-Prod</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {DEMO_ACCOUNTS.map((d) => {
                const active = mode === 'login' && email === d.email;
                return (
                  <motion.button
                    key={d.email}
                    type="button"
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { setMode('login'); setEmail(d.email); setPassword('EduQuest@123'); setError(''); }}
                    className={`p-2.5 rounded-2xl bg-gradient-to-br ${d.color} border text-left transition ${
                      active ? 'ring-2 ring-amber-300 shadow-lg' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="text-lg leading-none">{d.emoji}</div>
                    <div className="text-xs font-extrabold mt-1.5">{d.label}</div>
                    <div className="text-[9px] text-white/80 truncate">{d.sub}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Glass Login / Register Form */}
        <div className="lg:col-span-5 p-7 sm:p-10 bg-white dark:bg-cosmos-900 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              {mode === 'login' ? (
                <><Rocket className="w-6 h-6 text-indigo-600" /> Welcome Back!</>
              ) : mode === 'register' ? (
                <><Sparkles className="w-6 h-6 text-purple-600" /> Join the Universe</>
              ) : (
                <><KeyRound className="w-6 h-6 text-amber-500" /> Recover Account</>
              )}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in to continue your learning streak and missions.'
                : mode === 'register'
                ? 'Create a free Student, Parent, or Teacher account.'
                : 'Generate a reset token to set a new password.'}
            </p>
          </div>

          {/* Animated Tab Switcher */}
          <div className="flex gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 mb-5">
            {([
              ['login', 'Sign In'],
              ['register', 'Sign Up'],
              ['forgot', 'Reset'],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m); setError(''); setInfo('');
                  if (m === 'register' && email.endsWith('@eduquest.demo')) {
                    setEmail(''); setPassword('');
                  }
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                  mode === m
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}
          {info && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input required value={fullName} onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-cosmos-900 transition" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">Choose Your Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      ['STUDENT', 'Student', Rocket],
                      ['PARENT', 'Parent', Users],
                      ['TEACHER', 'Teacher', GraduationCap],
                    ] as const).map(([val, lbl, Icon]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setRole(val)}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                          role === val
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-indigo-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{lbl}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {role === 'STUDENT' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold mb-1">Board</label>
                      <select value={boardId} onChange={(e) => setBoardId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
                        {boards.map((b) => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Class</label>
                      <select value={classId} onChange={(e) => setClassId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-cosmos-900 transition" />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-bold mb-1.5 text-slate-700 dark:text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input required type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-cosmos-900 transition" />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'forgot' && demoTokenShown && (
              <>
                <div>
                  <label className="block text-xs font-bold mb-1">Reset Token</label>
                  <input required value={resetToken} onChange={(e) => setResetToken(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">New Password</label>
                  <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
                </div>
              </>
            )}

            {mode === 'register' && role === 'STUDENT' && (
              <label className="flex items-start gap-2.5 text-[11px] text-slate-600 dark:text-slate-400 bg-indigo-50/60 dark:bg-indigo-950/30 p-3 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
                <input type="checkbox" checked={parentalConsent} onChange={(e) => setParentalConsent(e.target.checked)} className="mt-0.5 rounded" />
                <span>I confirm parental/guardian consent under applicable DPDP child data protection guidelines.</span>
              </label>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              disabled={busy}
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/30 transition disabled:opacity-60"
            >
              {mode === 'forgot' ? <KeyRound className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
              <span>
                {busy
                  ? 'Launching...'
                  : mode === 'login'
                  ? 'Launch LumiLand'
                  : mode === 'register'
                  ? 'Create My Account'
                  : demoTokenShown
                  ? 'Update Password'
                  : 'Send Reset Token'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              JWT + BCrypt + RBAC
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              Child-Safe & Audited
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
