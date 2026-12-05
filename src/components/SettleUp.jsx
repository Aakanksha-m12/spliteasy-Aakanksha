import { formatAmount } from '../lib/money.js';

export function SettleUp({ payments, hasExpenses }) {
  if (!hasExpenses) return null;

  const count = payments.length;

  return (
    <div className="settle">
      <span className="eyebrow">Settle up</span>
      {count === 0 ? (
        <p>Everyone is even — nothing to send.</p>
      ) : (
        <p>
          {count === 1 ? 'One payment clears it all: ' : `${count} payments clear it all: `}
          {payments.map((payment, index) => (
            <span key={`${payment.from}-${payment.to}-${index}`}>
              {index > 0 ? ', ' : null}
              <b>
                {payment.from} pays {payment.to} {formatAmount(payment.amount)}
              </b>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
