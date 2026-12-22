# Public Open-Source Repository Discovery

Date: 2026-12-22.
Owner: Agent 15 (Competitor and Repository Researcher).
Scope: Top public open-source GitHub repositories across Phase 1 and Phase 2 reconciliation (`F1` through `F4`), inspected read-only via `agent-reach github` and `gh api`.
Note: No candidate code, installers, or demos were executed.

## F1. Three.js 3D Background, Depth Shaders, and 3D Parallax

### R11. `mrdoob/three.js`

- URL and ref: `https://github.com/mrdoob/three.js` (`dev@4ce9a10145`, commit date `2026-12-21T16:57:33Z`).
- Stack and platform: JavaScript and TypeScript WebGL and WebGPU 3D graphics library (`three@0.188.0`).
- License: MIT (verified via GitHub SPDX `MIT` and `package.json`).
- Maintenance evidence: `121,968` stars, `37,411` forks, `400` open issues, not archived, last pushed `2026-12-21T16:57:33Z`.
- Reusable idea: Direct imperative Three.js scene mounted inside a dedicated React hook/canvas component for custom GLSL depth shaders, gentle floating light particles, camera parallax, capped mobile DPR, and explicit WebGL resource disposal.
- Dependencies and integration cost:
  - Runtime dependencies (`package.json`): None (`0`).
  - Tree-shaking evidence: `package.json` declares `sideEffects: ["./src/nodes/**/*"]` and clean ESM `exports`, allowing bundlers to shake unused core modules.
  - Integration cost: Low to Medium, with full lifecycle control over pause, `prefers-reduced-motion` single-frame rendering, and CSS fallback when WebGL fails.
- Adopt, adapt, or avoid rationale: **Adopt (primary F1 candidate pending Agent 11 review)** for dramatic Three.js animated backgrounds without React reconciler overhead.

### R1. `pmndrs/react-three-fiber`

- URL and ref: `https://github.com/pmndrs/react-three-fiber` (`master@d23a8b4b64`, commit date `2026-12-03T18:38:47Z`).
- Stack and platform: TypeScript React renderer for Three.js (`@react-three/fiber@9.8.1`).
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `34,556` stars, `2,218` forks, `27` open issues, not archived, last pushed `2026-12-08T15:33:10Z`.
- Reusable idea: Declarative React `<Canvas>` scene graph and `useFrame` hook when complex interactive 3D component hierarchies are needed.
- Dependencies and integration cost:
  - Runtime dependencies (`package.json`): `10` packages (`@babel/runtime`, `@types/webxr`, `base64-js`, `buffer`, `its-fine`, `react-use-measure`, `scheduler`, `suspend-react`, `use-sync-external-store`, `zustand`).
  - Peer dependencies: `react >=19 <19.4`, `react-dom >=19 <19.4`, `three >=0.156`.
  - Integration cost: Medium to High due to React major-version coupling and larger bundle overhead than bare `three`.
- Adopt, adapt, or avoid rationale: **Adapt only if declarative React 3D subtrees are needed (pending Agent 11 review)**.

### R12. `greensock/GSAP`

- URL and ref: `https://github.com/greensock/GSAP` (`master@5e6c35ff8e`, commit date `2026-11-04T00:56:17Z`).
- Stack and platform: Framework-agnostic JavaScript animation platform (`gsap@3.15.1`) including `ScrollTrigger` and `gsap.matchMedia()`.
- License: **Proprietary Standard "no charge" license** (`https://gsap.com/standard-license`, GitHub SPDX `null`, NOT MIT or Apache-2.0).
- Maintenance evidence: `32,732` stars, `2,645` forks, `12` open issues, not archived, last pushed `2026-11-04T00:56:41Z`.
- Reusable idea: Pinned horizontal `ScrollTrigger` timelines and `gsap.matchMedia()` reduced-motion media-query scoping with `0` runtime dependencies and `sideEffects: false`.
- Dependencies and integration cost:
  - Runtime dependencies (`package.json`): None (`0`).
  - Licensing risk: Although 100 percent free under GreenSock's standard license, it is not an OSI permissive license and forbids certain competing animation-tool uses.
- Adopt, adapt, or avoid rationale: **Caution / Adapt only if non-OSI standard license is accepted (pending Agent 11 review)**, otherwise prefer MIT `three` plus native CSS 3D transforms or MIT horizontal scroll libraries.

### R2. `nolimits4web/atropos`

- URL and ref: `https://github.com/nolimits4web/atropos` (`master@eb4b4c5682`, commit date `2026-10-06T17:16:44Z`).
- Stack and platform: JavaScript with React and vanilla support (`atropos-src@2.0.2`).
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `3,618` stars, `110` forks, `7` open issues, not archived, last pushed `2026-10-06T17:16:46Z`.
- Reusable idea: Touch-friendly CSS 3D perspective parallax cards (`data-atropos-offset`) with `0` runtime and `0` peer dependencies.
- Adopt, adapt, or avoid rationale: **Adopt or Adapt (pending Agent 11 review)** for tactile 3D magazine focal cards.

## F2. Bilingual English and Filipino Localization and Accessible Forms

### R3. `i18next/react-i18next`

- URL and ref: `https://github.com/i18next/react-i18next` (`master@e4109d643d`, commit date `2026-12-21T08:48:59Z`).
- Stack and platform: React i18n bindings (`react-i18next@18.0.4`).
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `10,074` stars, `1,052` forks, `1` open issue, not archived, last pushed `2026-12-21T08:50:52Z`.
- Reusable idea: `useTranslation` and `<Trans>` for static offline `en` and `fil` namespaces.
- Adopt, adapt, or avoid rationale: **Adopt or Adapt (pending Agent 11 review)** vs a zero-dependency typed TypeScript dictionary context.

## F3. Google Sheets and Email Notifications via Google Apps Script `doPost`

### R13. `jamiewilson/form-to-google-sheets`

- URL and ref: `https://github.com/jamiewilson/form-to-google-sheets` (`master@02d8234b82`, commit date `2026-01-17T20:27:04Z`).
- Stack and platform: HTML Fetch/FormData frontend plus Google Apps Script (`form-script.js`, `form-script-commented.js`).
- License: Apache-2.0 (verified via GitHub SPDX `Apache-2.0`).
- Maintenance evidence: `4,740` stars, `824` forks, `47` open issues, not archived, updated for 2026 on `2026-01-17`.
- Reusable idea: `LockService.getScriptLock()`, `PropertiesService`, `Utilities.getUuid()`, CSV/formula injection sanitization (`=`, `+`, `-`, `@` prefixed with `'`) with `setNumberFormat('@')`, honeypot bot guard, and `MailApp.sendEmail`.
- Dependencies and integration cost: `0` npm dependencies, low integration cost, requires adding `Content-Type: text/plain;charset=utf-8` JSON fetch, `redirect: 'follow'`, and `requestId` deduplication for offline retry safety.
- Adopt, adapt, or avoid rationale: **Adapt (strongest permissive pattern reference pending Agent 11 review)**.

### R14. `levinunnink/html-form-to-google-sheet`

- URL and ref: `https://github.com/levinunnink/html-form-to-google-sheet` (`master@6e0dd47e69`, commit date `2026-01-14T17:22:39Z`).
- Stack and platform: HTML form plus Google Apps Script (`README.md` guide updated for 2026 Script Editor).
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `948` stars, `160` forks, `22` open issues, not archived, last pushed `2026-01-14T17:22:40Z`.
- Reusable idea: Clear 2026 Apps Script Web App deployment walkthrough (`Execute as: Me`, `Who has access: Anyone`, `/exec` vs `/dev` URLs) and `LockService` row append pattern.
- Dependencies and integration cost: `0` npm dependencies, lacks email notification, formula sanitization, and idempotency checks.
- Adopt, adapt, or avoid rationale: **Adapt deployment guide structure (pending Agent 11 review)** for `apps-script/README.md`.

### R15. `dwyl/learn-to-send-email-via-google-script-html-no-server`

- URL and ref: `https://github.com/dwyl/learn-to-send-email-via-google-script-html-no-server` (`master@6b1122f780`, commit date `2022-06-23T00:25:27Z`, pushed `2024-08-04T15:19:00Z`).
- Stack and platform: Vanilla XHR (`application/x-www-form-urlencoded`) plus Google Apps Script (`google-apps-script.js`).
- License: **GPL-2.0** (verified via GitHub SPDX `GPL-2.0`, copyleft).
- Maintenance evidence: `3,206` stars, `892` forks, `25` open issues, not archived, stale commits since `2022-06-23`.
- Reusable idea: Documents `HtmlService.createHtmlOutput().appendUntrusted()` email escaping, `MailApp.sendEmail`, and preflight-free form encoding.
- Risks: Copyleft GPL-2.0 license blocks direct code copying into permissive projects, and client `data-email` targeting is unsafe unless recipient addresses stay hardcoded server-side.
- Adopt, adapt, or avoid rationale: **Avoid copying (GPL-2.0 copyleft and stale commits)**, use only as a technical pattern note.

## F4. Horizontal-Scrolling 3D Parallax Magazine Layout

### R16. `davidjerleke/embla-carousel` (with `xiel/embla-carousel-wheel-gestures`)

- URL and ref: `https://github.com/davidjerleke/embla-carousel` (`master@edf55d173d`, commit date `2026-12-14T19:03:41Z`), companion `https://github.com/xiel/embla-carousel-wheel-gestures` (`master@637a56a727`, commit date `2026-09-07T10:56:54Z`).
- Stack and platform: TypeScript headless horizontal carousel (`embla-carousel@9.0.0-rc04`, `embla-carousel-react@9.0.0-rc04`, plus stable v8 releases).
- License: MIT (verified via GitHub SPDX `MIT` on both repositories).
- Maintenance evidence: `8,564` stars, `285` forks, `36` open issues, pushed `2026-12-14` (`embla-carousel-wheel-gestures`: `67` stars, pushed `2026-09-07`).
- Reusable idea: Headless horizontal track with `0` runtime core deps, `sideEffects: false`, continuous `scrollProgress()` callback for 3D parallax spread transforms, touch swipe physics, and programmatic chapter jumps (`scrollTo`).
- Adopt, adapt, or avoid rationale: **Adopt or Adapt (pending Agent 11 review)** if custom native CSS `scroll-snap` lacks needed drag/momentum control.

### R17. `nolimits4web/swiper`

- URL and ref: `https://github.com/nolimits4web/swiper` (`master@5626b796eb`, commit date `2026-12-02T16:48:43Z`).
- Stack and platform: JavaScript/TypeScript modular touch slider (`swiper@14.5.0`).
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `41,929` stars, `9,567` forks, `255` open issues, not archived, pushed `2026-12-02`.
- Reusable idea: First-party modular `parallax`, `mousewheel`, `keyboard`, `a11y`, `navigation`, `pagination`, and 3D `effect-creative` modules with `0` runtime dependencies.
- Risks: Heavier CSS/DOM footprint and opinionated wrapper markup than Embla or native CSS scroll-snap.
- Adopt, adapt, or avoid rationale: **Adapt (pending Agent 11 review)** only if turnkey `mousewheel` + `a11y` + `parallax` modules outweigh smaller headless or native options.

### R5. `darkroomengineering/lenis`

- URL and ref: `https://github.com/darkroomengineering/lenis` (`main@3e0abc8bea`, commit date `2026-12-21T22:09:16Z`).
- Stack and platform: TypeScript smooth scroll engine with React adapter.
- License: MIT (verified via GitHub SPDX `MIT`).
- Maintenance evidence: `17,953` stars, `864` forks, `20` open issues, pushed `2026-12-21`.
- Reusable idea: Supports `orientation: 'horizontal'`, `gestureOrientation: 'both'` (maps vertical wheel to horizontal scroll), WebGL/Three.js sync, and built-in `respectReducedMotion: true`.
- Risks: README documents Safari 60fps/30fps caps and no native CSS `scroll-snap` support.
- Adopt, adapt, or avoid rationale: **Adapt with caution (pending Agent 11 review)** because discrete magazine spreads need explicit snap behavior.

## Additional Candidates Routed to Rule 1 Feature Discovery

Additional repositories (`jscottsmith/react-scroll-parallax`, `mkosir/react-parallax-tilt`, `tengbao/vanta`, `eotechlabs/eo-locale`, `react-hook-form/react-hook-form`, `lukeed/rosetta`, `codrops/HorizontalSmoothScrollLayout`, `codrops/3DCarousel`, `VIJAYWHAT/contact-form-templates`) are recorded with full provenance in `research/FEATURE_APPROACHES.md` and `research/SOURCE_LEDGER.md`.
Stars and commit recency are maintenance signals only and do not prove security, accessibility, or fit.
Agent 11 performs independent comparison and fit review in `research/FEATURE_REVIEWS.md`.
