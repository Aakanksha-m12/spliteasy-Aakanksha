import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { capitalizeName } from '../lib/text.js';
import { ChevronDown, LogOut, Trash } from './Icons.jsx';
import { DeleteAccountDialog } from './DeleteAccountDialog.jsx';

/** Avatar button + dropdown with the account details, Log out and Delete account. */
export function ProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const displayName = capitalizeName(user?.name ?? '');
  const initial = (displayName.trim()[0] ?? '?').toUpperCase();
  const firstName = displayName.trim().split(/\s+/)[0] || 'Account';

  return (
    <div className="profile" ref={rootRef}>
      <button
        type="button"
        className="profile-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="profile-av" aria-hidden="true">
          {initial}
        </span>
        <span className="profile-name">{firstName}</span>
        <span className="profile-chev" aria-hidden="true">
          <ChevronDown size={12} />
        </span>
        <span className="sr-only">Account menu</span>
      </button>

      {open ? (
        <div className="profile-menu" role="menu">
          <div className="profile-menu-head">
            <span className="profile-menu-name">{displayName}</span>
            <span className="profile-menu-email">{user?.email}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item danger"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut size={15} />
            Log out
          </button>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item danger"
            onClick={() => {
              setOpen(false);
              setDeleting(true);
            }}
          >
            <Trash size={15} />
            Delete account
          </button>
        </div>
      ) : null}

      <DeleteAccountDialog open={deleting} onClose={() => setDeleting(false)} />
    </div>
  );
}
