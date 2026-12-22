# Reference Teardown: Oura (`S5`)

Date: 2026-12-22.
Owner: Agent 11 (Reference Analyzer).
Source: `https://ouraring.com/`.
Method: Live Playwright Chromium (`chromium-1248`) inspection at `1440x900` desktop and `390x844` mobile on 2026-12-22.

## Structure

Oura uses a compact 90px header on both desktop and mobile with one `<nav>` landmark.
Desktop navigation stays shallow with four main destinations (`Shop`, `Your Health`, `Why Oura`, `For Organizations`) plus home and cart controls.
Mobile navigation collapses cleanly to three items (`Oura home`, cart status, and `Menu`).
The page spans 5754px on desktop and 6323px on mobile with zero horizontal overflow (`1440px` and `390px`).
Section order follows a calm editorial cadence: full-viewport 900px hero (`Health is a gift`), visual showcase, expandable benefit cards (`Understand your body. Own your health.`), single proof metric (`86% of Oura Members see their health improve`), member stories, dark-surface science validation (`How Oura Measures Sleep and Validates Accuracy`), press quotes, and footer.

## Visual Identity

- Palette (extracted hex and CSS color): warm parchment `#F7F1E8`, warm sand `#EFE6DB`, deep warm charcoal `#4A4741`, dark editorial surface `#1C1B1A`, muted stone `#A8A5A0` and `#838280`, crisp white `#FFFFFF`, cobalt primary accent `#2A72DE`, and modern `oklch(0.371 0 0)` neutral tokens.
- Typography: expressive light serif (`"Editorial New", serif`) for `h1` and `h2` paired with clean sans-serif (`AkkuratLL, sans-serif`) for `h3`, UI labels, and body copy.
- Type scale: body sits at `16px` with `24px` line-height (`400` weight) and lead paragraphs sit at `20px` with `30px` line-height.
- Hero `h1` sits at `80px` (`88px` line-height, `300` weight) on desktop and scales cleanly to `48px` (`52.8px` line-height) on mobile.
- Section `h2` sits at `68px` (`74.8px` line-height, `400` weight) on desktop and `56px` (`61.6px` line-height) on mobile.
- Spacing rhythm: generous `64px` to `80px` vertical section padding with full pill buttons across primary and secondary controls.
- Motion style: restrained depth and card transitions with `0` `<video>`, `0` `<canvas>`, `50` crisp SVGs, `7` CSS keyframes, and `1` `prefers-reduced-motion` media query.

## Copy Patterns

- Four-word emotional hero headline ("Health is a gift") puts human value ahead of product specifications.
- Paired imperative subhead ("Understand your body. Own your health.") breaks complex benefits into two short ideas.
- Proof before detail: shows one large readable stat followed by short first-person member quotes.
- Explicit accessible button labels: every interactive control names its exact target (for example `Expand Sleep and Rest card` and `Language Preference: English`).

## Differentiators

1. Best accessibility discipline across all three shortlisted sites: `0` missing `alt` attributes (`0` of `14`), `0` empty links, clean `Skip Navigation to Main Content`, and full semantic landmarks.
2. Warm parchment and deep charcoal palette (`#F7F1E8` and `#4A4741`) creates calm dignity instead of sterile hospital blue and stark white.
3. Built-in visible language preference control (`Language Preference: English`) demonstrates clean locale switching.

## Friction and Accessibility Gaps

- Commercial sales chrome: promotional checkout bar, cart icon, and `Shop` CTAs conflict with non-commercial bereavement care.
- Mobile heading scale inversion: mobile `h2` (`56px`) renders larger than mobile `h1` (`48px`), breaking visual hierarchy on 390px screens.
- Long mobile scroll: `6323px` vertical length is too long for a family facing an urgent post-mortem referral window.
- No urgent phone contact: zero `tel:` links appear on the homepage.

## Conversion Paths

Dual-track pill CTAs guide visitors to either immediate action (`Shop` in `#2A72DE`) or calm education (`Why Oura` and `How It Works` in `#4A4741` on `#F7F1E8`).
Unverified states: scroll animation frame rates, Core Web Vitals, interactive modal states, and checkout forms were not measured.
