# Repo scan (2026-12-23)

## Stack

- Vite 6, React 19, TypeScript 5.8, Vitest 3, jsdom, Testing Library, playwright-core.
- Dependencies: `three` 0.188.0, `animejs` ^4.2.2, `react-hook-form` 7.94.0, `@sentry/react` ^9.10.0.
- GSAP and Lenis are not installed.
- Scripts: `typecheck`, `test`, `lint:architecture`, `lint:tokens`, `build`.

## Structure

- `src/app`: App, providers, shell, router.
- `src/features/magazine`: v1 horizontal flipbook (spreads config, page turn, edge turn, hinge flip, page curl GLSL, cornea lens WebGL, desk sweep, chapter rail).
- `src/features/referral`: form page, field, draft hook (24 h TTL), submit hook.
- `src/features/confirmation`: thank-you page, coordinator call button, next steps, noindex guard.
- `src/features/legal`: privacy page.
- `src/shared`: config, domain (referral types, validation, normalize), i18n (EN, FIL), offline queue (IndexedDB), telemetry (PII scrubber), transport (Apps Script client, retry), ui (TopBar, SkipLink, Seal, Icon, GlimmerButton, DeskParticles, OfflineBanner).
- `src/styles/tokens.css`: single token source, teal, sage, paper, gold, ink.
- `architecture-rules.json`: feature modules with public `index.ts` entry points, path aliases, dependency direction.
- Tests: 7 unit, 1 integration, 6 e2e scripts.

## Reuse

- `src/features/referral/**`, `confirmation/**`, `legal/**` unchanged.
- `src/shared/domain`, `transport`, `offline`, `telemetry`, `i18n`, `config`.
- `src/styles/tokens.css` teal, white, gold, ink tokens.
- `useReducedMotion` hook, `Photo` component pattern, `RunningFoot` idea for the colophon.
- `buttonMotion` (animejs) for button feedback.
- Lazy WebGL loading pattern from `webgl/LensSlot.tsx`.
- Architecture and token lint scripts.

## Retire

- Page turn system: `transition/*`, `PageCurl`, `pageCurl.glsl`, `MagazineTrack`, `MagazineSpread`, `BookCover`, `ChapterRail`, `usePageFit`, `useMagazineScroll`, `usePhoneFlow`.
- `DeskSweep`, `DeskParticles`, `GlimmerButton` glimmer, desk glow tokens.
- Tests for retired code: `edgeTurn.test.ts`, `turnCapability.test.ts`, `magazine-motion.e2e.mjs`.
- `CorneaLens` is replaced by the paper eye, but its lazy-load shell is reused.

## Add (needs approval Q5, Q6)

- `gsap`, `lenis`.
- New feature `src/features/papercut` (or keep the `magazine` name), with `webgl/**` as the only `three` import site.
