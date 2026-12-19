const RULES = [
  {
    id: 'length',
    label: '8+ characters',
    problem: 'at least 8 characters',
    required: true,
    test: (v) => v.length >= 8,
  },
  {
    id: 'lower',
    label: 'Lowercase letter',
    problem: 'a lowercase letter',
    required: true,
    test: (v) => /[a-z]/.test(v),
  },
  {
    id: 'upper',
    label: 'Uppercase letter',
    problem: 'an uppercase letter',
    required: true,
    test: (v) => /[A-Z]/.test(v),
  },
  {
    id: 'number',
    label: 'A number',
    problem: 'a number',
    required: true,
    test: (v) => /\d/.test(v),
  },
  {
    id: 'symbol',
    label: 'Symbol (bonus)',
    required: false,
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

const encoder = new TextEncoder();
const byteLength = (value) => encoder.encode(value).length;

export function checkPassword(value = '') {
  return RULES.map((rule) => ({ ...rule, ok: rule.test(value) }));
}

export function passwordValid(value = '') {
  return RULES.filter((rule) => rule.required).every((rule) => rule.test(value));
}

/** First unmet required rule, as a sentence the form can show. */
export function passwordProblem(value = '') {
  if (byteLength(value) > 72) return 'Password cannot be longer than 72 bytes.';
  const missing = RULES.filter((rule) => rule.required && !rule.test(value));
  return missing.length ? `Password needs ${missing[0].problem}.` : '';
}

/**
 * Live checklist under the password field (register only).
 * Required rules must all pass before the form submits; the symbol is a bonus.
 */
export function PasswordRules({ password }) {
  const results = checkPassword(password);
  const passed = results.filter((rule) => rule.ok).length;
  const requiredOk = results.filter((rule) => rule.required).every((rule) => rule.ok);
  const strength = passed >= 5 ? 'Strong' : passed >= 4 ? 'Good' : passed >= 3 ? 'Getting there' : 'Weak';

  return (
    <div className={`pw${requiredOk ? ' is-valid' : ''}`}>
      <div className="pw-head">
        <span className="pw-head-label">Password check</span>
        <span className="pw-head-state" aria-live="polite">
          {password ? (requiredOk ? `${strength} ✓` : strength) : 'Start typing'}
        </span>
      </div>

      <div className="pw-track" aria-hidden="true">
        <span style={{ width: `${(passed / results.length) * 100}%` }} />
      </div>

      <ul className="pw-list">
        {results.map((rule) => (
          <li key={rule.id} className={rule.ok ? 'ok' : ''}>
            <i aria-hidden="true">{rule.ok ? '✓' : ''}</i>
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
