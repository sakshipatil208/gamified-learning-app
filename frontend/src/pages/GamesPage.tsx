import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2, FlaskConical, Code2, Building2, Coins, Leaf, Lightbulb,
  Mic, Briefcase, Search, Clock, TreePine, Orbit, Zap, Calculator,
  Type, Grid3X3, Volume2, VolumeX, Sparkles, Flame, Trophy, RefreshCw,
  ArrowRight, CheckCircle2, Star,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  GradeTier, TIER_META, detectGradeTier, generateMathQuestion,
  SCRAMBLE_BY_TIER, MYSTERY_BY_TIER, SPEAKING_BY_TIER, pickNextNonRepeating,
} from '../lib/gradeLevel';

type GameDef = {
  id: string;
  title: string;
  desc: string;
  category: string;
  xpTag: string;
  icon: any;
  color: string;
};

const GAMES: GameDef[] = [
  { id: 'math-blitz', title: 'Math Speed Blitz', desc: '30s rapid-fire combo arcade!', category: 'Arcade', xpTag: '+40 XP', icon: Calculator, color: 'from-violet-600 to-indigo-600' },
  { id: 'word-scramble', title: 'Word Scramble Quest', desc: 'Unscramble science & math words.', category: 'Arcade', xpTag: '+35 XP', icon: Type, color: 'from-pink-600 to-rose-500' },
  { id: 'memory-match', title: 'Cosmic Memory Match', desc: 'Flip & match 6 cosmic pairs.', category: 'Arcade', xpTag: '+40 XP', icon: Grid3X3, color: 'from-cyan-500 to-blue-600' },
  { id: 'science-lab', title: 'Virtual Science Lab', desc: 'Launch rockets with F = m × a!', category: 'STEM', xpTag: '+35 XP', icon: FlaskConical, color: 'from-blue-500 to-cyan-500' },
  { id: 'codequest', title: 'CodeQuest Rover', desc: 'Program logic blocks to the star.', category: 'Coding', xpTag: '+40 XP', icon: Code2, color: 'from-indigo-500 to-purple-500' },
  { id: 'city', title: 'Build Learning City', desc: 'Spend EduCoins to grow your skyline.', category: 'Strategy', xpTag: 'Persistent', icon: Building2, color: 'from-amber-500 to-orange-500' },
  { id: 'smart-money', title: 'Smart Money World', desc: 'Balance ₹100 pocket budget.', category: 'Finance', xpTag: '+35 XP', icon: Coins, color: 'from-emerald-500 to-teal-500' },
  { id: 'eco-warriors', title: 'Eco Warriors', desc: 'Heal Earth to 100% with smart choices.', category: 'Nature', xpTag: '+40 XP', icon: Leaf, color: 'from-green-500 to-lime-500' },
  { id: 'mystery', title: 'Mystery Missions', desc: 'Solve 3 detective learning cases.', category: 'Reasoning', xpTag: '+40 XP', icon: Search, color: 'from-rose-500 to-pink-500' },
  { id: 'time-travel', title: 'Time Travel Classroom', desc: 'Jump across 5 discovery eras.', category: 'History', xpTag: '+35 XP', icon: Clock, color: 'from-violet-500 to-fuchsia-500' },
  { id: 'inventor', title: 'Inventor Studio', desc: 'Engineer a strong solar bridge.', category: 'Design', xpTag: '+35 XP', icon: Lightbulb, color: 'from-yellow-500 to-amber-500' },
  { id: 'confidence', title: 'Confidence Academy', desc: '30s speaking challenge & timer.', category: 'Speaking', xpTag: '+35 XP', icon: Mic, color: 'from-pink-500 to-rose-500' },
  { id: 'careers', title: 'Career Explorer', desc: 'Match your superpowers to careers.', category: 'Careers', xpTag: '+30 XP', icon: Briefcase, color: 'from-sky-500 to-indigo-500' },
  { id: 'knowledge-tree', title: 'Knowledge Tree', desc: 'Grow leaves & fruits via mastery.', category: 'Mastery', xpTag: 'Live Sync', icon: TreePine, color: 'from-emerald-600 to-green-500' },
  { id: 'galaxy', title: 'Learning Galaxy', desc: 'Fly straight to subject planets.', category: 'Explore', xpTag: 'Live Sync', icon: Orbit, color: 'from-slate-700 to-indigo-600' },
];

const SCRAMBLE_WORDS = [
  { word: 'GRAVITY', hint: 'Force that pulls objects toward Earth' },
  { word: 'FRACTION', hint: 'Equal part of a whole like 3/4' },
  { word: 'OXYGEN', hint: 'Gas plants release during photosynthesis' },
  { word: 'PLANET', hint: 'Orbits a star in our solar system' },
  { word: 'ALGORITHM', hint: 'Step-by-step instructions to solve a problem' },
  { word: 'CHLOROPHYLL', hint: 'Green pigment found in plant leaves' },
];

const MEMORY_SYMBOLS = ['🚀', '🪐', '⚛️', '🌿', '🧬', '📐'];

const ECO_CHOICES = [
  { q: 'How should you light up a neighborhood park?', good: 'Solar LED lamps', bad: 'Coal floodlights' },
  { q: 'What is best for fruit & vegetable peels?', good: 'Home compost pit', bad: 'Burn in open air' },
  { q: 'How to travel 1 km to school?', good: 'Walk or cycle', bad: 'Solo idling car' },
];

const MYSTERY_CASES = [
  { title: 'Case #1: The Missing Slice', clue: 'A cake had 8 equal slices. Aarav ate 3 and Meera ate 2. What fraction is LEFT?', opts: ['3/8', '5/8', '2/8', '1/8'], ans: '3/8', hint: 'Subtract eaten slices from 8!' },
  { title: 'Case #2: Number Lock', clue: 'Find the next number in the secret code: 2, 4, 8, 16, ___', opts: ['24', '30', '32', '20'], ans: '32', hint: 'Each number doubles!' },
  { title: 'Case #3: Botanical Clue', clue: 'Which gas did the mystery leaf take IN from air to make glucose?', opts: ['Carbon Dioxide', 'Helium', 'Nitrogen', 'Neon'], ans: 'Carbon Dioxide', hint: 'Starts with C!' },
];

const ERAS = [
  { year: '3000 BCE', title: 'Ancient Astronomy', fact: 'Babylonians & Indian scholars mapped stars and invented early calendars.', q: 'Which shape best describes a planet’s orbit?', a: 'Ellipse' },
  { year: '1440 CE', title: 'Printing Press', fact: 'Gutenberg’s movable type made books affordable for millions of learners.', q: 'Why did printing help science grow fast?', a: 'Faster sharing of ideas' },
  { year: '1769 CE', title: 'Steam Engine Era', fact: 'Steam power transformed trains, ships, and factories across the world.', q: 'What boils to push steam pistons?', a: 'Water' },
  { year: '1879 CE', title: 'Age of Electricity', fact: 'Electric light bulbs and power grids lit up cities and schools at night.', q: 'SI unit of electric current?', a: 'Ampere' },
  { year: '1969 CE', title: 'Space Exploration', fact: 'Humanity walked on the Moon and launched satellites for global learning.', q: 'First natural satellite of Earth?', a: 'Moon' },
];

const SPEAKING_PROMPTS = [
  'Describe your favorite planet and why you would visit it.',
  'Explain how saving pocket money helps you achieve a goal.',
  'Teach a 5-year-old what gravity does in 2 sentences.',
  'Share one invention you wish existed to help our Earth.',
];

const CAREERS = [
  { tag: 'Tech', role: 'AI & Robotics Engineer', desc: 'Builds helpful robots, apps, and smart tools.' },
  { tag: 'Nature', role: 'Climate & Eco Scientist', desc: 'Protects forests, oceans, and clean energy.' },
  { tag: 'Math', role: 'Space Mission Analyst', desc: 'Calculates rocket trajectories to the Moon & Mars.' },
  { tag: 'Art', role: 'Game & Animation Designer', desc: 'Creates colorful worlds and interactive stories.' },
  { tag: 'Helping', role: 'Pediatric Doctor / Teacher', desc: 'Helps children stay healthy, curious, and strong.' },
];

const CITY_BUILDINGS = [
  { name: 'Science Lab', cost: 40, icon: '🔬' },
  { name: 'Observatory', cost: 60, icon: '🔭' },
  { name: 'Solar Park', cost: 30, icon: '☀️' },
  { name: 'Coding Hub', cost: 50, icon: '💻' },
  { name: 'Eco Dome', cost: 45, icon: '🌿' },
  { name: 'Spaceport', cost: 90, icon: '🚀' },
];

const playTone = (enabled: boolean, freq = 660, duration = 0.14) => {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch { /* ignore */ }
};

export default function GamesPage() {
  const { user, refreshUser } = useAuth();
  const [active, setActive] = useState('math-blitz');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [soundOn, setSoundOn] = useState(true);
  const [rewardMsg, setRewardMsg] = useState('');
  const [toast, setToast] = useState<{ xp: number; coins: number } | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [wheelBonus, setWheelBonus] = useState<string>('');
  const [spinning, setSpinning] = useState(false);

  // Math Speed Blitz
  const [mathRunning, setMathRunning] = useState(false);
  const [mathTime, setMathTime] = useState(30);
  const [mathScore, setMathScore] = useState(0);
  const [mathCombo, setMathCombo] = useState(0);
  const [mathQ, setMathQ] = useState<{ prompt: string; ans: number; opts: number[] } | null>(null);
  const [tier, setTier] = useState<GradeTier>(() =>
    detectGradeTier(user?.studentProfile?.className, user?.studentProfile?.classStage)
  );

  // Word Scramble
  const [scrambleIdx, setScrambleIdx] = useState(0);
  const [scrambleInput, setScrambleInput] = useState('');
  const [scrambleMsg, setScrambleMsg] = useState('');

  // Memory Match
  const [cards, setCards] = useState<{ id: number; sym: string; flipped: boolean; matched: boolean }[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  // Science Lab
  const [mass, setMass] = useState(5);
  const [accel, setAccel] = useState(4);
  const [launched, setLaunched] = useState(false);

  // CodeQuest
  const [commands, setCommands] = useState<string[]>([]);
  const [roverPos, setRoverPos] = useState(0);

  // Smart Money
  const [budgetSaved, setBudgetSaved] = useState(40);
  const [budgetNeeds, setBudgetNeeds] = useState(40);

  // Eco Warriors
  const [ecoStep, setEcoStep] = useState(0);
  const [earthHealth, setEarthHealth] = useState(40);

  // Mystery Missions
  const [caseIdx, setCaseIdx] = useState(0);
  const [mysteryAns, setMysteryAns] = useState('');

  // Time Travel
  const [eraIdx, setEraIdx] = useState(0);

  // Inventor Studio
  const [invFrame, setInvFrame] = useState('Bamboo Composite');
  const [invPower, setInvPower] = useState('Solar Panels');
  const [invSafe, setInvSafe] = useState('Flex Dampers');

  // Confidence Academy
  const [promptIdx, setPromptIdx] = useState(0);
  const [speakSec, setSpeakSec] = useState(30);
  const [speaking, setSpeaking] = useState(false);

  // Career Explorer
  const [pickedTags, setPickedTags] = useState<string[]>(['Tech']);

  // City
  const [buildings, setBuildings] = useState<string[]>(() => {
    try { return JSON.parse(user?.studentProfile?.cityStateJson || '{}').buildings || ['Library']; }
    catch { return ['Library']; }
  });

  useEffect(() => {
    api.get('/gamification/overview').then((r) => setOverview(r.data)).catch(() => {});
    resetMemory();
  }, []);

  // Timers
  useEffect(() => {
    if (!mathRunning) return;
    if (mathTime <= 0) {
      setMathRunning(false);
      if (mathScore > 0) claimGameReward('math-blitz', Math.min(100, mathScore * 12));
      return;
    }
    const id = setInterval(() => setMathTime((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [mathRunning, mathTime]);

  useEffect(() => {
    if (!speaking) return;
    if (speakSec <= 0) {
      setSpeaking(false);
      claimGameReward('confidence', 90);
      return;
    }
    const id = setInterval(() => setSpeakSec((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [speaking, speakSec]);

  const makeMathQ = () => {
    setMathQ((prev) => generateMathQuestion(tier, prev?.prompt));
  };

  const startMathBlitz = () => {
    setMathScore(0); setMathCombo(0); setMathTime(30); setMathRunning(true);
    makeMathQ(); playTone(soundOn, 520, 0.12);
  };

  const answerMath = (val: number) => {
    if (!mathQ || !mathRunning) return;
    if (val === mathQ.ans) {
      const nextCombo = mathCombo + 1;
      setMathCombo(nextCombo);
      setMathScore((s) => s + (nextCombo >= 3 ? 2 : 1));
      playTone(soundOn, 660 + nextCombo * 60, 0.1);
    } else {
      setMathCombo(0);
      playTone(soundOn, 220, 0.18);
    }
    makeMathQ();
  };

  const resetMemory = () => {
    const deck = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS]
      .sort(() => Math.random() - 0.5)
      .map((sym, i) => ({ id: i, sym, flipped: false, matched: false }));
    setCards(deck); setFlippedIds([]); setMoves(0);
  };

  const flipCard = (id: number) => {
    if (flippedIds.length === 2) return;
    const target = cards.find((c) => c.id === id);
    if (!target || target.flipped || target.matched) return;
    playTone(soundOn, 540, 0.08);
    const updated = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c));
    const nextFlipped = [...flippedIds, id];
    setCards(updated);
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [c1, c2] = nextFlipped.map((fid) => updated.find((x) => x.id === fid)!);
      if (c1.sym === c2.sym) {
        playTone(soundOn, 880, 0.15);
        setTimeout(() => {
          setCards((prev) => {
            const matched = prev.map((c) => (c.id === c1.id || c.id === c2.id ? { ...c, matched: true } : c));
            if (matched.every((c) => c.matched)) claimGameReward('memory-match', 100);
            return matched;
          });
          setFlippedIds([]);
        }, 350);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === c1.id || c.id === c2.id ? { ...c, flipped: false } : c)));
          setFlippedIds([]);
        }, 650);
      }
    }
  };

  const claimGameReward = async (module: string, score = 90) => {
    try {
      const { data } = await api.post('/gamification/game-complete', {
        gameModule: module,
        activityKey: `${module}-${new Date().toISOString().slice(0, 10)}`,
        score,
      });
      setRewardMsg(data.message + (data.awarded ? ` (+${data.xpEarned} XP, +${data.coinsEarned} Coins)` : ''));
      if (data.awarded) {
        playTone(soundOn, 784, 0.15);
        setTimeout(() => playTone(soundOn, 1046, 0.2), 140);
        setToast({ xp: data.xpEarned, coins: data.coinsEarned });
        setTimeout(() => setToast(null), 3200);
      }
      refreshUser();
      api.get('/gamification/overview').then((r) => setOverview(r.data)).catch(() => {});
    } catch (e: any) {
      setRewardMsg(e.response?.data?.message || 'Sign in as a Student to save XP and Coins!');
    }
  };

  const buildStructure = async (name: string, cost: number) => {
    if (buildings.includes(name)) return;
    const next = [...buildings, name];
    try {
      await api.post('/gamification/city', { cost, cityStateJson: JSON.stringify({ buildings: next }) });
      setBuildings(next);
      playTone(soundOn, 820, 0.18);
      setRewardMsg(`Built ${name} for ${cost} EduCoins! Your city is booming!`);
      refreshUser();
    } catch (e: any) {
      setRewardMsg(e.response?.data?.message || 'Not enough EduCoins! Play more games to earn coins.');
    }
  };

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true); setWheelBonus('');
    playTone(soundOn, 480, 0.12);
    const picks = ['math-blitz', 'word-scramble', 'memory-match', 'eco-warriors', 'codequest', 'mystery'];
    setTimeout(() => {
      const pickId = picks[Math.floor(Math.random() * picks.length)];
      const found = GAMES.find((g) => g.id === pickId)!;
      setWheelBonus(`Bonus Quest: ${found.title}!`);
      setActive(pickId);
      setSpinning(false);
      playTone(soundOn, 920, 0.18);
    }, 850);
  };

  const nextScramble = () => {
    const list = SCRAMBLE_BY_TIER[tier];
    setScrambleIdx((cur) => pickNextNonRepeating(`scramble_${tier}`, list.length, cur));
    setScrambleInput('');
  };

  const nextMystery = () => {
    const list = MYSTERY_BY_TIER[tier];
    setCaseIdx((cur) => pickNextNonRepeating(`mystery_${tier}`, list.length, cur));
    setMysteryAns('');
  };

  const nextSpeaking = () => {
    const list = SPEAKING_BY_TIER[tier];
    setPromptIdx((cur) => pickNextNonRepeating(`speak_${tier}`, list.length, cur));
  };

  const scrambleList = SCRAMBLE_BY_TIER[tier];
  const curScramble = scrambleList[scrambleIdx % scrambleList.length];
  const scrambledText = curScramble.word.split('').sort((a, b) => a.localeCompare(b)).join(' ');
  const mysteryList = MYSTERY_BY_TIER[tier];
  const curCase = mysteryList[caseIdx % mysteryList.length];
  const speakingList = SPEAKING_BY_TIER[tier];
  const curPrompt = speakingList[promptIdx % speakingList.length];
  const categories = ['All', 'Arcade', 'STEM', 'Coding', 'Strategy', 'Finance', 'Nature', 'Reasoning', 'History'];
  const filteredGames = categoryFilter === 'All' ? GAMES : GAMES.filter((g) => g.category === categoryFilter);
  const sp = user?.studentProfile;
  const xpPct = Math.min(100, Math.round((((overview?.xp ?? sp?.xp ?? 0) % 200) / 200) * 100));
  const tierMeta = TIER_META[tier];

  return (
    <div className="space-y-6 relative">
      {/* Floating XP / Coin Celebration Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 right-6 z-50 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xl flex items-center gap-3 font-extrabold text-sm"
          >
            <Sparkles className="w-5 h-5" />
            <span>+{toast.xp} XP &nbsp;•&nbsp; +{toast.coins} Coins!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gamified Hero HUD */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-indigo-700 via-purple-700 to-fuchsia-600 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold uppercase tracking-wider mb-1">
            <Gamepad2 className="w-4 h-4" /> EduQuest Arcade • 15 Interactive Worlds
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold">Play, Discover & Level Up!</h1>
          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-white/15 flex items-center gap-1.5"><Trophy className="w-3.5 h-3.5 text-amber-300" /> Level {overview?.level ?? sp?.level ?? 1}</span>
            <span className="px-3 py-1 rounded-full bg-white/15 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-yellow-300" /> {overview?.xp ?? sp?.xp ?? 0} XP</span>
            <span className="px-3 py-1 rounded-full bg-white/15 flex items-center gap-1.5"><Coins className="w-3.5 h-3.5 text-amber-300" /> {overview?.coins ?? sp?.coins ?? 0} Coins</span>
            <span className="px-3 py-1 rounded-full bg-white/15 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-orange-300" /> {overview?.currentStreak ?? 0}-Day Streak</span>
          </div>
          <div className="w-64 h-2 bg-white/20 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-amber-300 rounded-full transition-all duration-500" style={{ width: `${xpPct}%` }} />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <span className="text-[10px] font-extrabold uppercase text-indigo-100 mr-1">Difficulty Tier:</span>
            {(['FOUNDATION', 'EARLY', 'PRIMARY', 'MIDDLE', 'SECONDARY'] as GradeTier[]).map((gt) => (
              <button
                key={gt}
                onClick={() => { setTier(gt); setMathRunning(false); setScrambleIdx(0); setCaseIdx(0); setMysteryAns(''); setScrambleMsg(''); }}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition ${
                  tier === gt ? 'bg-amber-300 text-slate-900 border-amber-200 shadow-sm' : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                {TIER_META[gt].grades}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={spinWheel}
            className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold flex items-center gap-2 shadow-lg transition"
          >
            <RefreshCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            {spinning ? 'Spinning...' : 'Spin Bonus Quest'}
          </button>
          <button
            onClick={() => setSoundOn((s) => !s)}
            className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 transition"
            title="Toggle sound effects"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {(wheelBonus || rewardMsg) && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{rewardMsg || wheelBonus}</span>
        </div>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-cosmos-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Game World Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {filteredGames.map((g) => {
          const Icon = g.icon;
          const isSelected = active === g.id;
          return (
            <motion.button
              key={g.id}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setActive(g.id); setRewardMsg(''); playTone(soundOn, 500, 0.06); }}
              className={`p-3.5 rounded-2xl border text-left transition relative overflow-hidden ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-2 ring-indigo-400/40 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-cosmos-900 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-1 mb-2">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${g.color} text-white flex items-center justify-center shadow-sm`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  {g.xpTag}
                </span>
              </div>
              <div className="font-bold text-xs leading-tight">{g.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{g.desc}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Active Interactive Game Arena */}
      <div className="glass-card p-6 border-2 border-indigo-100 dark:border-indigo-900/50">
        {active === 'math-blitz' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold">Math Speed Blitz <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{tierMeta.grades} • {tierMeta.label}</span></h2>
                <p className="text-sm text-slate-500">Adapted automatically for <strong>{tierMeta.grades}</strong>! Get 3+ right in a row for <strong>2× Combo Points</strong>.</p>
              </div>
              <div className="flex gap-2 text-xs font-extrabold">
                <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800">⏱ {mathTime}s</span>
                <span className="px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-800">⭐ Score: {mathScore}</span>
                <span className="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800">🔥 Combo: {mathCombo}x</span>
              </div>
            </div>
            {!mathRunning ? (
              <button onClick={startMathBlitz} className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-extrabold text-sm shadow-lg">
                Start 30-Second Blitz!
              </button>
            ) : mathQ && (
              <div className="space-y-4">
                <div className="text-3xl sm:text-4xl font-display font-extrabold text-center py-6 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40">
                  {mathQ.prompt}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mathQ.opts.map((o) => (
                    <button key={o} onClick={() => answerMath(o)} className="py-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 text-xl font-extrabold transition">
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {active === 'word-scramble' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="font-display text-xl font-extrabold">Word Scramble Quest</h2>
            <p className="text-sm text-slate-500">Hint: <strong>{curScramble.hint}</strong></p>
            <div className="text-2xl font-mono font-extrabold tracking-widest p-5 rounded-2xl bg-pink-50 dark:bg-pink-950/30 text-pink-700 dark:text-pink-300 text-center">
              {scrambledText}
            </div>
            <div className="flex gap-2">
              <input value={scrambleInput} onChange={(e) => setScrambleInput(e.target.value.toUpperCase())} placeholder="Type unscrambled word..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold uppercase" />
              <button
                onClick={() => {
                  if (scrambleInput.trim() === curScramble.word) {
                    setScrambleMsg('Correct! Loading a brand-new unseen word...');
                    nextScramble();
                    claimGameReward('word-scramble', 95);
                  } else {
                    setScrambleMsg('Not quite! Check the hint and try again.');
                    playTone(soundOn, 230, 0.16);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold"
              >
                Check
              </button>
            </div>
            {scrambleMsg && <div className="text-xs font-bold text-indigo-600">{scrambleMsg}</div>}
          </div>
        )}

        {active === 'memory-match' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-extrabold">Cosmic Memory Match</h2>
                <p className="text-sm text-slate-500">Match all 6 cosmic symbol pairs in as few moves as possible!</p>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span>Moves: {moves}</span>
                <button onClick={resetMemory} className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800">Shuffle</button>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-2xl">
              {cards.map((c) => (
                <motion.button
                  key={c.id}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => flipCard(c.id)}
                  className={`h-20 rounded-2xl border-2 text-3xl flex items-center justify-center font-bold transition ${
                    c.matched
                      ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                      : c.flipped
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40'
                      : 'border-slate-200 dark:border-slate-700 bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                  }`}
                >
                  {c.flipped || c.matched ? c.sym : '✨'}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {active === 'science-lab' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">Virtual Science Lab: Rocket Force Simulator</h2>
            <p className="text-sm text-slate-500">Adjust Mass (kg) and Acceleration (m/s²), then launch to feel Newton’s 2nd Law (F = m × a)!</p>
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <label className="block text-sm font-semibold">Rocket Mass (m): {mass} kg
                  <input type="range" min={1} max={20} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full mt-1" />
                </label>
                <label className="block text-sm font-semibold">Thrust Acceleration (a): {accel} m/s²
                  <input type="range" min={1} max={15} value={accel} onChange={(e) => setAccel(Number(e.target.value))} className="w-full mt-1" />
                </label>
                <button onClick={() => { setLaunched(true); claimGameReward('science-lab', 95); setTimeout(() => setLaunched(false), 1800); }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-md">
                  🚀 Launch & Record Experiment
                </button>
              </div>
              <div className="rounded-2xl bg-gradient-to-b from-slate-900 to-indigo-950 text-white p-6 text-center relative overflow-hidden h-44 flex flex-col justify-center">
                <motion.div animate={{ y: launched ? -90 : 0 }} transition={{ duration: 1.2 }} className="text-5xl">🚀</motion.div>
                <div className="text-xs text-cyan-300 font-bold uppercase mt-2">Calculated Force</div>
                <div className="text-3xl font-extrabold">{mass * accel} N</div>
              </div>
            </div>
          </div>
        )}

        {active === 'codequest' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">CodeQuest: Logic Block Rover</h2>
            <p className="text-sm text-slate-500">Program the rover to reach tile <strong>4</strong> (the Golden Star)!</p>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-xl font-bold transition ${
                  roverPos === i ? 'border-indigo-600 bg-indigo-100 dark:bg-indigo-900 scale-105' : 'border-slate-200 dark:border-slate-700'
                }`}>
                  {roverPos === i ? '🤖' : i === 4 ? '⭐' : i}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
              {commands.map((cmd, idx) => <span key={idx} className="px-2 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">{cmd}</span>)}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCommands((c) => [...c, 'STEP +1'])} className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">+ STEP (+1)</button>
              <button onClick={() => setCommands((c) => [...c, 'JUMP +2'])} className="px-3 py-2 rounded-xl bg-purple-100 text-purple-800 text-xs font-bold">+ JUMP (+2)</button>
              <button onClick={() => setCommands((c) => [...c, 'BACK -1'])} className="px-3 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold">+ BACK (-1)</button>
              <button onClick={() => { setCommands([]); setRoverPos(0); }} className="px-3 py-2 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold">Reset</button>
              <button
                onClick={() => {
                  let pos = 0;
                  commands.forEach((cmd) => {
                    if (cmd === 'STEP +1') pos += 1;
                    else if (cmd === 'JUMP +2') pos += 2;
                    else pos -= 1;
                  });
                  pos = Math.max(0, Math.min(4, pos));
                  setRoverPos(pos);
                  if (pos === 4) claimGameReward('codequest', 100);
                  else playTone(soundOn, 260, 0.14);
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                ▶ Run Program
              </button>
            </div>
          </div>
        )}

        {active === 'city' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">Build Your Learning City</h2>
            <p className="text-sm text-slate-500">Available EduCoins: <strong className="text-amber-600">{user?.studentProfile?.coins ?? 0}</strong></p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-50 dark:from-slate-800 dark:to-emerald-950/30">
              {buildings.map((b) => (
                <div key={b} className="p-4 rounded-2xl bg-white/90 dark:bg-cosmos-900 border border-amber-200 text-center font-bold text-xs shadow-sm">
                  <div className="text-3xl mb-1">{CITY_BUILDINGS.find((x) => x.name === b)?.icon || '📚'}</div>
                  {b}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {CITY_BUILDINGS.map((b) => (
                <button
                  key={b.name}
                  disabled={buildings.includes(b.name)}
                  onClick={() => buildStructure(b.name, b.cost)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-white text-xs font-bold"
                >
                  {b.icon} {b.name} ({b.cost} coins)
                </button>
              ))}
            </div>
          </div>
        )}

        {active === 'smart-money' && (
          <div className="space-y-4 max-w-lg">
            <h2 className="font-display text-xl font-extrabold">Smart Money World: ₹100 Pocket Budget</h2>
            <p className="text-sm text-slate-500">Save at least <strong>₹30</strong> and keep Wants low to earn a Smart Saver bonus!</p>
            <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-200">
              <div className="bg-emerald-500 h-full" style={{ width: `${budgetSaved}%` }} />
              <div className="bg-indigo-500 h-full" style={{ width: `${budgetNeeds}%` }} />
              <div className="bg-rose-400 h-full" style={{ width: `${Math.max(0, 100 - budgetSaved - budgetNeeds)}%` }} />
            </div>
            <div className="space-y-3 text-sm font-semibold">
              <label className="block">💚 Savings: ₹{budgetSaved}
                <input type="range" min={0} max={100} value={budgetSaved} onChange={(e) => setBudgetSaved(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block">📘 Needs (Books/Food): ₹{budgetNeeds}
                <input type="range" min={0} max={100 - budgetSaved} value={budgetNeeds} onChange={(e) => setBudgetNeeds(Number(e.target.value))} className="w-full" />
              </label>
              <div>🎮 Wants: ₹{Math.max(0, 100 - budgetSaved - budgetNeeds)}</div>
            </div>
            <button onClick={() => claimGameReward('smart-money', budgetSaved >= 30 ? 95 : 60)} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">
              Evaluate My Budget
            </button>
          </div>
        )}

        {active === 'eco-warriors' && (
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">Eco Warriors: Save Planet Earth</h2>
              <span className="text-xs font-extrabold text-emerald-600">Earth Health: {earthHealth}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-500" style={{ width: `${earthHealth}%` }} />
            </div>
            {ecoStep < ECO_CHOICES.length ? (
              <div className="space-y-3">
                <div className="font-bold text-sm">{ECO_CHOICES[ecoStep].q}</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button onClick={() => {
                    const nextHealth = Math.min(100, earthHealth + 20);
                    setEarthHealth(nextHealth); setEcoStep((s) => s + 1); playTone(soundOn, 760, 0.12);
                    if (ecoStep + 1 === ECO_CHOICES.length) claimGameReward('eco-warriors', nextHealth);
                  }} className="p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 font-bold text-sm hover:border-emerald-500">
                    🌱 {ECO_CHOICES[ecoStep].good}
                  </button>
                  <button onClick={() => { setEcoStep((s) => s + 1); playTone(soundOn, 240, 0.15); }} className="p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-bold text-sm">
                    ☁️ {ECO_CHOICES[ecoStep].bad}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 font-bold text-sm">Mission Complete! Earth Health reached {earthHealth}%!</div>
                <button onClick={() => { setEcoStep(0); setEarthHealth(40); }} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Replay Eco Mission</button>
              </div>
            )}
          </div>
        )}

        {active === 'mystery' && (
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">{curCase.title}</h2>
              <button onClick={nextMystery} className="text-xs font-bold text-rose-600 hover:underline">New Unseen Case →</button>
            </div>
            <p className="text-sm font-medium">{curCase.clue}</p>
            <div className="flex flex-wrap gap-2">
              {curCase.opts.map((opt) => (
                <button key={opt} onClick={() => setMysteryAns(opt)}
                  className={`px-4 py-2 rounded-xl border-2 font-bold text-sm ${mysteryAns === opt ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'border-slate-200 dark:border-slate-700'}`}>
                  {opt}
                </button>
              ))}
            </div>
            <button onClick={() => {
              if (mysteryAns === curCase.ans) {
                claimGameReward('mystery', 100);
                nextMystery();
              } else {
                setRewardMsg(`Hint: ${curCase.hint}`);
              }
            }}
              className="px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold">
              Solve Case
            </button>
          </div>
        )}

        {active === 'time-travel' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">Time Travel Classroom</h2>
            <div className="flex flex-wrap gap-2">
              {ERAS.map((e, i) => (
                <button key={e.year} onClick={() => { setEraIdx(i); playTone(soundOn, 520 + i * 40, 0.08); }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold ${eraIdx === i ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {e.year}
                </button>
              ))}
            </div>
            <div className="p-5 rounded-2xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900 space-y-2">
              <div className="text-xs font-extrabold text-violet-600">{ERAS[eraIdx].year}</div>
              <div className="font-display text-lg font-extrabold">{ERAS[eraIdx].title}</div>
              <p className="text-sm">{ERAS[eraIdx].fact}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 pt-1"><strong>Discovery Q:</strong> {ERAS[eraIdx].q} → <strong>{ERAS[eraIdx].a}</strong></p>
            </div>
            <button onClick={() => claimGameReward('time-travel', 90)} className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-bold">
              Stamp Time Passport & Earn XP
            </button>
          </div>
        )}

        {active === 'inventor' && (
          <div className="space-y-4 max-w-xl">
            <h2 className="font-display text-xl font-extrabold">Inventor Studio: Solar Bridge Blueprint</h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <label className="font-bold">Frame
                <select value={invFrame} onChange={(e) => setInvFrame(e.target.value)} className="w-full mt-1 p-2 rounded-xl border bg-white dark:bg-cosmos-900">
                  <option>Bamboo Composite</option><option>Recycled Steel</option><option>Cardboard</option>
                </select>
              </label>
              <label className="font-bold">Power
                <select value={invPower} onChange={(e) => setInvPower(e.target.value)} className="w-full mt-1 p-2 rounded-xl border bg-white dark:bg-cosmos-900">
                  <option>Solar Panels</option><option>Wind Mini-Turbine</option><option>AA Batteries</option>
                </select>
              </label>
              <label className="font-bold">Safety
                <select value={invSafe} onChange={(e) => setInvSafe(e.target.value)} className="w-full mt-1 p-2 rounded-xl border bg-white dark:bg-cosmos-900">
                  <option>Flex Dampers</option><option>Guard Rails</option><option>None</option>
                </select>
              </label>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 font-bold text-sm flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              Design Score: {(invFrame !== 'Cardboard' ? 35 : 15) + (invPower !== 'AA Batteries' ? 35 : 15) + (invSafe !== 'None' ? 30 : 10)} / 100
            </div>
            <button onClick={() => claimGameReward('inventor', 95)} className="px-5 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-bold">
              Test Prototype & Earn XP
            </button>
          </div>
        )}

        {active === 'confidence' && (
          <div className="space-y-4 max-w-xl">
            <h2 className="font-display text-xl font-extrabold">Confidence Academy: 30s Speaking Boost</h2>
            <div className="p-5 rounded-2xl bg-pink-50 dark:bg-pink-950/30 font-semibold text-base">
              “{curPrompt}”
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => { setSpeakSec(30); setSpeaking(true); }} className="px-5 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold">
                {speaking ? `Speaking... ${speakSec}s` : '🎤 Start 30s Timer'}
              </button>
              <button onClick={nextSpeaking} className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">
                New Unseen Prompt
              </button>
            </div>
          </div>
        )}

        {active === 'careers' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">Future Career Explorer</h2>
            <p className="text-sm text-slate-500">Pick your favorite interests to discover exciting careers:</p>
            <div className="flex flex-wrap gap-2">
              {['Tech', 'Nature', 'Math', 'Art', 'Helping'].map((tag) => (
                <button key={tag} onClick={() => setPickedTags((prev) => prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag])}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${pickedTags.includes(tag) ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-300 dark:border-slate-700'}`}>
                  {tag}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CAREERS.filter((c) => pickedTags.length === 0 || pickedTags.includes(c.tag)).map((c) => (
                <div key={c.role} className="p-4 rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30">
                  <div className="text-[10px] font-bold text-sky-600 uppercase">{c.tag}</div>
                  <div className="font-bold text-sm mt-0.5">{c.role}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">{c.desc}</div>
                </div>
              ))}
            </div>
            <button onClick={() => claimGameReward('careers', 90)} className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold">
              Save Career Discovery (+XP)
            </button>
          </div>
        )}

        {active === 'knowledge-tree' && (
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <h2 className="font-display text-xl font-extrabold">Your Living Knowledge Tree</h2>
              <p className="text-sm text-slate-500">Synced live with your verified topic mastery scores.</p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800"><div className="text-xl font-extrabold">{overview?.knowledgeTree?.branches ?? 1}</div>Branches</div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40"><div className="text-xl font-extrabold text-emerald-600">{overview?.knowledgeTree?.leaves ?? 0}</div>Leaves</div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40"><div className="text-xl font-extrabold text-amber-600">{overview?.knowledgeTree?.fruits ?? 0}</div>Fruits</div>
              </div>
              <Link to="/curriculum" className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline">
                Master more topics to grow fruits <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="h-52 rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-100 dark:from-slate-800 dark:to-emerald-950/40 flex items-center justify-center">
              <svg viewBox="0 0 200 160" className="w-52 h-44">
                <rect x="92" y="95" width="16" height="55" rx="6" fill="#7c4a2d" />
                <circle cx="100" cy="70" r="40" fill="#10b981" />
                <circle cx="70" cy="82" r="26" fill="#059669" />
                <circle cx="130" cy="82" r="26" fill="#34d399" />
                <circle cx="86" cy="58" r="6" fill="#f59e0b" />
                <circle cx="116" cy="72" r="6" fill="#f43f5e" />
                <circle cx="102" cy="46" r="5" fill="#fbbf24" />
              </svg>
            </div>
          </div>
        )}

        {active === 'galaxy' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-extrabold">Launch Learning Galaxy</h2>
            <p className="text-sm text-slate-500">Fly straight to your animated 3D-styled subject planets and complete chapter missions.</p>
            <Link to="/galaxy" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg">
              <Orbit className="w-5 h-5" /> Open Full Galaxy <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
