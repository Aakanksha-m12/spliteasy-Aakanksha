/**
 * User preferences: light/dark theme and colour palette.
 * Groups, members and expenses all come from the API.
 */
import { DEFAULT_PALETTE, isPaletteId } from './palettes.js';

const PREFS_KEY = 'spliteasy.prefs.v1';

export const defaultPrefs = {
  theme: 'light',
  palette: DEFAULT_PALETTE,
};

export function prefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function loadPrefs() {
  try {
    const data = JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null');
    if (!data || typeof data !== 'object') return null;
    return {
      theme: data.theme === 'dark' ? 'dark' : 'light',
      palette: isPaletteId(data.palette) ? data.palette : DEFAULT_PALETTE,
    };
  } catch {
    return null;
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        theme: prefs.theme === 'dark' ? 'dark' : 'light',
        palette: isPaletteId(prefs.palette) ? prefs.palette : DEFAULT_PALETTE,
      }),
    );
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}
