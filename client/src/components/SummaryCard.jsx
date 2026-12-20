import { formatAmount, formatSigned } from '../lib/money.js';

/** One slim strip: your balance first, then total spent and what is left to settle. */
export function SummaryCard({ people, expenses, total, rows, payments, selfId }) {
  const mine = selfId ? rows.find((row) => row.id === selfId) : null;
  const toClear = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const inAnyExpense = Boolean(
    selfId &&
      expenses.some(
        (expense) => expense.paidBy === selfId || expense.sharedBy.includes(selfId),
      ),
  );

  return (
    <section className="gp-glance" aria-label="At a glance">
      <div className="glance-item">
        <span className="glance-lbl">Your balance</span>
        {mine ? (
          <>
            <b className={`glance-val ${mine.balance > 0 ? 'owed' : mine.balance < 0 ? 'owe' : ''}`}>
              {formatSigned(mine.balance)}
            </b>
            <span className="glance-note">
              {mine.balance > 0
                ? 'you are owed this'
                : mine.balance < 0
                  ? 'you owe this'
                  : inAnyExpense
                    ? 'you’re all square'
                    : 'You’re not in any expense yet'}
            </span>
          </>
        ) : (
          <>
            <b className="glance-val">Not included</b>
            <span className="glance-note">your name isn’t in this group’s members</span>
          </>
        )}
      </div>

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
    </section>
  );
}
