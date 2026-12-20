import { useEffect, useRef, useState } from 'react';
import { Plus, X } from './Icons.jsx';
import { capitalizeName, titleCase } from '../lib/text.js';

const MAX_MEMBERS = 6; // includes "You" — the brief's 2–6 rule
const MAX_OTHERS = MAX_MEMBERS - 1;

/**
 * "New group" dialog: group name + people ("You" is fixed, friends are chips).
 * Calls onCreate({ name, members }) → resolves { ok, error? }.
 */
export function NewGroupModal({ open, onClose, onCreate, selfName }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const memberRef = useRef(null);

  // Fresh form every time the dialog opens.
  useEffect(() => {
    if (!open) return undefined;
    setName('');
    setMembers([]);
    setDraft('');
    setError('');
    setSaving(false);
    const timer = setTimeout(() => nameRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const total = members.length + 1;
  const atMax = members.length >= MAX_OTHERS;

  function addMember() {
    const clean = capitalizeName(draft);
    if (!clean) return;

    if (clean.length > 24) {
      setError('Member names cannot be longer than 24 characters.');
      return;
    }
    if (atMax) {
      setError('A group can have at most 6 members.');
      return;
    }
    if (
      clean.toLowerCase() === selfName.toLowerCase() ||
      members.some((member) => member.toLowerCase() === clean.toLowerCase())
    ) {
      setError(`"${clean}" is already in the group.`);
      return;
    }

    setMembers((current) => [...current, clean]);
    setDraft('');
    setError('');
    memberRef.current?.focus();
  }

  function removeMember(index) {
    setMembers((current) => current.filter((_, i) => i !== index));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    const cleanName = titleCase(name);
    if (!cleanName) {
      setError('Group name is required.');
      nameRef.current?.focus();
      return;
    }
    if (cleanName.length > 40) {
      setError('Group name cannot be longer than 40 characters.');
      return;
    }
    if (members.length < 1) {
      setError('Add at least one more person to split with.');
      memberRef.current?.focus();
      return;
    }

    setSaving(true);
    setError('');
    const result = await onCreate({ name: cleanName, members: [selfName, ...members] });
    setSaving(false);

    if (!result?.ok) {
      setError(result?.error ?? 'Could not create the group. Please try again.');
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ng-title"
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title" id="ng-title">
              New group
            </h2>
            <p className="modal-sub">Name it, add people, start splitting.</p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
            disabled={saving}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={submit} noValidate>
          <label className="field ng-field">
            <span>Group name</span>
            <input
              ref={nameRef}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Weekend in Lonavala"
              maxLength={40}
              autoComplete="off"
            />
          </label>

          <div className="ng-people-head">
            <span className="field-label">People</span>
            <span className="ng-count">
              {total} OF {MAX_MEMBERS}
            </span>
          </div>

          <div className="ng-chips">
            <span className="chip you" title={`You (${selfName})`}>
              You
            </span>
            {members.map((member, index) => (
              <span className="chip pink" key={member.toLowerCase()}>
                {member}
                <button
                  type="button"
                  className="chip-x"
                  onClick={() => removeMember(index)}
                  aria-label={`Remove ${member}`}
                  title={`Remove ${member}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          <div className="ng-addrow">
            <input
              ref={memberRef}
              className="input"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                if (error) setError('');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addMember();
                }
              }}
              placeholder={atMax ? 'Six is the max' : 'Add a name (friend, flatmate…)'}
              maxLength={24}
              disabled={atMax}
              aria-label="Add a member by name"
            />
            <button
              type="button"
              className="btn btn-outline"
              onClick={addMember}
              disabled={!draft.trim() || atMax}
            >
              <Plus size={14} /> Add
            </button>
          </div>

          <p className="ng-hint">
            {members.length < 1
              ? 'Add at least one more name to continue.'
              : 'Add up to 5 more people — you can add more later inside the group.'}
          </p>

          {error ? (
            <p className="form-error ng-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="modal-foot">
            <span className="modal-foot-note">
              {members.length < 1 ? 'Add a name to continue' : `${total} of ${MAX_MEMBERS} people`}
            </span>
            <div className="modal-foot-actions">
              <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || members.length < 1 || !name.trim()}
              >
                {saving ? 'Creating…' : 'Create group'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
