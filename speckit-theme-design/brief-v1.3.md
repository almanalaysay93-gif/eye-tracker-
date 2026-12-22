# Brief v1.3: Light teal lifestyle magazine

Date: 2026-12-22.
Owner: /designme planner-griller.

## Request

The user asked to restyle the flipbook to the format of the lifestyle magazine samples in `D:\Downloads\mag sample`.
The samples are a format reference only.
No text, brand, or image from the samples is copied.

## Decisions

- `D1`: White pages, large thin serif headlines with one bold word, narrow text columns with bold serif subheads, italic pull quotes, photo grids of two to four images.
- `D2`: No dark surface anywhere. The desk is `#EEF3F2`. The masthead is white with a teal nameplate. The cover is light.
- `D3`: Soft clinical teal replaces forest green. Accent `#2A9D9F` is decorative only (3.27:1). Text and controls use `#1F6F71` (5.88:1 on white).
- `D4`: Thin gold rules stay. Gold text uses `#8C651F` (5.25:1 on white).
- `D5`: The eight user photos (620 x 620) are the only photos. A photo never shows above about 2x its pixel size. One photo per page at most is near full page.
- `D6`: The contents page lists chapter names only. No page numbers and no 01 to 06 numbers.
- `D7`: The desk sweep clip is dropped, because it was made for the dark desk. The cover shimmer clip is dropped, because the cover is now a photo. The Three.js cornea lens stays on the Sight page.

## Page plan

1. Cover: photo `02-sight`, masthead "The SHARE Quarterly", coverlines.
2. Contents and Editor's note.
3. Condolence.
4. Sight.
5. Dignity.
6. Protection (law).
7. Timing.
8. Coordinator and Refer.
9. Back cover colophon: both seals, hotline, photo `08-follow-up`.

## Kept

- SHARE and SPMC seals, EN and FIL, hotline `09496836024`, Refer CTA to `/refer`.
- WebGL page curl, hinge fallback, reduced motion swap, glass toolbar.
- No 24/7 claim. No coordinator email in `src` or `dist`.
