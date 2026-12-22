import { APP_CONFIG, featureFlags, type TelemetryPort } from '../config';
import { incrementCounter } from './localCounters';
import { log } from './logger';
import { scrubEvent, scrubValue } from './piiScrubber';

type SentryModule = typeof import('@sentry/react');

let sentry: SentryModule | null = null;
let started = false;
let instance: TelemetryPort | null = null;

async function startSentry(): Promise<void> {
  // Loaded only when the flag and a DSN are both set, so it costs 0 KB otherwise.
  const mod = await import('@sentry/react');
  mod.init({
    dsn: APP_CONFIG.sentryDsn,
    release: `share-eye-donation@${APP_CONFIG.appVersion}`,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
    tracesSampleRate: 0.05,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    beforeSend: (event) => scrubEvent(event),
    beforeBreadcrumb: (crumb) => (crumb.category === 'ui.input' ? null : scrubEvent(crumb)),
  });
  sentry = mod;
}

function createTelemetryPort(): TelemetryPort {
  return {
    init() {
      if (started) {
        return;
      }
      started = true;
      if (featureFlags.sentryIngest && APP_CONFIG.sentryDsn) {
        void startSentry().catch(() => log('warn', 'sentry_init_failed'));
      }
    },
    captureError(error, context) {
      incrementCounter('errors');
      log('error', error instanceof Error ? error.name : 'error', context);
      sentry?.captureException(error, { extra: scrubValue(context) as Record<string, unknown> });
    },
    logEvent(level, message, context) {
      incrementCounter(`event:${message}`);
      log(level, message, context);
      sentry?.addBreadcrumb({ level: level === 'warn' ? 'warning' : level, message, data: scrubValue(context) as Record<string, unknown> });
    },
    trackMetric(name, value, context) {
      incrementCounter(`metric:${name}`);
      log('debug', `metric:${name}`, { value, ...context });
    },
  };
}

/** Picked up by main.tsx and AppProviders through import.meta.glob. */
export function getTelemetryPort(): TelemetryPort {
  instance ??= createTelemetryPort();
  return instance;
}

export { scrubEvent, scrubString, scrubValue, PII_FIELD_KEYS } from './piiScrubber';
export { readCounters } from './localCounters';
