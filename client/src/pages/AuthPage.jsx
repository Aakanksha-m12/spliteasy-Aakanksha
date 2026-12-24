import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Brand } from '../components/Brand.jsx';
import { PalettePicker } from '../components/PalettePicker.jsx';
import { PondRipples } from '../components/PondRipples.jsx';
import { PasswordRules, passwordProblem } from '../components/auth/PasswordRules.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { ArrowRight, Check, Eye, EyeOff } from '../components/Icons.jsx';
import { useAuth } from '../lib/auth.jsx';
import { titleCase } from '../lib/text.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { user, booting, expired, accountDeleted, login, register, clearExpired } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | submitting | success
  const timer = useRef(null);
  const lastMode = useRef(mode);

  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search ?? ''}` : '/groups';
  const notice = location.state?.notice;

  useEffect(() => {
    if (!booting && user && phase === 'idle') navigate(target, { replace: true });
  }, [booting, user, phase, navigate, target]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    document.title = `${isLogin ? 'Log in' : 'Create account'} · SplitEasy`;
  }, [isLogin]);

  // Reset the form when switching /login <-> /register (not on first mount,
  // so the "session expired" / "account ready" notices survive the redirect).
  useEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    setErrors({});
    setFormError('');
    setPhase('idle');
    setPassword('');
    setShowPassword(false);
    setCapsOn(false);
    clearExpired();
  }, [mode, clearExpired]);

  function clearError(field) {
    setErrors((current) => (current[field] ? { ...current, [field]: '' } : current));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (phase !== 'idle') return;

    const nextErrors = {};
    const cleanName = titleCase(name, { smallWords: false });
    const cleanEmail = email.trim().toLowerCase();

    if (!isLogin) {
      if (cleanName.length < 2) nextErrors.name = 'Name must be at least 2 characters.';
      else if (cleanName.length > 40) nextErrors.name = 'Name cannot be longer than 40 characters.';
    }
    if (!EMAIL_RE.test(cleanEmail)) nextErrors.email = 'Enter a valid email address.';

    if (isLogin) {
      if (!password) nextErrors.password = 'Enter your password.';
    } else {
      const problem = passwordProblem(password);
      if (problem) nextErrors.password = problem;
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setFormError(Object.values(nextErrors)[0]);
      return;
    }

    setErrors({});
    setFormError('');
    setPhase('submitting');

    try {
      if (isLogin) {
        await login(cleanEmail, password, remember);
        setPhase('success');
        timer.current = setTimeout(() => navigate(target, { replace: true }), 700);
      } else {
        await register(cleanName, cleanEmail, password);
        setPhase('success');
        timer.current = setTimeout(
          () =>
            navigate('/login', {
              replace: true,
              state: { ...(location.state ?? {}), notice: 'Account created. Please log in to continue.' },
            }),
          700,
        );
      }
    } catch (error) {
      if (error.status === 400) {
        if (/already exists/i.test(error.message)) setErrors({ email: error.message });
        else if (/password/i.test(error.message)) setErrors({ password: error.message });
        else if (/name/i.test(error.message)) setErrors({ name: error.message });
      }
      setFormError(error.message);
      setPhase('idle');
    }
  }

  const busy = phase !== 'idle';

  return (
    <div className="auth">
      <aside className="auth-brand">
        <div className="auth-orbs" aria-hidden="true" />
        <PondRipples variant="brand" />
        <Brand />
        <div className="auth-pitch">
          <p className="auth-tagline">
            Split the bill.
            <br />
            <em>Keep the friends.</em>
          </p>
          <ul className="auth-points">
            <li>
              <i aria-hidden="true">
                <Check size={11} />
              </i>
              Add shared expenses in seconds
            </li>
            <li>
              <i aria-hidden="true">
                <Check size={11} />
              </i>
              See exactly who owes whom
            </li>
            <li>
              <i aria-hidden="true">
                <Check size={11} />
              </i>
              Settle up with the fewest payments
            </li>
          </ul>
        </div>
      </aside>

      <div className="auth-band">
        <PondRipples variant="brand" />
        <Brand />
        <p className="auth-band-tag">
          Split the bill. <em>Keep the friends.</em>
        </p>
      </div>

      <main className="auth-panel">
        <PondRipples variant="panel" />
        <div className="auth-theme">
          <ThemeToggle />
          <PalettePicker />
        </div>

        <div className="auth-inner">
          {expired && isLogin ? (
            <p className="auth-notice warn" role="status">
              Your session expired. Please log in again.
            </p>
          ) : null}

          {isLogin && accountDeleted ? (
            <p className="auth-notice" role="status">
              Your account and all of its data were deleted.
            </p>
          ) : null}

          {isLogin && !accountDeleted && notice ? (
            <p className="auth-notice" role="status">
              {notice}
            </p>
          ) : null}

          <h1 className="auth-title">{isLogin ? 'Welcome back.' : 'Create your account.'}</h1>
          <p className="auth-sub">
            {isLogin
              ? 'Log in to see your groups and who owes what.'
              : 'Start splitting in seconds. It is free.'}
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {!isLogin ? (
              <label className="field">
                <span>Name</span>
                <input
                  name="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError('name');
                  }}
                  placeholder="e.g. Aakanksha"
                  autoComplete="name"
                  maxLength={40}
                  autoFocus
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {errors.name ? (
                  <span className="field-error" id="auth-name-error" role="alert">
                    {errors.name}
                  </span>
                ) : null}
              </label>
            ) : null}

            <label className="field">
              <span>Email address</span>
              <input
                name="email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError('email');
                }}
                placeholder="you@example.com"
                autoComplete="email"
                spellCheck={false}
                autoFocus={isLogin}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {errors.email ? (
                <span className="field-error" id="auth-email-error" role="alert">
                  {errors.email}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span>Password</span>
              <span className="input-wrap">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError('password');
                  }}
                  placeholder={isLogin ? 'Your password' : 'At least 8 characters'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  maxLength={72}
                  onKeyUp={(event) => setCapsOn(Boolean(event.getModifierState?.('CapsLock')))}
                  onBlur={() => setCapsOn(false)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'auth-password-error' : undefined}
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
              {errors.password ? (
                <span className="field-error" id="auth-password-error" role="alert">
                  {errors.password}
                </span>
              ) : null}
            </label>

            {!isLogin ? <PasswordRules password={password} /> : null}

            {capsOn ? (
              <p className="caps-hint" role="status">
                Caps Lock is on
              </p>
            ) : null}

            {isLogin ? (
              <label className="check auth-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Keep me logged in on this device</span>
              </label>
            ) : null}

            {formError ? (
              <p className="form-error" role="alert" aria-live="assertive">
                {formError}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary btn-lg btn-block auth-submit" disabled={busy}>
              {phase === 'success' ? (
                <>
                  <Check size={15} />
                  <span>{isLogin ? 'You are in' : 'Account created'}</span>
                </>
              ) : phase === 'submitting' ? (
                <span>{isLogin ? 'Logging in…' : 'Creating account…'}</span>
              ) : (
                <>
                  <span>{isLogin ? 'Log in' : 'Create account'}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="auth-alt">
            {isLogin ? (
              <>
                New to SplitEasy?{' '}
                <Link to="/register" state={location.state}>
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" state={location.state}>
                  Log in
                </Link>
              </>
            )}
          </p>

          <p className="auth-privacy">
            <Link to="/privacy">Privacy note</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
