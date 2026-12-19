import { ExpenseList } from './ExpenseList.jsx';
import { formatAmount } from '../lib/money.js';

export function Receipt({ people, expenses, peopleById, onDelete, total }) {
  const count = `${expenses.length} ${expenses.length === 1 ? 'line' : 'lines'}`;

  return (
    <article className="receipt" aria-label="Itemised tab">
      <div className="tear" aria-hidden="true" />

      <div className="paper">
        <span className="receipt-stamp" aria-hidden="true">
          {expenses.length ? 'Tab open' : 'Fresh tab'}
        </span>

        <div className="stub">
          <span className="stub-mark">₹</span>
          <span className="stub-name">SPLITEASY</span>
        </div>

        <p className="meta">
          {people.length} friends · {count} · tab no. 007917
        </p>

        <div className="rule" aria-hidden="true" />

        <ExpenseList expenses={expenses} peopleById={peopleById} onDelete={onDelete} />

        <div className="rule" aria-hidden="true" />

        <div className="receipt-foot">
          <span>Subtotal</span>
          <b>{formatAmount(total)}</b>
        </div>

        <div className="barcode" aria-hidden="true" />
        <p className="tabno">TAB NO. 007917</p>
        <p className="thanks">Thanks for keeping it fair.</p>
      </div>

      <div className="tear b" aria-hidden="true" />
    </article>
  );
}
