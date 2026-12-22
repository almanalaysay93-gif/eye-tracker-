# Reference Teardown: Palazzo Monti (`S8`)

Date: 2026-12-22.
Owner: Agent 11 (Reference Analyzer).
Source: `https://www.palazzomonti.org/`.
Method: Live Playwright Chromium (`chromium-1248`) inspection at `1440x900` desktop and `390x844` mobile on 2026-12-22.

## Structure

Palazzo Monti delivers a viewport-locked horizontal editorial layout on desktop (`1440x900`) with zero document horizontal overflow (`scrollWidth: 1440`, `scrollHeight: 1093`).
The desktop DOM contains `25` internal horizontal scroll containers that arrange residency essays, artist rosters, and curatorial galleries as wide side-by-side panels.
The page pairs these horizontal panels with a single `<canvas>` element (`600x500` on desktop and `390x500` on mobile) and `13` inline SVGs.
On mobile (`390x844`), the layout keeps zero document horizontal overflow (`scrollWidth: 390`) but expands to a `10522px` vertical stack containing `65` horizontal sub-containers.
Header chrome stays minimal (`APPLY NOW` is the sole top-level link), leaving almost the entire viewport to editorial photography and text.

## Visual Identity

- Palette (extracted hex): stark ink black `#000000`, crisp gallery white `#FFFFFF`, muted gray `#9D9D9D`, and unstyled default browser blue `#0000EE` on two links.
- Typography: single geometric sans-serif (`Aeonik`) used across all headings, labels, and body copy.
- Type scale: body sits at `16px` with `20px` line-height (`400` weight) on desktop and mobile.
- Display statements use `<h2>` at `30px` (`37.5px` line-height) on desktop and `25px` (`31.25px` line-height) on mobile.
- Section labels use uppercase `<h2>` at `20px` with `15px` line-height (`0.75` ratio) on desktop and `16px` with `15px` line-height on mobile.
- Corner radius: sharp `0px` editorial framing throughout with no pill buttons or soft card chrome.
- Motion style: one `<canvas>` layer, `0` `<video>` elements, `2` CSS `@keyframes`, and `0` `prefers-reduced-motion` media queries detected in accessible stylesheets.

## Copy Patterns

- Editorial gallery voice: opens with concise institutional narrative paragraphs ("Palazzo Monti is a cultural center hosting a residency program") rather than marketing slogans.
- Scannable uppercase section markers (`ABOUT PALAZZO MONTI`, `WHO WE ARE`, `ARTISTS`, `CURATORS`) separate chapters inside the horizontal flow.
- Single clear action (`APPLY NOW`) avoids competing navigation trees.

## Differentiators

1. Contained desktop horizontal magazine rhythm holds `scrollWidth === innerWidth` (`1440px`) while presenting multi-chapter editorial spreads.
2. Dedicated `<canvas>` background integrates alongside clean editorial typography without heavy autoplay video files.
3. Minimal top chrome keeps focus on storytelling rather than multi-level dropdown menus.

## Friction and Accessibility Gaps

- Missing semantic landmarks: the page contains `0` `<h1>` elements, `0` `<nav>` landmarks, `0` `<main>` landmarks, and `0` skip links.
- Missing reduced-motion support: `0` `prefers-reduced-motion` rules appeared in accessible stylesheets.
- Image and link hygiene defects: `1` of `38` desktop images (`1` of `59` mobile images) lacks an `alt` attribute, and `1` desktop link (`2` mobile links) lacks accessible text.
- Tight typography ratios: `16px/20px` body copy (`1.25` ratio) and `20px/15px` uppercase labels (`0.75` ratio) crowd multi-line text for stressed or older readers.
- Long mobile fallback: expanding to `10522px` on `390x844` mobile forces excessive vertical scrolling instead of concise swipeable spreads.

## Conversion Paths

A single `APPLY NOW` link anchors the top bar while remaining links (`352` desktop, `361` mobile) lead to artist archives and external profiles.
Unverified states: wheel-to-horizontal scroll responsiveness, keyboard `ArrowLeft` and `ArrowRight` spread navigation, and WebGL frame rates were not tested interactively and remain untested assumptions.
