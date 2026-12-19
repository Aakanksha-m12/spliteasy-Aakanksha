import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses }) {
  if (!hasExpenses) return null;

  const count = payments.length;

  return (
    <section className="panel" aria-label="Who pays whom">
      <div className="panel-head">
        <h2 className="panel-title">Who pays whom</h2>
        <span className="panel-note">
          {count === 0 ? 'everyone is even' : `${count} payment${count === 1 ? '' : 's'} to settle`}
        </span>
      </div>

      {count === 0 ? (
        <p className="settle-even">Nobody owes anything here. Everyone is square.</p>
      ) : (
        <>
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
          <p className="b-foot">
            These are the fewest payments that clear every debt in the group. Once they’re made, everyone
            is square.
          </p>
        </>
      )}
    </section>
  );
}
