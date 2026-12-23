# Motion accessibility gate: SHARE Eye Donation v2 (feat/v2-papercut)

Date: 2026-12-23.
Agent: motion-a11y-agent, Wave 3.
Overall verdict: **PASS** (one advisory for the dove owner, see F1).

## Method

- Build: `npm run -s build` passed.
- Server: `npx vite preview --port 4331 --strictPort`, stopped after the run.
- Browser: playwright-core with Chromium 1243 (`chrome-win64/chrome.exe`).
- Viewports: 1440x900 and 390x844.
- Modes: `prefers-reduced-motion: no-preference` and `reduce`.
- Raw results: `v2-design/qa/a11y/a11y-results-pass1.json` and `a11y-results-pass2.json`.
- Screenshots: `v2-design/qa/a11y/` (56 files).
- axe-core: not installed in `node_modules`. No axe scan ran. Checks below are scripted DOM, keyboard and pixel probes.
- The `_a11y.mjs` script was deleted after the run.

## Checks

| ID | Check | Result | Evidence |
|---|---|---|---|
| C1 | Reduced variant for every animation ID | PASS | 26 of 26 IDs in `animation-plan.json` have a reduced value. `REDUCED_MAP` in `gsap-timeline-reduced.js` covers all 26, 0 missing (node check). |
| C2 | Reduced mode state | PASS | Reduced, both viewports: `html` has no `lenis` class, 0 inline transforms on `.pc-piece/.pc-tier/[data-dove]`, 0 pin spacers. |
| C3 | Preference switch during motion | PASS | Normal mode, scrolled to 1.3 viewports, then `emulateMedia(reduce)`: `data-motion-reduced=true`, Lenis removed, 0 inline transforms, 0 pin spacers, focus kept. Both viewports. Screenshots `*-normal-after-switch.png`. |
| C4 | Temporal contrast at assembled state | PASS | Sweep of 13 scroll positions per scene, text in view. At the full-opacity state the minimum ratios are S1 5.25, S2 5.24, S3 13.68, S4 13.68, S5 13.68, S6 5.88, S7 4.87. 0 fails at 1440 and 390. |
| C5 | Contrast during assemble (0.3, 0.6, 1) | PASS with note | Text fades in from alpha 0 (pass 1). Mid-fade steps: 1440 S2 3/13, S3 4/13, S4 4/13, S5 3/13. Every scene reaches a state where all text is at alpha 1 and passes AA. Pass-1 RoundNav "1.13 to 1.25" values are a probe artifact: the buttons are icon-only, the text is an `aria-label`. The icon art is dark green on cream (screenshot `390-normal-scene-s4-assembled.png`). The 1.13 value is the disabled Previous/Next button at opacity 0.5, which WCAG exempts. |
| C6 | Flash rate below 3 per second | PASS | 61 full-frame luminance samples across a full scroll per mode and viewport. 0 opposing luminance pairs above 0.1. Max frame delta: 1440 normal 0.071, 390 normal 0.121 (one direction, scroll content change), reduced 0.021 and 0.086. Sample interval 57 to 145 ms. |
| C7 | Keyboard order | PASS | Order: skip link, header, S1, S4 myth cards, S6 CTAs, S7 links, RoundNav. Scenes without controls have no tab stops. Order is the same in both modes. |
| C8 | Visible focus | PASS | Skip link at `top: 12px`, fully in view after its 400 ms transition. Pass-1 "invisible" result was measured mid-transition. Headings and links use the green focus ring. |
| C9 | Modal ContentsPanel | PASS | Open: focus moves to the first link. 12 Tab and 1 Shift+Tab stay in the dialog. Escape closes. Focus returns to the Contents button (`aria-expanded`). Select an entry: focus moves to `scene-s4-title` (H2). Both modes and viewports. |
| C10 | Route h1 focus | PASS | Click the visible Refer CTA: path `/refer`, focus on H1 "Submit an Eye Donation Referral". Both modes and viewports. |
| C11 | Live regions | PASS | Home has no asynchronous status, so it has 0 live regions by design. Route loading uses `role="status" aria-live="polite"` and errors use `role="alert"` (`src/app/router.tsx:141`, `:164`). No per-frame announcements. |
| C12 | Decorative aria-hidden | PASS | Dove `aria-hidden="true"`. All art and overlay tiers (tape, sampaguita, petals) are `aria-hidden` or inside the hidden `.pc-stage` (S6). 0 hidden nodes contain a focusable element. |
| C13 | 44 px targets | PASS after fix | Pass 1: the S7 Privacy link was 61x23 px (reduced) and 65x31 px (normal). The link is alone in its paragraph, so the inline exception does not apply. Fix: `.pc-link` now has `min-height: var(--touch-target-min)`. Pass 2: 67x52 px and 68x53 px. |
| C14 | EN and Tagalog lang | PASS | EN: `html lang="en"`, every scene `lang="en"`. Tagalog (`share_eye_lang=fil`): `html lang="fil"`, every scene `lang="fil"`, h1 "Ibigay ang regalo ng paningin". Screenshots `*-fil-top.png`. |
| C15 | Runtime errors | PASS | 0 page errors in all 4 runs. |

## Findings

- F1 (advisory, owner: dove follower in `motion/scrollSystem.ts`): in normal mode at 390 px the moving dove crosses body text in S4 ("contact lenses", screenshot `390-normal-scene-s4-assembled.png`). The dove moves, so the overlap is short. Recommendation: keep the dove path in the margin on phone width, or lower its z-index below text plates. Not fixed here because the path belongs to the motion owner.
- F2 (fixed): Privacy link target height, see C13.
- F3 (limitation): the contrast probe uses the nearest opaque background colour. It does not sample image pixels under text plates. The screenshots show plates on the newsprint image.

## Normal to reduced mapping

The full mapping for the 26 IDs is in `v2-design/gsap-timeline-reduced.js` (`REDUCED_MAP`).
The runtime path is `applyReducedState` in `src/features/magazine/motion/reducedMotion.ts`, called from the `reduce` branch of `gsap.matchMedia` in `scrollSystem.ts`.
The hook `useReducedMotion` listens to the media query `change` event, so a switch needs no reload.

## Repo checks after the fix

- `npx tsc --noEmit`: pass.
- `npx vitest run`: 9 files, 67 tests passed.
- `npm run -s lint:architecture`: PASSED, 92 files.
- `npm run -s lint:tokens`: PASSED, 89 files.

## Changed files

- `src/features/magazine/styles/papercut.css`: `.pc-link` 44 px minimum height.
- `v2-design/gsap-timeline-reduced.js`: new.
- `v2-design/motion-a11y.md`, `v2-design/UX_LAWS_AUDIT.md`: new.
