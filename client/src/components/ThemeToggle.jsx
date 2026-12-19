import { usePrefs } from '../lib/prefs.jsx';

/** Segmented Light / Dark switch — the two skins of the same design. */
export function ThemeToggle() {
  const { theme, setTheme } = usePrefs();

  return (
    <div className="theme-seg" role="group" aria-label="Colour theme">
      <button
        type="button"
        aria-pressed={theme === 'light'}
        onClick={() => setTheme('light')}
      >
        Light
      </button>
      <button
        type="button"
        aria-pressed={theme === 'dark'}
        onClick={() => setTheme('dark')}
      >
        Dark
      </button>
    </div>
  );
}
