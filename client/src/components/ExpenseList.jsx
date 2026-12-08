import { formatAmount } from '../lib/money.js';

export function ExpenseList({ expenses, peopleById, onDelete }) {
  if (!expenses.length) {
    return (
      <div className="receipt-empty">
        <p className="empty-title">A blank tab.</p>
        <p className="empty-copy">Add the first expense and it will print right here.</p>
      </div>
    );
  }

  return (
    <ul className="r-items">
      {expenses.map((expense) => {
        const payer = peopleById.get(expense.paidBy)?.name ?? 'Someone';
        const only =
          expense.sharedBy.length === 1 ? peopleById.get(expense.sharedBy[0])?.name : null;
        const splitLabel = only ? `just for ${only}` : `split ${expense.sharedBy.length} ways`;

        return (
          <li className="r-item" key={expense.id}>
            <div className="r-line">
              <span className="r-desc">{expense.desc}</span>
              <span className="r-dots" aria-hidden="true" />
              <span className="r-amt">{formatAmount(expense.amount)}</span>
            </div>

            <div className="r-sub">
              <span>
                {payer} paid · {splitLabel}
              </span>
              <button
                type="button"
                className="void"
                onClick={() => onDelete(expense)}
                aria-label={`Delete ${expense.desc}`}
                title="Delete this line"
              >
                delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
