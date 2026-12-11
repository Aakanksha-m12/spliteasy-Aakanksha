import { useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Plus } from './Icons.jsx';

export function GroupBar({ people, maxPeople, onAdd, onRemove }) {
  const [adding, setAdding] = useState(false);
  const inputRef = useRef(null);

  const atMax = people.length >= maxPeople;

  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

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

  setSaving(true);
  const ok = await onAdd(name);
  setSaving(false);

  if (ok) {
    setName('');
    inputRef.current?.focus();
  }
}

  return (
    <div className="groupbar">
      <span className="people-label">Your group</span>

      {people.map((person) => (
        <span className="pchip" key={person.id}>
          <Avatar person={person} />
          {person.name}
          <button
            type="button"
            className="x"
            onClick={() => onRemove(person)}
            aria-label={`Remove ${person.name}`}
            title={`Remove ${person.name}`}
          >
            &times;
          </button>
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
            maxLength={18}
            aria-label="New person's name"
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
          {atMax ? 'Six is the max' : 'Add a friend'}
        </button>
      )}
    </div>
  );
}
