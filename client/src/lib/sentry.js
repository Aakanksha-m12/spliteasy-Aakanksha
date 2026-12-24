import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN?.trim();

// Error tracking is optional. Without VITE_SENTRY_DSN nothing is sent anywhere
// and the helpers below are safe no-ops. Vite bakes this value in at build time,
// so set it in Vercel's environment variables and redeploy to switch it on.
export const sentryEnabled = Boolean(dsn);

export function initSentry() {
  if (!sentryEnabled) return;
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    // SplitEasy has no user accounts worth profiling; keep payloads minimal.
    sendDefaultPii: false,
  });
}

/** Report a crash from the ErrorBoundary. */
export function captureError(error, info) {
  if (!sentryEnabled) return;
  Sentry.captureException(error, info?.componentStack ? { extra: { componentStack: info.componentStack } } : undefined);
}
