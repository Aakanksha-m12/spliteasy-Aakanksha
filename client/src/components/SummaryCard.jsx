import { formatAmount, formatSigned } from '../lib/money.js';

/** Three stat cards on the group page: total spent, left to settle, your balance. */
export function SummaryCard({ people, expenses, total, rows, payments, selfId }) {
  const mine = selfId ? rows.find((row) => row.id === selfId) : null;
  const toClear = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <section className="gp-stats" aria-label="Totals">
      <div className="stat">
        <span className="stat-lbl">Total spent</span>
        <b className="stat-val">{formatAmount(total)}</b>
        <p className="stat-note">
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} between {people.length}{' '}
          {people.length === 1 ? 'person' : 'people'}
        </p>
      </div>

      <div className="stat">
        <span className="stat-lbl">Left to settle</span>
        {payments.length ? (
          <>
            <b className="stat-val">{formatAmount(toClear)}</b>
            <p className="stat-note">
              {payments.length} payment{payments.length === 1 ? '' : 's'} will clear it
            </p>
          </>
        ) : (
          <>
            <b className="stat-val owed">All square</b>
            <p className="stat-note">
              {expenses.length ? 'nobody owes anything' : 'no expenses yet'}
            </p>
          </>
        )}
      </div>

      {mine ? (
        <div className="stat">
          <span className="stat-lbl">Your balance</span>
          <b className={`stat-val ${mine.balance > 0 ? 'owed' : mine.balance < 0 ? 'owe' : ''}`}>
            {formatSigned(mine.balance)}
          </b>
          <p className="stat-note">
            {mine.balance > 0 ? 'you get this back' : mine.balance < 0 ? 'you owe this' : 'you’re all square'}
          </p>
        </div>
      ) : (
        <div className="stat">
          <span className="stat-lbl">Your balance</span>
          <b className="stat-val">Not included</b>
          <p className="stat-note">your name isn’t in this group’s member list</p>
        </div>
      )}
    </section>
  );
}
