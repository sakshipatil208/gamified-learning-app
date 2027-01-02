import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Orbit, BookOpen, ClipboardCheck, Gamepad2, Bot,
  Users, GraduationCap, ShieldCheck, Search, Bell, User, LogOut,
  Sun, Moon, Menu, X, Globe, Sparkles, Coins, Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n, Lang } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { isDemoToken } from '../lib/demoFallback';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const { dark, toggleDark, uiMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navItems = [
    ...(user?.role === 'STUDENT' ? [
      { to: '/student', label: t('dashboard'), icon: LayoutDashboard },
      { to: '/galaxy', label: t('galaxy'), icon: Orbit },
    ] : []),
    { to: '/curriculum', label: t('curriculum'), icon: BookOpen },
    ...(user?.role === 'STUDENT' || user?.role === 'TEACHER' || user?.role === 'ADMIN' ? [
      { to: '/quizzes', label: t('quizzes'), icon: ClipboardCheck },
    ] : []),
    { to: '/games', label: t('games'), icon: Gamepad2 },
    ...(user?.role === 'STUDENT' ? [{ to: '/ai-tutor', label: t('aiTutor'), icon: Bot }] : []),
    ...(user?.role === 'PARENT' || user?.role === 'ADMIN' ? [{ to: '/parent', label: t('parentPortal'), icon: Users }] : []),
    ...(user?.role === 'TEACHER' || user?.role === 'ADMIN' ? [{ to: '/teacher', label: t('teacherPortal'), icon: GraduationCap }] : []),
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: t('adminPortal'), icon: ShieldCheck }] : []),
    { to: '/search', label: t('search'), icon: Search },
    { to: '/notifications', label: t('notifications'), icon: Bell },
    { to: '/profile', label: t('profile'), icon: User },
  ];

  const isPlayful = uiMode === 'PLAYFUL' || user?.studentProfile?.uiMode === 'PLAYFUL';

  return (
    <div className={`min-h-screen flex ${isPlayful ? 'bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50 dark:from-cosmos-950 dark:via-indigo-950/50 dark:to-cosmos-900' : 'bg-slate-50 dark:bg-cosmos-950'}`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white/95 dark:bg-cosmos-900/95 backdrop-blur-lg border-r border-slate-200 dark:border-slate-800 transform transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src={`${import.meta.env.BASE_URL}lumiland-logo.jpg`}
              alt="LumiLand Logo"
              className="w-9 h-9 rounded-xl object-cover shadow-md border border-indigo-200/60 dark:border-indigo-700/60"
            />
            <div>
              <div className="font-display font-extrabold text-sm tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {t('brand')}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">{t('tagline')}</div>
            </div>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-8.5rem)]">
          {navItems.map((item) => {
            const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to + '/'));
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => { logout(); navigate('/auth'); }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-cosmos-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <div className="text-sm font-semibold">{user?.fullName}</div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-semibold">
                  {user?.role}
                </span>
                {user?.studentProfile?.className && <span>{user.studentProfile.className}</span>}
                {user?.studentProfile?.boardCode && <span>• {user.studentProfile.boardCode}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.studentProfile && (
              <div className="hidden md:flex items-center gap-2 mr-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" /> {user.studentProfile.xp} XP
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold">
                  <Coins className="w-3.5 h-3.5" /> {user.studentProfile.coins}
                </div>
              </div>
            )}

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl px-2 py-1">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
                aria-label="Select Language"
              >
                <option value="en">EN</option>
                <option value="mr">मराठी</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>

            <button
              onClick={toggleDark}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              aria-label="Toggle Theme"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
          {isDemoToken() && (
            <div className="mb-4 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
              <span>Running in interactive <strong>Demo Mode</strong> (session started while backend was offline).</span>
              <button
                type="button"
                onClick={() => { logout(); navigate('/auth'); }}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-white font-bold text-[11px] transition"
              >
                Reconnect Live Backend
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
