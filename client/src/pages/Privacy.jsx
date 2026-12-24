import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/Brand.jsx';
import { ArrowLeft } from '../components/Icons.jsx';

/** Short plain-language privacy note: what SplitEasy stores and how to delete it. */
export function Privacy() {
  useEffect(() => {
    document.title = 'Privacy note · SplitEasy';
  }, []);

  return (
    <div className="legal-page">
      <div className="legal-top">
        <Brand />
        <Link to="/login" className="legal-back">
          <ArrowLeft size={14} /> Back to log in
        </Link>
      </div>

      <main className="legal-card">
        <span className="ov-eyebrow">Privacy</span>
        <h1 className="legal-title">Privacy note</h1>
        <p className="legal-copy">
          SplitEasy is a small project built for the CodGen internship, not a commercial product.
          This note explains in plain language what is stored and how to remove it.
        </p>

        <h2 className="legal-heading">What we store</h2>
        <ul className="legal-list">
          <li>Your name and email address, and your password as a one-way bcrypt hash (never the password itself).</li>
          <li>The groups you create: the group name, icon and the member names you type in.</li>
          <li>The expenses you add: amount (in paise), who paid, who shared it, and any note or date you enter.</li>
        </ul>

        <h2 className="legal-heading">What we do not do</h2>
        <ul className="legal-list">
          <li>No advertising, no selling or sharing of your data, and no third-party analytics or tracking cookies.</li>
          <li>We do not read your groups for any purpose other than showing them back to you.</li>
        </ul>

        <h2 className="legal-heading">Where it lives</h2>
        <ul className="legal-list">
          <li>The database is hosted on MongoDB Atlas, the API on Render and the web app on Vercel.</li>
          <li>
            If the project owner enables error tracking (Sentry), a crash may send the error message and
            basic browser details. It is not used to build a profile of you.
          </li>
          <li>
            Your browser keeps the theme, the &ldquo;Mark paid&rdquo; ticks and (if you chose &ldquo;Keep me logged in&rdquo;)
            your session token in local storage. Logging out clears the token.
          </li>
        </ul>

        <h2 className="legal-heading">Deleting your data</h2>
        <p className="legal-copy">
          Open the account menu (your avatar, top right), choose <strong>Delete account</strong>, and confirm
          with your password. That immediately and permanently removes your account, every group you own
          and all expenses in those groups. Shared demo accounts cannot be deleted.
        </p>

        <h2 className="legal-heading">Questions</h2>
        <p className="legal-copy">
          Open an issue on the{' '}
          <a href="https://github.com/Aakanksha-m12/spliteasy-Aakanksha" target="_blank" rel="noreferrer">
            project repository
          </a>
          .
        </p>
      </main>
    </div>
  );
}
