import { formatAmount } from '../lib/money.js';
import { Trash } from './Icons.jsx';

export function ExpenseList({ expenses, peopleById, onDelete }) {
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
      {expenses.map((expense) => {
        const payer = peopleById.get(expense.paidBy)?.name ?? 'Someone';
        const only =
          expense.sharedBy.length === 1 ? peopleById.get(expense.sharedBy[0])?.name : null;
        const splitLabel = only ? `just for ${only}` : `split ${expense.sharedBy.length} ways`;

        return (
          <li className="xrow" key={expense.id}>
            <div className="xrow-main">
              <span className="xrow-desc">{expense.desc}</span>
              <span className="xrow-sub">
                {payer} paid · {splitLabel}
              </span>
            </div>
            <span className="xrow-amt">{formatAmount(expense.amount)}</span>
            <button
              type="button"
              className="xrow-del"
              onClick={() => onDelete(expense)}
              aria-label={`Delete ${expense.desc}`}
              title="Delete this expense"
            >
              <Trash size={15} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
