import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_PALETTE, isPaletteId, paletteById, paletteThemeColor } from './palettes.js';
import { defaultPrefs, loadPrefs, prefersDark, savePrefs } from './storage.js';

const PrefsContext = createContext(null);

function firstPrefs() {
  const stored = loadPrefs();
  if (stored) return stored;
  return { ...defaultPrefs, theme: prefersDark() ? 'dark' : 'light' };
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(firstPrefs);
  const { theme, palette } = prefs;

  // Paint the chosen theme + palette on <html> so every CSS variable follows.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.palette = palette;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', paletteThemeColor(paletteById(palette), theme));
  }, [theme, palette]);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  const value = useMemo(
    () => ({
      theme,
      palette,
      setTheme: (next) => setPrefs((current) => ({ ...current, theme: next === 'dark' ? 'dark' : 'light' })),
      toggleTheme: () =>
        setPrefs((current) => ({ ...current, theme: current.theme === 'dark' ? 'light' : 'dark' })),
      setPalette: (next) =>
        setPrefs((current) => ({
          ...current,
          palette: isPaletteId(next) ? next : DEFAULT_PALETTE,
        })),
    }),
    [theme, palette],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
