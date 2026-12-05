export function Avatar({ person, className = '' }) {
  const initial = (person.name.trim()[0] || '?').toUpperCase();
  const classes = className ? `av ${className}` : 'av';

  return (
    <span
      className={classes}
      style={{ background: `var(--t${(person.tone ?? 0) + 1})` }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
