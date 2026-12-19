import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { Logo, LogOut } from './Icons.jsx';
import { ThemePill } from './ThemePill.jsx';

/**
 * Top bar for the logged-in pages: brand link home, who you are, theme toggle, logout.
 */
export function AppHeader() {
  const { user, logout } = useAuth();
  const initial = (user?.name?.trim()[0] ?? '?').toUpperCase();

  return (
    <header className="top app-top">
      <Link to="/groups" className="brand brand-link" aria-label="SplitEasy — your groups">
        <span className="mark">
          <Logo />
        </span>
        <span className="wordmark">SplitEasy</span>
      </Link>

      <div className="top-actions">
        <span className="user-chip" title={user?.email ?? ''}>
          <span className="av user-av">{initial}</span>
          <span className="user-name">{user?.name}</span>
        </span>

        <ThemePill />

        <button type="button" className="theme-pill logout-pill" onClick={logout} title="Log out">
          <LogOut size={13} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}