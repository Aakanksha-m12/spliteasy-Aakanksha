import { Brand } from './Brand.jsx';

/** Shown for the moment while the stored token is checked on a hard refresh. */
export function BootScreen() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="boot-inner">
        <Brand />
        <div className="boot-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <p className="boot-copy">Checking your session with the server…</p>
      </div>
    </div>
  );
}
