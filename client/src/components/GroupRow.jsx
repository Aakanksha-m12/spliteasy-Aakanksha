import { Link, useNavigate } from 'react-router-dom';
import { toPeople } from '../lib/adapters.js';
import { formatAmount } from '../lib/money.js';
import { Avatar } from './Avatar.jsx';
import { GroupIcon } from './GroupIcon.jsx';
import { Plus } from './Icons.jsx';

const MAX_AVATARS = 5;

function statusOf(balance) {
  if (balance === null || balance === undefined) {
    return { kind: 'neutral', label: 'Not in this split', action: 'Open group', settle: false };
  }
  if (balance > 0) {
    return {
      kind: 'owed',
      label: `Owed to you ${formatAmount(balance)}`,
      action: 'Open group',
      settle: false,
    };
  }
  if (balance < 0) {
    return {
      kind: 'owe',
      label: `You owe ${formatAmount(-balance)}`,
      action: 'Settle up',
      settle: true,
    };
  }
  return { kind: 'settled', label: 'Settled up ✓', action: 'View group', settle: false };
}

export function GroupRow({ group }) {
  const navigate = useNavigate();
  const people = toPeople(group.members);
  const shown = people.slice(0, MAX_AVATARS);
  const extra = people.length - shown.length;
  const status = statusOf(group.myBalance);
  const to = `/groups/${group.id}`;
  const countLabel = `${people.length} ${people.length === 1 ? 'person' : 'people'} · ${group.expenseCount} ${
    group.expenseCount === 1 ? 'expense' : 'expenses'
  }`;

  function openRow(event) {
    if (event.target.closest('a, button')) return;
    navigate(to);
  }

  return (
    <li className="grow" onClick={openRow}>
      <GroupIcon name={group.name} />

      <div className="grow-main">
        <Link to={to} className="grow-name" onClick={(event) => event.stopPropagation()}>
          {group.name}
        </Link>
        <span className="grow-meta">{countLabel}</span>
      </div>

      <div className="grow-people" aria-label={`Members: ${group.members.join(', ')}`}>
        {shown.map((person) => (
          <Avatar key={person.id} person={person} />
        ))}
        {extra > 0 ? <span className="grow-more">+{extra}</span> : null}
      </div>

      <div className="grow-spent">
        <span>Spent</span>
        <b>{formatAmount(group.totalPaise)}</b>
      </div>

      <span className={`pill ${status.kind}`}>{status.label}</span>

      <Link
        to={`${to}?add=1`}
        className="icon-btn grow-plus"
        aria-label={`Add an expense to ${group.name}`}
        title="Add expense"
        onClick={(event) => event.stopPropagation()}
      >
        <Plus size={16} />
      </Link>

      <Link
        to={status.settle ? `${to}?settle=1` : to}
        className={`btn grow-action ${status.settle ? 'btn-settle' : 'btn-outline'}`}
        onClick={(event) => event.stopPropagation()}
      >
        {status.action}
      </Link>
    </li>
  );
}
