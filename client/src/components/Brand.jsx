/** Two overlapping dots + serif wordmark. */
export function Brand({ className = '' }) {
  const classes = className ? `brand ${className}` : 'brand';
  return (
    <span className={classes}>
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
      </span>
      <span className="brand-word">SplitEasy</span>
    </span>
  );
}
