import * as Sentry from '@sentry/nextjs';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// No DSN -> Sentry stays disabled, so this is a safe no-op until configured.
Sentry.init({
  dsn,
  enabled: !!dsn,
  tracesSampleRate: 0.1,
});
