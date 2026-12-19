import { usePrefs } from '../lib/prefs.jsx';
import { Moon, Sun } from './Icons.jsx';

export function ThemePill() {
  const { theme, toggleTheme } = usePrefs();

  return (
    <button
      type="button"
      className="theme-pill"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
      <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}