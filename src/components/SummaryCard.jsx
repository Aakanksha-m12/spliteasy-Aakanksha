import { formatAmount } from '../lib/money.js';

export function SummaryCard({ people, expenses, total, rows, allShared }) {
  const share = allShared ? (rows[0]?.share ?? 0) : null;

  return (
    <section className="card summary" aria-label="Totals">
      <div className="card-head">
        <h2 className="eyebrow">Total spent</h2>
      </div>

      <div className="total">{formatAmount(total)}</div>
      <p className="split-note">
        {!expenses.length
          ? 'Nothing spent yet'
          : allShared
            ? `Split equally between ${people.length}`
            : 'Split by who shared each expense'}
      </p>

      <div className="sum-mid">
        <ul className="paid-list">
          {rows.map((row) => (
            <li key={row.id}>
              <span>
                <i style={{ background: `var(--t${(row.tone ?? 0) + 1})` }} />
                {row.name} paid
              </span>
              <b>{formatAmount(row.paid)}</b>
            </li>
          ))}
        </ul>
      </div>

      <div className="sum-bottom">
        <div className="sum-row">
          <span>Each person pays</span>
          {share === null ? (
            <b className="varies">Varies</b>
          ) : (
            <b className="serif">{formatAmount(share)}</b>
          )}
        </div>
      </div>
    </section>
  );
}
