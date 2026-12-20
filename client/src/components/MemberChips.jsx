import { useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Plus } from './Icons.jsx';
import { capitalizeName } from '../lib/text.js';

/**
 * Member chips + the stretch-goal "add a member" form.
 * Removing a member isn't part of the API, so there is no × button.
 */
export function MemberChips({ people, maxPeople = 6, onAdd, selfId = null }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);
  const atMax = people.length >= maxPeople;

  function open() {
    setName('');
    setAdding(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }

  function close() {
    setAdding(false);
    setName('');
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    const clean = capitalizeName(name);
    if (!clean) return;

    if (people.some((person) => person.name.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean); // let the page's API error message surface
      return;
    }

    setSaving(true);
    const ok = await onAdd(clean);
    setSaving(false);

    if (ok) {
      setName('');
      inputRef.current?.focus();
    }
  }

  return (
    <div className="gp-people">
      <span className="people-label">People</span>

      {people.map((person) => (
        <span className={`chip${person.id === selfId ? ' you' : ''}`} key={person.id}>
          {person.id === selfId ? null : <Avatar person={person} />}
          {person.name}
          {person.id === selfId ? <span className="you-tag">You</span> : null}
        </span>
      ))}

      {adding ? (
        <form className="chip-form" onSubmit={submit}>
          <input
            ref={inputRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') close();
            }}
            placeholder="Name"
            maxLength={24}
            aria-label="New member's name"
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving || !name.trim()}>
            {saving ? 'Adding…' : 'Add'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={close}>
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="chip-add"
          onClick={open}
          disabled={atMax}
          title={atMax ? 'Groups top out at six' : 'Add someone to the group'}
        >
          <Plus size={13} />
          {atMax ? 'Six is the max' : 'Add a member'}
        </button>
      )}
    </div>
  );
}
