import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses }) {
  if (!hasExpenses) return null;

  const count = payments.length;

  return (
    <section className="panel settle-panel" aria-label="Settle up">
      <div className="panel-head">
        <h2 className="panel-title">Settle up</h2>
        <span className="panel-note">
          {count === 0 ? 'everyone is even' : `${count} payment${count === 1 ? '' : 's'} and everyone is square`}
        </span>
      </div>

      {count === 0 ? (
        <p className="settle-even">Nobody owes anything here. Everyone is square.</p>
      ) : (
        <>
          <div className="settle-grid">
            {payments.map((payment, index) => (
              <div className="settle-row" key={`${payment.from}-${payment.to}-${index}`}>
                <span className="settle-who">
                  <b>{payment.from}</b> pays <b>{payment.to}</b>
                </span>
                <span className="settle-amt">{formatAmount(payment.amount)}</span>
              </div>
            ))}
          </div>
          <p className="panel-foot">
            Pay these amounts directly between yourselves — once that’s done, nobody owes anybody.
          </p>
        </>
      )}
    </section>
  );
}
