// @ts-check
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BlankSurface } from '../components/BlankSurface';
import { ErrorPanel } from '../components/ErrorPanel';
import { Card } from '../design-system/components/data/Card';
import { Logo } from '../design-system/components/brand/Logo';
import { Input } from '../design-system/components/forms/Input';
import { Button } from '../design-system/components/core/Button';
import { StatusIcon } from '../design-system/components/core/StatusIcon';
import { COPY } from '../copy';

const PANEL_ID = 'login-error';

export function LoginPage() {
  const { status } = useAuth();
  // Blank surface only for the initial check; a later bfcache re-check keeps the form mounted.
  const resolvedOnce = useRef(false);
  if (status !== 'checking') resolvedOnce.current = true;
  if (status === 'checking' && !resolvedOnce.current) return <BlankSurface />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return <LoginForm />;
}

function LoginForm() {
  const { login, meUnreachable } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(/** @type {string | null} */ (null));
  const [counter, setCounter] = useState(0);
  const [invalid, setInvalid] = useState({ username: false, password: false });
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const usernameRef = useRef(/** @type {HTMLInputElement | null} */ (null));
  const passwordRef = useRef(/** @type {HTMLInputElement | null} */ (null));

  // DS Input.d.ts does not declare `ref` (React 19 forwards it at runtime); DS files are not editable.
  const usernameRefProp = /** @type {any} */ ({ ref: usernameRef });
  const passwordRefProp = /** @type {any} */ ({ ref: passwordRef });

  // The role=alert region mounts empty; the /me-unreachable message is set after mount
  // so assistive tech announces it (a live region populated on first render may be skipped).
  useEffect(() => {
    if (meUnreachable) {
      setMessage((m) => m ?? COPY.unreachable);
      setCounter((c) => c + 1);
    }
  }, [meUnreachable]);

  const shown = message;

  /** @param {string} text @param {{username: boolean, password: boolean}} flags */
  function fail(text, flags) {
    setMessage(text);
    setCounter((c) => c + 1);
    setInvalid(flags);
  }

  /** @param {import('react').FormEvent} e */
  async function onSubmit(e) {
    e.preventDefault();
    if (busyRef.current) return;

    const noUser = username.trim() === '';
    const noPass = password === '';
    if (noUser || noPass) {
      fail(noUser && noPass ? COPY.enterBoth : noUser ? COPY.enterUsername : COPY.enterPassword, {
        username: noUser,
        password: noPass,
      });
      (noUser ? usernameRef : passwordRef).current?.focus();
      return;
    }

    busyRef.current = true;
    setBusy(true);
    const result = await login(username, password);
    if (result.ok) {
      navigate('/', { replace: true });
      return;
    }
    busyRef.current = false;
    setBusy(false);
    fail(result.message, { username: false, password: false });
    setPassword('');
    passwordRef.current?.focus();
  }

  const describedBy = (/** @type {boolean} */ flag) => (flag && shown ? PANEL_ID : undefined);

  return (
    <div className="tw-page tw-page--center">
      <Card rounded className="tw-login">
        <div className="tw-login__logo">
          <Logo variant="full" size={24} theme="dark" />
        </div>
        <h1 className="tw-h1">{COPY.signInHeading}</h1>
        <form noValidate onSubmit={onSubmit} aria-busy={busy} className="tw-login__form">
          <ErrorPanel id={PANEL_ID} message={shown} counter={counter} />
          <div className="tw-login__field">
            <label className="tw-label" htmlFor="username">{COPY.usernameLabel}</label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              autoFocus
              {...usernameRefProp}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              invalid={invalid.username}
              aria-invalid={invalid.username ? 'true' : undefined}
              aria-describedby={describedBy(invalid.username)}
            />
          </div>
          <div className="tw-login__field">
            <label className="tw-label" htmlFor="password">{COPY.passwordLabel}</label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              {...passwordRefProp}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              invalid={invalid.password}
              aria-invalid={invalid.password ? 'true' : undefined}
              aria-describedby={describedBy(invalid.password)}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="tw-login__submit"
            disabled={busy}
            icon={busy ? <StatusIcon status="running" /> : undefined}
          >
            {COPY.signInButton}
          </Button>
        </form>
      </Card>
    </div>
  );
}
