import { useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Plus } from './Icons.jsx';

const MAX_MEMBERS = 6;

/**
 * Creates a group: a name plus 2–6 member names.
 * Members are typed as chips; Enter or the Add button appends one.
 */
export function CreateGroupForm({ onCreate }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const memberRef = useRef(null);

  function addMember() {
    const clean = draft.replace(/\s+/g, ' ').trim();
    if (!clean) return;

    if (clean.length > 24) {
      setError('Member names cannot be longer than 24 characters.');
      return;
    }
    if (members.length >= MAX_MEMBERS) {
      setError('A group can have at most 6 members.');
      return;
    }
    if (members.some((member) => member.toLowerCase() === clean.toLowerCase())) {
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

    const cleanName = name.replace(/\s+/g, ' ').trim();
    if (!cleanName) {
      setError('Group name is required.');
      nameRef.current?.focus();
      return;
    }
    if (cleanName.length > 40) {
      setError('Group name cannot be longer than 40 characters.');
      return;
    }
    if (members.length < 2) {
      setError('Add at least 2 members.');
      memberRef.current?.focus();
      return;
    }
    if (members.length > MAX_MEMBERS) {
      setError('A group can have at most 6 members.');
      return;
    }

    setSaving(true);
    setError('');
    const ok = await onCreate({ name: cleanName, members });
    setSaving(false);

    if (ok) {
      setName('');
      setMembers([]);
      setDraft('');
    }
  }

  return (
    <section className="form-card create-card" aria-label="Create a group">
      <h2 className="eyebrow">Open a new tab</h2>

      <form onSubmit={submit} noValidate>
        <label className="field">
          <span>Group name</span>
          <input
            id="new-group-name"
            ref={nameRef}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError('');
            }}
            placeholder="Goa Trip 2026, Flat 4B…"
            maxLength={40}
            autoComplete="off"
          />
        </label>

        <div className="field field-share">
          <span>
            Who&apos;s splitting?
            <em className="field-count">
              {members.length}/{MAX_MEMBERS}
            </em>
          </span>

          {members.length ? (
            <div className="member-editor">
              {members.map((member, index) => (
                <span className="pchip" key={member.toLowerCase()}>
                  <Avatar person={{ name: member, tone: index % 6 }} />
                  {member}
                  <button
                    type="button"
                    className="x"
                    onClick={() => removeMember(index)}
                    aria-label={`Remove ${member}`}
                    title={`Remove ${member}`}
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          ) : null}

          <div className="member-add">
            <input
              ref={memberRef}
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
              placeholder={members.length >= MAX_MEMBERS ? 'Six is the max' : 'Type a name…'}
              maxLength={24}
              disabled={members.length >= MAX_MEMBERS}
              aria-label="Add a member"
            />
            <button
              type="button"
              className="mini"
              onClick={addMember}
              disabled={!draft.trim() || members.length >= MAX_MEMBERS}
            >
              <Plus size={12} /> Add
            </button>
          </div>

          <p className="hint">Add 2 to 6 people — you can add more later inside the group.</p>
        </div>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Creating…' : 'Create group'}
        </button>

        <p className="create-note">Two taps and the tab is open.</p>
      </form>
    </section>
  );
}