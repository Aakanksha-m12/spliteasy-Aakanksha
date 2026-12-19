export const PALETTES = [
  { id: 'trip', label: 'Trip', stage: '#C3D8CC', dark: '#121A16' },
  { id: 'hostel', label: 'Hostel', stage: '#DED4BD', dark: '#191710' },
  { id: 'flat', label: 'Flat', stage: '#E6D0C2', dark: '#1A1411' },
  { id: 'party', label: 'Party', stage: '#DDC9D2', dark: '#1A1317' },
];

const PREFS_KEY = 'spliteasy.prefs.v1';
const LEGACY_KEY = 'spliteasy.v1';

export const defaultPrefs = {
  theme: 'light',
  palette: 'trip',
};

export function prefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

/**
 * Only preferences live in the browser now.
 * Groups, members and expenses all come from the API.
 * Old saved `groupName` values are simply ignored.
 */
export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const legacy = raw ? null : localStorage.getItem(LEGACY_KEY);
    const data = JSON.parse(raw ?? legacy ?? 'null');
    if (!data || typeof data !== 'object') return null;

    return {
      theme: data.theme === 'dark' ? 'dark' : 'light',
      palette: PALETTES.some((option) => option.id === data.palette) ? data.palette : 'trip',
    };
  } catch {
    return null;
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: prefs.theme, palette: prefs.palette }));
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}