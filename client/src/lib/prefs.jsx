import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultPrefs, loadPrefs, prefersDark, savePrefs } from './storage.js';

const PrefsContext = createContext(null);

function firstPrefs() {
  const stored = loadPrefs();
  if (stored) return stored;
  return { ...defaultPrefs, theme: prefersDark() ? 'dark' : 'light' };
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(firstPrefs);
  const { theme } = prefs;

  // Paint the chosen theme on <html> so every CSS variable follows.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1A211D' : '#F4EFE4');
  }, [theme]);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (next) => setPrefs({ theme: next === 'dark' ? 'dark' : 'light' }),
      toggleTheme: () => setPrefs((current) => ({ theme: current.theme === 'dark' ? 'light' : 'dark' })),
    }),
    [theme],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
