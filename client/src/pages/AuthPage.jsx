import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FloatingField } from '../components/auth/FloatingField.jsx';
import { PasswordRules, passwordProblem } from '../components/auth/PasswordRules.jsx';
import { SplitScene } from '../components/auth/SplitScene.jsx';
import { SplitNotes } from '../components/SplitNotes.jsx';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Logo,
  Mail,
  User,
} from '../components/Icons.jsx';
import { Mascot } from '../components/Mascot.jsx';
import { ThemePill } from '../components/ThemePill.jsx';
import { useAuth } from '../lib/auth.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { user, booting, expired, login, register, clearExpired } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | submitting | success
  const [shaking, setShaking] = useState(false);
  const timer = useRef(null);
  const lastMode = useRef(mode);

  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search ?? ''}` : '/groups';

  useEffect(() => {
    if (!booting && user && phase === 'idle') navigate(target, { replace: true });
  }, [booting, user, phase, navigate, target]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Reset the form when switching /login <-> /register (not on first mount,
  // so the "session expired" notice survives the redirect).
  useEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    setErrors({});
    setFormError('');
    setPhase('idle');
    setPassword('');
    setShowPassword(false);
    setCapsOn(false);
    setShaking(false);
    clearExpired();
  }, [mode, clearExpired]);

  function clearError(field) {
    setErrors((current) => (current[field] ? { ...current, [field]: '' } : current));
  }

  function shake() {
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (phase !== 'idle') return;

    const nextErrors = {};
    const cleanName = name.replace(/\s+/g, ' ').trim();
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
      shake();
      return;
    }

    setErrors({});
    setFormError('');
    setPhase('submitting');

    try {
  if (isLogin) {
    await login(cleanEmail, password);
    setPhase('success');
    timer.current = setTimeout(() => navigate(target, { replace: true }), 900);
  } else {
    await register(cleanName, cleanEmail, password);
    setPhase('success');
    timer.current = setTimeout(
      () =>
        navigate('/login', {
          replace: true,
          state: { ...(location.state ?? {}), notice: 'Please log in to continue.' },
        }),
      900,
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
      shake();
    }
  }

  const busy = phase !== 'idle';

  return (
    <div className="auth">
      <div className="auth-ambient" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <Mascot variant="cat" />

      <header className="auth-top">
        <div className="brand">
          <span className="mark">
            <Logo />
          </span>
          <span className="wordmark">SplitEasy</span>
        </div>

        <div className="auth-top-right">
          <span className="auth-top-note">
            {isLogin ? 'New here?' : 'Already have an account?'}
          </span>
          <Link
            className="auth-top-link"
            to={isLogin ? '/register' : '/login'}
            state={location.state}
          >
            {isLogin ? 'Create account' : 'Log in'}
          </Link>
          <ThemePill />
        </div>
      </header>

      <main className="auth-grid">
        <section className="auth-pitch">
          <h1 className="auth-headline">
            Split the bill.
            <span>
              Keep the <em>friends.</em>
            </span>
          </h1>

          <p className="auth-lede">
            Dinner, cabs, rent — log in and every share is already waiting for you.
          </p>

          <div className="stage-panel">
            <span className="spark s1">✦</span>
            <span className="spark s2">✦</span>
            <span className="spark s3">✦</span>
            <SplitScene />
          </div>

          <SplitNotes />

          <p className="auth-signoff">No spreadsheets. No IOUs.</p>
        </section>

        <section className="auth-card-wrap" key={mode}>
          <div
            className={`auth-card${shaking ? ' is-shaking' : ''}${phase === 'success' ? ' is-success' : ''}`}
            onAnimationEnd={(event) => {
              if (event.animationName === 'card-shake') setShaking(false);
            }}
          >
            <div className="auth-tabs" data-mode={mode} role="tablist" aria-label="Account">
              <span className="auth-tab-pill" aria-hidden="true" />
              <Link
                to="/login"
                state={location.state}
                className={isLogin ? 'auth-tab active' : 'auth-tab'}
                role="tab"
                aria-selected={isLogin}
              >
                Log in
              </Link>
              <Link
                to="/register"
                state={location.state}
                className={!isLogin ? 'auth-tab active' : 'auth-tab'}
                role="tab"
                aria-selected={!isLogin}
              >
                Sign up
              </Link>
            </div>

            {expired && isLogin ? (
              <p className="auth-notice" role="status">
                Your session expired. Please log in again.
              </p>
            ) : null}

            {isLogin && location.state?.notice ? (
               <p className="auth-notice" role="status">
                 {location.state.notice}
               </p>
            ) : null}

            

            <h2 className="auth-title">{isLogin ? 'Welcome back.' : 'Open your first tab.'}</h2>
            <p className="auth-sub">
              {isLogin
                ? 'Pick up where your group left off.'
                : 'Create an account and start splitting in seconds.'}
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {!isLogin ? (
                <FloatingField
                  label="Name"
                  name="name"
                  icon={<User size={15} />}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError('name');
                  }}
                  autoComplete="name"
                  maxLength={40}
                  autoFocus
                  error={errors.name}
                />
              ) : null}

              <FloatingField
                label="Email"
                name="email"
                type="email"
                inputMode="email"
                icon={<Mail size={15} />}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError('email');
                }}
                autoComplete="email"
                spellCheck={false}
                autoFocus={isLogin}
                error={errors.email}
              />

              <FloatingField
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                icon={<Lock size={15} />}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError('password');
                }}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                maxLength={72}
                onKeyUp={(event) => setCapsOn(Boolean(event.getModifierState?.('CapsLock')))}
                onBlur={() => setCapsOn(false)}
                error={errors.password}
                right={
                  <button
                    type="button"
                    className={`ff-eye${showPassword ? ' is-on' : ''}`}
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                }
              />

              {!isLogin ? <PasswordRules password={password} /> : null}

              {capsOn ? (
                <p className="caps-hint" role="status">
                  Caps Lock is on
                </p>
              ) : null}

              {formError ? (
                <p className="auth-error" role="alert" aria-live="assertive">
                  <span className="auth-error-mark" aria-hidden="true">
                    !
                  </span>
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                className={`auth-submit${phase === 'submitting' ? ' is-loading' : ''}${phase === 'success' ? ' is-success' : ''}`}
                disabled={busy}
              >
                {phase === 'success' ? (
                  <>
                    <Check size={16} />
                    <span>You&apos;re in</span>
                  </>
                ) : phase === 'submitting' ? (
                  <>
                    <span className="auth-spinner" aria-hidden="true" />
                    <span>{isLogin ? 'Checking your tab…' : 'Opening your tab…'}</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Log in' : 'Create account'}</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            <p className="auth-switch">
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

            {phase === 'success' ? (
              <div className="auth-done" role="status">
                <span className="auth-done-ring">
                  <Check size={24} />
                </span>
                <span className="auth-done-text">You&apos;re in</span>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}