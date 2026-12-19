import { useEffect, useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { Check } from './Icons.jsx';
import { formatAmount, MAX_AMOUNT, parseAmount } from '../lib/money.js';

export function ExpenseForm({ people, onAdd, autoFocus = false }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(people[0]?.id ?? '');
  const [sharedBy, setSharedBy] = useState(() => people.map((person) => person.id));
  const descRef = useRef(null);
  const sectionRef = useRef(null);
  const prevPeopleRef = useRef(people.map((person) => person.id));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const peopleKey = people.map((person) => person.id).join('|');
  const paise = parseAmount(amount);
  let splitPreview = '';
  if (paise && sharedBy.length) {
    const count = sharedBy.length;
    const low = Math.floor(paise / count);
    const high = Math.ceil(paise / count);
    if (count === 1) {
      splitPreview = `${formatAmount(paise)} stays with one person — nobody else is splitting it.`;
    } else if (low === high) {
      splitPreview = `${formatAmount(paise)} ÷ ${count} people = ${formatAmount(low)} each`;
    } else {
      splitPreview = `${formatAmount(paise)} ÷ ${count} people = ${formatAmount(low)}–${formatAmount(high)} each`;
    }
  }

  // Coming from the "+" button on the overview: scroll the composer into view and focus it.
  useEffect(() => {
    if (!autoFocus) return undefined;
    const timer = setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      descRef.current?.focus();
    }, 120);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  // Keep the draft in step with the group: drop people who left, include people who joined,
  // and respect anyone the user deliberately unchecked.
  useEffect(() => {
    const ids = people.map((person) => person.id);
    const previous = prevPeopleRef.current;

    setSharedBy((current) => {
      const known = new Set(current);
      const next = ids.filter((id) => known.has(id) || !previous.includes(id));
      return next.length ? next : ids;
    });

    prevPeopleRef.current = ids;
    setPaidBy((current) => (ids.includes(current) ? current : (people[0]?.id ?? '')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peopleKey]);

  function toggle(person) {
    const isOn = sharedBy.includes(person.id);
    if (isOn && sharedBy.length === 1) {
      setError('At least one person has to share this expense.');
      return;
    }
    setError('');
    setSharedBy(isOn ? sharedBy.filter((id) => id !== person.id) : [...sharedBy, person.id]);
  }

  function handleAmount(event) {
    const next = event.target.value.replace(/,/g, '').trim();
    if (next === '' || /^\d{0,7}(\.\d{0,2})?$/.test(next)) {
      setAmount(next);
      setError('');
    }
  }

  async function submit(event) {
    event.preventDefault();

    const cleanDesc = desc.trim();
    if (!cleanDesc) {
      setError('Give this expense a name first.');
      descRef.current?.focus();
      return;
    }

    const paise = parseAmount(amount);
    if (!paise) {
      const rupees = Number(amount.replace(/,/g, ''));
      setError(
        rupees > MAX_AMOUNT / 100
          ? 'That is over ₹10,00,000 — split it into smaller expenses.'
          : 'How much was it? Add an amount above ₹0.',
      );
      return;
    }

    if (!sharedBy.length) {
      setError('Pick at least one person to share it.');
      return;
    }

    const ordered = people
      .filter((person) => sharedBy.includes(person.id))
      .map((person) => person.id);

    setSaving(true);
    const saved = await onAdd({
      desc: cleanDesc.slice(0, 60),
      amount: paise,
      paidBy,
      sharedBy: ordered,
    });
    setSaving(false);

    if (!saved) return;

    setDesc('');
    setAmount('');
    setError('');
    descRef.current?.focus();
  }

  return (
    <section className="panel composer" aria-label="Add an expense" ref={sectionRef}>
      <div className="panel-head">
        <h2 className="panel-title">Add an expense</h2>
      </div>

      <form onSubmit={submit} noValidate>
        <label className="field">
          <span>What was it for?</span>
          <input
            ref={descRef}
            value={desc}
            onChange={(event) => {
              setDesc(event.target.value);
              if (error) setError('');
            }}
            placeholder="Dinner, cab, groceries…"
            maxLength={60}
            autoComplete="off"
          />
        </label>

        <div className="row2">
          <label className="field">
            <span>How much?</span>
            <div className="money">
              <span aria-hidden="true">₹</span>
              <input
                value={amount}
                onChange={handleAmount}
                inputMode="decimal"
                placeholder="0"
                aria-label="Amount in rupees"
                autoComplete="off"
              />
            </div>
          </label>

          <label className="field">
            <span>Who paid?</span>
            <select value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field">
          <span>Who’s splitting it?</span>
          <div className="share-chips">
            {people.map((person) => {
              const on = sharedBy.includes(person.id);
              return (
                <button
                  type="button"
                  key={person.id}
                  className={on ? 'share on' : 'share'}
                  aria-pressed={on}
                  onClick={() => toggle(person)}
                >
                  <Avatar person={person} />
                  {person.name}
                  {on ? (
                    <span className="tick">
                      <Check size={8} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <p className="hint">
            Everyone’s included to start. Tap a name to leave them out — the cost is split evenly among
            whoever stays selected.
          </p>
          {splitPreview ? (
            <p className="split-preview" aria-live="polite">
              {splitPreview}
            </p>
          ) : null}
        </div>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? 'Adding…' : 'Add expense'}
        </button>
      </form>
    </section>
  );
}
