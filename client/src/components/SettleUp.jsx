import { formatAmount } from '../lib/money.js';

export function SettleUp({
  payments,
  hasExpenses,
  onMarkPaid,
  status = 'ready',
  error = '',
  onRetry,
}) {
  const count = payments.length;
  const note =
    status === 'loading'
      ? 'loading…'
      : status === 'error'
        ? 'couldn’t load payments'
        : !hasExpenses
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

      {status === 'loading' ? (
        <div className="settle-loading" role="status" aria-live="polite">
          <span className="sr-only">Working out who pays whom…</span>
          {[0, 1, 2].map((item) => (
            <span className="skel" key={item} aria-hidden="true" />
          ))}
        </div>
      ) : status === 'error' ? (
        <div className="settle-error" role="alert">
          <p className="settle-even">Couldn’t load who pays whom. {error}</p>
          {onRetry ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
              Try again
            </button>
          ) : null}
        </div>
      ) : !hasExpenses ? (
        <p className="settle-even">
          Add an expense and any payments between people will show up here.
        </p>
      ) : count === 0 ? (
        <p className="settle-even">All settled — nobody owes anything.</p>
      ) : (
        <>
          <ul className="settle-grid">
            {payments.map((payment, index) => (
              <li
                className="settle-row"
                key={`${payment.from}-${payment.to}-${payment.amount}-${index}`}
              >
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