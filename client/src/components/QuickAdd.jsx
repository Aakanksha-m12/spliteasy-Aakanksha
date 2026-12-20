import { useRef, useState } from 'react';
import { Plus } from './Icons.jsx';
import { parseAmount } from '../lib/money.js';
import { titleCase } from '../lib/text.js';

/**
 * Quick-add row for people who add lots of simple expenses:
 * title + amount, paid by you, split evenly with everyone.
 * Anything more detailed belongs in the full drawer form.
 */
export function QuickAdd({ people, selfId, onAdd, onMore }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const descRef = useRef(null);
  const amountRef = useRef(null);

  const payerId = selfId && people.some((person) => person.id === selfId) ? selfId : people[0]?.id ?? '';
  const payerName = people.find((person) => person.id === payerId)?.name ?? 'you';

  function handleAmount(event) {
    const next = event.target.value.replace(/,/g, '').trim();
    if (next === '' || /^\d{0,7}(\.\d{0,2})?$/.test(next)) {
      setAmount(next);
      if (error) setError('');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    const cleanDesc = titleCase(desc).slice(0, 60);
    const paise = parseAmount(amount);

    if (!cleanDesc) {
      setError('Give the expense a name first.');
      descRef.current?.focus();
      return;
    }
    if (!paise) {
      setError('Add an amount above ₹0.');
      amountRef.current?.focus();
      return;
    }
    if (!payerId || !people.length) {
      setError('Add at least one person to the group first.');
      return;
    }

    setSaving(true);
    setError('');
    const result = await onAdd({
      desc: cleanDesc,
      amount: paise,
      paidBy: payerId,
      sharedBy: people.map((person) => person.id),
    });
    setSaving(false);

    if (!(result === true || result?.ok)) {
      setError(result?.error || 'Couldn’t add that expense. Try again.');
      return;
    }

    setDesc('');
    setAmount('');
    descRef.current?.focus();
  }

  return (
    <form className="quick-add" onSubmit={submit} noValidate aria-label="Quick add an expense">
      <div className="quick-add-fields">
        <label className="quick-field quick-field-desc">
          <span className="sr-only">Expense name</span>
          <input
            ref={descRef}
            value={desc}
            onChange={(event) => {
              setDesc(event.target.value);
              if (error) setError('');
            }}
            placeholder="Quick add — e.g. cab, dinner…"
            maxLength={60}
            autoComplete="off"
          />
        </label>
        <label className="quick-field quick-field-amt">
          <span className="sr-only">Amount in rupees</span>
          <span className="quick-rupee" aria-hidden="true">
            ₹
          </span>
          <input
            ref={amountRef}
            value={amount}
            onChange={handleAmount}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
          />
        </label>
        <button type="submit" className="btn btn-soft quick-add-btn" disabled={saving}>
          <Plus size={15} /> {saving ? 'Adding…' : 'Add'}
        </button>
      </div>
      <p className="quick-add-hint">
        Paid by {payerName} · split evenly with everyone. Need a different payer or split?{' '}
        <button type="button" className="quick-add-more" onClick={onMore}>
          Use the full form
        </button>
      </p>
      {error ? (
        <p className="field-error quick-add-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
