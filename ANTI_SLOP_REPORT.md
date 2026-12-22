# Anti-Slop Report

Owner: Agent 7 (QA Anti-Slop).
Phase 6 task: `T021`.
Date: 2026-12-22.
Target: final prerendered `dist/`, captures in `.buildme/snapshots/phase5/`.

## Gates

| Gate | Rule | Result | Evidence |
| --- | --- | --- | --- |
| `G1` | No cloned centered cards on adjacent spreads | `PASS` | 6 distinct `layoutVariant` values, one per spread: `sanctuary-cover`, `editorial-pull-stat`, `dignity-folio`, `legal-ledger`, `timely-sequence`, `closing-dedication`. |
| `G2` | At most 1 filled or glimmer CTA in view on `/` | `PASS` | `ux-laws`: 1 filled primary in view at `1440px` and `390px`. The header `Refer Now` is outlined. |
| `G3` | No heavy glass or SaaS shadows | `PASS` | `backdrop-filter: none` on the scrim. The only shadow token is `0 1px 2px` at 0.05 alpha. |
| `G4` | No hospital blue, purple gradients, neon, or dark surfaces | `PASS` | 0 matches for the banned hexes in `src/`. `lint:tokens` `PASSED`. |
| `G5` | Decorative gold `#B68938` never on text, icons, or focus | `PASS` | 12 uses, all rules, borders, and foil bars. Text gold uses `#8C651F`. |
| `G6` | No icon-in-circle card grids, blobs, or stock photos | `PASS` | Captures show numbered steps and editorial columns only. The step numbers on `/refer` are progress markers, not a marketing grid. |
| `G7` | No bounce, no cursor tilt, 0 resting tilt, no `three` off `/` | `PASS` | `magazine-motion`: 0 rest transforms, `three` requested on `/` only, none under reduced motion. |
| `G8` | No rail crowding, no overflow, targets at least 44px | `PASS` | `ux-measure`: 0 small targets, 0 clipped, 0 overflow on 4 routes at 2 widths. All 6 pills fit from `1024px` to `1920px` (`BUG7`). |
| `G9` | No fundraising or urgency copy, no scolding, full translation | `PASS` | 0 matches for "Donate Now", "hurry", "act now", "urgent". Validation messages start with "Please" or "Paki-" with `po`. `tsc` proves 161 matching keys. Unverified 24-hour claims removed (`VOICE.md`). |
| `G10` | No hardcoded color or spacing outside `tokens.css` | `PASS` | `lint:tokens` `PASSED` (71 files). |

Result: 10 of 10 `PASS`.

## Blocked live items

| ID | Item | Status |
| --- | --- | --- |
| `OP1` | Live Apps Script `/exec` deployment and a real sheet row plus email | `BLOCKED (awaiting authorized Apps Script deployment)` |
| `OP2` | Live HTTPS host, sitemap, canonical links, HSTS check, post-launch monitor | `BLOCKED (awaiting authorized live URL)` |
| `OP3` | Sentry project and DSN | `BLOCKED (awaiting authorized Sentry project)` |

## Owner decisions open

| ID | Decision |
| --- | --- |
| `P5` | The shell chunk is 89.6 kB gzip against the 75 kB `NFR002` target. Accept it or raise the target to 90 kB. |
| `V1` | Confirm that Republic Act 7885 is the correct second law in the copy. |
| `R-DEV1` | Upgrade `vitest` and `jsdom` later to clear 5 dev-only advisories. |

## Ship verdict

`SHIP-READY LOCALLY, LIVE GATES BLOCKED`.
Deploy only after `OP1` and `OP2` are supplied and `monitor/MONITOR.md` checks `M1` to `M5` pass.
