import { Link } from 'react-router-dom';
import { Brand } from './Brand.jsx';
import { PalettePicker } from './PalettePicker.jsx';
import { ProfileMenu } from './ProfileMenu.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

/** Top bar for the logged-in pages: brand, Groups tab, theme switch, account menu. */
export function AppHeader() {
  return (
    <header className="app-top">
      <Link to="/groups" className="top-brand" aria-label="SplitEasy — your groups" style={{ textDecoration: 'none' }}>
        <Brand />
      </Link>

      <nav className="top-nav" aria-label="Main">
        <Link to="/groups" aria-current="page">
          Groups
        </Link>
      </nav>

      <div className="top-actions">
        <ThemeToggle />
        <PalettePicker />
        <ProfileMenu />
      </div>
    </header>
  );
}
