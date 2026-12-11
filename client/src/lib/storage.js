export const PALETTES = [
  { id: 'trip', label: 'Trip', stage: '#C3D8CC', dark: '#121A16' },
  { id: 'hostel', label: 'Hostel', stage: '#DED4BD', dark: '#191710' },
  { id: 'flat', label: 'Flat', stage: '#E6D0C2', dark: '#1A1411' },
  { id: 'party', label: 'Party', stage: '#DDC9D2', dark: '#1A1317' },
];

const PREFS_KEY = 'spliteasy.prefs.v1';
const LEGACY_KEY = 'spliteasy.v1';

export const defaultPrefs = {
  groupName: 'Goa Trip 2026',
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

function cleanName(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
}

/**
 * Only preferences live in the browser now.
 * People and expenses come from the API.
 */
export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const legacy = raw ? null : localStorage.getItem(LEGACY_KEY);
    const data = JSON.parse(raw ?? legacy ?? 'null');
    if (!data || typeof data !== 'object') return null;

    return {
      groupName: cleanName(data.groupName) || defaultPrefs.groupName,
      theme: data.theme === 'dark' ? 'dark' : 'light',
      palette: PALETTES.some((option) => option.id === data.palette) ? data.palette : 'trip',
    };
  } catch {
    return null;
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Private mode / full storage: the app still works for this session.
  }
}