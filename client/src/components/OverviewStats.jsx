import { formatAmount } from '../lib/money.js';

function groupWord(count) {
  return count === 1 ? 'group' : 'groups';
}

/** The three overview cards: You owe, Owed to you, Unsettled groups. */
export function OverviewStats({ summary }) {
  const { youOwe, owedToYou, oweGroups, owedGroups, unsettled, total } = summary;
  const segments = 6;
  let filled = 0;
  if (total > 0 && unsettled > 0) {
    filled = Math.max(1, Math.round((unsettled / total) * segments));
  }

  return (
    <div className="ov-stats" aria-label="At a glance">
      <div className="stat">
        <span className="stat-lbl">You owe</span>
        <b className="stat-val owe">{formatAmount(youOwe)}</b>
        <p className="stat-note">
          across {oweGroups} {groupWord(oweGroups)}
        </p>
      </div>

      <div className="stat">
        <span className="stat-lbl">Owed to you</span>
        <b className="stat-val owed">{formatAmount(owedToYou)}</b>
        <p className="stat-note">
          across {owedGroups} {groupWord(owedGroups)}
        </p>
      </div>

      <div className="stat">
        <span className="stat-lbl">Unsettled groups</span>
        <b className="stat-val">
          {unsettled}
          <small>of {total}</small>
        </b>
        <div className="stat-dashes" aria-hidden="true">
          {Array.from({ length: segments }, (_, index) => (
            <i key={index} className={index < filled ? 'on' : ''} />
          ))}
        </div>
      </div>
    </div>
  );
}
