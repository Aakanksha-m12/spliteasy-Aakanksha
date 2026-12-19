import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses }) {
  if (!hasExpenses) return null;

  const count = payments.length;
  const clears = count === 1 ? 'clears' : 'clear';

  return (
    <section className="panel" aria-label="Settle up">
      <div className="panel-head">
        <h2 className="panel-title">Settle up</h2>
        <span className="panel-note">
          {count === 0 ? 'everyone is even' : `${count} payment${count === 1 ? '' : 's'} ${clears} it`}
        </span>
      </div>

      {count === 0 ? (
        <p className="settle-even">All square — nobody owes anybody in this group.</p>
      ) : (
        <div className="settle-list">
          {payments.map((payment, index) => (
            <div className="settle-row" key={`${payment.from}-${payment.to}-${index}`}>
              <span className="settle-who">
                <b>{payment.from}</b> pays <b>{payment.to}</b>
              </span>
              <span className="settle-amt">{formatAmount(payment.amount)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
