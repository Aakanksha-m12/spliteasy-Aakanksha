// Password rules shared by register (and later password reset).
// Keep in sync with client/src/components/auth/PasswordRules.jsx

export const PASSWORD_MAX_BYTES = 72;

// Returns the first problem as a sentence, or null when the password is fine.
export function passwordError(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[a-z]/.test(password)) return 'Password must include a lowercase letter.';
  if (!/[A-Z]/.test(password)) return 'Password must include an uppercase letter.';
  if (!/\d/.test(password)) return 'Password must include a number.';
  // bcrypt silently ignores everything after 72 BYTES. Multi-byte characters
  // (é, ₹, emoji) use 2–4 bytes each, so count bytes, not characters.
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
    return 'Password cannot be longer than 72 bytes.';
  }
  return null;
}