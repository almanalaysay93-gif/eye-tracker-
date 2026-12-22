# Security Audit

Owner: Agent 16 (Security Gate).
Phase 3 task: `T008`.
Date: 2026-12-22.
Scope: `src/**`, `public/**`, `dist/**` from `npm run build`, `vite preview` headers, `apps-script/Code.gs`, and `package-lock.json`.

## Phase 3 result

Verdict: `PASS` for all applicable code and configuration checks.
Live-only items stay `BLOCKED` until the operator supplies the live resources `OP1` to `OP3`.

| ID | Live-only item | Status |
| --- | --- | --- |
| `OP1` | Live Apps Script `/exec` URL in `VITE_APPS_SCRIPT_URL` | `BLOCKED (awaiting authorized Apps Script deployment by SPMC SHARE)` |
| `OP2` | Live public HTTPS host for the site | `BLOCKED (awaiting authorized live URL)` |
| `OP3` | Live Sentry receiver DSN | `BLOCKED (awaiting authorized Sentry project)` |

## Repairs made during this audit

| ID | Finding | Repair | Evidence |
| --- | --- | --- | --- |
| `S1` | `Referrer-Policy` was `strict-origin-when-cross-origin`. The plan requires `no-referrer`. | `vite.config.ts` now sends `no-referrer` on dev and preview. | Phase 5 header recheck in `T017`. |

## Checks

| # | Check | Status | Evidence |
| --- | --- | --- | --- |
| 1 | XSS | `PASS` | 0 uses of `dangerouslySetInnerHTML` or `.innerHTML` in `src/`. All text renders through JSX. `Code.gs` escapes `&`, `<`, `>`, `"`, and `'` in the email body. A stub run with `Maria <b>S</b>` produced escaped HTML. |
| 2 | CSRF | `NOT_APPLICABLE` | No cookies, sessions, or login. 0 cookie references in `src/`. |
| 3 | CSP | `PASS` | Preview sends `default-src 'self'; script-src 'self'; ... frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`. The local policy adds `http://127.0.0.1:*` for the mock server only. The production template without that source is in `vite.config.ts` lines 45 to 47. |
| 4 | CORS | `PASS` | `appsScriptClient.ts` sends `text/plain;charset=utf-8`, `mode: 'cors'`, `redirect: 'follow'`, and `credentials: 'omit'`. |
| 5 | Clickjacking | `PASS` | `X-Frame-Options: DENY` and `frame-ancestors 'none'` on preview responses. |
| 6 | Secure cookies | `NOT_APPLICABLE` | No `Set-Cookie` header on preview responses. |
| 7 | Token storage | `PASS` | No auth tokens. The draft key `share_eye_draft_v1` excludes the honeypot and is purged on send or queue (offline E2E shows `draftCleared: true`). IndexedDB records expire after 72 hours. Cache Storage holds only `/`, `/refer`, the manifest, and the app icon. |
| 8 | OAuth with PKCE | `NOT_APPLICABLE` | No login in `BUILD_BRIEF.md`. |
| 9 | JWT handling | `NOT_APPLICABLE` | No JWTs. |
| 10 | Input sanitization | `PASS` | Client validation in `referral.validation.ts`. Server validation in `Code.gs` checks the UUID, both consents with `=== true`, lengths, email, and 7 to 15 phone digits. Stub run: `=HYPERLINK(...)` stored as `'=HYPERLINK(...)`, `+639...` stored as `'+639...`, honeypot returned `SHARE-IGNORED` with no row, string `"true"` consent returned `VALIDATION_ERROR`, bad JSON returned `INVALID_JSON`. |
| 11 | Dependency audit | `PASS` | `npm audit --omit=dev`: `found 0 vulnerabilities`. |
| 12 | Subresource integrity | `PASS` with note | All scripts are self-hosted. Google Fonts CSS is dynamic per user agent, so SRI cannot pin it. The CSP limits styles to `'self'` and `fonts.googleapis.com` and fonts to `fonts.gstatic.com`. |
| 13 | HTTPS everywhere | `BLOCKED (OP2)` | The built site requests only `'self'`, Google Fonts over HTTPS, and Apps Script over HTTPS. The transport refuses non-HTTPS endpoints other than loopback. Live TLS and HSTS need the live URL. |
| 14 | Iframe sandboxing | `PASS` | 0 `<iframe>` in `src/` and `index.html`. |
| 15 | Permissions policy | `PASS` | `Permissions-Policy: camera=(), microphone=(), geolocation=()`. 0 calls to geolocation or media APIs in `src/`. |
| 16 | No secrets in frontend | `PASS` | `lint:architecture` passes the secret and email scan. A grep of every `dist/` file, source maps included, found 0 matches for the 3 recipient addresses, `MailApp`, `LockService`, and `SENTRY_AUTH`. Source maps are `hidden`: 8 `.map` files, 0 `sourceMappingURL` comments in the JS. |
| 17 | Auth flows | `NOT_APPLICABLE` | No login or admin panel. |
| 18 | Session timeout | `NOT_APPLICABLE` | No sessions. |
| 19 | Security headers | `PASS` | Preview sends CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Permissions-Policy`, and `Referrer-Policy` (fixed to `no-referrer` by `S1`). `Strict-Transport-Security` is `BLOCKED (OP2)`. |
| 20 | Third-party scripts | `PASS` | No ad or analytics scripts. Third-party origins: Google Fonts CSS and font files, Apps Script for the form POST. `@sentry/react` is bundled and off unless `VITE_FLAG_SENTRY_INGEST` and a DSN are set. |

## Apps Script review

- `RECIPIENTS` is a constant. No request field reaches the `to` address.
- `LockService.getScriptLock().tryLock(10000)` is checked, and `releaseLock()` runs in `finally`.
- Duplicate detection uses `CacheService` (21600 s) and a whole-cell match on column 2.
- The row is written before mail, so a mail failure cannot lose the referral.
- Responses contain only `ok`, `code`, `referenceCode`, `duplicate`, and `emailQueued`.
- The script has no `Logger.log` and no `console` call.

## Residual risks

- `R1`: Referral data stays in the device IndexedDB queue for up to 72 hours when the device is offline. This is the accepted design for offline sends.
- `R2`: The Google Fonts request shows the visitor IP address to Google. Self-hosted fonts would remove this.

## Phase 5 revalidation (`T017`)

Date: 2026-12-22.
Target: final prerendered `dist/` on a restarted `vite preview` (`http://localhost:4319`).

### Repairs routed during Phase 5

| ID | Finding | Repair | Owner |
| --- | --- | --- | --- |
| `S2` | Hidden source maps (9 files) were inside `dist/assets/` and would be uploaded to the host. | `scripts/prerender.mjs` moves them to `sourcemaps/` outside `dist/`. | Agent 6 (`T014` file) |
| `S3` | No production header file existed, so a host would send no CSP. | `scripts/prerender.mjs` writes `dist/_headers` with the production CSP (no `127.0.0.1`), HSTS, `nosniff`, `DENY`, `no-referrer`, and `Permissions-Policy`. | Agent 6 (`T014` file) |
| `S4` | `vite preview` served the root shell, with `index, follow`, for `/thank-you` without a trailing slash. | `scripts/prerender.mjs` also writes `dist/refer.html` and `dist/thank-you.html`. | Agent 6 (`T014` file) |
| `S1` recheck | The old preview process still sent `strict-origin-when-cross-origin`. | Preview restarted. All routes now send `no-referrer`. | Agent 16 |

### Rechecked items

| # | Check | Phase 5 result | Evidence |
| --- | --- | --- | --- |
| 1 | XSS | `PASS` | Prerendered markup is copied from the React DOM, so it holds only escaped text. JSON-LD escapes `<` as `<`. Browser QA `B4` XSS payload rendered as text. |
| 3 | CSP | `PASS` | Preview CSP on every route. `dist/_headers` holds the production policy without `127.0.0.1`. Browser QA `B3` reports 0 CSP violations after the inline-style fix in `T014`. |
| 4 | CORS | `PASS` | Browser QA `B3`: 0 preflight requests to the mock `/exec`. |
| 10 | Input sanitization | `PASS` | Vitest 43 of 43, including the formula-neutralization tests. |
| 11 | Dependency audit | `PASS` | `npm audit --omit=dev`: `found 0 vulnerabilities`. The full tree reports 5 advisories (2 critical, 2 high, 1 moderate) in `vitest`, `tinypool`, `@vitest/mocker`, `jsdom`, and `parse5`. All 5 are devDependencies that run only in local tests and never ship. Residual risk `R-DEV1`: upgrade `vitest` and `jsdom` to patched majors in a later task. |
| 16 | No secrets in frontend | `PASS` | Scan of `dist/`, `public/`, and `sourcemaps/` for the 3 coordinator emails, `MailApp`, `LockService`, `CacheService`, and `SENTRY_AUTH_TOKEN`: 0 hits. `lint:architecture` `PASSED`. |
| 19 | Security headers | `PASS` | `/`, `/refer`, `/thank-you`, `/robots.txt`, `/llms.txt`: CSP, `nosniff`, `DENY`, `no-referrer`, no `Set-Cookie`. |
| 20 | Third-party scripts | `PASS` | The lazy Sentry chunk is not preloaded and loads only when `OP3` is supplied. |
| 13 | HTTPS everywhere | `BLOCKED (OP2)` | HSTS is in `dist/_headers`. A live TLS check needs the live URL. |

### Data checks

| Check | Result |
| --- | --- |
| `/thank-you` and `/thank-you/` | `noindex, nofollow`, no `SHARE-XXXXXXXX` code, no form value |
| `piiScrubber.ts` | 5 tests pass. Removing the field-key redaction made 2 tests fail. |
| `llms.txt`, `llms-full.txt` | 0 coordinator emails |
| Source map request on the host | `/assets/<name>.js.map` returns the HTML shell, not a map |

### Phase 5 result

`0` `FAIL` rows.
`BLOCKED`: check 13 (`OP2`), live Apps Script contract (`OP1`), live Sentry ingest (`OP3`).
