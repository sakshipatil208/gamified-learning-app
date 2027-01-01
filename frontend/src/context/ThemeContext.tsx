import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeCtx {
  dark: boolean;
  toggleDark: () => void;
  uiMode: 'PLAYFUL' | 'EXPLORER';
  setUiMode: (m: 'PLAYFUL' | 'EXPLORER') => void;
}

const ThemeContext = createContext<ThemeCtx>({
  dark: false,
  toggleDark: () => {},
  uiMode: 'EXPLORER',
  setUiMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('eq_theme') === 'dark');
  const [uiMode, setUiMode] = useState<'PLAYFUL' | 'EXPLORER'>(() => (localStorage.getItem('eq_ui_mode') as 'PLAYFUL' | 'EXPLORER') || 'EXPLORER');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('eq_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('eq_ui_mode', uiMode);
  }, [uiMode]);

  return (
    <ThemeContext.Provider value={{ dark, toggleDark: () => setDark((d) => !d), uiMode, setUiMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
