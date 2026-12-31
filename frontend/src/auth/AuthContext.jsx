// @ts-check
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as authApi from '../api/auth';
import { COPY } from '../copy';

/**
 * @typedef {{id: number, username: string, email: string}} User
 * @typedef {{ok: true} | {ok: false, kind: 'invalid' | 'unreachable', message: string}} LoginResult
 * @typedef {{
 *   status: 'checking' | 'anonymous' | 'authenticated',
 *   user: User | null,
 *   meUnreachable: boolean,
 *   login: (username: string, password: string) => Promise<LoginResult>,
 *   logout: () => Promise<{ok: boolean}>,
 * }} AuthValue
 */

const AuthContext = createContext(/** @type {AuthValue | null} */ (null));

/** @returns {AuthValue} */
export function useAuth() {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

const UNREACHABLE = { ok: /** @type {const} */ (false), kind: /** @type {const} */ ('unreachable'), message: COPY.unreachable };

/** @param {{children: import('react').ReactNode}} props */
export function AuthProvider({ children }) {
  const [status, setStatus] = useState(/** @type {AuthValue['status']} */ ('checking'));
  const [user, setUser] = useState(/** @type {User | null} */ (null));
  const [meUnreachable, setMeUnreachable] = useState(false);
  const started = useRef(false);

  const check = useCallback(async () => {
    try {
      const { status: code, data } = await authApi.getMe();
      if (code === 200 && data) {
        setUser(data);
        setMeUnreachable(false);
        setStatus('authenticated');
      } else {
        setUser(null);
        setMeUnreachable(!(code === 401 || code === 403));
        setStatus('anonymous');
      }
    } catch {
      setUser(null);
      setMeUnreachable(true);
      setStatus('anonymous');
    }
  }, []);

  useEffect(() => {
    // StrictMode runs effects twice in dev; only ask the server once.
    if (started.current) return;
    started.current = true;
    check();
  }, [check]);

  useEffect(() => {
    /** @param {Event} e */
    const onPageShow = (e) => {
      // bfcache restore (Back button): never trust the frozen page.
      if (/** @type {PageTransitionEvent} */ (e).persisted) {
        setStatus('checking');
        check();
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [check]);

  const login = useCallback(async (/** @type {string} */ username, /** @type {string} */ password) => {
    try {
      const { status: code, data } = await authApi.login(username, password);
      if (code === 200 && data) {
        setUser(data);
        setMeUnreachable(false);
        setStatus('authenticated');
        return /** @type {LoginResult} */ ({ ok: true });
      }
      if (code === 400) {
        const detail = data && typeof data.detail === 'string' && data.detail ? data.detail : COPY.invalidCredentials;
        return /** @type {LoginResult} */ ({ ok: false, kind: 'invalid', message: detail });
      }
      return /** @type {LoginResult} */ (UNREACHABLE);
    } catch {
      return /** @type {LoginResult} */ (UNREACHABLE);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const { status: code, data } = await authApi.logout();
      // A 403 whose detail starts with "CSRF Failed" means the session is still alive.
      const csrfFailed = code === 403 && !!data && typeof data.detail === 'string' && data.detail.startsWith('CSRF Failed');
      if (code === 204 || (code === 403 && !csrfFailed)) {
        setUser(null);
        setStatus('anonymous');
        return { ok: true };
      }
      return { ok: false };
    } catch {
      return { ok: false };
    }
  }, []);

  const value = useMemo(
    () => ({ status, user, meUnreachable, login, logout }),
    [status, user, meUnreachable, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
