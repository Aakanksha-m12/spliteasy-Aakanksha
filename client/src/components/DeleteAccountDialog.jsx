import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { Eye, EyeOff, X } from './Icons.jsx';

// Shared demo logins from the README. The server refuses to delete them too.
const DEMO_EMAILS = ['demo@spliteasy.app', 'demo2@spliteasy.app'];

/**
 * "Delete account" dialog. Asks for the current password, then permanently
 * removes the account, its groups and their expenses, and returns to /login.
 */
export function DeleteAccountDialog({ open, onClose }) {
  const { user, deleteAccount } = useAuth();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef(null);

  const isDemo = DEMO_EMAILS.includes(String(user?.email ?? '').toLowerCase());

  // Reset the form only when the dialog opens (not when `busy` changes, or the
  // typed password would be wiped mid-request).
  useEffect(() => {
    if (!open) return undefined;
    setPassword('');
    setShowPassword(false);
    setError('');
    setBusy(false);
    const timer = setTimeout(() => passwordRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape' && !busy) onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || isDemo) return;

    if (!password) {
      setError('Enter your password to confirm.');
      passwordRef.current?.focus();
      return;
    }

    setError('');
    setBusy(true);
    try {
      // Clearing the session makes Protected redirect to /login, where the
      // "account deleted" notice comes from AuthProvider's accountDeleted flag.
      await deleteAccount(password);
      onClose();
    } catch (err) {
      // Wrong password (400) or network problem: stay in the dialog and explain.
      setError(err.message || 'Could not delete the account. Please try again.');
      setBusy(false);
      passwordRef.current?.focus();
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="modal modal-sm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-copy"
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title" id="delete-account-title">
              Delete account?
            </h2>
            <p className="modal-sub" id="delete-account-copy">
              {isDemo
                ? 'You are signed in to the shared demo account. It cannot be deleted, but you can log out any time.'
                : 'This permanently deletes your account, your groups and every expense in them. It cannot be undone.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {!isDemo ? (
          <form onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Confirm your password</span>
              <span className="input-wrap">
                <input
                  ref={passwordRef}
                  name="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Your current password"
                  autoComplete="current-password"
                  maxLength={72}
                  disabled={busy}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'delete-account-error' : undefined}
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {error ? (
              <p className="form-error" id="delete-account-error" role="alert" aria-live="assertive">
                {error}
              </p>
            ) : null}

            <p className="modal-sub delete-privacy">
              Only your name, email, groups and expenses are stored. Deleting your account removes
              all of it. <Link to="/privacy" target="_blank" rel="noreferrer">Privacy note</Link>
            </p>

            <div className="modal-foot">
              <div className="modal-foot-actions">
                <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger" disabled={busy}>
                  {busy ? 'Deleting…' : 'Delete everything'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="modal-foot">
            <p className="modal-foot-note">
              Demo data is reset by the project owner, not by visitors.
            </p>
            <div className="modal-foot-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
