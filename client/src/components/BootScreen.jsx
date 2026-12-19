/**
 * Shown for the half-second while the stored token is checked with GET /api/auth/me
 * on a hard refresh. Receipt-shaped shimmer instead of a bare spinner.
 */
export function BootScreen() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <div className="boot-paper" aria-hidden="true">
        <span className="boot-mark">₹</span>
        <span className="boot-line w1" />
        <span className="boot-line w2" />
        <span className="boot-line w3" />
        <span className="boot-line w4" />
        <span className="boot-bar" />
      </div>
      <p className="boot-title">Opening your tab…</p>
      <p className="boot-copy">Checking your session with the server.</p>
    </div>
  );
}