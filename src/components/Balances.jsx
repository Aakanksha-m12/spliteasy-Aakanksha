import { Avatar } from './Avatar.jsx';
import { formatAmount, formatSigned } from '../lib/money.js';

export function Balances({ rows }) {
  return (
    <>
      <div className="list-head">
        <h2 className="eyebrow">Who owes what</h2>
        <span className="count">paid − share</span>
      </div>

      <div className="balances">
        {rows.map((row) => {
          const state = row.balance > 0 ? 'pos' : row.balance < 0 ? 'neg' : 'zero';
          const label = row.balance > 0 ? 'gets back' : row.balance < 0 ? 'owes' : 'settled';

          return (
            <div className="bal-card" key={row.id}>
              <div className="bal-head">
                <Avatar person={row} />
                <div>
                  <div className="nm">{row.name}</div>
                  <div className="paid">
                    paid {formatAmount(row.paid)} · share {formatAmount(row.share)}
                  </div>
                </div>
              </div>

              <div className="bal-fig">
                <span className={`v ${state}`}>{formatSigned(row.balance)}</span>
                <span className="n">{label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
