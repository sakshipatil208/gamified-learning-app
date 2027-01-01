import React, { useState } from 'react';
import { User, Trash2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../lib/api';

const AVATARS = ['astronaut-blue', 'scientist-purple', 'explorer-gold', 'eco-ranger', 'coder-neon', 'star-captain'];

export default function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const { uiMode, setUiMode } = useTheme();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarId, setAvatarId] = useState(user?.studentProfile?.avatarId || 'astronaut-blue');
  const [msg, setMsg] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/auth/me', { fullName, avatarId });
    await refreshUser();
    setMsg('Profile updated!');
  };

  const deleteAcc = async () => {
    if (!window.confirm('Are you sure you want to deactivate and schedule deletion of your account?')) return;
    await api.delete('/auth/me');
    logout();
    navigate('/auth');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold flex items-center gap-2"><User className="w-6 h-6 text-indigo-600" /> Profile & Preferences</h1>

      <form onSubmit={save} className="glass-card p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Full Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm" />
        </div>

        {user?.role === 'STUDENT' && (
          <div>
            <label className="block text-xs font-semibold mb-2">Choose Avatar</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((a) => (
                <button type="button" key={a} onClick={() => setAvatarId(a)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold ${avatarId === a ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700' : 'border-slate-200 dark:border-slate-700'}`}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold mb-2 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-amber-500" /> Interface Age Mode</label>
          <div className="flex gap-2">
            {(['PLAYFUL', 'EXPLORER'] as const).map((m) => (
              <button type="button" key={m} onClick={() => setUiMode(m)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border ${uiMode === m ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'}`}>
                {m === 'PLAYFUL' ? 'Playful (Nursery–5th)' : 'Explorer (6th–10th)'}
              </button>
            ))}
          </div>
        </div>

        <button className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">Save Changes</button>
        {msg && <span className="ml-3 text-xs font-bold text-emerald-600">{msg}</span>}
      </form>

      <div className="glass-card p-5 border-rose-200 dark:border-rose-900">
        <h2 className="font-bold text-sm text-rose-600 flex items-center gap-1.5"><Trash2 className="w-4 h-4" /> Account Deletion & Privacy</h2>
        <p className="text-xs text-slate-500 mt-1">Deactivates your account and schedules removal in compliance with data protection requirements.</p>
        <button onClick={deleteAcc} className="mt-3 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete My Account</button>
      </div>
    </div>
  );
}
