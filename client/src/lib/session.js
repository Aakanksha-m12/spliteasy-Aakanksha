/**
 * The logged-in session lives in browser storage.
 * Shape: { token: "<jwt>", user: { id, name, email } }
 *
 * "Keep me logged in" → localStorage (survives closing the browser).
 * Unchecked            → sessionStorage (cleared when the tab closes).
 */
const SESSION_KEY = 'spliteasy.auth.v1';

function read(storage) {
  try {
    const data = JSON.parse(storage.getItem(SESSION_KEY) ?? 'null');
    if (
      data &&
      typeof data.token === 'string' &&
      data.token &&
      data.user &&
      typeof data.user === 'object'
    ) {
      return { token: data.token, user: data.user };
    }
  } catch {
    // Corrupted storage — treat it as logged out.
  }
  return null;
}

export function loadSession() {
  return read(localStorage) ?? read(sessionStorage);
}

/**
 * Save the session. When `remember` is omitted we keep it wherever it
 * already lives (used when refreshing the user from /api/auth/me).
 */
export function saveSession(session, remember) {
  const persistent = remember ?? Boolean(read(localStorage));
  const payload = JSON.stringify({ token: session.token, user: session.user });
  try {
    if (persistent) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Private mode / full storage: stay logged in for this tab only.
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear.
  }
}
