/**
 * The logged-in session lives in localStorage so a refresh keeps you signed in.
 * Shape: { token: "<jwt>", user: { id, name, email } }
 */
const SESSION_KEY = 'spliteasy.auth.v1';

export function loadSession() {
  try {
    const data = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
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

export function saveSession(session) {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ token: session.token, user: session.user }),
    );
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
}