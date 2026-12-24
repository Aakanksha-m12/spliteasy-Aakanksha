import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler } from './api.js';
import { clearSession, loadSession, saveSession } from './session.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());
  const [booting, setBooting] = useState(() => Boolean(loadSession()));
  const [expired, setExpired] = useState(false);
  const [accountDeleted, setAccountDeleted] = useState(false);

  // Any protected request that answers 401 drops the session → Protected routes redirect to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      setExpired(true);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  // On first load, check the stored token with the server (GET /api/auth/me).
  useEffect(() => {
    const stored = loadSession();
    if (!stored) {
      setBooting(false);
      return undefined;
    }

    let cancelled = false;

    api.auth
      .me()
      .then(({ user }) => {
        if (cancelled) return;
        const next = { token: stored.token, user };
        saveSession(next);
        setSession(next);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401) {
          clearSession();
          setSession(null);
        }
        // Network error (status 0): keep the stored session so pages can show their own retry state.
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password, remember = true) => {
    const data = await api.auth.login({ email, password });
    const next = { token: data.token, user: data.user };
    saveSession(next, remember);
    setSession(next);
    setExpired(false);
    setAccountDeleted(false);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
  const data = await api.auth.register({ name, email, password });
  return data.message;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    setExpired(false);
  }, []);

  // Permanently removes the account and its data on the server, then drops the
  // local session. The 400 error for a wrong password is thrown back to the dialog.
  const deleteAccount = useCallback(async (password) => {
    const result = await api.auth.deleteMe(password);
    clearSession();
    setSession(null);
    setExpired(false);
    setAccountDeleted(true);
    return result;
  }, []);

  const clearExpired = useCallback(() => {
    setExpired(false);
    setAccountDeleted(false);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      booting,
      expired,
      accountDeleted,
      login,
      register,
      logout,
      deleteAccount,
      clearExpired,
    }),
    [session, booting, expired, accountDeleted, login, register, logout, deleteAccount, clearExpired],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}