# Design Direction: SHARE Eye Donation

Version: 1.0 (Phase 2.5 and Phase 3 Pre-Code Direction).
Date: 2026-12-22.
Owner: Agent 1 (Impeccable Director).
Sources: `BUILD_BRIEF.md`, `REFERENCES.md`, `ORCHESTRATOR.md`, and `ux-laws.md`.

## Design Read

`SHARE Eye Donation` is a warm, dignified bilingual eye-donation referral web application for SPMC SHARE in Davao City that pairs a dramatic horizontal-scrolling 3D parallax editorial magazine on `/` with calm, focused vertical referral (`/refer`) and coordinator-call (`/thank-you`) flows in clinical forest green, crisp editorial white, and antique gold.

## Distinctive Identity Decision

The single distinctive identity decision is **The Luminous Sanctuary Monograph**.

On `/`, the landing experience behaves like an architectural print monograph unfolded across six full-viewport horizontal editorial spreads.
Each spread sits over a slow, luminous Three.js botanical and optical light-field canvas in soft sage, warm white, and subtle golden caustics.
Each spread uses thin antique gold foil rules, large tabular folio numerals (`01 / 06`), generous serif headlines, and three calibrated depth layers that glide smoothly across the horizontal axis.
Primary call-to-action buttons hold solid clinical forest green (`#145C2B`) with white labels and a slow, translucent antique gold glimmer sweep.
When the family moves to `/refer` or `/thank-you`, the horizontal magazine closes cleanly into a still, vertical, paper-toned monograph sheet with zero Three.js load and zero visual noise.

### Justification Against Reference Teardowns

This single decision satisfies every Steal, Beat, and Avoid rule in `REFERENCES.md`:

1. It steals `S8` Palazzo Monti's contained horizontal editorial spreads layered over live WebGL while keeping `<html>` and `<body>` strictly at `0px` horizontal overflow.
2. It steals `S9` Cleveland Clinic's grounded clinical forest green and white trust palette and `S2` Eversight's grief-first warmth.
3. It beats `S8`'s accessibility omissions by adding a visible skip link, single `<h1>`, keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation, `44px` Prev/Next controls, chapter-jump pills, and `prefers-reduced-motion: reduce` freezes.
4. It beats `S2`, `S3`, and `S9`'s corporate blue clutter by enforcing a strict three-family palette (clinical forest green, warm editorial white, and antique gold).
5. It avoids `S4` Vibrant Wellness's scroll traps and heavy background video loops by isolating Three.js to `/` only and honoring low-power mobile budgets.

## Color System and WCAG 2.2 AA Verification

All numeric hex values below are starting values for Agent 2 to codify in `src/styles/tokens.css`.
No component may introduce a color outside these semantic roles.

### Color Roles

| Token Role | Starting Value | Usage Rule |
| --- | --- | --- |
| `--color-action-primary` | `#145C2B` | Primary CTA button fill, active chapter pill fill, primary link ink, checkmark badge fill |
| `--color-action-primary-hover` | `#0E441F` | Hover and pressed state for primary CTA buttons |
| `--color-brand-green` | `#1B7638` | Brand emblem, masthead accent mark, active progress bar fill, icon strokes |
| `--color-surface-sage` | `#EBF4EE` | Soft sage callout tint, reassurance banner fill, subtle editorial spread backdrop |
| `--color-surface-white` | `#FFFFFF` | Primary editorial card surface, form sheet surface, primary CTA label ink |
| `--color-surface-paper` | `#FAFBF9` | Warm editorial white page canvas on `/`, `/refer`, and `/thank-you` |
| `--color-ink-primary` | `#132018` | Primary headlines, body prose, form input text, masthead wordmark |
| `--color-ink-secondary` | `#3D5245` | Subtitles, helper copy, field hints, secondary metadata |
| `--color-accent-gold-decorative` | `#B68938` | Decorative editorial foil rules (`1px` to `2px`), decorative magazine folio accents, button glimmer base |
| `--color-accent-gold-text` | `#8C651F` | Accessible antique gold text labels, chapter eyebrows, focus ring outlines, active borders |
| `--color-accent-gold-tint` | `#FBF6EA` | Subtle warm callout surface for offline queue or timely referral notices |
| `--color-accent-gold-glimmer` | `#F3E6C8` | Translucent peak sheen inside primary button glimmer sweep (at `22%` opacity max) |
| `--color-border-control` | `#5C6E63` | Interactive form input borders, checkbox borders, outline button borders |
| `--color-border-hairline` | `#C8D9CE` | Non-interactive editorial card dividers and quiet layout frames |
| `--color-status-error-ink` | `#A61C2B` | Inline form validation errors and network failure alerts |
| `--color-status-error-bg` | `#FDF2F3` | Error summary banner surface |

### Verified WCAG 2.2 AA Contrast Matrix

Every foreground and background pair below is mathematically verified against WCAG 2.2 luminance contrast thresholds (`>= 4.5:1` for normal body text, `>= 3.0:1` for large text and UI components).

| Foreground | Background | Verified Ratio | WCAG 2.2 Status | Allowed Role |
| --- | --- | --- | --- | --- |
| `#132018` | `#FFFFFF` | `16.83:1` | Pass AAA | Primary headline and body text on white cards |
| `#132018` | `#FAFBF9` | `16.22:1` | Pass AAA | Primary headline and body text on paper canvas |
| `#132018` | `#EBF4EE` | `15.00:1` | Pass AAA | Body text on soft sage banners |
| `#132018` | `#FBF6EA` | `15.61:1` | Pass AAA | Notice text on warm gold tint surfaces |
| `#3D5245` | `#FFFFFF` | `8.43:1` | Pass AAA | Secondary copy and field hints on white |
| `#3D5245` | `#FAFBF9` | `8.12:1` | Pass AAA | Secondary copy on paper canvas |
| `#3D5245` | `#EBF4EE` | `7.51:1` | Pass AAA | Captions on soft sage tint |
| `#FFFFFF` | `#145C2B` | `8.09:1` | Pass AAA | Primary CTA button label (rest state) |
| `#FFFFFF` | `#0E441F` | `11.26:1` | Pass AAA | Primary CTA button label (hover and active) |
| `#FFFFFF` | `#41692F` (`#145C2B` + `#B68938` at `28%`) | `6.39:1` | Pass AA | Primary CTA label during gold glimmer base sweep |
| `#FFFFFF` | `#457A4E` (`#145C2B` + `#F3E6C8` at `22%`) | `5.06:1` | Pass AA | Primary CTA label at peak champagne glimmer sweep |
| `#145C2B` | `#FFFFFF` | `8.09:1` | Pass AAA | Inline text links and outline button text on white |
| `#145C2B` | `#FAFBF9` | `7.79:1` | Pass AAA | Inline text links on paper canvas |
| `#145C2B` | `#EBF4EE` | `7.21:1` | Pass AAA | Badge text on soft sage tint |
| `#1B7638` | `#FFFFFF` | `5.68:1` | Pass AA | Brand accent links and active indicators on white |
| `#1B7638` | `#FAFBF9` | `5.48:1` | Pass AA | Brand icons and headings on paper canvas |
| `#1B7638` | `#EBF4EE` | `5.06:1` | Pass AA | Brand labels on soft sage tint |
| `#8C651F` | `#FFFFFF` | `5.25:1` | Pass AA | Accessible antique gold eyebrows, folio text, focus rings |
| `#8C651F` | `#FAFBF9` | `5.06:1` | Pass AA | Accessible antique gold eyebrows and borders on paper |
| `#8C651F` | `#EBF4EE` | `4.68:1` | Pass AA | Accessible antique gold markers on sage tint |
| `#B68938` | `#FFFFFF` | `3.17:1` | Pass AA UI only | Decorative foil rules and non-text graphical accents only |
| `#5C6E63` | `#FFFFFF` | `5.43:1` | Pass AA UI | Form input borders and checkbox borders on white |
| `#5C6E63` | `#FAFBF9` | `5.23:1` | Pass AA UI | Outline button borders on paper canvas |
| `#A61C2B` | `#FFFFFF` | `7.44:1` | Pass AAA | Field-level error text on white |
| `#A61C2B` | `#FDF2F3` | `6.79:1` | Pass AA | Error summary text on rose error surface |

### Strict Color Guardrail

Never use `#B68938` for normal body text or small interactive labels on `#FFFFFF`, `#FAFBF9`, or `#EBF4EE`.
Always use `#8C651F` when antique gold carries readable text, icons, or focus indicators.
Never render a translucent button glimmer layer above `22%` opacity for `#F3E6C8` or `28%` opacity for `#B68938` so button text contrast stays above `4.5:1` at every frame.

## Typography System

### Font Pairing and Loading

1. Display serif (`--font-display`): `Cormorant Garamond` (preferred) or `Fraunces`, with fallback `Georgia, "Times New Roman", serif`.
2. Humanist UI and body sans-serif (`--font-sans`): `Plus Jakarta Sans` (preferred) or `DM Sans`, with fallback `system-ui, -apple-system, "Segoe UI", sans-serif`.
3. Loading rule: load both families from free Google Fonts CDN with `&display=swap` (`font-display: swap`) and `preconnect` hints so text renders immediately with zero invisible text flash.
4. Tabular numerals rule: apply `font-variant-numeric: tabular-nums` to hotline digits (`09496836024`), spread folio numbers (`01 / 06`), and time figures (`12 hours`).

### Testable Type Scale

All sizes below are starting values for Agent 2 to verify in CSS tokens:

| Role | Font Family | Size | Line Height | Weight | Testable Constraint |
| --- | --- | --- | --- | --- | --- |
| Masthead H1 (Spread 1) | `--font-display` | `clamp(2.5rem, 5vw, 4.5rem)` (`40px` to `72px`) | `1.08` | `600` | At least `2.2x` body size on mobile and `3.6x` on desktop |
| Spread and Page H2 | `--font-display` | `clamp(1.75rem, 3.2vw, 2.75rem)` (`28px` to `44px`) | `1.15` | `600` | At least `1.55x` body size across all viewports |
| Section and Group H3 | `--font-display` | `clamp(1.25rem, 1.8vw, 1.5rem)` (`20px` to `24px`) | `1.28` | `600` | Strictly smaller than H2 and larger than body |
| Editorial Body (`/`) | `--font-sans` | `clamp(1.125rem, 1.2vw, 1.25rem)` (`18px` to `20px`) | `1.55` | `400` | Max line measure `62ch` |
| Form and Confirmation Body | `--font-sans` | `1.125rem` (`18px`) | `1.55` | `400` | Max line measure `60ch` |
| Form Controls and Inputs | `--font-sans` | `1rem` (`16px`) | `1.45` | `400` | Minimum `16px` prevents iOS Safari zoom on focus |
| UI Buttons and Labels | `--font-sans` | `1rem` (`16px`) | `1.25` | `600` | Clear single-line or balanced two-line wrap |
| Folio Eyebrows and Captions | `--font-sans` | `0.875rem` (`14px`) | `1.4` | `600` | Never smaller than `14px` anywhere in the UI |

## Spacing Rhythm and Layout Architecture

### Spacing Scale

Use an `8px` base rhythm with `4px` micro adjustments: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, and `96px`.
Keep minimum touch target dimensions at `44px x 44px` on every interactive control, with at least `8px` spacing between adjacent interactive elements.

### Persistent Top Bar (All Three Routes)

Keep the top bar compact (`64px` height on `390px` mobile, `72px` on `1440px` desktop) with a warm paper surface (`rgba(250, 251, 249, 0.92)`) and a `1px` bottom rule in `#C8D9CE`.
Include a visible skip link (`Skip to main content`) as the first focusable DOM element before the header.
Limit the top bar to at most three interactive controls:

1. Left: Brand masthead link (`SHARE Eye Donation`) linking to `/`.
2. Right group item 1: Live `EN | FIL` language toggle (`aria-pressed` or segmented radio group, `>= 44px` target).
3. Right group item 2: On `/`, one forest-green `Refer Now` CTA button linking to `/refer`.
   On `/refer` and `/thank-you`, replace the header CTA with a quiet `09496836024` click-to-call link so the page keeps one primary CTA.

### Route 1: Landing Magazine (`/`)

Structure `<main>` as a contained horizontal editorial track:

1. Container CSS: `overflow-x: auto`, `scroll-snap-type: x mandatory`, `overscroll-behavior-x: contain`, `width: 100%`, height filling the viewport between the sticky header and bottom chapter rail.
2. Root overflow rule: `document.documentElement.scrollWidth === window.innerWidth` (`0px` overflow) at `1440px` and `390px`.
3. Six editorial spreads (`flex: 0 0 100%`, `scroll-snap-align: start`):
   - Spread `01` (Opening Sanctuary): Grief-first empathy headline (`<h1>`), brief comforting welcome, direct `Refer a Loved One` glimmer CTA, and clear `Next chapter` cue.
   - Spread `02` (Why Corneal Donation Matters): Plain-language explanation that no artificial cornea exists and one donor can restore sight to two people.
   - Spread `03` (Dignity and Open-Casket Care): Reassurance that skilled retrieval preserves facial appearance for an open-casket wake.
   - Spread `04` (Zero Cost and Legal Protection): Clear statement of zero family cost and Philippine RA 7170 and RA 7885 safeguards.
   - Spread `05` (Timely 12-Hour Path): Calm three-step overview explaining timely pre-embalming referral and what the SPMC SHARE coordinator handles next.
   - Spread `06` (Begin Your Referral): Final reassurance that all referrals are received without upfront rejection, full-emphasis `Start Eye Donation Referral` glimmer CTA, and direct `09496836024` hotline link.
4. Bottom magazine chapter rail (persistent across spreads):
   - Displays current tabular folio counter (`01 / 06`), six clickable chapter-jump pills (marked with `aria-current="step"` on desktop and compact numbered pills on mobile), visible `44px` Prev and Next buttons, a `44px` Pause/Play Motion toggle, and a visually hidden `aria-live="polite"` spread announcer.
5. Desktop (`1440px`) interaction: fine-pointer vertical mouse wheel translates smoothly to horizontal spread navigation, alongside keyboard `ArrowLeft`, `ArrowRight`, `Home`, `End`, Prev/Next buttons, chapter pills, and horizontal trackpad scroll.
6. Mobile (`390px`) interaction: native horizontal touch swipe snaps cleanly per spread, while each spread allows internal vertical overflow scrolling if tall Filipino translations exceed short screens.

### Route 2: Referral Form (`/refer`)

1. Use a calm, vertical single-column layout (`max-width: 680px`, centered, `24px` to `48px` padding) on `#FAFBF9` paper canvas with zero horizontal scrolling and zero Three.js bundle.
2. Render a clear `<h1>`, a brief reassurance banner in `#EBF4EE` confirming all referrals are accepted without upfront rejection, and a three-step progress indicator showing completion across three semantic field groups:
   - Group 1 (About Your Loved One, 3 fields): `patientFullName`, `location`, `religion`.
   - Group 2 (Your Contact Details, 4 fields): `relativeName`, `relationToPatient`, `contactNumber`, `email`.
   - Group 3 (Family and Data Privacy Confirmation, 2 fields): `familyConsentConfirmed`, `dataPrivacyConsentConfirmed` (with concise RA 10173 notice).
3. Display a quiet `Draft saved on this device` indicator when local autosave updates, and a warm `#FBF6EA` offline notice if the device loses network connectivity.
4. Place a single full-width primary submit button (`Submit Eye Donation Referral`, `#145C2B` with glimmer sweep, `min-height: 52px`) at the end of Group 3, followed by a plain-text hotline fallback (`09496836024`).

### Route 3: Confirmation Screen (`/thank-you`)

1. Use a calm, vertical single-column layout (`max-width: 640px`, centered) on `#FAFBF9` paper canvas with `<meta name="robots" content="noindex, nofollow">` and zero PII in the URL, query string, hash, or `<title>`.
2. Open with a forest-green confirmation seal (`48px`), thin antique gold foil rule, `<h1>` confirmation headline, and a clear status statement (confirmed sent to SPMC SHARE, or safely saved in the offline sync queue when submitted offline).
3. Render the single primary action immediately below the confirmation statement: a full-width (`min-height: 56px`, `max-width: 480px` on desktop, `100%` width on mobile) glimmer primary button reading `Call Transplant Coordinator` with tabular hotline `09496836024` linked to `tel:09496836024`.
4. List three short next steps (what SPMC SHARE does next, what information to keep handy, and no-pressure reassurance) and a low-emphasis link back to `/`.

## Screen Hierarchy Rules

Each route must obey a strict first, second, last reading order and exactly one primary action.

| Route | Single Primary Action | First (Immediate Focus) | Second (Supporting Action or Proof) | Last (Low-Emphasis Utility) |
| --- | --- | --- | --- | --- |
| `/` | `Refer a Loved One` (links to `/refer`, `#145C2B` glimmer button) | Spread 1 empathy `<h1>` and luminous light-field canvas | Editorial spread facts plus bottom chapter rail (`01 / 06`, Prev/Next, pills) | Header EN/FIL toggle, Pause Motion control, and footer hotline `tel:09496836024` |
| `/refer` | `Submit Eye Donation Referral` (`#145C2B` glimmer submit button) | Calm `<h1>`, zero-rejection reassurance banner, and 3-group progress cue | Chunked 9-field bilingual form with inline validation and autosave status | Coordinator phone fallback `09496836024` and link back to `/` |
| `/thank-you` | `Call Transplant Coordinator` (`tel:09496836024`, full-width `#145C2B` glimmer button) | Warm confirmation `<h1>`, antique gold rule, and submission/queue status | Full-width `tel:09496836024` button with clear tabular digits | Three calm next steps and quiet link back to `/` |

## Motion, 3D Parallax, and Glimmer Direction

These rules govern Agent 5 (`/designme` motion work) and Agent 10 (performance and accessibility checks).

1. Lazy-loaded Three.js canvas (`/` only): load `three@0.188.0` via dynamic `import()` exclusively on `/`.
   Never bundle or initialize Three.js on `/refer` or `/thank-you`.
2. Luminous botanical and optical light-field visual language: render layered translucent sage-white refractive ribbons and slow drifting warm-gold bokeh motes over `#FAFBF9` so the scene evokes calm morning light through botanical glass.
   Keep contrast behind text calm and bright (`>= 12:1` effective text contrast over any canvas frame) by placing a soft translucent paper scrim (`rgba(250, 251, 249, 0.86)`) behind editorial copy blocks.
3. Deterministic 3D parallax layers: drive one `requestAnimationFrame` loop from horizontal scroll progress (`0.0` to `1.0`) updating three depth speeds:
   - Layer 0 (Three.js camera pan): `0.15x` parallax drift.
   - Layer 1 (large tabular folio numerals and `#B68938` foil rules): `0.45x` translateX parallax.
   - Layer 2 (editorial card typography and CTA): `1.0x` anchored to spread snap frame with subtle `rotateY` entry tilt capped at `<= 4deg` on desktop and `0deg` on mobile.
4. Button glimmer animation: apply a `::after` pseudo-element diagonal sweep (`linear-gradient(110deg, transparent 20%, rgba(182, 137, 56, 0.28) 45%, rgba(243, 230, 200, 0.22) 50%, transparent 78%)`) animated exclusively with GPU-composited `transform: translateX(-140%)` to `translateX(140%)` over `1.4s` every `5s` idle or on hover/focus.
5. Hardware and accessibility guardrails:
   - Cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))`.
   - Reduce particle count by at least `60%` on viewports `< 768px`.
   - Pause the `requestAnimationFrame` loop whenever `document.hidden === true`, when the user clicks Pause Motion, or when `prefers-reduced-motion: reduce` matches.
   - Under `prefers-reduced-motion: reduce`, freeze the Three.js canvas on frame 1 (or show the static CSS radial-sage fallback), zero all parallax transforms, disable button glimmer sweeps, and make spread jumps instant (`behavior: "auto"`).
   - Dispose all geometries, materials, and WebGL renderer instances on unmount and attach a `webglcontextlost` fallback to the static CSS botanical backdrop.

## Polish Rules and Anti-Pattern Guardrails

Agents 2, 3, 4, 5, 7, 10, and 12 must verify every testable rule below before sign-off:

1. Color discipline: zero cold neon emerald (`#00FF88`), zero pure black `#000000` dark-mode surfaces, zero corporate hospital blue (`#002B49`, `#101E8E`, `#007BC2`), and zero default purple-blue gradients.
2. Focus visibility: every interactive element shows a `3px solid #8C651F` `:focus-visible` outline with `2px` offset.
3. Heading and landmark hygiene: every route has exactly one `<h1>`, sequential headings with zero skipped levels, `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks, `0` missing `alt` attributes, and `0` empty links.
4. Touch targets: every button, chapter pill, language toggle option, checkbox label area, and navigation link measures at least `44px x 44px` with at least `8px` spacing.
5. No ornament without function: antique gold foil rules separate chapters or headings, folio numerals orient reading progress, and button glimmer draws focus solely to the single primary action per screen.
6. No commercial or institutional clutter: zero `Donate Now` buttons, zero fundraising banners, zero multi-audience doctor portals, zero cookie walls, zero accessibility overlay widgets, and zero identical three-card icon-in-circle grids.
7. No horizontal-scroll traps: `scrollWidth === innerWidth` on `<html>` and `<body>` at `1440px` and `390px`, off-screen spreads never trap keyboard focus, and `/refer` plus `/thank-you` stay strictly vertical.
8. Privacy and security integrity: zero PII in URLs, page titles, meta tags, console logs, or Sentry payloads, and mandatory formula prefix escaping on all Apps Script payloads.

## 14 UX Laws Mapping

Every law from `ux-laws.md` is mapped below as a testable build and audit constraint for `UX_LAWS_AUDIT.md`.

| # | UX Law | Concrete Application in SHARE Eye Donation | Testable Check |
| --- | --- | --- | --- |
| 1 | Fitts's Law | Primary CTAs (`Refer a Loved One`, `Submit Eye Donation Referral`, `Call Transplant Coordinator`) are large (`>= 48px` to `56px` height, full-width on mobile thumb zone) and every control meets `44px x 44px` with `>= 8px` gap. | Measure bounding boxes at `1440px` and `390px`, verify zero targets below `44px`, and confirm full-width mobile primary CTAs. |
| 2 | Hick's Law | Sticky header caps choices at 3 items, each magazine spread delivers one focused topic, and every route highlights exactly one primary action. | Count header controls (`<= 3`), verify 1 primary filled button per route, and confirm zero multi-audience menus. |
| 3 | Jakob's Law | Brand mark sits top-left, language switch and primary action sit top-right, standard HTML form inputs and labels govern `/refer`, and `tel:` link opens the native phone dialer on `/thank-you`. | Verify familiar semantic controls (`<a href="tel:09496836024">`, `<input>`, `<label>`, `<button>`) and standard keyboard conventions. |
| 4 | Miller's Law | Landing education splits into 6 spreads (`1` core message each), the 9 referral fields group into 3 sections (`3`, `4`, and `2` fields), and `/thank-you` lists `3` next steps. | Confirm max `4` fields per form group, `6` magazine spreads, and `3` next-step bullets on `/thank-you`. |
| 5 | Tesler's Law | The app absorbs technical complexity: automatic `<html lang>` sync, local draft autosave, automatic phone number cleanup, offline sync queue with `request_id` deduplication, and automatic coordinator email routing. | Verify user never formats internal IDs, never retypes data after toggling EN/FIL, and never manually retries lost offline payloads. |
| 6 | Aesthetic-Usability Effect | Cohesive forest green, warm paper white, and antique gold palette, refined Cormorant Garamond + Plus Jakarta Sans pairing, consistent `8px` spacing grid, and calm luminous 3D atmosphere build clinical trust. | Inspect `1440px` and `390px` Playwright captures for alignment, whitespace balance, and zero visual clashes. |
| 7 | Doherty Threshold | Language switching, chapter-jump navigation, inline validation, and button press feedback respond in `< 100ms`, and form submission shows a loading indicator within `< 50ms`. | Measure interaction response times and verify visible loading/saving indicators with zero silent waits. |
| 8 | Peak-End Rule | Submitting a loved one's referral resolves into a warm `/thank-you` confirmation with instant `Call Transplant Coordinator` access, while network drops recover safely into the offline sync queue. | Verify `/thank-you` success state, offline-queued confirmation state, and non-punitive error recovery state. |
| 9 | Serial Position Effect | Key actions sit first and last: Spread 1 opens with empathy and `Refer` CTA, Spread 6 closes with full referral CTA, and `/refer` starts with patient name and closes with consent and submit. | Verify Spread 1 and Spread 6 carry the primary CTA and `/thank-you` opens with confirmation and closes with next steps. |
| 10 | Von Restorff Effect | Only the single primary action per route uses solid `#145C2B` fill with the antique gold glimmer sweep, while secondary links stay outlined or quiet text. | Confirm exactly one filled glimmer button appears in viewport focus per route. |
| 11 | Pareto Principle (80/20 Rule) | 80% of engineering and visual polish concentrates on the 3 core family paths: magazine readability, frictionless 9-field bilingual referral submission, and one-tap coordinator calling. | Verify zero scope creep into staff portals, dashboards, or unused marketing widgets. |
| 12 | Occam's Razor | Three routes total (`/`, `/refer`, `/thank-you`), plain-text `location` input (no GPS/camera permission prompts), zero upfront rejection branch, and zero backend server beyond `apps-script/Code.gs`. | Confirm zero redundant routes, zero unnecessary permission dialogs, and direct 3-step funnel. |
| 13 | Postel's Law | Accept flexible Philippine phone formats (`09496836024`, `+63 949 683 6024`, spaces, or hyphens), trim whitespace cleanly, show friendly bilingual correction hints, and emit normalized, formula-safe payloads to Apps Script. | Test varied phone/text inputs in Vitest and verify normalized, sanitized JSON output. |
| 14 | Zeigarnik Effect | Magazine bottom rail shows explicit `01 / 06` folio progress with highlighted chapter pills, and `/refer` shows a 3-group completion counter plus a local draft recovery banner. | Verify folio counter updates on spread change and `/refer` progress reflects completed groups plus recovered drafts. |

## Chosen References to Steal From and Beat

1. `S9` Cleveland Clinic: steal grounded clinical forest green, crisp white restraint, and explicit motion controls, and beat corporate blue link dominance (`#007BC2`).
2. `S8` Palazzo Monti: steal full-viewport horizontal editorial spreads layered over live WebGL with `0px` document overflow, and beat missing `<h1>`, `<main>`, skip link, and `prefers-reduced-motion` support.
3. `S2` Eversight: steal grief-first empathy copy and persistent click-to-call coordinator prominence, and beat `10109px` mobile page length and trade-association navy tones.
4. `S3` EBAA / RestoreSight: steal plain-language corneal myth clarification (zero artificial cornea, open-casket dignity, zero family cost), and beat `53` empty anchor wrappers and US-only links.
5. `S5` Oura: steal generous editorial serif/sans pairing and zero-defect accessibility hygiene, and beat commercial e-commerce chrome.
6. `S1` EBFP (domain baseline) and `S4` Vibrant Wellness (negative guardrail): apply Philippine 12-hour pre-embalming and RA 7170/7885 rules while blocking `S4`'s scroll traps and heavy background video loops.

## Handoff Notes for Downstream Agents

- Agent 2 (Frontend Architect): lock all color, typography, spacing, and z-index starting values above into `src/styles/tokens.css`, enforce `0px` root horizontal overflow, and isolate Three.js behind dynamic import on `/`.
- Agent 3 (Taste Specialist): verify The Luminous Sanctuary Monograph identity stays distinctive across all six spreads without drifting into generic healthcare cards or neon green slop.
- Agent 4 (UI/UX Auditor): audit every route against the 14 UX Laws Mapping table above in `UX_LAWS_AUDIT.md`.
- Agent 5 (Motion Specialist): implement the Three.js botanical/optical light-field canvas, 3-layer horizontal parallax sync, Pause Motion button, `prefers-reduced-motion: reduce` freeze, and WCAG-safe antique gold glimmer sweep.
- Agent 9 (Content Voice): author warm, dignified English and Filipino copy matching the 6 editorial spreads, 3 form groups, RA 10173 privacy notice, and `/thank-you` next steps.
