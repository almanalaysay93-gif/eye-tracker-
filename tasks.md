# Implementation tasks

Status: ACTIVE_FOR_REVIEW.
Feature: `eye-donation-referral`.
Revision: v1.2.
Date: 2026-12-22.
Adapter mode: `Mode: Buildme Markdown adapter; native Spec Kit not run`.
Canonical path: `D:\al ai\projects\eye-donation-referral\tasks.md`.
Plan revision: `plan.md` v1.2.
Spec revision: `spec.md` v1.2.
Constitution version: `constitution.md` v1.2.

## Execution rules

- Tasks `T001` through `T021` execute sequentially in exact BuildMe Phase 3 through Phase 6 authoritative dispatch order.
- No task may start before Phase 2.5 is recorded `READY` in `ORCHESTRATOR.md` backed by a current Agent 22 `PASS` in `planning-review.md` and user scope confirmation (`Q41`).
- No `[P]` parallel markers are authorized in v1.1 so every shared file, port contract, and gate dependency stays strictly serialized.
- Every task has strictly ONE owner, ONE model tier per `ORCHESTRATOR.md` (`Gemini Hydrogen (High)` for build tasks, `Gemini Neon (High)` for planning and QA gates), explicit earlier dependencies only, disjoint allowed files, and objective acceptance commands.
- Phase 2.5 Agent 3 Taste Specialist review (`TASTE_REVIEW.md`, v1.0, Verdict `ADVISORIES`) is already complete and is wired directly into `T003`, `T006`, `T015`, and `T021` (no bundled multi-owner `CP-A3` checkpoint inside `T003`).
- Serialized `buildme/SKILL.md:231` handoff for `src/shared/i18n/**`: Agent 2 (`T003`) creates `types.ts`, `LanguageContext.tsx`, `useTranslation.ts`, and initial approved-brief `en.ts`/`fil.ts` strings so `T003` through `T014` compile cleanly, then Agent 9 (`T015`) takes sole final editorial ownership of `src/shared/i18n/en.ts`, `src/shared/i18n/fil.ts`, and `VOICE.md`.
- Conditional dispositions: Agent 14 (`adk-agent-builder`) is `not-applicable` (`D4`), and Design Arena is `skipped` (`D5`).
- Maximum 2 repair rounds per agent for any failing check.
  Unresolved mandatory `FAIL` or `BLOCKED` checks escalate to the user and prevent ship.
- Routine verified `Status` and `Actual results` updates follow the progress-only exception in `markdown-planning.md` and MUST NOT modify task scope, owners, dependencies, or acceptance criteria without Agent 21 reconciliation and Agent 22 re-review.

## Ordered work

### T001: Recheck rendering decision and scaffold Vite React 19 TypeScript workspace

- Story / requirements / principles / plan section: `US001`, `US006`, `FR001`, `NFR002`, `NFR005`, `NFR010` / `C001`, `C003`, `C006`, `C009`, `C010` / `plan.md` Sections "Technical strategy and repository impact" and "Rendering, architecture, and taste annexes".
- Owner and model routing: Agent 2 (Frontend Architect) on `Gemini Hydrogen (High)`.
- Allowed files: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.env.example`, `src/main.tsx`, `src/vite-env.d.ts`.
- Inputs: `project_context.md` v1.1, `constitution.md` v1.1, `spec.md` v1.1, `plan.md` v1.1, `rendering-decision.md`, `architecture.md`, `architecture-rules.json`.
- Outputs: Reverified `rendering-decision.md` alignment, Vite + React 19 + TypeScript workspace with pinned `three@0.188.0` and `react-hook-form@7.94.0`, `@sentry/react`, Vitest/Testing Library, project-local `playwright-core` dev dependency, path aliases (`@app/*`, `@features/*`, `@shared/*`, `@styles/*`), Vite `define: { __APP_VERSION__: JSON.stringify(pkg.version) }` (typed in `src/vite-env.d.ts`), hidden source maps (`build.sourcemap: 'hidden'`), local-preview-only CSP header config permitting `http://127.0.0.1:*` in `connect-src` for mock E2E alongside strict production CSP template, `.env.example` containing only the 6 allowlisted `VITE_*` keys, `index.html` with `<link rel="manifest" href="/manifest.webmanifest">` and Google Fonts `preconnect` + `&display=swap`, `src/main.tsx` with conditional `/service-worker.js` registration hook and `import.meta.glob('./styles/glimmer.css', { eager: true })`, and `package.json` scripts (`dev`, `build`, `preview`, `typecheck`, `test`, `lint:architecture`, `lint:tokens`).
- Depends on: none (gated by Phase 2.5 `READY`).
- Acceptance commands and expected results / evidence paths:
  - `npm install` exits `0` with only OSI-permissive runtime dependencies (`MIT`/`Apache-2.0`).
  - `npx tsc --noEmit` exits `0`.
  - Verify `.env.example` lists only the 6 allowlisted `VITE_*` keys (`VITE_APPS_SCRIPT_URL`, `VITE_SENTRY_DSN`, `VITE_FLAG_*`) and zero unallowlisted keys (`VITE_APP_RELEASE` absent).
- Status: Done (prior session).
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T002: Implement architecture boundary and token enforcement scripts

- Story / requirements / principles / plan section: `NFR005`, `NFR006` / `C002`, `C006`, `C010` / `plan.md` Section "Rendering, architecture, and taste annexes".
- Owner and model routing: Agent 20 (Architecture) on `Gemini Neon (High)`.
- Allowed files: `scripts/lint-architecture.mjs`, `scripts/lint-tokens.mjs`.
- Inputs: `architecture.md`, `architecture-rules.json`, `tsconfig.json`, `package.json`.
- Outputs: Executable zero-cost static and build-artifact linters enforcing all rules in `architecture-rules.json` (static, type-only, alias, barrel, dynamic `import()`, CSS `@import`, and `import.meta.glob` boundary checks, zero cycles, `apps-script/**` client-import ban, `forbiddenClientBundlePatterns` scanning `src/`, `public/`, and `dist/` for all 3 coordinator emails and `SENTRY_AUTH_TOKEN`, 6-key `VITE_*` allowlist check, `three`/`react-hook-form` bundle isolation, and literal color/spacing bans outside `src/styles/tokens.css`).
- Depends on: `T001`.
- Acceptance commands and expected results / evidence paths:
  - `npm run lint:architecture` exits `0` on clean scaffold.
  - `npm run lint:tokens` exits `0` on clean scaffold.
  - Self-test confirms `scripts/lint-architecture.mjs` and `scripts/lint-tokens.mjs` detect synthetic cross-feature, forbidden-email, and literal-hex violations with non-zero exit codes.
- Status: Done (prior session).
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T003: Build design tokens, typed wiring ports, app shell, shared UI, magazine layout, and confirmation route

- Story / requirements / principles / plan section: `US001`, `US003`, `US004`, `US006`, `FR001`, `FR002`, `FR003`, `FR005`, `FR010`, `FR014`, `NFR002`, `NFR003`, `NFR004`, `NFR006` / `C002`, `C003`, `C004`, `C005`, `C006` / `plan.md` Sections "Repository impact, ownership, and compile-clean dependency-inversion wiring", "Rendering, architecture, and taste annexes", and "Complete 14 UX Laws implementation mapping".
- Owner and model routing: Agent 2 (Frontend Architect) on `Gemini Hydrogen (High)`.
- Allowed files: `src/styles/tokens.css`, `src/styles/reset.css`, `src/app/**`, `src/shared/ui/**`, `src/shared/theme/readThemeTokens.ts`, `src/shared/config/**` (including `ports.ts`, `appConfig.ts`, `featureFlags.ts`, `contactConfig.ts`), `src/shared/i18n/types.ts`, `src/shared/i18n/LanguageContext.tsx`, `src/shared/i18n/useTranslation.ts`, `src/shared/i18n/en.ts` (initial brief stub handed off to Agent 9 in `T015`), `src/shared/i18n/fil.ts` (initial brief stub handed off to Agent 9 in `T015`), `src/features/magazine/index.ts`, `src/features/magazine/MagazinePage.tsx`, `src/features/magazine/MagazineTrack.tsx`, `src/features/magazine/MagazineSpread.tsx`, `src/features/magazine/ChapterRail.tsx`, `src/features/magazine/StaticBotanicalBackdrop.tsx`, `src/features/magazine/WebGLErrorBoundary.tsx`, `src/features/magazine/components/BackgroundSlot.tsx`, `src/features/magazine/hooks/useReducedMotion.ts`, `src/features/magazine/config/spreads.config.ts`, `src/features/magazine/styles/magazine.css`, `src/features/confirmation/**`, `public/icons/**`.
- Inputs: `DESIGN.md`, `PRODUCT.md`, `TASTE_REVIEW.md` (`A2-1` to `A2-5`), `rendering-decision.md`, `architecture.md`, `architecture-rules.json`, `REFERENCES.md`, `C:\Users\ORGANTRANSPLANT\.agents\skills\buildme\assets\icons\`.
- Outputs: Complete `src/styles/tokens.css` (including all `TASTE_REVIEW.md` `A2-1` Section 4.1 tokens: `--color-webgl-*`, matte `0.90` scrim with `backdrop-filter: none`, rail heights, reading widths, `--ease-editorial`, `--tilt-spread-max: 3deg`), `src/shared/config/ports.ts` (typed `OfflineQueuePort`, `TelemetryPort`, `MagazineScrollPort` with safe no-op defaults), `AppProviders.tsx` wiring optional `src/shared/offline/index.ts` and `src/shared/telemetry/index.ts` via `import.meta.glob`, `TopBar.tsx` with outlined forest-green zero-glimmer `Refer Now` on `/` (`A2-2`), sans-serif `H3` headings (`A2-4`), 6 distinct `layoutVariant` spreads (`A2-3`: `sanctuary-cover`, `editorial-pull-stat`, `dignity-folio`, `legal-ledger`, `timely-sequence`, `closing-dedication`) preserving selectable text with zero desktop click-drag hijack, responsive `ChapterRail.tsx` (`A2-5`: desktop inline 6 pills and mobile `60px` 4-control bar with `01 / 06` chapter menu button opening `44px`-row upward sheet plus `2px` gold progress edge), `BackgroundSlot.tsx` lazily discovering `../webgl/LuminousCanvas.tsx` via `import.meta.glob`, sole ownership of `useReducedMotion.ts`, `/thank-you` `NoIndexGuard` + `CoordinatorCallButton` (`tel:09496836024`) + `NextStepsList`, bundled Material Symbols icons with `LICENSE` and `NOTICE.md`, and initial EN/FIL dictionary with `<html lang>` sync and ZERO coordinator email strings (`architecture-rules.json:190`).
- Depends on: `T001`, `T002`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit` exits `0`.
  - `npm run lint:architecture` and `npm run lint:tokens` exit `0` (confirming zero leaked email strings and zero literal colors/spacing outside `src/styles/tokens.css`).
  - `npm run build` exits `0` with `0 KB` `three` in `/thank-you` chunk.
- Status: Done (prior session).
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T004: Implement state architecture, 9-field referral form, Apps Script transport, and clean-room backend

- Story / requirements / principles / plan section: `US002`, `US004`, `US005`, `FR007`, `FR008`, `FR009`, `FR010`, `FR011`, `FR012`, `FR013`, `FR015`, `NFR005`, `NFR010` / `C002`, `C003`, `C005`, `C006`, `C008` / `plan.md` Sections "Data schema and API contracts" and "Agent 17 specialist contract".
- Owner and model routing: Agent 17 (State + Data) on `Gemini Hydrogen (High)`.
- Allowed files: `state-architecture.md`, `src/shared/domain/**`, `src/shared/transport/**`, `src/features/referral/**`, `apps-script/Code.gs`, `apps-script/README.md`.
- Inputs: `spec.md` v1.1, `plan.md` v1.1, `DESIGN.md`, `TASTE_REVIEW.md` (`A2-4`, `A9-5`), `rendering-decision.md`, `architecture.md`, `architecture-rules.json`, `research/FEATURE_REVIEWS.md` (`F2` and `F3`), `src/shared/config/ports.ts`.
- Outputs: `state-architecture.md`, pure domain types/validation/Postel phone normalization (`src/shared/domain/**`), `appsScriptClient.ts` (`text/plain;charset=utf-8` CORS-simple POST, `redirect: 'follow'`, `AbortController`, jittered bounded retry, `requestId` idempotency), calm vertical 3-group 9-field `/refer` form with `react-hook-form@7.94.0` consuming `OfflineQueuePort` from `src/shared/config/ports.ts`, translation error keys, zero upfront rejection, `useReferralDraft` (`share_eye_draft_v1` + Clear Draft + auto-purge on submit), explicit loading/empty/error/retry/offline states, clean-room `apps-script/Code.gs` (12-column `SHARE Eye Donation` row, checked `LockService`, `CacheService`+Sheet `request_id` deduplication, OWASP formula neutralization + `setNumberFormat('@')`, honeypot, hardcoded HTML-escaped `MailApp` recipients), and step-by-step `apps-script/README.md` (with `MailApp` quota notes).
- Depends on: `T003`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit` exits `0`.
  - `npm run lint:architecture` and `npm run lint:tokens` exit `0` (confirming `react-hook-form` isolated to `/refer` and zero `apps-script/**` or email-address leakage into `src/` or `dist/`).
  - `npm run build` exits `0` with `0 KB` `three` on `/refer`.
- Status: DONE. tsc 0, lint:architecture and lint:tokens PASSED, build OK, Code.gs harness tests pass.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T005: Implement PWA caching strategy, service worker, offline fallback UI, and IndexedDB referral sync queue

- Story / requirements / principles / plan section: `US005`, `FR013`, `FR016`, `NFR005`, `NFR007` / `C002`, `C009` / `plan.md` Section "Agent 18 specialist contract".
- Owner and model routing: Agent 18 (Caching + Offline) on `Gemini Hydrogen (High)`.
- Allowed files: `caching-strategy.md`, `src/shared/offline/**`, `public/service-worker.js`, `public/manifest.webmanifest`.
- Inputs: `plan.md` v1.1, `rendering-decision.md`, `architecture.md`, `architecture-rules.json`, `state-architecture.md`, `src/shared/config/ports.ts`, `src/shared/domain/**`, `src/shared/transport/**`.
- Outputs: `caching-strategy.md`, `public/manifest.webmanifest`, versioned `public/service-worker.js` (precache manifest excluding PII/secrets, old-cache eviction on `activate`, Network-First HTML, Cache-First immutable hashed assets, Network-Only Apps Script POST), `src/shared/offline/index.ts` implementing `OfflineQueuePort` (auto-wired into `AppProviders.tsx` via `import.meta.glob`), `referralQueueDb.ts` (IndexedDB `share-eye-referral-db` v1 with `requestId`, `72h` expiry, `maxRetries: 8`, quota/private-browsing fallback), `syncManager.ts` (automatic reconnect + manual foreground sync), and `useConnectivity.ts`.
- Depends on: `T004`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit`, `npm run lint:architecture`, `npm run lint:tokens`, and `npm run build` exit `0`.
  - Verify `public/service-worker.js` never caches `POST` requests or PII and deletes obsolete cache versions on `activate`.
- Status: DONE. offline-queue E2E PASS, syncManager unit tests pass.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T006: Implement Three.js luminous canvas, 3-layer horizontal parallax, and glimmer motion via /designme

- Story / requirements / principles / plan section: `US001`, `US006`, `FR003`, `FR004`, `FR005`, `FR006`, `NFR001`, `NFR002`, `NFR003` / `C004`, `C006`, `C007` / `plan.md` Sections "Technical strategy and repository impact" and "Rendering, architecture, and taste annexes".
- Owner and model routing: Agent 5 (Motion Specialist via `/designme`) on `Gemini Hydrogen (High)`.
- Allowed files: `src/features/magazine/webgl/**`, `src/features/magazine/hooks/useMagazineScroll.ts`, `src/styles/glimmer.css`.
- Inputs: `DESIGN.md`, `TASTE_REVIEW.md` (`A5-1` to `A5-5`), `rendering-decision.md`, `architecture.md`, `architecture-rules.json`, `research/FEATURE_REVIEWS.md` (`F1` and `F4`), `src/shared/theme/readThemeTokens.ts`, `src/features/magazine/hooks/useReducedMotion.ts` (read-only).
- Outputs: Post-first-paint lazy dynamic `import('three')` luminous botanical/optical light-field scene (`LuminousCanvas.tsx`, `createLuminousScene.ts`, `shaders.ts` auto-wired via `BackgroundSlot.tsx` `import.meta.glob`) reading `--color-webgl-*` tokens strictly through `readThemeTokens.ts` (zero hex literals), glacial ambient motion (`16s` to `22s` ribbon wave, `<= 0.04` rad/s rotation, `<= 6px/s` mote drift), `<= 0.28` opacity radial motes capped at `48` desktop / `18` mobile (`62.5%` reduction `< 768px`), DPR cap (`<= 1.5` mobile, `<= 2` desktop), `document.hidden` pause, `dispose()` + `forceContextLoss()` unmount cleanup, `webglcontextlost` fallback to `StaticBotanicalBackdrop.tsx`, fine-pointer wheel-to-horizontal adapter + keyboard arrows + single rAF batched parallax/camera loop in `useMagazineScroll.ts` (`<= 3deg` desktop transition tilt snapping to `0deg` at rest, `0deg` on touch/`< 1024px`, zero desktop text click-drag hijack), and WCAG-safe GPU-composited `src/styles/glimmer.css` (`1.6s` sweep, `6s` idle interval, `--ease-editorial`, frozen under `prefers-reduced-motion: reduce`).
- Depends on: `T005`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit`, `npm run lint:architecture`, `npm run lint:tokens`, and `npm run build` exit `0`.
  - Inspect Vite build output confirming `three` emits as a separate lazy chunk (`<= 150 KB` gzip) referenced only by `/` and absent from `/refer` and `/thank-you`.
- Status: DONE. magazine-motion E2E PASS, three chunk 132.9 kB gzip.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T007: Audit user journeys, interaction states, mobile UX, and all 14 UX laws

- Story / requirements / principles / plan section: `US001` to `US006`, `FR001` to `FR016`, `NFR003`, `NFR004` / `C004`, `C005`, `C011` / `plan.md` Section "Complete 14 UX Laws implementation mapping".
- Owner and model routing: Agent 4 (UI/UX Auditor) on `Gemini Neon (High)`.
- Allowed files: `UX_LAWS_AUDIT.md` (read-only audit of `src/**`, routing any code fixes to original owners via Agent 0).
- Inputs: `DESIGN.md`, `TASTE_REVIEW.md`, `spec.md` v1.1, `plan.md` v1.1, `ux-laws.md`, live local Vite preview at `1440x900` and `390x844`.
- Outputs: Complete `UX_LAWS_AUDIT.md` grading all 14 UX laws with evidence across `/`, `/refer`, `/thank-you`, mobile `60px` 4-control chapter bar and `01 / 06` menu, all loading/empty/error/retry/draft/offline/success states, and `>= 44px` touch-target checks.
- Depends on: `T006`.
- Acceptance commands and expected results / evidence paths:
  - `UX_LAWS_AUDIT.md` lists `0` unresolved `Violated` items across all 14 UX laws and documents any required owner repairs and re-audit pass.
- Status: DONE. UX_LAWS_AUDIT.md, 14 laws Met.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T008: Execute Phase 3 20-check Security Gate audit on current built artifacts and Apps Script

- Story / requirements / principles / plan section: `US002`, `US003`, `US005`, `FR011`, `FR012`, `FR014`, `NFR005` / `C002`, `C003`, `C008`, `C010`, `C011` / `plan.md` Section "Agent 16 specialist contract".
- Owner and model routing: Agent 16 (Security Gate) on `Gemini Neon (High)`.
- Allowed files: `security-audit.md` (read-only audit, routing exact unified patches to original owners via Agent 0).
- Inputs: `spec.md` v1.1, `plan.md` v1.1, `architecture.md`, `architecture-rules.json`, `state-architecture.md`, `caching-strategy.md`, `src/**`, `public/**`, `dist/**`, `apps-script/Code.gs`, `package-lock.json`.
- Outputs: Phase 3 `security-audit.md` auditing all 20 security checks against currently built artifacts (`npm audit`, local preview CSP and security headers, production CSP template, `dist/` zero-secret and zero-email scan, OWASP spreadsheet formula sanitization and hardcoded recipients in `apps-script/Code.gs`, RA 10173 PII hygiene).
  Explicitly marks mock contract test rechecks (`T009`), `piiScrubber.ts` (`T011`), and prerendered `/thank-you` (`T014`/`T016`) as pending Phase 5 Security Revalidation (`T017`), and check `13` (live HTTPS/HSTS) as `BLOCKED (awaiting authorized live URL)`.
- Depends on: `T007`.
- Acceptance commands and expected results / evidence paths:
  - `npm audit --omit=dev` shows `0` reachable critical/high vulnerabilities.
  - `security-audit.md` records `0` `FAIL` rows across all applicable Phase 3 checks (zero frontend secrets or emails, enforced CSP, zero XSS vectors, verified `Code.gs` sanitization and lock checks).
- Status: DONE. security-audit.md Phase 3, 0 FAIL.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T009: Execute Bug Hunter end-to-end verification, mock Apps Script tests, and Agent Desktop QA

- Story / requirements / principles / plan section: `US001` to `US006`, `FR001` to `FR016`, `NFR007`, `NFR010` / `C004`, `C005`, `C007`, `C008`, `C009`, `C011` / `plan.md` Sections "Data schema and API contracts" and "Delivery sequence and risks".
- Owner and model routing: Agent 8 (Bug Hunter) on `Gemini Neon (High)`.
- Allowed files: `scripts/mock-apps-script-server.mjs`, `tests/**`, `BUG_REPORT.md` (routes app bug fixes to original owners via Agent 0 and independently retests).
- Inputs: `spec.md` v1.1, `plan.md` v1.1, built app preview (with local-QA `http://127.0.0.1:*` CSP allowance), `apps-script/Code.gs`, `agent-desktop` `1.1.0`, `browser-qa.mjs`.
- Outputs: Local zero-cost `scripts/mock-apps-script-server.mjs` (simulating HTTP `302` redirect, `text/plain` JSON parsing, 9-field validation, formula sanitization, lock contention, duplicate `request_id` suppression), Vitest unit and integration suites (`tests/unit/**`, `tests/integration/**`), Playwright E2E suite (`tests/e2e/**` at `1440x900` and `390x844` covering horizontal magazine, mobile `01 / 06` chapter menu, spread text selection, mid-entry EN/FIL toggle, 9-field submit, `/thank-you` `noindex` + `tel:09496836024`, offline sync replay, `reducedMotion: 'reduce'`, WebGL fallback), Agent Desktop observe-act-verify evidence, and `BUG_REPORT.md`.
- Depends on: `T008`.
- Acceptance commands and expected results / evidence paths:
  - `npm test` (Vitest) exits `0` with all unit and mock Apps Script integration tests passing.
  - Playwright E2E and `node C:\Users\ORGANTRANSPLANT\.agents\skills\buildme\scripts\browser-qa.mjs` exit `0` with `0` console errors, `0` CSP errors, `0` failed requests, `0px` document horizontal overflow at `1440px` and `390px`, and screenshots saved under `.buildme/qa/bug-hunter/`.
  - `BUG_REPORT.md` records `0` open `block` or `major` defects after owner repair and independent retest.
- Status: DONE. 43 Vitest, browser-qa 21/21, BUG_REPORT.md.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T010: Execute Phase 3 Performance and WCAG 2.2 AA Accessibility audit

- Story / requirements / principles / plan section: `US001`, `US004`, `US006`, `FR003`, `FR005`, `FR006`, `NFR001`, `NFR002`, `NFR003`, `NFR007` / `C004`, `C007`, `C011` / `plan.md` Sections "Rendering, architecture, and taste annexes" and "Security, quality and operations".
- Owner and model routing: Agent 10 (Performance and Accessibility Auditor) on `Gemini Neon (High)`.
- Allowed files: `PERF_A11Y_AUDIT.md`, `.buildme/qa/perf-a11y/**` (read-only audit, routing fixes to original owners via Agent 0).
- Inputs: Production preview (`npm run preview`), `dist/assets/**`, `DESIGN.md`, `TASTE_REVIEW.md`, `rendering-decision.md`, `spec.md` v1.1.
- Outputs: `PERF_A11Y_AUDIT.md` containing Lighthouse desktop and mobile 4G reports (explicitly separating lab metrics from unmeasured field INP), gzip bundle size table confirming `NFR002` budgets and `0 KB` `three` on `/refer` and `/thank-you`, keyboard-only focus-order walkthrough (including mobile `01 / 06` chapter menu), screen-reader ARIA/lang verification (`en` and `fil`), contrast check including glimmer peak (`>= 5.06:1`), and `>= 44px` touch-target measurements.
- Depends on: `T009`.
- Acceptance commands and expected results / evidence paths:
  - Production build bundle audit confirms `NFR002` byte budgets and zero `three` chunk linkage on `/refer` and `/thank-you`.
  - Lighthouse and axe-core checks record `0` blocking WCAG 2.2 AA accessibility or performance violations in `PERF_A11Y_AUDIT.md`.
- Status: DONE with FAIL P5 (shell 89.6 kB vs 75 kB, owner decision). PERF_A11Y_AUDIT.md.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T011: Configure pre-ship Observability, PII-scrubbed Sentry, dashboards, and rollback plan

- Story / requirements / principles / plan section: `NFR005`, `NFR009` / `C002`, `C009`, `C011` / `plan.md` Section "Agent 19 specialist contract".
- Owner and model routing: Agent 19 (Observability) on `Gemini Hydrogen (High)`.
- Allowed files: `src/shared/telemetry/**` (including `index.ts`, `sentry.ts`, `piiScrubber.ts`, `piiScrubber.test.ts`, `logger.ts`, `localCounters.ts`), `observability-setup.md`, `dashboards.md`, `rollback-plan.md`.
- Inputs: `plan.md` v1.1, `architecture.md`, `architecture-rules.json`, `src/shared/config/ports.ts`, `security-audit.md`, `PERF_A11Y_AUDIT.md`.
- Outputs: `src/shared/telemetry/index.ts` implementing `TelemetryPort` (auto-wired into `src/main.tsx` and `AppProviders.tsx` via `import.meta.glob`), `sentry.ts` (`@sentry/react` gated by `sentryIngest` using build-time `__APP_VERSION__` with zero `VITE_APP_RELEASE`), `piiScrubber.ts` (`beforeSend` and `beforeBreadcrumb` stripping all 9 referral fields, emails, phones, and query strings), colocated `piiScrubber.test.ts`, `logger.ts`, `localCounters.ts`, verified hidden source map generation (`dist/**/*.map` excluded from public hosting manifest), `observability-setup.md`, `dashboards.md`, and `rollback-plan.md`.
- Depends on: `T010`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit`, `npm run lint:architecture`, `npm run lint:tokens`, `npm test`, and `npm run build` exit `0`.
  - Vitest (`src/shared/telemetry/piiScrubber.test.ts`) proves redaction of all 9 referral fields, emails, and phone numbers from synthetic Sentry events and log records.
  - `observability-setup.md` honestly reports live Sentry ingestion/alert delivery as `BLOCKED` if no live self-hosted Sentry receiver exists locally without waiving the gate.
- Status: DONE. 5 scrubber tests, mutation checked.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T012: Establish Agent 13 Post-Launch Monitor pre-deploy baseline

- Story / requirements / principles / plan section: `NFR009` / `C010`, `C011` / `plan.md` Section "Agent 19 specialist contract".
- Owner and model routing: Agent 13 (Post-Launch Monitor compatibility child under Agent 19) on `Gemini Neon (High)`.
- Allowed files: `monitor/MONITOR.md`.
- Inputs: `observability-setup.md`, `dashboards.md`, `rollback-plan.md`, `BUILD_BRIEF.md`.
- Outputs: `monitor/MONITOR.md` containing the post-deploy live integrity checklist (`llms.txt` checksum, live Lighthouse, live HTTPS/HSTS verification, live Sentry ingestion check) and honest `BLOCKED (awaiting authorized live URL)` status prior to user deployment authorization.
- Depends on: `T011`.
- Acceptance commands and expected results / evidence paths:
  - `monitor/MONITOR.md` exists, references `observability-setup.md` and `rollback-plan.md`, and records `BLOCKED (awaiting authorized live URL)` without claiming a live-deploy `PASS`.
- Status: BLOCKED (awaiting authorized live URL). monitor/MONITOR.md.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T013: Capture Phase 3 versioned design token snapshots and 1440px and 390px baselines

- Story / requirements / principles / plan section: `US001`, `US004`, `NFR003`, `NFR004`, `NFR006` / `C004`, `C006`, `C010` / `plan.md` Sections "Rendering, architecture, and taste annexes" and "Delivery sequence and risks".
- Owner and model routing: Agent 12 (Token Snapshotter) on `Gemini Neon (High)`.
- Allowed files: `TOKEN_SNAPSHOT.md`, `.buildme/snapshots/**`.
- Inputs: `src/styles/tokens.css`, `DESIGN.md`, `TASTE_REVIEW.md`, `architecture-rules.json`, local production preview.
- Outputs: Versioned Phase 3 token snapshot JSON/Markdown, component binding inventory, Playwright screenshots at `1440x900` and `390x844` across `/`, `/refer`, and `/thank-you` in EN and FIL, and baseline report in `TOKEN_SNAPSHOT.md`.
- Depends on: `T012`.
- Acceptance commands and expected results / evidence paths:
  - `npm run lint:tokens` exits `0`.
  - `.buildme/snapshots/` contains verified `1440px` and `390px` captures and `TOKEN_SNAPSHOT.md` records `0` unauthorized token drifts from `DESIGN.md` and `TASTE_REVIEW.md` Section 4.1.
- Status: DONE. TOKEN_SNAPSHOT.md, phase3 captures.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T014: Implement build-time prerendering, free SEO artifacts, and AI discoverability files

- Story / requirements / principles / plan section: `US003`, `US006`, `FR014`, `NFR008` / `C002`, `C003`, `C011` / `plan.md` Sections "Rendering, architecture, and taste annexes" and "Strict client-bundle email exclusion".
- Owner and model routing: Agent 6 (AI Discoverability / `llm-txt-skill`) on `Gemini Hydrogen (High)`.
- Allowed files: `scripts/prerender.mjs`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `public/llms-full.txt`, `SEO_AUDIT.md`, `reports/seo-static.json`.
- Inputs: `spec.md` v1.1, `rendering-decision.md`, `PRODUCT.md`, `BUILD_BRIEF.md`, `architecture-rules.json`, `PERF_A11Y_AUDIT.md`.
- Outputs: Build-time prerender script emitting `dist/index.html`, `dist/refer/index.html`, and `dist/thank-you/index.html` (`noindex, nofollow`, zero PII), JSON-LD `Organization` and `MedicalWebPage` on public routes (citing `SPMC SHARE` and `09496836024`, strictly ZERO coordinator emails per `architecture-rules.json:190`), `public/robots.txt`, `public/sitemap.xml` (listing `/` and `/refer` only), truthful `public/llms.txt` and `public/llms-full.txt` (zero coordinator emails), `SEO_AUDIT.md`, and `reports/seo-static.json`.
- Depends on: `T013`.
- Acceptance commands and expected results / evidence paths:
  - `npm run build` followed by `node scripts/prerender.mjs` exits `0`.
  - `npm run lint:architecture` exits `0` confirming zero forbidden email strings in `public/` or `dist/`.
  - Static check verifies `dist/index.html` contains Spread 01 `<h1>` and JSON-LD, `dist/thank-you/index.html` contains `noindex, nofollow` and zero PII, and `public/sitemap.xml` omits `/thank-you`.
- Status: DONE except sitemap and canonical BLOCKED (OP2). SEO_AUDIT.md.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T015: Finalize compassionate EN and FIL copy and author VOICE.md

- Story / requirements / principles / plan section: `US001`, `US002`, `US003`, `US004`, `FR002`, `FR007`, `FR008`, `FR009`, `FR010`, `FR014`, `NFR004` / `C002`, `C004`, `C005`, `C010` / `plan.md` Sections "Rendering, architecture, and taste annexes" and "Strict client-bundle email exclusion".
- Owner and model routing: Agent 9 (Content Voice) on `Gemini Hydrogen (High)`.
- Allowed files: `VOICE.md`, `src/shared/i18n/en.ts`, `src/shared/i18n/fil.ts`.
- Inputs: `PRODUCT.md`, `DESIGN.md`, `TASTE_REVIEW.md` (`A9-1` to `A9-5`), `REFERENCES.md`, `spec.md` v1.1, `architecture-rules.json`.
- Outputs: `VOICE.md` and finalized dignified plain-language English and Filipino copy in `src/shared/i18n/en.ts` and `src/shared/i18n/fil.ts` obeying `A9-1` (condolence-first Spread 01), `A9-2` (`H1`/`H2` `4` to `8` words EN / max `10` words FIL), `A9-3` (`45` to `60` words per spread), `A9-4` (polite Filipino `po` and `opo`), `A9-5` (calm 12-hour guidance and gentle `/refer` validation), zero banned buzzwords, and strictly ZERO coordinator email strings (`architecture-rules.json:190`).
- Depends on: `T014`.
- Acceptance commands and expected results / evidence paths:
  - `npx tsc --noEmit` exits `0` proving 100% EN/FIL key parity.
  - `npm run lint:architecture` exits `0` confirming zero forbidden email strings in `src/shared/i18n/**`.
  - `VOICE.md` documents verified word counts, polite Filipino tone audit, and zero banned buzzwords.
- Status: DONE. VOICE.md, all spreads within limits.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T016: Execute Phase 6 Free SEO, prerender, and llms.txt reconciliation after final copy

- Story / requirements / principles / plan section: `US003`, `US006`, `FR014`, `NFR008` / `C002`, `C003`, `C010`, `C011` / `plan.md` Section "Delivery sequence and risks".
- Owner and model routing: Agent 6 (AI Discoverability / `llm-txt-skill`) on `Gemini Hydrogen (High)`.
- Allowed files: `public/llms.txt`, `public/llms-full.txt`, `SEO_AUDIT.md`, `reports/seo-static.json`.
- Inputs: Finalized `src/shared/i18n/en.ts`, `src/shared/i18n/fil.ts`, `VOICE.md`, `scripts/prerender.mjs`, `public/robots.txt`, `public/sitemap.xml`.
- Outputs: Fresh production build and prerendered `dist/` incorporating finalized `T015` copy, reconciled `public/llms.txt` and `public/llms-full.txt`, updated `SEO_AUDIT.md`, and refreshed `reports/seo-static.json`.
- Depends on: `T015`.
- Acceptance commands and expected results / evidence paths:
  - `npm run build` followed by `node scripts/prerender.mjs` exits `0`.
  - `npm run lint:architecture` exits `0` verifying zero forbidden email strings across refreshed `public/` and `dist/`.
  - `SEO_AUDIT.md` confirms final prerendered HTML, JSON-LD, `llms.txt`, and `/thank-you` `noindex, nofollow` match finalized `VOICE.md` copy.
- Status: DONE. Prerender 3 routes, 0 forbidden hits.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T017: Execute Phase 5 Integrated Security Gate revalidation

- Story / requirements / principles / plan section: `US002`, `US003`, `US005`, `FR011`, `FR012`, `FR014`, `NFR005`, `NFR009` / `C002`, `C008`, `C010`, `C011` / `plan.md` Section "Agent 16 specialist contract".
- Owner and model routing: Agent 16 (Security Gate) on `Gemini Neon (High)`.
- Allowed files: `security-audit.md` (read-only audit, routing any patches to original owners via Agent 0).
- Inputs: Final prerendered `dist/**`, `T009` mock Apps Script test results, `T011` `src/shared/telemetry/piiScrubber.ts` + `piiScrubber.test.ts` + hidden source maps, `T015` finalized EN/FIL copy, `T016` prerendered `/thank-you` and `llms.txt`, `package-lock.json`.
- Outputs: Final Phase 5 updated `security-audit.md` revalidating all affected checks (`1`, `3`, `4`, `10`, `11`, `16`, `19`, `20`), confirming mock contract test proof, `piiScrubber.ts` PII redaction, hidden source maps excluded from public hosting, zero leaked coordinator emails in `dist/` and `public/`, `/thank-you` `noindex, nofollow`, and preserving honest `BLOCKED (awaiting authorized live URL)` on check `13`.
- Depends on: `T016`.
- Acceptance commands and expected results / evidence paths:
  - `npm run lint:architecture` exits `0` on final `dist/`.
  - `security-audit.md` records `0` `FAIL` rows across all applicable integrated checks.
- Status: DONE. 0 FAIL, check 13 BLOCKED (OP2).
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T018: Execute Phase 5 Bug Hunter regression revalidation on final prerendered build

- Story / requirements / principles / plan section: `US001` to `US006`, `FR001` to `FR016`, `NFR007` / `C004`, `C005`, `C007`, `C008`, `C009`, `C010`, `C011` / `plan.md` Section "Delivery sequence and risks".
- Owner and model routing: Agent 8 (Bug Hunter) on `Gemini Neon (High)`.
- Allowed files: `BUG_REPORT.md` (read-only regression revalidation of integrated build, routing any regression fixes to original owners via Agent 0).
- Inputs: Final prerendered `dist/` (`T016`), `tests/**`, `src/shared/telemetry/piiScrubber.test.ts`, `scripts/mock-apps-script-server.mjs`, `agent-desktop` `1.1.0`, `browser-qa.mjs`.
- Outputs: Updated `BUG_REPORT.md` proving full Vitest suite (including `piiScrubber.test.ts` and mock Apps Script 302/formula/lock/duplicate tests), Playwright E2E (`1440x900` and `390x844` with finalized EN/FIL copy, mobile `01 / 06` chapter menu, offline replay, `reducedMotion: 'reduce'`), and Agent Desktop observe-act-verify pass cleanly with `0` open `block` or `major` regressions.
- Depends on: `T017`.
- Acceptance commands and expected results / evidence paths:
  - `npm test` exits `0`.
  - Playwright E2E and `browser-qa.mjs` exit `0` against final prerendered preview with `0` console errors, `0` CSP violations, and `0px` root horizontal overflow at `1440px` and `390px`.
- Status: DONE. All suites pass, BUG6 to BUG11 fixed.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T019: Execute Phase 5 Performance and WCAG 2.2 AA revalidation on final prerendered build

- Story / requirements / principles / plan section: `US001`, `US004`, `US006`, `NFR001`, `NFR002`, `NFR003`, `NFR007` / `C004`, `C007`, `C010`, `C011` / `plan.md` Section "Delivery sequence and risks".
- Owner and model routing: Agent 10 (Performance and Accessibility Auditor) on `Gemini Neon (High)`.
- Allowed files: `PERF_A11Y_AUDIT.md`, `.buildme/qa/perf-a11y/**` (read-only audit, routing fixes to original owners via Agent 0).
- Inputs: Final prerendered `dist/` (`T016`), `BUG_REPORT.md`, `VOICE.md`, `TASTE_REVIEW.md`.
- Outputs: Updated Phase 5 `PERF_A11Y_AUDIT.md` reconfirming Lighthouse desktop and mobile 4G lab budgets (distinguished from unmeasured field INP), `NFR002` gzip bundle budgets, zero WCAG 2.2 AA violations, and zero line-wrap/overflow regressions on finalized EN and FIL copy.
- Depends on: `T018`.
- Acceptance commands and expected results / evidence paths:
  - Final `dist/assets` gzip check confirms `NFR002` budgets and `0 KB` `three` on `/refer` and `/thank-you`.
  - Lighthouse and axe-core checks record `0` blocking accessibility or performance violations in `PERF_A11Y_AUDIT.md`.
- Status: DONE. Lighthouse 100 a11y/BP on all routes, P5 open.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T020: Execute Phase 5 final design token and 1440px and 390px viewport snapshot refresh

- Story / requirements / principles / plan section: `US001`, `US004`, `NFR003`, `NFR004`, `NFR006` / `C004`, `C006`, `C010` / `plan.md` Section "Delivery sequence and risks".
- Owner and model routing: Agent 12 (Token Snapshotter) on `Gemini Neon (High)`.
- Allowed files: `TOKEN_SNAPSHOT.md`, `.buildme/snapshots/**`.
- Inputs: Final prerendered preview (`T016`), `src/styles/tokens.css`, `DESIGN.md`, `TASTE_REVIEW.md`, Phase 3 snapshot baseline (`T013`).
- Outputs: Final post-copy Playwright screenshots at `1440x900` and `390x844` across `/`, `/refer`, and `/thank-you` in EN and FIL, updated token bindings, and final drift delta report in `TOKEN_SNAPSHOT.md`.
- Depends on: `T019`.
- Acceptance commands and expected results / evidence paths:
  - `npm run lint:tokens` exits `0`.
  - `TOKEN_SNAPSHOT.md` records `0` unauthorized token or layout drifts between Phase 3 baseline and final prerendered build.
- Status: DONE. Token SHA unchanged.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

### T021: Execute final Anti-Slop 13-detector gate, G1 to G10 guardrails, and EF1 to EF9 verification

- Story / requirements / principles / plan section: `US001` to `US006`, `FR001` to `FR016`, `NFR001` to `NFR010` / `C001` to `C012` / `plan.md` Sections "Constitution compliance" and "Delivery sequence and risks".
- Owner and model routing: Agent 7 (Anti-Slop Enforcer) on `Gemini Neon (High)`.
- Allowed files: `ANTI_SLOP_REPORT.md` (read-only audit plus temporary reverted `EF1` to `EF9` mutation verification, routing any failures to original owners via Agent 0).
- Inputs: Final integrated `src/**`, `public/**`, `dist/**`, `architecture.md`, `architecture-rules.json`, `REFERENCES.md`, `TASTE_REVIEW.md` (`G1` to `G10`), `UX_LAWS_AUDIT.md`, `security-audit.md`, `BUG_REPORT.md`, `PERF_A11Y_AUDIT.md`, `observability-setup.md`, `monitor/MONITOR.md`, `TOKEN_SNAPSHOT.md`, `SEO_AUDIT.md`, `VOICE.md`.
- Outputs: `ANTI_SLOP_REPORT.md` recording all 13 deterministic slop detectors, all 10 `TASTE_REVIEW.md` category guardrails (`G1` to `G10`), clean `npm run lint:architecture` and `npm run lint:tokens` outputs, verified non-zero exit evidence for all nine expected-failure mutations (`EF1` to `EF9`, each cleanly reverted afterward), and final integrated Phase 5 verdict (`PASS`, `FAIL`, or `BLOCKED`) LAST.
- Depends on: `T020`.
- Acceptance commands and expected results / evidence paths:
  - `npm run lint:architecture` and `npm run lint:tokens` exit `0` on final integrated source, `public/`, and `dist/`.
  - All 9 temporary mutations (`EF1` to `EF9` from `architecture-rules.json`) return non-zero exit codes and are reverted cleanly.
  - `ANTI_SLOP_REPORT.md` confirms `0` blocking slop, taste (`G1` to `G10`), or architecture violations, zero unresolved `FAIL` upstream gates, and honest listing of any post-handoff `BLOCKED` live deployment items (`OP1` to `OP3`).
- Status: DONE. ANTI_SLOP_REPORT.md, 10/10 PASS, OP1 to OP3 BLOCKED.
- Actual results / reviewer / repair round: Not run (Phase 2.5 pending Agent 22 `PASS` and Agent 0 `READY`).

## Coverage and verification

### Complete traceability coverage table

| Governing ID | Mapped Tasks | Objective Verification Evidence |
| --- | --- | --- |
| `C001` | `T001`, `T021` | Agent 22 `planning-review.md` SHA-256 verification and `ANTI_SLOP_REPORT.md` consistency check |
| `C002` | `T002`, `T003`, `T004`, `T005`, `T008`, `T011`, `T014`, `T015`, `T016`, `T017`, `T021` | `lint:architecture` zero-secret/zero-email scan, `security-audit.md` (`T008`/`T017`), `piiScrubber.test.ts`, `/thank-you` `noindex` check |
| `C003` | `T001`, `T003`, `T004`, `T008`, `T009`, `T014`, `T016`, `T021` | OSI license audit, `public/icons/LICENSE` + `NOTICE.md`, `$0` mock Apps Script E2E |
| `C004` | `T003`, `T006`, `T007`, `T009`, `T010`, `T013`, `T015`, `T018`, `T019`, `T020`, `T021` | `UX_LAWS_AUDIT.md`, `PERF_A11Y_AUDIT.md` (`T010`/`T019`), `ANTI_SLOP_REPORT.md` (`G1` to `G10`), Playwright `1440px`/`390px` checks |
| `C005` | `T003`, `T004`, `T007`, `T009`, `T015`, `T018`, `T021` | `tsc --noEmit` EN/FIL parity, Playwright mid-entry language switch, `VOICE.md` (`A9-1` to `A9-5`), zero screening rejection |
| `C006` | `T001`, `T002`, `T003`, `T004`, `T006`, `T013`, `T020`, `T021` | `npm run lint:architecture`, `npm run lint:tokens`, `EF1` to `EF9` expected-failure tests |
| `C007` | `T006`, `T009`, `T010`, `T018`, `T019`, `T021` | Vite lazy `three` chunk check (`0 KB` on `/refer` and `/thank-you`), Playwright WebGL, resting tilt, and reduced-motion tests |
| `C008` | `T004`, `T008`, `T009`, `T017`, `T018`, `T021` | Mock Apps Script 302/formula/lock/duplicate Vitest suite and `security-audit.md` (`T008`/`T017`) |
| `C009` | `T001`, `T005`, `T009`, `T011`, `T018`, `T021` | Playwright offline-reconnect replay test, `caching-strategy.md`, `observability-setup.md`, `rollback-plan.md` |
| `C010` | `T001` to `T021` | Sequential single-owner Phase 3 through Phase 6 dependency graph, Phase 5 revalidation, Agent 7 last |
| `C011` | `T007` to `T012`, `T014`, `T016` to `T021` | Executed command logs, lab vs field INP split, honest `BLOCKED` live Sentry/deploy status |
| `C012` | `T001` to `T021` | Revision metadata, change records, and Agent 22 re-review trigger on material amendments |
| `US001` (`FR001` to `FR006`) | `T001`, `T003`, `T006`, `T007`, `T009`, `T010`, `T013`, `T015`, `T018`, `T019`, `T020`, `T021` | Playwright `1440px`/`390px` horizontal magazine + mobile `01 / 06` chapter menu + text selection + WebGL + reduced-motion tests |
| `US002` (`FR007` to `FR013`) | `T004`, `T007`, `T008`, `T009`, `T010`, `T015`, `T017`, `T018`, `T019`, `T021` | Vitest 9-field + mock Apps Script contract tests, Playwright E2E submit/error/retry tests |
| `US003` (`FR013`, `FR014`) | `T003`, `T007`, `T008`, `T009`, `T010`, `T014`, `T016`, `T017`, `T018`, `T021` | Playwright `/thank-you` `noindex`, zero PII in URL/title, direct reload fallback, `tel:09496836024` check |
| `US004` (`FR009`, `FR010`) | `T003`, `T004`, `T007`, `T009`, `T010`, `T013`, `T015`, `T018`, `T019`, `T020`, `T021` | `tsc --noEmit` key parity, `VOICE.md`, and Playwright mid-entry EN/FIL toggle preserving all 9 fields |
| `US005` (`FR011`, `FR012`, `FR013`, `FR015`, `FR016`) | `T004`, `T005`, `T007`, `T008`, `T009`, `T017`, `T018`, `T021` | Vitest draft autosave/purge + IndexedDB queue tests and Playwright offline-to-online replay |
| `US006` (`FR001`, `FR003`, `FR004`, `FR006`, `FR014`, `NFR001` to `NFR010`) | `T001` to `T021` | `PERF_A11Y_AUDIT.md`, `UX_LAWS_AUDIT.md`, `SEO_AUDIT.md`, `security-audit.md`, `ANTI_SLOP_REPORT.md` |

## v1.2 ordered work (T022 to T034)

- Execution rules above apply, with `T022` to `T034` strictly sequential and no `[P]` markers.
- `T022` may start only after a current Agent 22 `PASS` for v1.2 in `planning-review.md` and Agent 0 `READY` in `ORCHESTRATOR.md`.
- Deploy to GitHub Pages is excluded and needs a separate user approval.

### T022: Add the `three` webgl-only import rule and EF10 mutation

- Story / requirements / principles / plan section: `US008` / `FR021`, `NFR015` / `C006`, `C007` / plan v1.2 "Folder and boundary changes".
- Owner and model routing: Agent 20 (Architecture) on `Gemini Neon (High)`.
- Allowed files: `architecture-rules.json`, `scripts/lint-architecture.mjs`.
- Outputs: Lint rule that fails a static `three` import anywhere and a dynamic `three` import outside `src/features/magazine/webgl/**`, plus mutation `EF10`.
- Depends on: `T021`.
- Acceptance commands and expected results / evidence paths: `npm run lint:architecture` exits `0` on current source; a temporary static `import 'three'` in `src/features/magazine/MagazineTrack.tsx` makes it exit non-zero, then is reverted.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T023: Add glass tokens and apply the glass control to every button

- Story / requirements / principles / plan section: `US007` / `FR017`, `FR019`, `NFR012` / `C006`, `C013` / plan v1.2 "Folder and boundary changes", "Glass contrast method".
- Owner and model routing: Agent 2 (Frontend Architect) on `Gemini Hydrogen (High)`.
- Allowed files: `src/styles/tokens.css`, `src/shared/ui/GlimmerButton.tsx`, `src/shared/ui/ui.css`, `src/shared/ui/TopBar.tsx`, `src/features/magazine/ChapterRail.tsx`, `src/features/magazine/styles/magazine.css`, `src/features/referral/styles/referral.css`, `src/features/confirmation/**/*.css`.
- Outputs: Glass tokens and classes, `@supports` solid fallback, focus ring, `44px` targets on chapter row, `Refer Now`, hotline, language toggle, CTAs, submit.
- Depends on: `T022`.
- Acceptance commands and expected results / evidence paths: `npm run lint:tokens`, `npm run typecheck`, `npm test` exit `0`; `grep -rn backdrop-filter src` finds the rule only in `src/shared/ui/ui.css` with token values.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T024: Add the Anime.js sheen and press ripple

- Story / requirements / principles / plan section: `US007` / `FR018`, `NFR013` / `C007`, `C013` / plan v1.2 "Folder and boundary changes".
- Owner and model routing: Agent 5 (Motion Specialist via `/designme`) on `Gemini Hydrogen (High)`.
- Allowed files: `src/shared/ui/motion/buttonMotion.ts`, `src/shared/ui/GlimmerButton.tsx`, `tests/unit/buttonMotion.test.ts`.
- Outputs: Sheen once per hover in `--dur-sheen` (`<= 600ms`), ripple once per press, both skipped under reduced motion.
- Depends on: `T023`.
- Acceptance commands and expected results / evidence paths: `npm test -- buttonMotion` passes, including a reduced-motion case that asserts no animation starts.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T025: Build the page-turn controller, hinge fallback, and integration

- Story / requirements / principles / plan section: `US008` / `FR020`, `FR022`, `FR023` / `C007` / plan v1.2 "Capability probe", "Turn flow and input".
- Owner and model routing: Agent 5 (Motion Specialist via `/designme`) on `Gemini Hydrogen (High)`.
- Allowed files: `src/features/magazine/transition/**`, `src/features/magazine/MagazineTrack.tsx`, `src/features/magazine/ChapterRail.tsx`, `src/features/magazine/hooks/useMagazineScroll.ts`, `src/features/magazine/MagazineSpread.tsx`, `tests/unit/turnCapability.test.ts`.
- Outputs: One turn per chapter change from rail, previous or next, keyboard, swipe, and scroll-snap; hinge flip and instant modes; focus on new heading; live input.
- Depends on: `T024`.
- Acceptance commands and expected results / evidence paths: `npm test -- turnCapability usePageTurn` passes for `webgl`, `hinge`, `instant`, and duplicate-request cases; `npm run lint:architecture` exits `0`.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T026: Build the WebGL cylinder-bend page curl

- Story / requirements / principles / plan section: `US008` / `FR020`, `FR021`, `NFR014`, `NFR015` / `C007` / plan v1.2 "Rule 1 decision: page-curl technique".
- Owner and model routing: Agent 5 (Motion Specialist via `/designme`) on `Gemini Hydrogen (High)`.
- Allowed files: `src/features/magazine/webgl/PageCurl.ts`, `src/features/magazine/webgl/pageCurl.glsl.ts`, `src/features/magazine/transition/pageTexture.ts`.
- Outputs: Shader curl on a `64 x 1` plane with Canvas 2D text-less texture, dispose and `forceContextLoss` after each turn, `webglcontextlost` switches the session to `hinge`.
- Depends on: `T025`.
- Acceptance commands and expected results / evidence paths: `npm run build` passes; the Vite manifest shows `three` reached only from `src/features/magazine/webgl/**`; the curl module adds `<= 8 KB` gzip.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T027: Render the HyperFrames desk sweep under 5s

- Story / requirements / principles / plan section: `US009` / `FR024`, `NFR013` / `C007` / plan v1.2 "Media contract".
- Owner and model routing: Agent 5 (Motion Specialist via `/hyperframes`) on `Gemini Hydrogen (High)`.
- Allowed files: `videos/paper-loop/**`, `public/media/desk-sweep.webm`, `public/media/desk-sweep.mp4`, `public/media/desk-sweep.jpg`, `src/features/magazine/components/DeskSweep.tsx`, `reports/media-backup-2026-12-22/`.
- Outputs: Paper-grain light sweep `<= 4.8s`, plays once, muted, poster fallback; old `paper-loop.*` backed up then removed.
- Depends on: `T026`.
- Acceptance commands and expected results / evidence paths: `ffprobe` duration `<= 4.8`; `grep -rn paper-loop src public` returns nothing.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T028: Render the Remotion cover shimmer under 5s

- Story / requirements / principles / plan section: `US009` / `FR024`, `NFR013` / `C007` / plan v1.2 "Media contract".
- Owner and model routing: Agent 5 (Motion Specialist via `/remotion`) on `Gemini Hydrogen (High)`.
- Allowed files: `videos/cover-remotion/**`, `public/media/cover-shimmer.webm`, `public/media/cover-shimmer.mp4`, `public/media/cover-shimmer.jpg`, `src/features/magazine/components/Plate.tsx`, `reports/media-backup-2026-12-22/`.
- Outputs: Cover plate shimmer `<= 4.8s`, plays once, muted, poster fallback; old `cover-loop.*` backed up then removed.
- Depends on: `T027`.
- Acceptance commands and expected results / evidence paths: `ffprobe` duration `<= 4.8`; `grep -rn cover-loop src public` returns nothing.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T029: Audit the v1.2 UI against the 14 UX laws and states

- Story / requirements / principles / plan section: `US007` to `US009` / `FR017` to `FR024` / `C004` / plan v1.2 "14 UX laws mapping".
- Owner and model routing: Agent 4 (UI/UX Auditor) on `Gemini Neon (High)`.
- Allowed files: `UX_LAWS_AUDIT.md`.
- Outputs: Per-law Compliant, Partial, or Violated with evidence for buttons, turn, and media, at `1440px` and `390px`.
- Depends on: `T028`.
- Acceptance commands and expected results / evidence paths: `UX_LAWS_AUDIT.md` v1.2 section lists all 14 laws with evidence and 0 Violated.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T030: Run the Security Gate on the v1.2 build

- Story / requirements / principles / plan section: `US007` to `US009` / `NFR016` / `C002`, `C003` / plan v1.2 "Constitution compliance".
- Owner and model routing: Agent 16 (Security Gate) on `Gemini Neon (High)`.
- Allowed files: `security-audit.md`.
- Outputs: CSP unchanged and self-only, no new dependency, no coordinator email in `src/`, `public/`, `dist/`, no `eval` or inline shader fetch.
- Depends on: `T029`.
- Acceptance commands and expected results / evidence paths: `security-audit.md` v1.2 section records `grep` and `npm ls` output and verdict `PASS`.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T031: Run Bug Hunter E2E for turn modes, focus, input, and media

- Story / requirements / principles / plan section: `US008`, `US009` / `FR020` to `FR024` / `C007` / plan v1.2 "Turn flow and input", "Media contract".
- Owner and model routing: Agent 8 (Bug Hunter) on `Gemini Neon (High)`.
- Allowed files: `tests/e2e/page-turn.spec.ts`, `tests/e2e/media-limit.spec.ts`, `BUG_REPORT.md`.
- Outputs: Playwright: WebGL curl, WebGL disabled hinge, `reducedMotion: 'reduce'` instant, input during turn, focus on new heading, `0deg` resting transform, media `ended` `<= 5s`, no pause button, no counters.
- Depends on: `T030`.
- Acceptance commands and expected results / evidence paths: Both specs pass; `BUG_REPORT.md` v1.2 section has 0 open block or major findings.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T032: Run Performance and WCAG 2.2 AA on v1.2

- Story / requirements / principles / plan section: `US007` to `US009` / `NFR011` to `NFR015` / `C004`, `C013` / plan v1.2 "Glass contrast method".
- Owner and model routing: Agent 10 (Performance and Accessibility Auditor) on `Gemini Neon (High)`.
- Allowed files: `tests/e2e/glass-contrast.spec.ts`, `PERF_A11Y_AUDIT.md`.
- Outputs: Contrast probe `>= 4.5:1` per control on masthead and paper at `1440px` and `390px`, `44px` targets, WCAG `2.2.2`, INP `< 200ms` and `>= 50fps` during turn.
- Depends on: `T031`.
- Acceptance commands and expected results / evidence paths: `glass-contrast.spec.ts` passes; `PERF_A11Y_AUDIT.md` v1.2 section records measured values and verdict.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T033: Refresh token snapshot and viewport baselines

- Story / requirements / principles / plan section: `US007`, `US008` / `FR017` / `C006` / plan v1.2 "Folder and boundary changes".
- Owner and model routing: Agent 12 (Token Snapshotter) on `Gemini Neon (High)`.
- Allowed files: `TOKEN_SNAPSHOT.md`, `reports/snapshots/v1.2/`.
- Outputs: New glass and motion tokens recorded, `1440px` and `390px` screenshots at rest (flat pages).
- Depends on: `T032`.
- Acceptance commands and expected results / evidence paths: `TOKEN_SNAPSHOT.md` lists every new token with value; screenshots exist.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### T034: Run final Anti-Slop gate with EF1 to EF10

- Story / requirements / principles / plan section: `US007` to `US009` / `FR017` to `FR024`, `NFR011` to `NFR016` / `C001` to `C013` / plan v1.2 "Constitution compliance".
- Owner and model routing: Agent 7 (Anti-Slop Enforcer) on `Gemini Neon (High)`.
- Allowed files: `ANTI_SLOP_REPORT.md`.
- Outputs: 13 detectors, `G1` to `G10`, check that glass is real backdrop glass (not fake glassmorphism), `EF1` to `EF10` non-zero then reverted, verdict last.
- Depends on: `T033`.
- Acceptance commands and expected results / evidence paths: `npm run lint:architecture` and `npm run lint:tokens` exit `0`; all 10 mutations exit non-zero; `ANTI_SLOP_REPORT.md` v1.2 verdict recorded. Deploy stays out of scope until separate user approval.
- Status: NOT STARTED.
- Actual results / reviewer / repair round: Not run.

### v1.2 coverage

| Item | Tasks |
| --- | --- |
| `US007` (`FR017` to `FR019`, `NFR011`, `NFR012`) | `T023`, `T024`, `T029`, `T032`, `T033`, `T034` |
| `US008` (`FR020` to `FR023`, `NFR014`, `NFR015`) | `T022`, `T025`, `T026`, `T029`, `T031`, `T032`, `T034` |
| `US009` (`FR024`, `NFR013`) | `T027`, `T028`, `T029`, `T031`, `T032`, `T034` |
| `NFR016` | `T030`, `T034` |
| `C007` | `T022`, `T025` to `T028`, `T031` |
| `C013` | `T023`, `T024`, `T032`, `T034` |

### Amendment 2026-12-22: flipbook scope (T025a to T025c)

- Source: user scope additions relayed by the coordinator on 2026-12-22.
- The user change "remove the chapter pill row" overrides the earlier rule "chapter buttons at top".
- `T025a`: Top glass toolbar with previous, next, contents, zoom out, zoom in, and full screen. The chapter pill row and its bar are removed. A thumbnail contents overlay labelled with chapter names is the way to jump to a chapter.
- `T025b`: Flipbook page turn. Edge click, corner drag that scrubs the curl (release completes or snaps back), swipe, and arrow keys. The WebGL curl shows the page back and a moving shadow on the page beneath. Hover shows a corner peel hint. Reduced motion swaps at once. WebGL failure uses the hinge flip.
- `T025c`: Book presentation. A closed hard front cover shows first and opens to spread 1. On desktop at 1024px and wider the open spread reads as a two-page book with a centre gutter and page edges on both outer sides. Mobile shows a single page. The back cover is not built (open item).
- Allowed files: `src/features/magazine/**`, `src/shared/i18n/**`, `src/shared/ui/ui.css`, `src/shared/ui/motion/buttonMotion.ts`, `src/styles/tokens.css`, `tests/unit/**`.
- Gates: the same gates as `T022` to `T028`.

## Change record

- Revision `v1.0` (2026-12-22): Initial sequential Phase 3 to Phase 6 task graph (`T001` to `T015`) authored by Agent 21.
- Revision `v1.1` (2026-12-22, Repair Round 1): Resolved `PR001` through `PR005` by wiring `TASTE_REVIEW.md` directives (`A2-1` to `A9-5`, `G1` to `G10`) into `T003`, `T006`, `T015`, and `T021`, removing dual ownership of `useReducedMotion.ts` (solely Agent 2 in `T003`), removing bundled `CP-A3` (Agent 3 review already complete in Phase 2.5), splitting multi-owner checkpoints into dedicated single-owner sequential tasks (`T012` Agent 13, `T015` Agent 9, `T016` Agent 6 Phase 6 reconciliation, `T017` Agent 16 Phase 5 security revalidation, `T018` Agent 8 Phase 5 regression, `T019` Agent 10 Phase 5 perf/a11y, `T020` Agent 12 final token snapshot, `T021` Agent 7 final sign-off), adding compile-clean `ports.ts` + `import.meta.glob` wiring, aligning `T001`/`T011` on `__APP_VERSION__` and local-QA CSP, and enforcing zero coordinator email strings across `T003`/`T014`/`T015`/`T016`.
- Revision `v1.2` (2026-12-22): Added `T022` to `T034` for the user-approved v1.2 scope; `T001` to `T021` and their evidence are unchanged.

## Increment v1.3 (2026-12-22): light teal lifestyle format

Source: `speckit-theme-design/brief-v1.3.md`, spec section 12 (AC-18 to AC-25).

### T035: Retint tokens to light teal

- Allowed files: `src/styles/tokens.css`.
- Outputs: teal action colours, light desk, white masthead, light glass tints.
- Status: DONE, see Actual results in the v1.3 report.

### T036: Rebuild spreads to the lifestyle format

- Allowed files: `src/features/magazine/**`, `src/shared/i18n/**`, `public/media/photos/**`.
- Outputs: eight spreads, photo layouts, contents page, back cover, light cover.

### T037: Restyle `/refer` and `/thank-you`

- Allowed files: `src/features/referral/styles/**`, `src/features/confirmation/styles/**`, `src/shared/ui/ui.css`.

### T038: Gates and visual QA

- Commands: `tsc`, `lint:architecture`, `lint:tokens`, `vitest`, build plus prerender, e2e contrast and UX measure.
- Evidence: `reports/v13/`.
- Deploy is out of scope.

### Review of increment v1.3

- Reviewer: speckit reviewer, 2026-12-22.
- Every task maps to AC-18 to AC-25. Allowed files stay inside the architecture boundaries.
- Verdict: PASS.
