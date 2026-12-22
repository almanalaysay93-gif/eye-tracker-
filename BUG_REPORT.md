# Bug Report

Owner: Agent 8 (Bug Hunter).
Phase 3 task: `T009`.
Date: 2026-12-22.

## Test assets

| Asset | Purpose |
| --- | --- |
| `scripts/apps-script-harness.mjs` | Runs the real `apps-script/Code.gs` in a Node `vm` with in-memory Sheet, Lock, Cache, Mail, and Content stubs. |
| `scripts/mock-apps-script-server.mjs` | Local `/exec` endpoint. It answers `POST /exec` with a `302` to `/echo`, as Google does, and runs the harness. `POST /fail?n=N` forces `503` replies. |
| `tests/unit/referral.domain.test.ts` | Phone normalization, validation keys, group progress, payload normalization, reference code. |
| `tests/unit/appsScriptClient.test.ts` | Transport headers, retry with one `requestId`, no retry on validation, HTTPS rule, reference code sanitizing. |
| `tests/unit/syncManager.test.ts` | Offline queue delete, keep, drop, 72-hour expiry, and single drain. |
| `tests/integration/appsScript.test.ts` | `doPost` row shape, formula neutralizing, HTML escaping, dedupe by cache and by sheet, honeypot, validation, lock, mail quota. |
| `tests/e2e/browser-qa.mjs` | Full browser flow against the mock server at `1440px` and `390px`. |
| `tests/e2e/offline-queue.e2e.mjs`, `magazine-motion.e2e.mjs`, `ux-measure.e2e.mjs`, `ux-laws.e2e.mjs` | Offline, motion, reduced motion, target size, and UX probes. |

## Results

- `npx vitest run`: 4 files, 38 tests passed.
- Mutation check: removing the formula prefix and the sheet lookup in `Code.gs` made 2 integration tests fail. The restored file passes 38 of 38.
- `node tests/e2e/browser-qa.mjs`: 21 of 21 checks passed.

| ID | Check (each at `1440px` and `390px` unless noted) | Result |
| --- | --- | --- |
| `B1` | EN to FIL switch during entry keeps values and translates the shown error | `PASS` |
| `B2` | A double-clicked submit writes 1 row and sends 1 email through the `302` path | `PASS` |
| `B3` | No `OPTIONS` preflight and no CSP violation | `PASS` |
| `B4` | Draft is purged after a send | `PASS` |
| `B5` | Reference code `SHARE-XXXXXXXX` holds no PII and the URL has no query | `PASS` |
| `B6` | Reload of `/thank-you` shows the neutral state | `PASS` after fix `BUG3` |
| `B7` | 3 forced `503` replies show the retry panel, keep the data, and the retry writes 1 row | `PASS` |
| `B8` | Offline submit queues, shows the saved-on-device title, and replays 1 row on reconnect | `PASS` after fix `BUG4` |
| `B9` | An `<img onerror>` payload does not run | `PASS` |
| `B10` | 0 page errors | `PASS` |
| `B11` | Reduced motion: static backdrop and no `three` request (1 run) | `PASS` |

## Bugs found and fixed

| ID | Severity | Bug | Fix | Owner |
| --- | --- | --- | --- | --- |
| `BUG1` | Blocker | `/refer` crashed with React error 185 because `useSyncExternalStore` got a new snapshot object on each read. | Connectivity is held in state and updated by the port subscription. | Agent 17 |
| `BUG2` | Major | An offline submit with no configured endpoint returned `unconfigured_endpoint` and did not queue. | The submit hook queues whenever the browser reports offline. The queue keeps records on `unconfigured_endpoint`. | Agent 17, Agent 18 |
| `BUG3` | Major | A reload of `/thank-you` showed the reference code again, because session storage was cleared only on exit. | The confirmation page consumes the session handoff on mount. | Agent 2 |
| `BUG4` | Major | A first offline submit could fail to render `/thank-you`, because its lazy chunk was not cached. | The router loads the confirmation chunk 1.5 seconds after `/refer` opens, so the service worker caches it. | Agent 2 |
| `BUG5` | Minor | The group 1 legend overlapped its description. | The legend floats full width above the description. | Agent 17 |

## Phase 5 regression (`T018`)

Date: 2026-12-22.
Builds: `dist/` and `dist-qa/` (mock endpoint), both after `node scripts/prerender.mjs`.

| Suite | Result |
| --- | --- |
| `tests/e2e/browser-qa.mjs` (`B1` to `B11`, 1440 and 390) | 21 of 21 `PASS` |
| `tests/e2e/offline-queue.e2e.mjs` | `PASS` (1 queued, draft cleared, 0 errors) |
| `tests/e2e/magazine-motion.e2e.mjs` | `PASS` |
| `tests/e2e/ux-measure.e2e.mjs` (4 routes, 2 widths) | 0 small targets, 0 clipped controls, 0 horizontal overflow |
| `tests/e2e/ux-laws.e2e.mjs` | At most 1 filled primary action in view, language switch 50 to 59 ms |
| `npx vitest run` | 5 files, 43 of 43 `PASS` |

### Bugs found in Phase 4 and Phase 5

| ID | Severity | Bug | Fix | Owner |
| --- | --- | --- | --- | --- |
| `BUG6` | Major | Prerendered markup kept inline `style` attributes, so the CSP logged 15 violations (`B3` failed). | `scripts/prerender.mjs` removes `style` attributes from the static markup. `B3` passes. | Agent 6 |
| `BUG7` | Major | From `1024px` to `1439px` the 6 chapter pills did not fit and the last pill was hidden. | Pills do not shrink, the rail uses the full width, and the 3 rail controls show icons only in that range. | Agent 2 |
| `BUG8` | Minor | The language toggle label hid its visible text "EN \| FIL" (Lighthouse `label-content-name-mismatch`). | Visible text stays in the name, and a `sr-only` span adds the description. | Agent 10 |
| `BUG9` | Minor | `/favicon.ico` returned 404 and logged a console error. | `index.html` links the SVG app icon. | Agent 10 |
| `BUG10` | Test defect | `ux-laws` counted off-screen calls to action, and `ux-measure` counted the horizontal track as clipped. | Visibility now checks horizontal bounds, and scroll containers are excluded. | Agent 13 |
| `BUG11` | Major | `/thank-you` without a trailing slash got the home page head (`index, follow`). | `dist/refer.html` and `dist/thank-you.html` are also written. | Agent 6 |

## Not run

- Agent Desktop observe-act-verify: `NOT RUN`.
  The Playwright runs above cover the same paths in Chromium.
- Live Apps Script, live host, and live Sentry: `BLOCKED` (`OP1`, `OP2`, `OP3`).
- Safari and Firefox: `NOT RUN`. Only Chromium 1243 is on this machine.

## How to rerun

1. `node scripts/mock-apps-script-server.mjs 8787`
2. `VITE_APPS_SCRIPT_URL=http://127.0.0.1:8787/exec npx vite build --outDir dist-qa`
3. `npx vite preview --outDir dist-qa --port 4320`
4. `node tests/e2e/browser-qa.mjs`
