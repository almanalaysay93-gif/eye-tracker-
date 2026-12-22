# Motion and accessibility audit (TD-2.0.0)

Date: 2026-12-22.
Build: `BASE_PATH=/eye-tracker-/` production build plus prerender, served on `http://localhost:4330/eye-tracker-/`.
Tool: playwright-core with Chromium 1243.

## Results

| ID | Check | Evidence | Result |
| --- | --- | --- | --- |
| MA-1 | No pause control in the DOM | Grep of `src` finds no pause button and no `rail.pauseMotion` key. | PASS |
| MA-2 | No 01-06 counters | Chapter bar shows names only. Step numbers on `/refer` and `/thank-you` changed from 01-03 to 1-3. | PASS |
| MA-3 | No tilt, parallax or floating pages | Retired tilt and glimmer tokens deleted. Pages are flat in all screenshots. | PASS |
| MA-4 | Reduced motion sets durations to 0 | `--duration-ink-in` reads `0ms` and `--scale-press` reads `1` under `reducedMotion: reduce`. Ink opacity is `1`. | PASS |
| MA-5 | Three.js not loaded under reduced motion | No `three-*` or `CorneaLens` resource after a visit to spread-02. Poster shows. | PASS |
| MA-6 | Three.js loads only on spread-02 | Not loaded on cover after 3 s. Not loaded on `/refer`. Loaded after the Sight chapter click. | PASS |
| MA-7 | Lens motion stops within 5 s | Last rAF call 5167 ms after the chapter click. This time includes the scroll, the chunk load and the idle wait. No rAF after that. | PASS |
| MA-8 | Mobile menu is a modal dialog | Focus moves to the first item. Focus stays in the sheet after 6 Tab presses. Escape returns focus to the trigger. | PASS |
| MA-9 | Touch targets at least 44 px | All chapter buttons are 44 px at 320 px wide. `ux-measure`: 0 small targets on 8 routes and widths. | PASS |
| MA-10 | No clipped text, no horizontal overflow | `ux-measure`: 0 clipped, 0 overflow. Screenshot script: no overflow at 1440 and 390. | PASS |
| MA-11 | Text contrast AA | White on band 8.09. Stat cream on band 6.54. Gold text on page 5.04, on ledger 4.87. Secondary ink on page 8.08. | PASS |
| MA-12 | One `h1` per route | `ux-measure` reports `h1: 1` on every route. | PASS |

## Open items

- Spread-01 (cover) scrolls inside the page at 1440 x 900 (173 px) and at 390 x 844. The refs strip and the second paragraph are below the fold. This is not a motion defect.
- FIL copy for the new masthead, plate and seal strings uses EN text (CF-2). The fallback works.
- LCP and INP were not measured on a real phone.
