import { Glyph, Trash } from './Icons.jsx';
import { glyphFor } from '../lib/glyphs.js';
import { formatAmount } from '../lib/money.js';

export function ExpenseList({ expenses, peopleById, onDelete }) {
  const countLabel = `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}`;

  return (
    <>
      <div className="list-head">
        <h2 className="eyebrow">What you&apos;ve spent</h2>
        <span className="count">{countLabel}</span>
      </div>

      <div className="card ledger">
        {expenses.length === 0 ? (
          <div className="empty">
            <p className="empty-title">Nothing here yet.</p>
            <p className="empty-copy">Add the first expense above and it will show up right here.</p>
          </div>
        ) : (
          <ul className="expenses">
            {expenses.map((expense) => {
              const payer = peopleById.get(expense.paidBy)?.name ?? 'Someone';
              const only = expense.sharedBy.length === 1 ? peopleById.get(expense.sharedBy[0])?.name : null;
              const splitLabel = only ? `just for ${only}` : `split ${expense.sharedBy.length} ways`;

              return (
                <li key={expense.id}>
                  <span className="ex-ic">
                    <Glyph name={glyphFor(expense.desc)} />
                  </span>

                  <div className="ex-main">
                    <div className="ex-title">{expense.desc}</div>
                    <div className="ex-sub">
                      {payer} paid · {splitLabel}
                    </div>
                  </div>

                  <div className="amt">{formatAmount(expense.amount)}</div>

                  <button
                    type="button"
                    className="del"
                    onClick={() => onDelete(expense)}
                    aria-label={`Delete ${expense.desc}`}
                    title="Delete this expense"
                  >
                    <Trash />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
