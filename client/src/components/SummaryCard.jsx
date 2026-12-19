import { formatAmount, formatSigned } from '../lib/money.js';

/** Three stat cards on the group page: total spent, each person's share, your balance. */
export function SummaryCard({ people, expenses, total, rows, allShared, selfId }) {
  const share = allShared ? (rows[0]?.share ?? 0) : null;
  const mine = selfId ? rows.find((row) => row.id === selfId) : null;

  return (
    <section className="gp-stats" aria-label="Totals">
      <div className="stat">
        <span className="stat-lbl">Total spent</span>
        <b className="stat-val">{formatAmount(total)}</b>
        <p className="stat-note">
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} · {people.length}{' '}
          {people.length === 1 ? 'person' : 'people'}
        </p>
      </div>

      <div className="stat">
        <span className="stat-lbl">Each person pays</span>
        {share === null ? (
          <b className="stat-val">Varies</b>
        ) : (
          <b className="stat-val">{formatAmount(share)}</b>
        )}
        <p className="stat-note">{share === null ? 'depends who shared' : 'fair share, per person'}</p>
      </div>

      {mine ? (
        <div className="stat">
          <span className="stat-lbl">Your balance</span>
          <b className={`stat-val ${mine.balance > 0 ? 'owed' : mine.balance < 0 ? 'owe' : ''}`}>
            {formatSigned(mine.balance)}
          </b>
          <p className="stat-note">
            {mine.balance > 0 ? 'you get back' : mine.balance < 0 ? 'you owe' : 'all square'}
          </p>
        </div>
      ) : (
        <div className="stat">
          <span className="stat-lbl">Your balance</span>
          <b className="stat-val">Not in this split</b>
          <p className="stat-note">add yourself as a member above to track your share</p>
        </div>
      )}
    </section>
  );
}
