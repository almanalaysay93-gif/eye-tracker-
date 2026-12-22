# Taste Review: SHARE Eye Donation

Version: 1.0 (Phase 2.5 Planning and Pre-Code Taste Review).
Date: 2026-12-22.
Owner: Agent 3 (Taste Specialist).
Verdict: `ADVISORIES`.
Reviewed Documents: `BUILD_BRIEF.md`, `PRODUCT.md`, `DESIGN.md`, `REFERENCES.md`, `architecture.md`, and `architecture-rules.json`.

## 1. Verdict and Summary

The Luminous Sanctuary Monograph direction in `DESIGN.md` passes core visual distinction with eight concrete advisories (`F1` through `F8`).
The color system, editorial monograph concept, and strict Three.js route isolation avoid hospital-blue defaults, cyberpunk neon green, and generic SaaS card grids.
The planning documents still leave eight taste and layout gaps that can cause visual drift during Phase 3 implementation.
Agents 2, 5, and 9 must adopt the directives in Sections 3 and 4 before Phase 3 UI and motion code ships.
Agent 7 must enforce the ten category guardrails in Section 5 during Phase 3 and Phase 5 review.

## 2. Visual Distinction and Anti-Default Craft Audit

The direction in `DESIGN.md` aligns with the confirmed Design Read and `REFERENCES.md` Steal, Beat, and Avoid rules.
Forest green (`#145C2B` and `#1B7638`), warm editorial paper (`#FAFBF9`), soft sage (`#EBF4EE`), and antique gold (`#8C651F` and `#B68938`) replace every corporate hospital-blue and neon-dark default.
Isolating Three.js to `/` and enforcing calm vertical sheets on `/refer` and `/thank-you` protects grieving users from visual overload.
Eight specific findings require sharpening before implementation starts.

| ID | Area | Source Citation | Default Risk or Gap | On-Brief Reason |
| --- | --- | --- | --- | --- |
| `F1` | Spread layout variety | `DESIGN.md` lines 144 to 150, 190, 194 | Unspecified spread grids risk six identical centered white cards with matching shadows. | `taste-specialist` forbids repetitive centered card grids and identical section rhythm. |
| `F2` | Competing filled CTAs | `DESIGN.md` lines 135, 145, 150, 231 | Top bar `Refer Now` and Spread 01 or 06 CTAs can show two filled green buttons at once. | `DESIGN.md` Von Restorff rule permits one filled glimmer primary CTA per viewport. |
| `F3` | Missing CSS token slots | `architecture.md` lines 296 to 314, `architecture-rules.json` lines 124 to 171 | WebGL uniform colors, scrim alpha, container widths, and motion limits lack named tokens in `tokens.css`. | `architecture-rules.json` forbids literal colors and spacing in every consumer file. |
| `F4` | Small serif readability | `DESIGN.md` lines 100, 113, `PRODUCT.md` line 33 | `Cormorant Garamond` at `20px` to `24px` (`H3`) has thin strokes that strain older eyes on mobile screens. | `PRODUCT.md` requires effortless reading for stressed and older relatives in EN and FIL. |
| `F5` | Glassmorphism blur risk | `DESIGN.md` line 190 | Paper scrims over WebGL risk drifting into heavy blurred glass cards with glossy borders. | `taste-specialist` forbids decorative glassmorphism and `DESIGN.md` requires matte editorial paper. |
| `F6` | Dramatic 3D tempo risk | `DESIGN.md` lines 189 to 195 | Unbounded shader speed, particle counts, or `4deg` resting tilt can feel flashy during bereavement. | `PRODUCT.md` and `REFERENCES.md` (`S2`, `S9`) require calm reverence and effortless reading. |
| `F7` | Mobile rail target math | `DESIGN.md` lines 152, 210 | Six `44px` pills plus three `44px` buttons require `436px`, exceeding a `390px` viewport. | `DESIGN.md` requires `0px` root horizontal overflow and `44px` minimum targets with `8px` gaps. |
| `F8` | Bereavement copy length | `DESIGN.md` lines 145 to 154, `PRODUCT.md` line 34 | Unbounded prose or literal Tagalog translations can overflow full-viewport spreads and break calm pacing. | `DESIGN.md` Miller's Law rule requires one focused message per spread in both languages. |

## 3. Bereavement Dignity and Dramatic 3D Balance

Dramatic 3D craft on `/` must feel quiet, architectural, and unhurried for a family member in grief.
Motion must frame the educational text without pulling attention away from reading or referral actions.
The directives below assign concrete ownership without altering another agent's files.

### Directives for Agent 2 (Frontend Architect)

1. `A2-1`: Codify all additional semantic tokens listed in Section 4.1 inside `src/styles/tokens.css` so no component CSS or TypeScript file adds literal values.
2. `A2-2`: Style the sticky top bar `Refer Now` link on `/` as a crisp outlined forest-green control (`--color-action-primary` border and ink on `--color-surface-white`, zero glimmer) so Spread 01 and Spread 06 hold the single filled glimmer CTA in viewport focus.
3. `A2-3`: Implement the six distinct spread compositions defined in Section 4.2 inside `src/features/magazine/styles/magazine.css` so no two adjacent spreads share the same centered card layout.
4. `A2-4`: Use `--font-sans` (`Plus Jakarta Sans` weight `600`) for `H3` headings across `/`, `/refer`, and `/thank-you`, reserving `--font-display` (`Cormorant Garamond` weight `600`) for `H1`, `H2`, and monumental folio numerals.
5. `A2-5`: Build the responsive bottom chapter rail from Section 4.4 so `1440px` displays inline chapter pills and `390px` displays a single `60px` bar (`Prev`, `01 / 06` chapter selector button, `Pause`, `Next`) with `44px` targets and `0px` horizontal overflow.

### Directives for Agent 5 (Motion Specialist)

1. `A5-1`: Read all Three.js background, ribbon, and mote colors exclusively from `src/shared/theme/readThemeTokens.ts` using the `--color-webgl-*` custom properties in `src/styles/tokens.css`.
2. `A5-2`: Cap Three.js ambient drift to slow architectural speeds (ribbon wave cycle `16s` to `22s`, rotational velocity `<= 0.04` rad/s, mote vertical drift `<= 6px/s` visual equivalent) with zero fast sweeps or erratic pointer chase.
3. `A5-3`: Limit warm-gold bokeh motes to soft radial circles at `<= 0.28` opacity, capped at `48` motes on desktop and `18` motes on viewports `< 768px` (`62.5%` mobile reduction).
4. `A5-4`: Tighten desktop spread `rotateY` transition tilt to `<= 3deg` during scroll motion only, snap cleanly to `0deg` at rest so reading text stays flat, and lock tilt to `0deg` on touch devices and viewports `< 1024px`.
5. `A5-5`: Apply `--ease-editorial` (`cubic-bezier(0.22, 1, 0.36, 1)`) everywhere with zero spring overshoot, and restrict the `1.6s` glimmer sweep (`6s` idle interval) exclusively to `GlimmerButton` while keeping secondary buttons, inputs, and `/refer` fields still.

### Directives for Agent 9 (Content Voice)

1. `A9-1`: Open Spread 01 with quiet condolence before any eye-donation explanation or call to action.
2. `A9-2`: Cap every spread `H1` and `H2` headline to `4` to `8` words in English and at most `10` words in Filipino so display typography stays within two to three lines.
3. `A9-3`: Cap each spread body copy to `45` to `60` words across at most two short paragraphs so `390px` mobile spreads stay scannable without dense text walls.
4. `A9-4`: Use polite Filipino (`po` and `opo`) with natural family caregiving vocabulary throughout `src/shared/i18n/fil.ts`, avoiding stiff word-for-word legal translation.
5. `A9-5`: Frame the 12-hour pre-embalming guidance calmly as supportive coordination rather than urgency sales copy, and write gentle, non-blaming validation prompts on `/refer`.

## 4. Concrete Visual, Typographic, Spread, and Motion Adjustments

Every adjustment below enforces `architecture-rules.json` so literal colors, spacing units, widths, and motion timings stay exclusively inside `src/styles/tokens.css`.

### 4.1 Required Token Additions in `src/styles/tokens.css`

Agent 2 must add these semantic custom properties to `src/styles/tokens.css` alongside the palette tokens from `DESIGN.md`:

```css
:root {
  /* WebGL runtime token bridge inputs (zero literals in createLuminousScene.ts) */
  --color-webgl-canvas: #FAFBF9;
  --color-webgl-ribbon-sage: #D8E8DD;
  --color-webgl-ribbon-mist: #EEF5F0;
  --color-webgl-mote-gold: #C79B46;

  /* Matte paper surfaces and restrained elevation */
  --color-surface-paper-scrim: rgba(250, 251, 249, 0.90);
  --color-surface-header: rgba(250, 251, 249, 0.94);
  --shadow-editorial-subtle: 0 1px 2px rgba(19, 32, 24, 0.05);

  /* Layout widths, rails, and reading measures */
  --height-topbar-mobile: 64px;
  --height-topbar-desktop: 72px;
  --height-rail-mobile: 60px;
  --height-rail-desktop: 68px;
  --width-spread-max: 1120px;
  --width-reading-max: 62ch;
  --width-form-max: 680px;
  --width-confirmation-max: 640px;
  --width-cta-confirmation-max: 480px;
  --measure-form-prose: 60ch;

  /* Typography tracking and display numerals */
  --text-folio-monumental: clamp(4.5rem, 11vw, 9.5rem);
  --tracking-display: -0.015em;
  --tracking-h3: -0.01em;
  --tracking-eyebrow: 0.12em;

  /* Borders and radii (editorial restraint, zero bulbous pill-cards) */
  --border-hairline: 1px;
  --border-foil: 2px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-pill: 9999px;

  /* Motion timings and 3D dignity caps */
  --ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-ui-fast: 150ms;
  --duration-spread-snap: 520ms;
  --duration-glimmer-sweep: 1600ms;
  --duration-glimmer-cycle: 6000ms;
  --tilt-spread-max: 3deg;
  --z-webgl-canvas: 0;
  --z-spread-stage: 10;
  --z-chapter-rail: 20;
  --z-topbar: 30;
  --z-skip-link: 40;
}
```

Do not apply heavy multi-layer drop shadows (`blur > 8px`) to editorial spreads or form cards.
Use `var(--border-hairline) solid var(--color-border-hairline)` and `var(--shadow-editorial-subtle)` to separate paper surfaces cleanly.
Keep `backdrop-filter: none` on spread scrims so the light field frames the open canvas space rather than muddying text behind frosted glass.

### 4.2 Six-Spread Asymmetric Editorial Composition Map

Each spread inside `src/features/magazine/MagazineSpread.tsx` uses a `layoutVariant` value from `spreads.config.ts` so the six chapters read like a curated architectural monograph rather than six cloned cards.

| Spread | Folio | `layoutVariant` | Desktop (`1440px`) Composition | Mobile (`390px`) Adaptation |
| --- | --- | --- | --- | --- |
| Spread 01 | `01 / 06` | `sanctuary-cover` | Asymmetric left-anchored column (`7` of `12` cols) directly over light paper scrim, open right negative space (`5` cols) showcasing the Three.js botanical light field, antique gold hairline rule above `H1`, single filled `GlimmerButton` CTA, quiet `Next chapter` cue. | Single left-aligned editorial stack, generous top margin, full-width `GlimmerButton` CTA. |
| Spread 02 | `02 / 06` | `editorial-pull-stat` | Two-column editorial split (`5` cols left monumental tabular `2` figure with thin `#B68938` vertical foil rule, `7` cols right `H2` and plain-language proof that no artificial cornea exists). | Compact top stat band above hairline rule, followed by `H2` and short body stack. |
| Spread 03 | `03 / 06` | `dignity-folio` | Right-shifted calm reading plate (`8` cols centered-right on matte `var(--color-surface-paper-scrim)` with top `2px` antique gold bar, `4` cols left bearing translucent monumental `03` folio watermark at `0.45x` parallax). | Left-aligned matte paper plate with compact `03` eyebrow and `2px` gold top bar. |
| Spread 04 | `04 / 06` | `legal-ledger` | Clean horizontal headline header above a two-column hairline ledger (Zero Family Cost on left, RA 7170 and RA 7885 Protection on right, separated by `1px` hairline with zero icon-in-circle badges). | Two stacked hairline rows separated by `var(--color-border-hairline)`, zero extra card chrome. |
| Spread 05 | `05 / 06` | `timely-sequence` | Full-width `H2` over a calm horizontal 3-step numbered editorial rail (`01`, `02`, `03` in tabular `#8C651F` gold numerals with thin connecting hairline) explaining the 12-hour pre-embalming path. | Vertical 3-step editorial list with left hairline rule and tabular gold step markers. |
| Spread 06 | `06 / 06` | `closing-dedication` | Serene centered monograph sheet (`max-width: var(--width-confirmation-max)`) framed by top and bottom antique gold foil rules, no-rejection reassurance, single full-emphasis `GlimmerButton` CTA, and quiet `09496836024` hotline link below. | Centered vertical dedication sheet with full-width `GlimmerButton` and `44px` tap target for `tel:09496836024`. |

### 4.3 Typographic and Contrast Refinements

1. Set `H1` and `H2` to `font-family: var(--font-display)`, `font-weight: 600`, `letter-spacing: var(--tracking-display)`, `font-kerning: normal`, and `text-wrap: balance`.
2. Set `H3` (spread subheads, `/refer` fieldset legends, and `/thank-you` step titles) to `font-family: var(--font-sans)`, `font-weight: 600`, `letter-spacing: var(--tracking-h3)` so mid-size headings stay crisp on all Android and iOS screens.
3. Keep folio eyebrows in `--font-sans`, `0.875rem` (`14px`), weight `600`, uppercase, `letter-spacing: var(--tracking-eyebrow)`, colored `--color-accent-gold-text` (`#8C651F`, verified `>= 4.68:1` on all light surfaces).
4. Keep decorative monumental folio watermarks (`01` through `06` on Layer 1) `aria-hidden="true"` and strictly non-essential to comprehension so soft sage/gold watermark opacity never fails text contrast requirements.
5. Apply `font-variant-numeric: tabular-nums` to `09496836024`, `01 / 06`, `12`, and form progress counts (`1 / 3`, `2 / 3`, `3 / 3`).
6. Keep `/refer` form input labels strictly above inputs (never floating placeholder labels) with `--color-ink-primary` (`16.83:1`) label text and `--color-border-control` (`5.43:1`) input borders.

### 4.4 Responsive Bottom Chapter Rail Math (`1440px` vs `390px`)

1. Desktop (`>= 1024px`): render one single-row bottom rail (`height: var(--height-rail-desktop)`) inside `<main>` footer band with three aligned zones:
   - Left zone: tabular folio counter (`01 / 06`) and `Pause Motion` button (`>= 44px x 44px`).
   - Center zone: six clickable chapter-jump pills (`>= 44px` height, `var(--space-2)` gap, active pill filled `--color-action-primary` with `--color-surface-white` text, inactive pills outlined `--color-border-control`).
   - Right zone: `Previous` and `Next` buttons (`>= 44px x 44px`, `var(--space-2)` gap).
2. Mobile (`< 1024px`, audited at `390px`): render one compact `var(--height-rail-mobile)` (`60px`) rail with `var(--space-4)` (`16px`) inline padding (`358px` inner width):
   - Place four controls in one flex row (`justify-content: space-between`, `gap: var(--space-2)`): `Prev` (`44px`), centered `01 / 06` chapter-menu button (`min-width: 96px`, `height: 44px`, `aria-expanded` opening a quiet upward 6-item chapter list with `44px` rows), `Pause Motion` (`44px`), and `Next` (`44px`).
   - Total minimum width is `44 + 96 + 44 + 44 + (3 * 8) = 252px`, leaving `106px` of breathing room inside `358px` with zero overflow.
   - Render a thin `2px` antique-gold progress bar along the top edge of the rail so spread progress stays visible at a glance during swipes.

### 4.5 Three.js Light-Field and Glimmer Motion Calibration

1. Keep the Three.js canvas palette strictly light and luminous (`--color-webgl-canvas`, `--color-webgl-ribbon-sage`, `--color-webgl-ribbon-mist`, `--color-webgl-mote-gold`), never dark-room glow.
2. Ensure every spread reading plate clears `>= 12:1` effective foreground contrast by backing prose with matte `--color-surface-paper-scrim` (`0.90` alpha) and keeping moving ribbons behind lower-opacity peripheral space.
3. On `/refer` and `/thank-you`, render flat `--color-surface-paper` (`#FAFBF9`) canvas with a centered `--color-surface-white` monograph sheet bordered by `--color-border-hairline` and a top `2px` `--color-accent-gold-decorative` foil accent rule.
4. Keep the `GlimmerButton` shimmer sweep inside `overflow: hidden` with zero border-glow halo, zero hover scale-up bounce, and instant freeze under `prefers-reduced-motion: reduce` or when `Pause Motion` is active.

## 5. Category Anti-Slop Guardrails for Agent 7

Agent 7 (`anti-slop-enforcer`) must verify these ten project-specific taste guardrails alongside the 13 standard detectors and `architecture-rules.json` checks:

| Guardrail ID | Failure Pattern to Reject | Verification Method |
| --- | --- | --- |
| `G1` | Cloned centered cards across two or more adjacent spreads on `/`. | Inspect `1440px` and `390px` Playwright captures for all six `layoutVariant` spread structures. |
| `G2` | Two solid filled green or glimmering CTA buttons visible simultaneously on `/`. | Inspect Spread 01 and Spread 06 captures to verify TopBar `Refer Now` stays outlined with zero glimmer. |
| `G3` | Heavy frosted glassmorphism (`backdrop-filter: blur` on spread cards) or heavy SaaS drop shadows (`blur > 8px`). | Inspect computed styles in `magazine.css`, `referral.css`, `confirmation.css`, and `ui.css`. |
| `G4` | Corporate hospital blue (`#002B49`, `#101E8E`, `#007BC2`), purple-blue gradients, neon emerald (`#00FF88`), or dark-mode black surfaces. | Run `npm run lint:tokens` and inspect `tokens.css` plus WebGL uniform inputs. |
| `G5` | Low-contrast decorative gold (`#B68938`) used for body text, eyebrows, icons, or focus rings instead of `#8C651F`. | Inspect computed color properties on all text, icon, and `:focus-visible` states. |
| `G6` | Icon-in-colored-circle three-card marketing grids, hero blob waves, or decorative stock photography. | Inspect DOM and screenshots across `/`, `/refer`, and `/thank-you`. |
| `G7` | Spring bounce overshoot, cursor-follow 3D card tilt, resting spread tilt (`rotateY !== 0deg` at snap), or Three.js loaded on `/refer` or `/thank-you`. | Inspect `glimmer.css`, `magazine.css`, `useMagazineScroll.ts`, and Vite route manifest. |
| `G8` | Bottom chapter rail crowding, horizontal overflow (`scrollWidth > innerWidth`), or touch targets below `44px x 44px` at `390px`. | Run Playwright bounding-box and overflow assertions at `1440px` and `390px`. |
| `G9` | Commercial fundraising copy (`Donate Now`), urgency sales language, harsh red scold validation messages, or untranslated strings after toggling EN and FIL. | Inspect `src/shared/i18n/en.ts`, `src/shared/i18n/fil.ts`, and live EN/FIL toggle screenshots. |
| `G10` | Hardcoded color hexes, `rgba()` literals, or literal spacing values inside any file outside `src/styles/tokens.css`. | Run `npm run lint:tokens` and confirm `EF6` and `EF7` expected-failure tests pass. |

## 6. Assumptions and Scope Boundaries

1. Assumption: No source files or stylesheets exist yet because this review runs during Phase 2.5 planning before Phase 3 implementation.
2. Assumption: Agent 2 will adopt the token names in Section 4.1 when creating `src/styles/tokens.css`, and Agent 12 will snapshot them before Phase 3 feature work closes.
3. Scope compliance: Agent 3 authored only `TASTE_REVIEW.md` and modified zero files owned by other agents.
