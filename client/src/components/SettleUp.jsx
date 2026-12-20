import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses, onMarkPaid }) {
  const count = payments.length;
  const note = !hasExpenses
    ? 'nothing to settle yet'
    : count === 0
      ? 'Everyone’s settled up'
      : `${count} payment${count === 1 ? '' : 's'} settle${count === 1 ? 's' : ''} everything`;

  return (
    <section className="panel settle-panel" aria-label="Settle up">
      <div className="panel-head">
        <h2 className="panel-title">Settle up</h2>
        <span className="panel-note">{note}</span>
      </div>

      {!hasExpenses ? (
        <p className="settle-even">Add an expense and any payments between people will show up here.</p>
      ) : count === 0 ? (
        <p className="settle-even">Nobody owes anything here. Everyone’s settled up.</p>
      ) : (
        <>
          <ul className="settle-grid">
            {payments.map((payment, index) => (
              <li className="settle-row" key={`${payment.from}-${payment.to}-${payment.amount}-${index}`}>
                <span className="settle-who">
                  <b>{payment.from}</b> pays <b>{payment.to}</b>
                </span>
                <span className="settle-amt">{formatAmount(payment.amount)}</span>
                <button
                  type="button"
                  className="btn btn-settle btn-sm settle-mark"
                  onClick={() => onMarkPaid?.(payment)}
                  aria-label={`Mark ${payment.from} paying ${payment.to} ${formatAmount(payment.amount)} as paid`}
                >
                  Mark paid
                </button>
              </li>
            ))}
          </ul>
          <p className="panel-foot">
            Pay these amounts directly between yourselves. Tap “Mark paid” once you’ve sent the money.
          </p>
        </>
      )}
    </section>
  );
}
