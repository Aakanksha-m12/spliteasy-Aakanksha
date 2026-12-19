import { formatAmount, splitEvenly } from '../lib/money.js';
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
        const ids = expense.sharedBy.filter((id) => peopleById.has(id));
        const parts = splitEvenly(expense.amount, ids);
        const shares = ids.map((id) => ({
          id,
          name: peopleById.get(id).name,
          part: parts.get(id),
        }));
        const only = shares.length === 1 ? shares[0].name : null;

        return (
          <li className="xrow" key={expense.id}>
            <div className="xrow-main">
              <div className="xrow-top">
                <span className="xrow-desc">{expense.desc}</span>
                <span className="xrow-amt">{formatAmount(expense.amount)}</span>
              </div>
              <p className="xrow-paid">
                <b>{payer}</b> paid
                {only ? `, just for ${only}` : `, split evenly between ${shares.length} people:`}
              </p>
              {only ? null : (
                <ul className="xrow-split" aria-label={`Each person's share of ${expense.desc}`}>
                  {shares.map((share) => (
                    <li key={share.id}>
                      <span>{share.name}</span>
                      <b>{formatAmount(share.part)}</b>
                    </li>
                  ))}
                </ul>
              )}
            </div>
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
