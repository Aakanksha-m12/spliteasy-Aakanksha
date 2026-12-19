import { Link } from 'react-router-dom';
import { Avatar } from './Avatar.jsx';
import { ArrowRight, Trash } from './Icons.jsx';
import { formatAmount } from '../lib/money.js';

/**
 * A group shown as a ticket: coloured initial tab, name + friends, and the
 * running total on the right. Wide row so a single group never looks lonely.
 */
export function GroupCard({ group, onDelete }) {
  const people = group.members.map((name, index) => ({
    id: name.toLowerCase(),
    name,
    tone: index % 6,
  }));
  const initial = (group.name.trim()[0] || '?').toUpperCase();
  const hasExpenses = group.expenseCount > 0;

  return (
    <article className="group-card">
      <span className="group-card-tab" aria-hidden="true">
        {initial}
      </span>

      <div className="group-card-body">
        <div className="group-card-title">
          <h2>{group.name}</h2>
          <p className="group-card-meta">
            {group.members.length} friend{group.members.length === 1 ? '' : 's'}
            {' · '}
            {hasExpenses
              ? `${group.expenseCount} expense${group.expenseCount === 1 ? '' : 's'}`
              : 'no expenses yet'}
          </p>
        </div>

        <div className="group-members">
          <span className="group-avatars" aria-hidden="true">
            {people.slice(0, 4).map((person) => (
              <Avatar person={person} key={person.id} className="stack-av" />
            ))}
            {people.length > 4 ? <span className="stack-more">+{people.length - 4}</span> : null}
          </span>
          <span className="group-names">{group.members.join(', ')}</span>
        </div>
      </div>

      <div className="group-card-side">
        <div className="group-side-top">
          <span className="group-total-label">{hasExpenses ? 'tracked' : 'empty tab'}</span>
          <button
            type="button"
            className="group-delete"
            onClick={onDelete}
            aria-label={`Delete ${group.name}`}
            title="Delete group"
          >
            <Trash size={15} />
          </button>
        </div>

        <b className="group-total">{formatAmount(group.totalPaise)}</b>

        <Link to={`/groups/${group.id}`} className="group-open">
          Open the tab <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
