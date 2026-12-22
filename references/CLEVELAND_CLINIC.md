# Reference Teardown: Cleveland Clinic (`S9`)

Date: 2026-12-22.
Owner: Agent 11 (Reference Analyzer).
Source: `https://my.clevelandclinic.org/`.
Method: Live Playwright Chromium (`chromium-1248`) inspection at `1440x900` desktop and `390x844` mobile on 2026-12-22.

## Structure

Cleveland Clinic uses a multi-row `193px` desktop header (`137px` on mobile) combining global locations, phone support, patient portal links, and primary service navigation.
The homepage renders vertically at `7935px` on desktop and `8417px` on mobile with zero horizontal overflow (`scrollWidth: 1440` and `390`).
Section order moves from a compassionate hero (`We're here when you need us`) and quick-action bar (`Our Providers`, `Locations & Directions`, `Appointments`) into expandable `Featured Services` clinical specialties and institutional resources.
The hero includes `1` background `<video>` paired with an explicit `Pause video` user control.

## Visual Identity

- Palette (extracted hex): grounded clinical forest green `#1B7638`, calm medium emerald `#1D8553`, crisp white `#FFFFFF`, soft surface neutrals `#F6F6F6` and `#E6E6E6`, high-contrast ink `#000000`, `#363636`, `#555555`, `#737373`, and corporate link blues `#007BC2`, `#0076BA`, `#005688`.
- Typography: clean sans-serif (`Roboto`) across all headings, UI buttons, and body paragraphs.
- Type scale: body sits at `16px` with `25.6px` line-height (`1.6` ratio, `400` weight) on desktop and mobile.
- Hero `<h1>` sits at `48px` (`52px` line-height, `400` weight) on desktop and scales cleanly to `40px` (`44px` line-height) on mobile.
- Section `<h2>` sits at `32px` (`38px` line-height, `700` weight) on desktop and `25px` (`30px` line-height) on mobile.
- Corner radius: mixes `0px` containers, `5px` buttons, `24px` cards, and `9999px` pill controls.
- Motion style: `0` `<canvas>` elements, `1` hero `<video>` with an accessible `Pause video` button, `5` CSS `@keyframes`, and `1` `prefers-reduced-motion` media query.

## Copy Patterns

- Reassuring patient-first headline: opens with calm human availability ("We're here when you need us") before presenting clinical directories.
- Direct action labels: quick tasks use clear nouns (`Our Providers`, `Locations & Directions`, `Appointments`) rather than vague marketing prompts.
- Immediate phone access: displays clickable phone numbers (`800.223.2273` via `tel:8002232273`) directly in the header utility bar.

## Differentiators

1. Grounded clinical green (`#1B7638` and `#1D8553`) paired with crisp white surfaces builds quiet medical trust without neon saturation.
2. Zero image and link accessibility defects: `0` of `40` images lack `alt` attributes, and `0` of `243` links lack accessible names.
3. Explicit `Pause video` button plus `prefers-reduced-motion` stylesheet support respects motion-sensitive visitors.
4. Multiple live `tel:` links (`tel:8002232273`, `tel:8663204573`, `tel:2164442200`) stay clickable on desktop and mobile.

## Friction and Accessibility Gaps

- Missing semantic landmarks: the page exposes `0` `<nav>` landmarks, `0` `<main>` landmarks, and `0` skip links in the live DOM.
- Heading level skip: DOM order jumps from `<h1>` directly to `<h3>` specialty tiles before `<h2>` headings appear.
- Blue link dominance: institutional blue (`#007BC2`, `401` computed occurrences) visually overshadows the signature clinical green identity.
- Portal density: `193px` desktop header height, regional switcher links, `Careers`, `Donate Now`, and `8417px` mobile length create heavy navigation overhead.
- Single language: `lang="en"` only with no live language toggle detected.

## Conversion Paths

Top actions split across `Find a Provider`, `Appointments`, `MyChart`, `Donate Now`, and phone hotlines (`tel:8002232273`).
Unverified states: internal clinical intake forms, search modals, and `Pause video` runtime behavior were not exercised interactively and remain untested assumptions.
