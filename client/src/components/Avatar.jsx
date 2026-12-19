export function Avatar({ person, className = '' }) {
  const initial = (person.name.trim()[0] || '?').toUpperCase();
  const tone = (person.tone ?? 0) % 6;
  const classes = className ? `av ${className}` : 'av';

  return (
    <span
      className={classes}
      style={{ background: `var(--t${tone + 1})`, color: `var(--t${tone + 1}-ink)` }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
