import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Coins, Flame, Trophy, Orbit, TreePine, ArrowRight,
  CheckCircle2, Circle, BookOpen, Gamepad2, Bot, Sparkles, Gift, Star,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { api } from '../lib/api';
import { DEMO_OVERVIEW, DEMO_SUBJECTS } from '../lib/demoFallback';

const MASCOTS = [
  { id: 'astro', emoji: '👨‍🚀', name: 'Astro' },
  { id: 'dino', emoji: '🦖', name: 'DinoSci' },
  { id: 'cat', emoji: '🐱‍🚀', name: 'CosmoCat' },
  { id: 'bot', emoji: '🤖', name: 'SparkBot' },
  { id: 'owl', emoji: '🦉', name: 'WiseOwl' },
];

const MOODS = [
  { id: 'excited', emoji: '😄', label: 'Excited!', msg: 'Woohoo! Let’s smash a Daily Mission today!' },
  { id: 'ready', emoji: '🙂', label: 'Ready', msg: 'Awesome energy! Try a quick Math Blitz or Lesson.' },
  { id: 'curious', emoji: '🤔', label: 'Curious', msg: 'Great minds ask questions! Visit your AI Study Buddy.' },
  { id: 'chill', emoji: '😌', label: 'Chill', msg: 'Take it easy! Read flashcards or visit the Knowledge Tree.' },
];

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth();
  const { t, lang } = useI18n();
  const [overview, setOverview] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [mascot, setMascot] = useState(() => localStorage.getItem('eq_mascot') || 'astro');
  const [mood, setMood] = useState<string>('');
  const [chestOpened, setChestOpened] = useState(false);
  const [chestMsg, setChestMsg] = useState('');
  const [floatingReward, setFloatingReward] = useState('');

  const loadData = () => {
    api.get('/gamification/overview').then((r) => setOverview(r.data)).catch(() => setOverview(DEMO_OVERVIEW));
    const bId = user?.studentProfile?.boardId;
    const cId = user?.studentProfile?.classId;
    const qs = bId && cId ? `?boardId=${bId}&classId=${cId}` : '';
    api.get(`/curriculum/subjects${qs}`).then((r) => setSubjects(r.data)).catch(() => setSubjects(DEMO_SUBJECTS));
  };

  useEffect(() => { loadData(); }, [user]);

  const pickMascot = (id: string) => {
    setMascot(id);
    localStorage.setItem('eq_mascot', id);
  };

  const openDailyChest = async () => {
    if (chestOpened) return;
    setChestOpened(true);
    try {
      const { data } = await api.post('/gamification/game-complete', {
        gameModule: 'daily-chest',
        activityKey: `chest-${new Date().toISOString().slice(0, 10)}`,
        score: 100,
      });
      if (data.awarded) {
        setChestMsg(`Treasure Found! +${data.xpEarned} XP & +${data.coinsEarned} EduCoins!`);
        setFloatingReward(`+${data.xpEarned} XP  +${data.coinsEarned} 🪙`);
        setTimeout(() => setFloatingReward(''), 3000);
      } else {
        setChestMsg('You already opened today’s chest! Come back tomorrow for more loot.');
      }
      refreshUser();
      loadData();
    } catch {
      setChestMsg('Keep learning to unlock treasure!');
    }
  };

  const sp = user?.studentProfile;
  const totalXp = overview?.xp ?? sp?.xp ?? 0;
  const totalCoins = overview?.coins ?? sp?.coins ?? 0;
  const level = overview?.level ?? sp?.level ?? 1;
  const xpPct = Math.min(100, Math.round(((totalXp % 200) / 200) * 100));
  const curMascot = MASCOTS.find((m) => m.id === mascot) || MASCOTS[0];
  const curMood = MOODS.find((m) => m.id === mood);

  const weeklyData = [
    { day: 'Mon', xp: 45 }, { day: 'Tue', xp: 70 }, { day: 'Wed', xp: 35 },
    { day: 'Thu', xp: 90 }, { day: 'Fri', xp: 60 }, { day: 'Sat', xp: 80 },
    { day: 'Sun', xp: Math.min(120, Math.max(25, totalXp % 120)) },
  ];

  const getLocalizedSubject = (s: any) =>
    (lang === 'mr' && s.nameMr) ? s.nameMr : (lang === 'hi' && s.nameHi) ? s.nameHi : s.name;

  return (
    <div className="space-y-6 relative">
      {/* Floating Reward Celebration */}
      <AnimatePresence>
        {floatingReward && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -25 }}
            className="fixed top-20 right-6 z-50 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-extrabold shadow-2xl flex items-center gap-2 text-sm"
          >
            <Sparkles className="w-4 h-4" /> {floatingReward}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Playful Space Adventure Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white shadow-xl"
      >
        {/* Decorative floating stars */}
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="absolute top-3 right-8 text-2xl opacity-70 pointer-events-none">✨</motion.div>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute bottom-3 right-28 text-xl opacity-60 pointer-events-none">⭐</motion.div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            {/* Bouncy Mascot Avatar */}
            <motion.div
              key={curMascot.id}
              initial={{ scale: 0.6, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              whileHover={{ scale: 1.12, rotate: 8 }}
              className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center text-5xl shadow-lg shrink-0 cursor-pointer"
            >
              {curMascot.emoji}
            </motion.div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{sp?.className || 'Explorer'} • {sp?.boardCode || 'LUMILAND'} • Code: {sp?.studentCode}</span>
              </div>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold">
                {t('welcome')}, {user?.fullName.split(' ')[0]}! 🎉
              </h1>
              <p className="text-indigo-50 text-xs sm:text-sm mt-1">
                Level {level} Adventurer — <strong>{xpPct}%</strong> to Level {level + 1}!
              </p>
              <div className="w-60 sm:w-72 h-3 bg-black/20 rounded-full mt-2.5 overflow-hidden border border-white/25">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpPct}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full bg-gradient-to-r from-amber-300 to-yellow-200 rounded-full"
                />
              </div>

              {/* Mascot Switcher */}
              <div className="flex items-center gap-1.5 mt-3">
                <span className="text-[10px] font-bold uppercase text-indigo-100 mr-1">Buddy:</span>
                {MASCOTS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => pickMascot(m.id)}
                    title={`Pick ${m.name}`}
                    className={`w-8 h-8 rounded-xl text-base flex items-center justify-center transition ${
                      mascot === m.id ? 'bg-white text-slate-900 scale-110 shadow-md' : 'bg-white/15 hover:bg-white/30'
                    }`}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Stat Pills */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <motion.div whileHover={{ y: -3 }} className="bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center min-w-[84px] border border-white/20">
              <Zap className="w-5 h-5 mx-auto text-amber-300" />
              <div className="text-xl font-extrabold mt-0.5">{totalXp}</div>
              <div className="text-[10px] font-bold uppercase text-indigo-100">XP</div>
            </motion.div>
            <motion.div whileHover={{ y: -3 }} className="bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center min-w-[84px] border border-white/20">
              <Coins className="w-5 h-5 mx-auto text-yellow-300" />
              <div className="text-xl font-extrabold mt-0.5">{totalCoins}</div>
              <div className="text-[10px] font-bold uppercase text-indigo-100">Coins</div>
            </motion.div>
            <motion.div whileHover={{ y: -3 }} className="bg-white/20 backdrop-blur-md rounded-2xl p-3 text-center min-w-[84px] border border-white/20">
              <Flame className="w-5 h-5 mx-auto text-orange-300" />
              <div className="text-xl font-extrabold mt-0.5">{overview?.currentStreak ?? 0}</div>
              <div className="text-[10px] font-bold uppercase text-indigo-100">Streak</div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Mood Check-in + Daily Treasure Chest */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-4 flex flex-col justify-between gap-2 border-2 border-purple-100 dark:border-purple-900/40">
          <div className="text-xs font-extrabold text-purple-600 uppercase">How are you feeling today?</div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <motion.button
                key={m.id}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setMood(m.id)}
                className={`px-3 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 border transition ${
                  mood === m.id
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span className="text-base">{m.emoji}</span> {m.label}
              </motion.button>
            ))}
          </div>
          {curMood && <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">{curMood.msg}</div>}
        </div>

        <motion.button
          whileHover={{ scale: chestOpened ? 1 : 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={openDailyChest}
          className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition shadow-sm ${
            chestOpened
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
              : 'bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/50 dark:to-yellow-950/40 border-amber-300 dark:border-amber-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <motion.div
              animate={chestOpened ? {} : { rotate: [0, -8, 8, -5, 5, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="text-4xl"
            >
              {chestOpened ? '🎉' : '🎁'}
            </motion.div>
            <div>
              <div className="font-display font-extrabold text-sm flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-600" />
                {chestOpened ? 'Daily Chest Claimed!' : 'Tap to Open Daily Treasure Chest!'}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {chestMsg || 'Free surprise XP & EduCoins waiting for you today!'}
              </div>
            </div>
          </div>
          {!chestOpened && <span className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold shrink-0">OPEN</span>}
        </motion.button>
      </div>

      {/* Big Friendly Adventure Portals */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { to: '/galaxy', emoji: '🪐', label: 'Learning Galaxy', sub: 'Fly to planets', xp: 'Explore', icon: Orbit, color: 'from-indigo-500 to-blue-500' },
          { to: '/games', emoji: '🎮', label: '15 Game Worlds', sub: 'Blitz, Lab & City', xp: '+40 XP', icon: Gamepad2, color: 'from-amber-500 to-orange-500' },
          { to: '/curriculum', emoji: '📚', label: 'Magic Lessons', sub: 'Full syllabus', xp: '+35 XP', icon: BookOpen, color: 'from-emerald-500 to-teal-500' },
          { to: '/ai-tutor', emoji: '🤖', label: 'AI Study Buddy', sub: 'Ask anything!', xp: 'Hint Mode', icon: Bot, color: 'from-purple-500 to-pink-500' },
        ].map((c) => (
          <motion.div key={c.to} whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to={c.to} className={`block p-4 rounded-3xl bg-gradient-to-br ${c.color} text-white shadow-md h-full`}>
              <div className="flex items-start justify-between">
                <span className="text-3xl">{c.emoji}</span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/25">{c.xp}</span>
              </div>
              <div className="font-display font-extrabold text-sm mt-3">{c.label}</div>
              <div className="text-[11px] text-white/90">{c.sub}</div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Daily Quests + Living Knowledge Tree */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-lg flex items-center gap-2">🎯 {t('dailyMissions')}</h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {overview?.dailyMissionDate || new Date().toISOString().slice(0, 10)} • Rotates Daily
            </span>
          </div>
          <div className="space-y-3">
            {(overview?.missions || []).map((m: any) => {
              const targetUrl = m.code?.includes('QUIZ') ? '/quizzes' : m.code?.includes('GAME') ? '/games' : '/curriculum';
              const pct = Math.min(100, Math.round(((m.currentCount || 0) / Math.max(1, m.targetCount)) * 100));
              return (
                <div key={m.id} className="p-3.5 rounded-2xl border-2 border-slate-100 dark:border-slate-800 hover:border-indigo-300 transition flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {m.completed
                      ? <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                      : <Circle className="w-6 h-6 text-slate-300 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{m.title}</div>
                      <div className="text-xs text-slate-500 truncate">{m.description}</div>
                      <div className="w-full max-w-[180px] h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-extrabold text-indigo-600">+{m.xpReward} XP</div>
                      <div className="text-[11px] font-bold text-amber-600">+{m.coinReward} 🪙</div>
                    </div>
                    {!m.completed && (
                      <Link to={targetUrl} className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">
                        Go!
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Living Knowledge Tree */}
        <div className="glass-card p-5 flex flex-col justify-between border-2 border-emerald-100 dark:border-emerald-900/40">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TreePine className="w-5 h-5 text-emerald-600" />
              <h2 className="font-display font-extrabold text-lg">{t('knowledgeTree')}</h2>
            </div>
            <div className="relative h-44 rounded-2xl bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 dark:from-slate-800 dark:to-emerald-950/50 flex items-center justify-center overflow-hidden">
              <motion.svg
                animate={{ rotate: [0, 1.5, -1.5, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                viewBox="0 0 200 160"
                className="w-48 h-40 origin-bottom"
              >
                <rect x="92" y="95" width="16" height="55" rx="6" fill="#7c4a2d" />
                <circle cx="100" cy="70" r="38" fill="#10b981" />
                <circle cx="72" cy="82" r="24" fill="#059669" />
                <circle cx="128" cy="82" r="24" fill="#34d399" />
                <circle cx="88" cy="60" r="6" fill="#f59e0b" />
                <circle cx="115" cy="74" r="6" fill="#f43f5e" />
                <circle cx="102" cy="48" r="5" fill="#fbbf24" />
              </motion.svg>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="font-extrabold text-base">{overview?.knowledgeTree?.branches ?? 1}</div>
                <div className="text-slate-500">Branches</div>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
                <div className="font-extrabold text-base text-emerald-600">{overview?.knowledgeTree?.leaves ?? 0}</div>
                <div className="text-slate-500">Leaves</div>
              </div>
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40">
                <div className="font-extrabold text-base text-amber-600">{overview?.knowledgeTree?.fruits ?? 0}</div>
                <div className="text-slate-500">Fruits</div>
              </div>
            </div>
          </div>
          <Link to="/curriculum" className="mt-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1">
            Grow Your Tree <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Subject Planets + Weekly XP & Trophy Case */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-lg">🪐 {t('subjects')}</h2>
            <Link to="/curriculum" className="text-xs font-bold text-indigo-600 hover:underline">Explore All →</Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {subjects.map((s, idx) => (
              <motion.div key={s.id} whileHover={{ y: -2, scale: 1.01 }}>
                <Link
                  to={`/curriculum?subjectId=${s.id}`}
                  className="p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 hover:border-indigo-400 transition flex items-center gap-3 bg-white/70 dark:bg-cosmos-900/70"
                >
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2.8 + idx * 0.3, repeat: Infinity }}
                    className="w-12 h-12 rounded-full shrink-0 shadow-md flex items-center justify-center text-white"
                    style={{ background: `radial-gradient(circle at 30% 30%, #ffffff55, ${s.planetColor || '#6366f1'} 65%, #0f172a)` }}
                  >
                    <Star className="w-4 h-4" />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm truncate">{getLocalizedSubject(s)}</div>
                    <div className="text-xs text-slate-500">Planet {s.planetName}</div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    s.verificationStatus === 'VERIFIED'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  }`}>
                    {s.verificationStatus === 'VERIFIED' ? t('verified') : t('pendingVerification')}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="glass-card p-5 space-y-4">
          <h2 className="font-display font-extrabold text-lg">🚀 Weekly XP Rocket</h2>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="xp" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-extrabold"><Trophy className="w-4 h-4 text-amber-500" /> Trophy Case ({overview?.achievements?.length || 0})</span>
              <Link to="/profile" className="text-indigo-600 font-bold hover:underline">All badges</Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(overview?.achievements || []).length === 0 ? (
                <span className="text-[11px] text-slate-500">Complete a game or quiz to unlock your first badge!</span>
              ) : (
                overview.achievements.slice(0, 4).map((a: any) => (
                  <span key={a.code} className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-[10px] font-bold">
                    🏆 {a.title}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
