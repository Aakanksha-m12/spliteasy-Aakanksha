import { formatAmount, formatSigned } from '../lib/money.js';
import { Avatar } from './Avatar.jsx';

export function Balances({ rows, selfId = null }) {
  const maxAbs = Math.max(...rows.map((row) => Math.abs(row.balance)), 1);

  return (
    <section className="panel" aria-label="Who paid what">
      <div className="panel-head">
        <h2 className="panel-title">Who paid what</h2>
        <span className="panel-note">paid − share</span>
      </div>

      <ul className="b-list">
        {rows.map((row) => {
          const state = row.balance > 0 ? 'pos' : row.balance < 0 ? 'neg' : 'zero';
          const label = row.balance > 0 ? 'gets back' : row.balance < 0 ? 'owes' : 'settled';
          const width = Math.round((Math.abs(row.balance) / maxAbs) * 100);

          return (
            <li className="b-row" key={row.id}>
              <Avatar person={row} />
              <div className="b-main">
                <span className="b-name">
                  {row.name}
                  {row.id === selfId ? <span className="you-tag">You</span> : null}
                </span>
                <span className="b-paid">
                  paid {formatAmount(row.paid)} · share {formatAmount(row.share)}
                </span>
                <span className="b-bar" aria-hidden="true">
                  <i className={state} style={{ width: `${width}%` }} />
                </span>
              </div>
              <span className={`b-fig ${state}`}>
                {formatSigned(row.balance)}
                <small>{label}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
