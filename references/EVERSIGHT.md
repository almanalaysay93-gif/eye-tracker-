# Reference Teardown: Eversight (`S2`)

Date: 2026-12-22.
Owner: Agent 11 (Reference Analyzer).
Sources: `https://eversightvision.org/` and `https://eversightvision.org/our-focus/donor-family-resources/`.
Method: Live Playwright Chromium (`chromium-1248`) inspection at `1440x900` desktop and `390x844` mobile on 2026-12-22.

## Structure

Eversight uses a 118px desktop header (92px on mobile) with two `<nav>` landmarks and nested mega-menus.
Top-level visible header links mix ten items across multiple audiences, including `Request Tissue`, `Make a Gift`, `Eversight Academy`, `Our Focus`, `Who We Are`, and `Get Involved`.
The homepage spans 3400px on desktop and 4398px on mobile with zero horizontal overflow (`1440px` and `390px`).
Section order on the homepage moves from a 540px hero to `Our Focus`, four pillar cards (`Donation`, `Transplantation`, `Research`, `Global vision`), an impact band, and `News & Stories`.
The donor family subpage spans 5117px on desktop and 10109px on mobile, moving from grief empathy through `Practical resources`, `Grief resources`, `Donor family journal`, and `Honor a donor`.

## Visual Identity

- Palette (extracted hex): primary navy `#002B49`, page white `#FFFFFF`, body gray `#5A5A5A`, clinical teal `#37A2BE` and `#2A7D92`, soft ice tint `#E2F0F7`, warm orange `#E0750B` and `#F68A1E`, and light neutral `#EBEBEB`.
- Typography: single sans-serif stack (`"Avenir Next", Arial, Verdana, sans-serif`) across all headings and body text.
- Type scale: body sits at `21px` with `29.4px` line-height (`400` weight) on desktop and mobile.
- Subpage `h1` sits at `60px` (`68px` line-height, `600` weight) on desktop and scales to `33.6px` (`40.32px` line-height) on mobile.
- Section `h2` sits at `42px` (`60px` line-height) on desktop and scales to `28.35px` on mobile.
- Spacing rhythm: vertical section padding follows multiples of `21px` (`21px`, `31.5px`, `42px`, and `63px`).
- Corner radius: header buttons use `8px`, content CTAs use `12px`, and cookie controls use `42px` pills.
- Motion style: almost static with `0` videos, `0` canvases, `2` CSS keyframes on the homepage, `1` keyframe on the donor family page, and `2` `prefers-reduced-motion` rules on the homepage (`0` on the donor family page).

## Copy Patterns

- Grief-first empathy formula: acknowledges sorrow directly before listing steps, stating that donation "often comes at a time of profound sorrow for the donor's family, friends and community."
- Practical burden reduction: explains that curated resources let families "spend less time researching and more time surrounded by loved ones."
- Legacy proof framing: opens with donor generosity ("Restored sight begins with the generosity of eye donors and their families") rather than clinical procedures.
- Weak generic CTAs: repeats `Learn more` four times on the homepage without telling the reader where each link goes.

## Differentiators

1. Dedicated donor family resource page addresses funeral planning, grief support, and tribute options with warm non-clinical tone.
2. Click-to-call phone link (`tel:18002477250`) stays available in the DOM on desktop and mobile.
3. Large `21px` base body copy improves readability for stressed or older family members.

## Friction and Accessibility Gaps

- Missing homepage `<h1>`: the homepage contains zero `<h1>` elements and jumps directly to orange `<h3>` mega-menu headings and `<h2>` blocks.
- Empty links: seven anchor elements lack accessible text on both inspected pages, including a duplicate `tel:8002477250` link with an empty label.
- Accessibility overlay widget: body text exposes a third-party overlay prompt (`Press Alt+1 for screen-reader mode`) instead of native semantic fixes.
- Multi-audience clutter: surgeon `Request Tissue` and financial `Make a Gift` buttons compete with family support paths in the primary header.
- Mobile length and single language: the donor family page stretches to `10109px` on mobile, and no language switcher exists (`lang="en"` only).

## Conversion Paths

Header CTAs push visitors toward clinician tissue requests (`Request Tissue`), fundraising (`Make a Gift`), and academy training (`Eversight Academy`).
No direct post-mortem family referral intake form appears on the inspected pages, leaving families to call `(800) 247-7250` or navigate submenus.
Unverified states: form submissions on `/donation`, external tribute portals, and authenticated surgeon workflows were not exercised.
