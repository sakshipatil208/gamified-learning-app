import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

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
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      setUser(null);
      localStorage.removeItem('eq_access_token');
      localStorage.removeItem('eq_refresh_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshUser(); }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('eq_access_token', data.accessToken);
    localStorage.setItem('eq_refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user as UserProfile;
  };

  const register = async (payload: Record<string, unknown>) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('eq_access_token', data.accessToken);
    localStorage.setItem('eq_refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user as UserProfile;
  };

  const logout = () => {
    localStorage.removeItem('eq_access_token');
    localStorage.removeItem('eq_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
