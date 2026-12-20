import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from './Avatar.jsx';
import { SelectMenu } from './SelectMenu.jsx';
import { formatAmount, MAX_AMOUNT, parseAmount, splitEvenly } from '../lib/money.js';
import { titleCase } from '../lib/text.js';

function defaultPayer(people, selfId) {
  if (selfId && people.some((person) => person.id === selfId)) return selfId;
  return people[0]?.id ?? '';
}

export function ExpenseForm({
  people,
  selfId = null,
  onAdd,
  onSaved = null,
  autoFocus = false,
  showHeading = true,
}) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(() => defaultPayer(people, selfId));
  const [sharedBy, setSharedBy] = useState(() => people.map((person) => person.id));
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const descRef = useRef(null);
  const amountRef = useRef(null);
  const firstCheckRef = useRef(null);
  const sectionRef = useRef(null);
  const prevPeopleRef = useRef(people.map((person) => person.id));

  const peopleKey = people.map((person) => person.id).join('|');
  const paise = parseAmount(amount);

  const orderedIds = useMemo(
    () => people.filter((person) => sharedBy.includes(person.id)).map((person) => person.id),
    [people, sharedBy],
  );
  const parts = paise && orderedIds.length ? splitEvenly(paise, orderedIds) : null;

  let splitPreview = '';
  if (paise && orderedIds.length) {
    const values = orderedIds.map((id) => parts.get(id));
    const low = Math.min(...values);
    const high = Math.max(...values);
    const count = orderedIds.length;

    if (count === 1) {
      splitPreview = `${formatAmount(paise)} is just for ${people.find((person) => person.id === orderedIds[0])?.name ?? 'one person'}.`;
    } else if (low === high) {
      splitPreview = `${formatAmount(paise)} ÷ ${count} people = ${formatAmount(low)} each`;
    } else {
      splitPreview = `${formatAmount(paise)} ÷ ${count} people = ${formatAmount(low)}–${formatAmount(high)} each — exact shares are listed beside each name.`;
    }
  }

  // Focus the description as soon as the form appears (used by the drawer).
  useEffect(() => {
    if (!autoFocus) return undefined;
    const timer = setTimeout(() => descRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  // Keep the draft in step with the group: drop people who left, include people who joined,
  // and respect anyone the user deliberately unticked.
  useEffect(() => {
    const ids = people.map((person) => person.id);
    const previous = prevPeopleRef.current;

    setSharedBy((current) => {
      const known = new Set(current);
      return ids.filter((id) => known.has(id) || !previous.includes(id));
    });

    prevPeopleRef.current = ids;
    setPaidBy((current) => {
      if (ids.includes(current)) return current;
      if (selfId && ids.includes(selfId)) return selfId;
      return ids[0] ?? '';
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peopleKey, selfId]);

  function validate(overrides = {}) {
    const next = {};
    const nextDesc = overrides.desc ?? desc;
    const nextAmount = overrides.amount ?? amount;
    const nextPaidBy = overrides.paidBy ?? paidBy;
    const nextSharedBy = overrides.sharedBy ?? sharedBy;

    const cleanDesc = titleCase(nextDesc);
    if (!cleanDesc) next.desc = 'Give this expense a name first.';
    else if (cleanDesc.length > 60) next.desc = 'Keep the name under 60 characters.';

    const nextPaise = parseAmount(nextAmount);
    if (!nextPaise) {
      const rupees = Number(String(nextAmount).replace(/,/g, ''));
      next.amount =
        rupees > MAX_AMOUNT / 100
          ? 'That is over ₹10,00,000 — split it into smaller expenses.'
          : 'How much was it? Add an amount above ₹0.';
    }

    if (!people.some((person) => person.id === nextPaidBy)) {
      next.paidBy = 'Pick who paid.';
    }

    if (!nextSharedBy.length) {
      next.sharedBy = 'Pick at least one person to share it.';
    }

    return next;
  }

  function clearError(field) {
    setErrors((current) => (current[field] ? { ...current, [field]: '' } : current));
    if (formError) setFormError('');
  }

  function revalidateOnBlur(field, overrides) {
    if (!submitted) return;
    const next = validate(overrides);
    setErrors((current) => ({ ...current, [field]: next[field] ?? '' }));
  }

  function toggle(person) {
    const next = sharedBy.includes(person.id)
      ? sharedBy.filter((id) => id !== person.id)
      : [...sharedBy, person.id];
    setSharedBy(next);
    if (submitted) {
      const nextErrors = validate({ sharedBy: next });
      setErrors((current) => ({ ...current, sharedBy: nextErrors.sharedBy ?? '' }));
    } else {
      clearError('sharedBy');
    }
  }

  function handleAmount(event) {
    const next = event.target.value.replace(/,/g, '').trim();
    if (next === '' || /^\d{0,7}(\.\d{0,2})?$/.test(next)) {
      setAmount(next);
      clearError('amount');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    setSubmitted(true);
    setFormError('');
    const nextErrors = validate();
    setErrors(nextErrors);

    if (nextErrors.desc) {
      descRef.current?.focus();
      return;
    }
    if (nextErrors.amount) {
      amountRef.current?.focus();
      return;
    }
    if (nextErrors.paidBy) {
      return;
    }
    if (nextErrors.sharedBy) {
      firstCheckRef.current?.focus();
      return;
    }

    const cleanDesc = titleCase(desc).slice(0, 60);
    const ordered = people
      .filter((person) => sharedBy.includes(person.id))
      .map((person) => person.id);

    setSaving(true);
    const result = await onAdd({
      desc: cleanDesc,
      amount: paise,
      paidBy,
      sharedBy: ordered,
    });
    setSaving(false);

    const saved = result === true || result?.ok === true;
    if (!saved) {
      if (result && typeof result === 'object' && result.error) setFormError(result.error);
      return;
    }

    setDesc('');
    setAmount('');
    setErrors({});
    setFormError('');
    setSubmitted(false);
    descRef.current?.focus();
    onSaved?.();
  }

  const payerOptions = people.map((person) => ({
    value: person.id,
    label: person.name,
    person,
  }));

  return (
    <section
      className={`composer${showHeading ? ' panel' : ''}`}
      aria-label="Add an expense"
      ref={sectionRef}
    >
      {showHeading ? (
        <div className="panel-head">
          <h2 className="panel-title">Add an expense</h2>
        </div>
      ) : null}

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="expense-desc">
            What was it for?
          </label>
          <input
            id="expense-desc"
            ref={descRef}
            value={desc}
            onChange={(event) => {
              setDesc(event.target.value);
              clearError('desc');
            }}
            onBlur={() => revalidateOnBlur('desc', { desc })}
            placeholder="Dinner, cab, groceries…"
            maxLength={60}
            autoComplete="off"
            aria-invalid={Boolean(errors.desc)}
            aria-describedby={errors.desc ? 'expense-desc-error' : undefined}
          />
          {errors.desc ? (
            <p className="field-error" id="expense-desc-error" role="alert">
              {errors.desc}
            </p>
          ) : null}
        </div>

        <div className="row2">
          <div className="field">
            <label className="field-label" htmlFor="expense-amount">
              How much?
            </label>
            <div className="money">
              <span aria-hidden="true">₹</span>
              <input
                id="expense-amount"
                ref={amountRef}
                value={amount}
                onChange={handleAmount}
                onBlur={() => revalidateOnBlur('amount', { amount })}
                inputMode="decimal"
                placeholder="0"
                autoComplete="off"
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              />
            </div>
            {errors.amount ? (
              <p className="field-error" id="expense-amount-error" role="alert">
                {errors.amount}
              </p>
            ) : null}
          </div>

          <div className="field">
            <span className="field-label" id="expense-paidby-label">
              Who paid?
            </span>
            <SelectMenu
              id="expense-paidby"
              labelledBy="expense-paidby-label"
              options={payerOptions}
              value={paidBy}
              onChange={(next) => {
                setPaidBy(next);
                clearError('paidBy');
              }}
              placeholder="Pick a person"
            />
            {errors.paidBy ? (
              <p className="field-error" role="alert">
                {errors.paidBy}
              </p>
            ) : null}
          </div>
        </div>

        <fieldset className="field split-field">
          <legend className="field-label">Who’s splitting it?</legend>
          <ul className="split-list">
            {people.map((person, index) => {
              const on = sharedBy.includes(person.id);
              const share = on && parts ? parts.get(person.id) : null;
              return (
                <li key={person.id}>
                  <label className={`split-item${on ? ' on' : ''}`}>
                    <input
                      ref={index === 0 ? firstCheckRef : undefined}
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(person)}
                    />
                    <Avatar person={person} />
                    <span className="split-name">
                      {person.name}
                      {person.id === selfId ? <span className="you-tag">You</span> : null}
                    </span>
                    <span className={`split-share${on ? ' on' : ''}`}>
                      {on ? (share != null ? formatAmount(share) : 'Included') : 'Not splitting'}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {errors.sharedBy ? (
            <p className="field-error" id="expense-split-error" role="alert">
              {errors.sharedBy}
            </p>
          ) : null}
          <p className="hint" id="expense-split-hint">
            Everyone’s included to start. Untick anyone who shouldn’t share — the cost is split evenly
            among whoever stays ticked.
          </p>
          {splitPreview ? (
            <p className="split-preview" aria-live="polite">
              {splitPreview}
            </p>
          ) : null}
        </fieldset>

        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? 'Adding…' : 'Add expense'}
        </button>
      </form>
    </section>
  );
}
