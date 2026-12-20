import { useId, useState } from 'react';
import { formatAmount, splitEvenly } from '../lib/money.js';
import { ChevronDown, Trash } from './Icons.jsx';

function ExpenseRow({ expense, peopleById, selfId, onDelete }) {
  const [open, setOpen] = useState(false);
  const splitId = useId();

  const payer = peopleById.get(expense.paidBy)?.name ?? 'Someone';
  const ids = expense.sharedBy.filter((id) => peopleById.has(id));
  const parts = splitEvenly(expense.amount, ids);
  const shares = ids.map((id) => ({
    id,
    name: peopleById.get(id).name,
    part: parts.get(id),
  }));
  const myShare = selfId ? shares.find((share) => share.id === selfId)?.part : undefined;
  const payerIsSelf = Boolean(selfId && expense.paidBy === selfId);

  return (
    <li className="xrow">
      <div className="xrow-main">
        <div className="xrow-top">
          <span className="xrow-desc">{expense.desc}</span>
          <span className="xrow-amt">{formatAmount(expense.amount)}</span>
        </div>

        <div className="xrow-meta">
          <span className="xrow-paid">{payerIsSelf ? 'You paid' : <><b>{payer}</b> paid</>}</span>
          <span className={`xrow-yours${myShare !== undefined ? ' in' : ''}`}>
            {myShare !== undefined ? (
              <>
                Your share <b>{formatAmount(myShare)}</b>
              </>
            ) : (
              'Not in this split'
            )}
          </span>
        </div>

        <button
          type="button"
          className="xrow-toggle"
          aria-expanded={open}
          aria-controls={splitId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Hide split' : 'View split'}
          <ChevronDown size={13} className={`chev${open ? ' open' : ''}`} />
        </button>

        {open ? (
          <ul className="xrow-split" id={splitId} aria-label={`Each person's share of ${expense.desc}`}>
            {shares.map((share) => (
              <li key={share.id}>
                <span>
                  {share.name}
                  {share.id === selfId ? <span className="you-tag">You</span> : null}
                </span>
                <b>{formatAmount(share.part)}</b>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <button
        type="button"
        className="xrow-del"
        onClick={() => onDelete(expense)}
        aria-label={`Delete ${expense.desc}`}
        title="Delete this expense"
      >
        <Trash size={16} />
      </button>
    </li>
  );
}

export function ExpenseList({ expenses, peopleById, selfId = null, onDelete }) {
  if (!expenses.length) {
    return (
      <div className="xempty">
        <b>No expenses yet.</b>
        <span>Add the first one and it will show up here.</span>
      </div>
    );
  }

  return (
    <ul className="xlist">
      {expenses.map((expense) => (
        <ExpenseRow
          key={expense.id}
          expense={expense}
          peopleById={peopleById}
          selfId={selfId}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
