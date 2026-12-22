# Reference Teardown: EBAA / RestoreSight (`S3`)

Date: 2026-12-22.
Owner: Agent 11 (Reference Analyzer).
Source: `https://restoresight.org/cornea-donation/`.
Method: Live Playwright Chromium (`chromium-1248`) inspection at `1440x900` desktop and `390x844` mobile on 2026-12-22.

## Structure

RestoreSight uses a tall 162px desktop header (139px on mobile) with one `<nav>` landmark and five association dropdowns (`About`, `Members`, `Cornea Donation`, `Events & Observances`, and `News & Stories`).
The `/cornea-donation/` page spans 3797px on desktop and 6292px on mobile with zero horizontal overflow (`1440px` and `390px`).
Section order moves from the `Cornea Donation` hero (`h1`) to the `Ask EBAA` EyeSearch AI assistant band, plain-language definition, global impact stat, `The Donation Process`, `What is an eye bank?`, recipient and donor family story cards, `Share your story`, and a four-column footer.

## Visual Identity

- Palette (extracted hex): deep navy `#111642`, royal blue `#101E8E`, link blue `#0575BC`, bright cyan `#06CBFF`, teal `#00A99D`, stat green `#8BDC65`, dark charcoal `#32323A`, near-black `#111111`, and white `#FFFFFF`.
- Typography: condensed display sans (`ff-good-headline-web-pro, sans-serif`) for headings paired with `source-sans-pro, sans-serif` for body text.
- Type scale: body sits at `20px` with `30px` line-height (`400` weight) on desktop and `18px` with `25.2px` line-height on mobile.
- Hero `h1` sits at `58px` (`58px` line-height, `600` weight) on desktop and scales to `50px` (`50px` line-height) on mobile.
- Section `h2` sits at `42px` (`42px` line-height) on desktop and scales to `34px` (`34px` line-height) on mobile.
- Spacing rhythm: compact `30px` to `40px` vertical section padding with sharp `0px` corner radius on CTA buttons.
- Motion style: no `<video>` or `<canvas>` elements, `54` CSS `@keyframes` from WordPress and carousel stylesheets, and `6` `prefers-reduced-motion` media queries.

## Copy Patterns

- Direct myth-clearing fact: states plainly that no artificial cornea exists and only tissue from a deceased human donor can restore sight.
- Quantitative proof points: cites "12 million people around the world" with curable corneal blindness and "Over 2 million corneal transplants" by member eye banks.
- Dual human proof: pairs recipient recovery stories (Colton, Dr. Maisha Gray Diggs, Dr. Minesh Patel) with a donor family quote (Jeremiah's family).
- Bilingual button cue: pairs `REGISTER AS A DONOR` with Spanish `REGÍSTRESE PARA SER DONANTE`, though page content stays English only.

## Differentiators

1. Clearest plain-language explanation of what a cornea transplant is, why human donors are irreplaceable, and what an eye bank does.
2. Three explicit skip links (`Skip to primary navigation`, `Skip to main content`, `Skip to footer`), full landmarks, and `0` of `23` images missing `alt`.
3. Embeds an AI Q&A prompt (`EyeSearch`) to answer public cornea donation questions.

## Friction and Accessibility Gaps

- Empty links: `53` anchor elements lack accessible text on desktop (`12` on mobile), driven by carousel controls and icon wrappers.
- Zero urgent phone path: no `tel:` click-to-call link appears anywhere on the page.
- Tight display line-height: `1.0` line-height on `h1` (`58px/58px`) and `h2` (`42px/42px`) crowds multi-line headings on narrow screens.
- Trade-association palette and framing: high-saturation cobalt, cyan, and bright green read as a medical industry group rather than calm family care.
- Missing family referral flow and language toggle: `lang="en-US"` has no full-page language switcher, and CTAs target living donor sign-ups rather than bereaved families.

## Conversion Paths

Primary actions route visitors to external living-donor registries (`REGISTER AS A DONOR`), the `ASK EBAA` AI assistant, and `Share your story`.
No post-mortem family referral form or urgent retrieval intake appears on the page.
Unverified states: EyeSearch runtime responses, external member directory search, and contact form submission were not tested.
