# Performance and Accessibility Audit

Owner: Agent 10 (Performance + Accessibility).
Phase 3 task: `T010`.
Date: 2026-12-22.
Target: production build `dist/` on `vite preview` (`http://localhost:4319`).
Tools: Lighthouse through Chrome DevTools MCP, DevTools performance traces, Playwright probes.

## Lighthouse

| Route | Device | Accessibility | Best Practices | SEO | Report |
| --- | --- | --- | --- | --- | --- |
| `/` | Mobile | 100 | 96 | 91 | `reports/lighthouse/home-mobile/report.html` |
| `/refer` | Mobile | 100 | 100 | 91 | `reports/lighthouse/refer-mobile/report.html` |
| `/refer` | Desktop | 100 | 100 | 91 | `reports/lighthouse/refer-desktop/report.html` |

The Lighthouse tool in this setup excludes the performance category.
Performance numbers come from the traces below.

### Lighthouse findings

| ID | Finding | Status |
| --- | --- | --- |
| `P1` | `/favicon.ico` returned 404 and logged a console error (Best Practices 96 on `/`). | Fixed: `index.html` links `/icons/app-icon.svg` as the icon. |
| `P2` | `label-content-name-mismatch` on the language toggle: the `aria-label` hid the visible "EN \| FIL" text. | Fixed: the button keeps its visible text and adds a `sr-only` description. The desktop `/refer` rerun shows 0 accessibility failures. |
| `P3` | `robots.txt` is not valid, because the file does not exist and the SPA shell is served. | Routed to `T014` (Agent 6). |
| `P4` | `llms.txt` does not exist. | Routed to `T014` (Agent 6). |

## Performance traces

Settings: `390x844` at DPR 3, mobile, touch, Slow 4G, 4x CPU slowdown, cache disabled.

| Route | LCP | CLS | Main LCP cost | Render-blocking saving estimate |
| --- | --- | --- | --- | --- |
| `/` | 1148 ms | 0.00 | Render delay 1144 ms | 521 ms |
| `/refer` | 1166 ms | 0.00 | Render delay 1162 ms | 543 ms |

Both routes are under the 2.5 s LCP limit and the 0.1 CLS limit.
The render-blocking request is the Google Fonts stylesheet.
Assumption: the server is local, so the trace does not include real 4G latency to the host or to Google Fonts.

## Bundle budgets (gzip)

| Chunk | Size | Budget | Status |
| --- | --- | --- | --- |
| `index` (shared shell) | 88.6 kB | 75 kB (`NFR002`) | `FAIL` with owner decision needed, see `P5` |
| `referral` (`/refer` only, includes `react-hook-form`) | 18.5 kB | none | Loaded only on `/refer` |
| `magazine` | 5.4 kB | none | Loaded only on `/` |
| `confirmation` | 1.5 kB | none | Loaded on `/thank-you`, warmed from `/refer` |
| `three` (lazy, `/` only) | 132.9 kB | 150 kB | `PASS` |

`P5`: The shell chunk holds `react-dom` 19, which is about 58 kB gzip minified by itself.
A source-map breakdown shows `react-dom` as the largest part, then both i18n dictionaries, then `shared/ui`, `shared/offline`, and `shared/transport`.
A lazy Filipino dictionary would save a few kB only and would delay the language switch.
The 75 kB target is not reachable with React 19 without a framework change.
Recommendation: raise `NFR002` to 90 kB for the shell, or accept the current size.
This decision belongs to the project owner.

## Accessibility checks

| Check | Result | Evidence |
| --- | --- | --- |
| Touch targets | `PASS` | 0 targets under `44x44px` on 4 routes at `1440px` and `390px` (`tests/e2e/ux-measure.e2e.mjs`). |
| Labels and errors | `PASS` | Every field has a `<label>`, `aria-required`, `aria-invalid`, and `aria-describedby` for the hint and the error. |
| Error summary focus | `PASS` | Focus moves to the summary on an invalid submit. |
| Live regions | `PASS` | Spread changes, draft status, offline notice, and submit status are announced. |
| Language attribute | `PASS` | `<html lang>` changes from `en` to `fil` in 50 to 59 ms. |
| Reduced motion | `PASS` | No WebGL, no `three` request, glimmer `animation: none`. |
| Keyboard | `PASS` | Arrow, Home, and End keys move spreads. The form follows DOM order. Focus rings use `--focus-ring-width`. |
| Screen reader | `NOT RUN` | No NVDA or VoiceOver session on this machine. |

## Result

Accessibility: `PASS`.
Performance: `PASS` for LCP, CLS, and the `three` chunk.
Shell budget: `FAIL` (`P5`), owner decision needed.

## Phase 5 revalidation (`T019`)

Target: final prerendered `dist/` on a restarted preview.

| Route | Device | Accessibility | Best Practices | SEO | Agentic | Report |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | Mobile | 100 | 100 | 100 | 100 | `reports/lighthouse/final-home-mobile/` |
| `/refer` | Mobile | 100 | 100 | 100 | 100 | `reports/lighthouse/final-refer-mobile/` |
| `/thank-you` | Desktop | 100 | 100 | 63 | 100 | `reports/lighthouse/final-thankyou-desktop/` |

The only failed audit is `is-crawlable` on `/thank-you`, which is the required `noindex, nofollow` (`FR014`).
`P1` to `P4` are closed.

Trace on `/` (Slow 4G, 4x CPU, 390x844): LCP 1247 ms, CLS 0.00.
The LCP is now the prerendered text, so it no longer waits for JavaScript.
The number is within run-to-run noise of the Phase 3 value (1148 ms).

Shell budget `P5` is unchanged: `index` 89.6 kB gzip against 75 kB.
The extra 1 kB comes from the telemetry port (`T011`).
The lazy Sentry chunk (128 kB gzip) is not preloaded and loads only with `OP3`.
`P5` still needs the owner decision.
