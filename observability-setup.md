# Observability Setup

Owner: Agent 19 (Observability).
Task: `T011`.
Date: 2026-12-22.

## Components

| Module | Role |
| --- | --- |
| `src/shared/telemetry/index.ts` | `TelemetryPort` used by the app through `PortsContext`. `main.tsx` calls `init()` once. |
| `src/shared/telemetry/piiScrubber.ts` | Redacts the 9 referral fields, the honeypot, request bodies, headers, cookies, emails, phone numbers, URL queries, and URL fragments. |
| `src/shared/telemetry/logger.ts` | Structured console logs. Production prints `warn` and `error` only. Context is scrubbed. |
| `src/shared/telemetry/localCounters.ts` | In-memory counters for errors, events, and metrics. They are not stored or sent. |

## Sentry

- Sentry loads only when `VITE_FLAG_SENTRY_INGEST=true` and `VITE_SENTRY_DSN` is set.
- With the flag off, the build has no Sentry code: the `index` chunk contains no `@sentry/react` module.
- Release tag: `share-eye-donation@<package.json version>` from `__APP_VERSION__`.
- Environment tag: `import.meta.env.MODE`.
- `sendDefaultPii: false`.
- Session Replay is off (`replaysSessionSampleRate: 0`, `replaysOnErrorSampleRate: 0`).
- `tracesSampleRate: 0.05`.
- `beforeSend` and `beforeBreadcrumb` run the scrubber. `ui.input` breadcrumbs are dropped.
- The CSP adds the Sentry origin to `connect-src` only when a DSN is set (`vite.config.ts`).
- Live Sentry ingest is `BLOCKED (OP3)` until SPMC SHARE creates a Sentry project and supplies the DSN.

## Events

| Event | Level | Context (after scrubbing) |
| --- | --- | --- |
| `referral_submitted` | info | `duplicate` |
| `referral_queued_offline` | info | none |
| `referral_submit_failed` | warn | `code`, `serverCode` |
| Route error boundary | error | `boundary: route` |
| `sentry_init_failed` | warn | none |

## Evidence

- `npx vitest run`: 43 tests pass, 5 in `piiScrubber.test.ts`.
- Mutation: removing the field-key redaction made 2 scrubber tests fail. The restored file passes.
- `npm run build`: no Sentry chunk is emitted with the flag off.
