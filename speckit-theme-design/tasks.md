# Tasks: "The SHARE Quarterly" Theme

Release: TD-2.0.0
Date: 2026-12-22
Lock status: LOCKED
Input identity: `.designme/brief.json` plus `.designme/thesis-draft.md`, approved 2026-12-22 (D1, Q1 to Q4, Q3 changed 2026-12-22).
These tasks are documented at Wave 1.5. They are not an instruction to build now.

## User stories

- US-1 Theme Identity: the site reads as one printed SHARE issue (AC-1, AC-2, AC-5, AC-6, AC-11, AC-12).
- US-2 Readable and Consistent: tokens, grids and type are consistent (AC-3, AC-8, AC-9, AC-10, AC-13, AC-15).
- US-3 Interactive and Alive: chapter state, feedback and the lens accent (AC-3, AC-14, AC-17).
- US-4 Accessible and Fast: AA, reduced motion and budgets (AC-4, AC-7, AC-14, AC-16).

## Tasks

### T001 Confirm locked inputs
- Do: check brief, thesis, Q1 to Q4 plus the Q3 change, logo files and this release hashes. Record CF-1 and CF-2 for the coordinator. Confirm the i18n English fallback for FIL.
- Files: `.designme/brief.json`, `.designme/thesis-draft.md`, `speckit-theme-design/*`, `src/shared/i18n/index.ts`
- Acceptance: hash list written in `reports/theme-T001.md`. DP06, DP09 inputs confirmed.
- Depends on: verified inputs.
- Phase / story: A / US-1.

### T002 Scaffold and slop cleanup
- Do: remove pause button and keys `rail.pauseMotion`, `rail.resumeMotion`, `rail.folioSeparator`, the 01 to 06 counters, spread pills, glimmer sweep, botanical backdrop and video background use.
- Files: `src/features/magazine/ChapterRail.tsx`, `StaticBotanicalBackdrop.tsx`, `components/BackgroundSlot.tsx`, `src/shared/ui/GlimmerButton.tsx`, `src/styles/glimmer.css`, `src/shared/i18n/en.ts`, `fil.ts`
- Acceptance: AC-4. grep finds no pause or counter strings. DP01, DP13.
- Depends on: T001.
- Phase / story: A / US-1.

### T003 Token set
- Do: add spec 2.1 to 2.4 tokens to `tokens.css` as primitive, semantic and component layers, plus the reduced-motion block. Mark retired tokens for removal in T010.
- Files: `src/styles/tokens.css`
- Acceptance: every spec token name present with the spec value. DP04, DP05, DP14, DP18.
- Depends on: T002.
- Phase / story: A / US-1.

### T004 Wire tokens to CSS
- Do: replace literals and old names in feature CSS with the new tokens. Add the page object (frame, grain, desk, shadow).
- Files: `src/features/magazine/styles/magazine.css`, `src/shared/ui/ui.css`, `src/app/styles/app.css`
- Acceptance: `npm run lint:tokens` passes. DP05, DP08.
- Depends on: T003.
- Phase / story: A / US-1, US-2.

### T005 Fonts, plates and seals
- Do: write `scripts/generate-plates.mjs` and generate GRAIN, PLATE-COVER, PLATE-STILL, PLATE-CORNEA. Convert both seals to WebP 1x/2x plus PNG. Keep the font link.
- Files: `scripts/generate-plates.mjs`, `public/plates/*.svg`, `public/brand/share-seal*.webp|png`, `public/brand/spmc-seal*.webp|png`
- Acceptance: files exist, plates hold only token values, seal pixels not recoloured. DP03, DP04, DP06, DP12.
- Depends on: T004.
- Phase / story: A / US-2.

### T006 Masthead, chapter bar and running foot
- Do: build SEC-MAST-1, SEC-MAST-2 and SEC-FOLIO. Add `Seal.tsx`. Chapter bar sits above the track.
- Files: `src/shared/ui/TopBar.tsx`, `src/shared/ui/Seal.tsx`, `src/features/magazine/ChapterRail.tsx`, `MagazinePage.tsx`, `components/RunningFoot.tsx`
- Acceptance: AC-1, AC-2, AC-3, AC-4. DP02, DP12, DP17.
- Depends on: T005.
- Phase / story: B / US-2.

### T007 Cover
- Do: build SEC-01 with PLATE-COVER, coverline, refs and publisher mark. Add new copy keys.
- Files: `src/features/magazine/MagazineSpread.tsx`, `components/Plate.tsx`, `magazine.css`, `en.ts`, `fil.ts`
- Acceptance: AC-5, AC-6. DP03, DP07, DP09, DP10, DP16.
- Depends on: T006.
- Phase / story: B / US-1, US-2.

### T008 Remaining sections in order
- Do: build SEC-02 (with `webgl/LensSlot.tsx` poster only), SEC-03, SEC-04, SEC-05, SEC-06, SEC-REF-1 and the `/thank-you` colophon.
- Files: `MagazineSpread.tsx`, `webgl/LensSlot.tsx`, `magazine.css`, `src/features/referral/styles/referral.css`, `src/features/confirmation/ConfirmationPage.tsx`, `confirmation.css`, `en.ts`
- Acceptance: AC-7 to AC-13. DP06, DP07, DP08, DP16.
- Depends on: T007.
- Phase / story: B / US-2.

### T009 Component states
- Do: implement every cell of spec section 6 for CMP-BTN-P, CMP-BTN-S, CMP-CARD, CMP-INPUT, CMP-BADGE (N/A), CMP-NAV, CMP-MODAL.
- Files: `src/shared/ui/GlimmerButton.tsx`, `TopBar.tsx`, `ui.css`, `referral.css`
- Acceptance: state matrix screenshots. DP01, DP10, DP11, DP14, DP18, DP19.
- Depends on: T008.
- Phase / story: C / US-2, US-3.

### T010 Token and shared refactor
- Do: delete retired tokens, move repeated styles into shared primitives, run architecture lint.
- Files: `src/styles/tokens.css`, `src/shared/ui/*`, feature CSS
- Acceptance: AC-15, `lint:architecture` passes. DP05, DP13.
- Depends on: T009.
- Phase / story: C / US-2.

### T011 Motion
- Do: implement MO-1 to MO-8. Build `webgl/CorneaLens.ts` per spec section 5 and 8 with dynamic import after LCP.
- Files: `magazine.css`, `src/features/magazine/hooks/useMagazineScroll.ts`, `webgl/CorneaLens.ts`, `webgl/LensSlot.tsx`
- Acceptance: each motion matches the table; lens stops within 5 s; AC-17. DP20.
- Depends on: T010.
- Phase / story: D / US-3.

### T012 Reduced motion and motion accessibility
- Do: verify every reduced mapping, lens not loaded under reduced motion or without WebGL, live region text.
- Files: `tokens.css`, `useReducedMotion.ts`, `LensSlot.tsx`
- Acceptance: AC-14, AC-17 reduced screenshots. DP15, DP20.
- Depends on: T011.
- Phase / story: D / US-3, US-4.

### T013 Responsive QA
- Do: Chromium screenshots at 320, 390, 768, 1024, 1440 for each spread, `/refer`, `/thank-you`.
- Files: `reports/theme-T013/`
- Acceptance: no overflow, coverline balanced, AC-12. DP07, DP08, DP16, DP17.
- Depends on: T012.
- Phase / story: E / US-2, US-4.

### T014 Accessibility QA
- Do: contrast checks, keyboard path, focus, modal trap and return, alt text, axe run.
- Files: `reports/theme-T014.md`
- Acceptance: WCAG AA pass with evidence. DP02, DP10, DP15, DP19.
- Depends on: T013.
- Phase / story: E / US-4.

### T015 Performance gate
- Do: build and measure LCP, CLS, INP. Confirm `three` is in a separate chunk loaded after LCP.
- Files: `reports/theme-T015.md`
- Acceptance: AC-16 with real numbers. DP19.
- Depends on: T014.
- Phase / story: E / US-4.

### T016 Anti-slop, constitution and final QA
- Do: check the banned list, C1 to C9 and the DP01 to DP20 map. Record final integrated QA PASS or FAIL.
- Files: `reports/theme-T016.md`
- Acceptance: PASS recorded. DP01, DP03, DP12, DP13.
- Depends on: T015.
- Phase / story: E / US-1 to US-4.

### T017 Handoff export
- Do: after T016 PASS, export the token table and motion table.
- Files: `reports/theme-handoff-TD-2.0.0/tokens.json`, `motion.md`
- Acceptance: exported names equal `tokens.css` names.
- Depends on: T016.
- Phase / story: E / US-1 to US-4.

### T018 Exporter verification and lock
- Do: the same exporter checks package closure, naming and imports, writes hashes and locks the release.
- Files: `reports/theme-handoff-TD-2.0.0/HASHES.txt`
- Acceptance: hashes match; no source change after export.
- Depends on: T017.
- Phase / story: E / US-1 to US-4.
