import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses }) {
  if (!hasExpenses) return null;

  const count = payments.length;
  const clears = count === 1 ? 'clears' : 'clear';

  return (
    <div className="settle">
      <div className="settle-head">
        <h2 className="hand-title">Settle up</h2>
        <span className="settle-note">
          {count === 0 ? 'everyone is even' : `${count} payment${count === 1 ? '' : 's'} ${clears} it`}
        </span>
      </div>

      <div className="slips">
        {count === 0 ? (
          <div className="slip slip-even">
            <span className="slip-label">All square</span>
            <b className="slip-amt">₹0</b>
            <span className="slip-foot">nothing to send</span>
          </div>
        ) : (
          payments.map((payment, index) => (
            <div className="slip" key={`${payment.from}-${payment.to}-${index}`}>
              <span className="slip-label">
                {payment.from} pays {payment.to}
              </span>
              <b className="slip-amt">{formatAmount(payment.amount)}</b>
              <span className="slip-foot">suggested transfer</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
