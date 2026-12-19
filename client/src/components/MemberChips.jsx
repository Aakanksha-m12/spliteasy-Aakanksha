import { useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Plus } from './Icons.jsx';

/**
 * Read-only member chips + the stretch-goal "add a member" form.
 * Removing a member isn't part of the API, so there is no × button.
 */
export function MemberChips({ people, maxPeople = 6, onAdd }) {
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

    const clean = name.replace(/\s+/g, ' ').trim();
    if (!clean) return;

    setSaving(true);
    const ok = await onAdd(clean);
    setSaving(false);

    if (ok) {
      setName('');
      inputRef.current?.focus();
    }
  }

  return (
    <div className="groupbar">
      <span className="people-label">Group members</span>

      {people.map((person) => (
        <span className="pchip" key={person.id}>
          <Avatar person={person} />
          {person.name}
        </span>
      ))}

      {adding ? (
        <form className="addform" onSubmit={submit}>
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
          <button type="submit" className="mini" disabled={saving}>
            {saving ? 'Adding…' : 'Add'}
          </button>
          <button type="button" className="mini ghost" onClick={close}>
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          className="addperson"
          onClick={open}
          disabled={atMax}
          title={atMax ? 'Groups top out at six' : 'Add someone to the group'}
        >
          <Plus />
          {atMax ? 'Six is the max' : 'Add a member'}
        </button>
      )}
    </div>
  );
}