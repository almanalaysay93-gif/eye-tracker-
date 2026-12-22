# Post-Launch Monitor

Owner: Agent 13 child (Post-Launch Monitor).
Task: `T012`.
Date: 2026-12-22.

Status: `BLOCKED (awaiting authorized live URL)`.

No live site URL (`OP2`), live Apps Script URL (`OP1`), or Sentry DSN (`OP3`) exists, so no live check ran.

## Checks to run after launch

| ID | Check | Method | Pass rule |
| --- | --- | --- | --- |
| `M1` | `/`, `/refer`, `/thank-you` return 200 over HTTPS | HTTP request | 200 and `Strict-Transport-Security` present |
| `M2` | Security headers on the live host | Response headers | CSP without `127.0.0.1`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` |
| `M3` | One test referral end to end | Submit name `TEST` | 1 sheet row, 1 email to the 3 recipients, reference code shown |
| `M4` | Duplicate protection | Replay the same request | `duplicate: true`, no second row |
| `M5` | Lighthouse mobile on the live URL | Lighthouse | Accessibility 100, LCP under 2.5 s |
| `M6` | Sentry receives a scrubbed test error | Sentry | Event has no referral field values |

## Owner actions

1. Deploy `apps-script/Code.gs` and set `VITE_APPS_SCRIPT_URL` (`OP1`).
2. Publish the site and share the URL (`OP2`).
3. Optional: create a Sentry project and set `VITE_SENTRY_DSN` and `VITE_FLAG_SENTRY_INGEST=true` (`OP3`).
