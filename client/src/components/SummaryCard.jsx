import { formatAmount, formatSigned } from '../lib/money.js';

/** One slim strip with the three numbers that matter: spent, left to settle, your balance. */
export function SummaryCard({ people, expenses, total, rows, payments, selfId }) {
  const mine = selfId ? rows.find((row) => row.id === selfId) : null;
  const toClear = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <section className="gp-glance" aria-label="At a glance">
      <div className="glance-item">
        <span className="glance-lbl">Total spent</span>
        <b className="glance-val">{formatAmount(total)}</b>
        <span className="glance-note">
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} · {people.length}{' '}
          {people.length === 1 ? 'person' : 'people'}
        </span>
      </div>

      <div className="glance-item">
        <span className="glance-lbl">Left to settle</span>
        {payments.length ? (
          <>
            <b className="glance-val">{formatAmount(toClear)}</b>
            <span className="glance-note">
              {payments.length} payment{payments.length === 1 ? '' : 's'} below
            </span>
          </>
        ) : (
          <>
            <b className="glance-val owed">All square</b>
            <span className="glance-note">
              {expenses.length ? 'nobody owes anything' : 'no expenses yet'}
            </span>
          </>
        )}
      </div>

      <div className="glance-item">
        <span className="glance-lbl">Your balance</span>
        {mine ? (
          <>
            <b className={`glance-val ${mine.balance > 0 ? 'owed' : mine.balance < 0 ? 'owe' : ''}`}>
              {formatSigned(mine.balance)}
            </b>
            <span className="glance-note">
              {mine.balance > 0
                ? 'you get this back'
                : mine.balance < 0
                  ? 'you owe this'
                  : 'you’re all square'}
            </span>
          </>
        ) : (
          <>
            <b className="glance-val">Not included</b>
            <span className="glance-note">your name isn’t in this group’s members</span>
          </>
        )}
      </div>
    </section>
  );
}
