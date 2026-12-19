import { formatAmount, formatSigned } from '../lib/money.js';
import { Avatar } from './Avatar.jsx';

export function Balances({ rows }) {
  const maxAbs = Math.max(...rows.map((row) => Math.abs(row.balance)), 1);

  return (
    <div className="balances-card">
      <div className="card-head">
        <h2 className="eyebrow">Who paid what</h2>
        <span className="count">paid − share</span>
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
                <span className="b-name">{row.name}</span>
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

      <p className="b-foot">positive = gets back · negative = owes</p>
    </div>
  );
}
