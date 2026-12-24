import * as Sentry from '@sentry/node';

const dsn = process.env.SENTRY_DSN?.trim();

// Error tracking is optional. Without SENTRY_DSN nothing is sent anywhere and
// the helpers below are safe no-ops (local development and tests stay quiet).
export const sentryEnabled = Boolean(dsn);

if (sentryEnabled) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || 'development',
    // Keep the free tier happy: sample a small share of requests for tracing.
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
  });
}

/** Report an unexpected server error. Never call this for 4xx validation errors. */
export function captureError(error) {
  if (!sentryEnabled) return;
  Sentry.captureException(error);
}
