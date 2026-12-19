import { formatAmount } from '../lib/money.js';
import { Avatar } from './Avatar.jsx';

export function Balances({ rows, selfId = null }) {
  return (
    <section className="panel" aria-label="Who owes what">
      <div className="panel-head">
        <h2 className="panel-title">Who owes what</h2>
        <span className="panel-note">what they paid vs their share</span>
      </div>

      <ul className="b-list">
        {rows.map((row) => {
          const state = row.balance > 0 ? 'pos' : row.balance < 0 ? 'neg' : 'zero';
          const label = row.balance > 0 ? 'gets back' : row.balance < 0 ? 'owes' : 'all square';

          return (
            <li className="b-row" key={row.id}>
              <Avatar person={row} />
              <div className="b-main">
                <span className="b-name">
                  {row.name}
                  {row.id === selfId ? <span className="you-tag">You</span> : null}
                </span>
                <span className="b-paid">
                  Paid <b>{formatAmount(row.paid)}</b> · should pay <b>{formatAmount(row.share)}</b>
                </span>
              </div>
              <span className={`b-fig ${state}`}>
                <small>{label}</small>
                {formatAmount(Math.abs(row.balance))}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="b-foot">
        “Should pay” is each person’s even share of the expenses they were part of. Anything they paid
        above that comes back to them; anything below it is what they owe.
      </p>
    </section>
  );
}
