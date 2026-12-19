import { useId } from 'react';

/**
 * Text input with a label that floats up on focus or when the field has a value.
 * "Has a value" detection is pure CSS: placeholder=" " + :not(:placeholder-shown),
 * so browser autofill floats the label too, with zero JS state.
 */
export function FloatingField({
  label,
  icon = null,
  type = 'text',
  value,
  onChange,
  error,
  right = null,
  ...inputProps
}) {
  const id = useId();

  return (
    <div className={`ff${error ? ' has-error' : ''}`}>
      <div className="ff-box">
        {icon ? (
          <span className="ff-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}

        <input
          id={id}
          className="ff-input"
          type={type}
          value={value}
          onChange={onChange}
          placeholder=" "
          aria-invalid={error ? 'true' : undefined}
          {...inputProps}
        />
        <label htmlFor={id} className="ff-label">
          {label}
        </label>
        {right ? <span className="ff-right">{right}</span> : null}
        <span className="ff-line" aria-hidden="true" />
      </div>

      {error ? (
        <span className="ff-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}