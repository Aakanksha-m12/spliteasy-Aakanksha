/**
 * User preferences: only the light/dark theme is stored.
 * Groups, members and expenses all come from the API.
 */
const PREFS_KEY = 'spliteasy.prefs.v1';

export const defaultPrefs = {
  theme: 'light',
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
    return { theme: data.theme === 'dark' ? 'dark' : 'light' };
  } catch {
    return null;
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: prefs.theme }));
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}
