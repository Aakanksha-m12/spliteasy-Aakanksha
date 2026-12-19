import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { ArrowLeft } from '../components/Icons.jsx';

export function NotFound() {
  useEffect(() => {
    document.title = 'Page not found · SplitEasy';
  }, []);

  return (
    <div className="app">
      <AppHeader />
      <main className="page">
        <div className="state-panel">
          <span className="ov-eyebrow">404</span>
          <h1 className="state-title">This page isn&apos;t on the tab.</h1>
          <p className="state-copy">
            The link may be old or mistyped. Your groups are right where you left them.
          </p>
          <Link to="/groups" className="btn btn-primary">
            <ArrowLeft size={14} /> Back to your groups
          </Link>
        </div>
      </main>
    </div>
  );
}
