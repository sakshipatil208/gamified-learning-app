import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { DEMO_USERS, DEMO_BOARDS, DEMO_CLASSES, isDemoToken } from '../lib/demoFallback';

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: 'STUDENT' | 'PARENT' | 'TEACHER' | 'ADMIN';
  preferredLanguage: string;
  studentProfile?: {
    studentId: number;
    studentCode: string;
    avatarId: string;
    xp: number;
    coins: number;
    level: number;
    boardId?: number;
    boardName?: string;
    boardCode?: string;
    classId?: number;
    className?: string;
    classStage?: string;
    uiMode?: 'PLAYFUL' | 'EXPLORER';
    cityStateJson?: string;
  };
}

interface AuthCtx {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: Record<string, unknown>) => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  loading: true,
  login: async () => { throw new Error('Not ready'); },
  register: async () => { throw new Error('Not ready'); },
  logout: () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const token = localStorage.getItem('eq_access_token');
      if (!token) {
        setUser(null);
        return;
      }
      if (isDemoToken()) {
        const cached = localStorage.getItem('eq_demo_user');
        if (cached) { setUser(JSON.parse(cached)); return; }
      }
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      const cached = localStorage.getItem('eq_demo_user');
      if (isDemoToken() && cached) {
        setUser(JSON.parse(cached));
      } else {
        setUser(null);
        localStorage.removeItem('eq_access_token');
        localStorage.removeItem('eq_refresh_token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshUser(); }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('eq_access_token', data.accessToken);
      localStorage.setItem('eq_refresh_token', data.refreshToken);
      localStorage.removeItem('eq_demo_user');
      setUser(data.user);
      return data.user as UserProfile;
    } catch (err: any) {
      // Only fall back to interactive Demo Mode when backend is unreachable (network/CORS/timeout)
      if (!err.response) {
        const key = email.trim().toLowerCase();
        const demoUser = DEMO_USERS[key] || {
          ...DEMO_USERS['student@eduquest.demo'],
          email: key,
          fullName: key.split('@')[0] || 'LumiLand Explorer',
        };
        localStorage.setItem('eq_access_token', 'DEMO_MODE_' + Date.now());
        localStorage.setItem('eq_demo_user', JSON.stringify(demoUser));
        setUser(demoUser as UserProfile);
        return demoUser as UserProfile;
      }
      throw err;
    }
  };

  const register = async (payload: Record<string, unknown>) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('eq_access_token', data.accessToken);
      localStorage.setItem('eq_refresh_token', data.refreshToken);
      localStorage.removeItem('eq_demo_user');
      setUser(data.user);
      return data.user as UserProfile;
    } catch (err: any) {
      if (!err.response) {
        const email = String(payload.email || 'explorer@lumiland.demo').toLowerCase();
        const role = String(payload.role || 'STUDENT') as UserProfile['role'];
        const board = DEMO_BOARDS.find((b) => b.id === Number(payload.boardId)) || DEMO_BOARDS[0];
        const cls = DEMO_CLASSES.find((c) => c.id === Number(payload.classId)) || DEMO_CLASSES[7];
        const demoUser: UserProfile = {
          id: Date.now(),
          email,
          role,
          fullName: String(payload.fullName || 'LumiLand Explorer'),
          preferredLanguage: String(payload.preferredLanguage || 'en'),
          ...(role === 'STUDENT' ? {
            studentProfile: {
              ...DEMO_USERS['student@eduquest.demo'].studentProfile,
              boardId: board.id,
              boardName: board.name,
              boardCode: board.code,
              classId: cls.id,
              className: cls.name,
              uiMode: cls.uiMode as 'PLAYFUL' | 'EXPLORER',
              xp: 0,
              coins: 50,
              level: 1,
            },
          } : {}),
        };
        localStorage.setItem('eq_access_token', 'DEMO_MODE_' + Date.now());
        localStorage.setItem('eq_demo_user', JSON.stringify(demoUser));
        setUser(demoUser);
        return demoUser;
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('eq_access_token');
    localStorage.removeItem('eq_refresh_token');
    localStorage.removeItem('eq_demo_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
