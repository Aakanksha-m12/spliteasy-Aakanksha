import { formatAmount } from '../lib/money.js';

export function SummaryCard({ people, expenses, total, rows, allShared }) {
  const share = allShared ? (rows[0]?.share ?? 0) : null;

  return (
    <section className="docket" aria-label="Totals">
      <div className="docket-cell">
        <span className="docket-label">Total spent</span>
        <b className="docket-fig">{formatAmount(total)}</b>
        <span className="docket-note">
          {expenses.length} {expenses.length === 1 ? 'line' : 'lines'} · {people.length} friends
        </span>
      </div>

      <div className="docket-cell docket-right">
        <span className="docket-label">Each person pays</span>
        {share === null ? (
          <b className="docket-fig varies">Varies</b>
        ) : (
          <b className="docket-fig">{formatAmount(share)}</b>
        )}
        <span className="docket-note hand">
          {share === null ? 'depends who shared' : 'fair share, per person'}
        </span>
      </div>
    </section>
  );
}
