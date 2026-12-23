# Tasks: SHARE Eye Donation v2 theme

Version: TD-3.1.0.
Input brief: `docs/v2-papercut-design-brief.md` D1 to D35, R1 to R11.
Date: 2026-12-23.
Status: LOCKED with project_context.md, constitution.md, spec.md, plan.md TD-3.1.0. NQ-1 and NQ-2 closed by D34 and D35 (see project_context.md section 10).

These tasks document future build work.
They do not authorize a build in Wave 1.5.

## User stories

| ID | Story |
|---|---|
| US-1 | Theme Identity: the page reads as a Vox paper-cut explainer on newsprint in teal, white and gold. |
| US-2 | Readable and Consistent: every scene uses tokens, real copy and the same components. |
| US-3 | Interactive and Alive: scenes assemble and disassemble with scroll, the dove and petals follow scroll. |
| US-4 | Accessible and Fast: WCAG 2.2 AA, reduced motion, LCP < 2.5s. |

## Tasks

| Task | Do | Files | Acceptance | Depends on | Phase / Story |
|---|---|---|---|---|---|
| T001 | Confirm locked inputs D1 to D35, R1 to R11, COPY-1.0.0-draft and asset list | `speckit-theme-design/*`, `v2-design/copy-draft.md` | Five files share TD-3.1.0; no open question | Approved input gate | A / US-1 |
| T002 | Remove v1 flipbook visuals inside theme scope | `src/features/magazine/MagazineTrack.tsx`, `transition/*`, `src/features/magazine/styles/*` | No desk or page-curl visuals remain; referral routes unchanged (DP13) | T001 | A / US-1 |
| T003 | Write tokens.json with the spec section 2 and 4 names and values | `tokens.json` | Every spec token present once (DP05) | T002 | A / US-1 |
| T004 | Wire tokens to CSS, retire v1 tokens | `src/styles/tokens.css` | AC-09, AC-16 | T003 | A / US-1, US-2 |
| T005 | Add plates, poster and fonts with provenance | `public/plates/v2/*`, `src/styles/fonts.css` | Width and height set, poster preloaded (DP19), icons from `public/icons` (DP12) | T004 | A / US-2 |
| T006 | Build top bar, round nav and footer | `src/app/AppShell.tsx`, `src/shared/ui/RoundNav.tsx` | Nav states per spec section 6, 44px targets | T005 | B / US-2 |
| T007 | Build SEC-S1 hero | `src/features/magazine/scenes/S1Hero.tsx` | AC-01 (DP03, DP07, DP09) | T006 | B / US-1, US-2 |
| T008 | Build SEC-S2 to SEC-S7 in spec order | `src/features/magazine/scenes/S2Why.tsx` to `S7BackPage.tsx` | AC-03 to AC-08, AC-20 (DP01, DP06, DP08, DP17) | T007 | B / US-2 |
| T009 | Build Button Primary, Button Secondary, Card, Badge, Nav, Modal with all states | `src/shared/ui/*` | AC-10, AC-18 (DP10, DP11, DP14) | T008 | C / US-2, US-3 |
| T010 | Refactor scenes to tokens and shared components | `src/features/magazine/scenes/*` | AC-09, no feature-to-feature import (DP02) | T009 | C / US-2 |
| T011 | Implement M-ASM, M-PAR, M-TILT, M-EYE, M-DOVE, M-PETAL, M-ARROW, M-FLIP, M-STAMP, M-ROUTE | `src/features/magazine/motion/*`, `webgl/PaperEye.ts`, `components/Dove.tsx` | Values match spec section 7; AC-02, AC-05 (DP20) | T010 | D / US-3 |
| T012 | Reduced motion and motion accessibility | `src/shared/hooks/useReducedMotion.ts`, `motion/*` | AC-11, focus in S6 pauses motion, no idle motion | T011 | D / US-3, US-4 |
| T013 | Responsive QA at 320, 768, 1024, 1440 | `docs/qa/responsive.md` | AC-12 wrap part (DP16) | T012 | E / US-2, US-4 |
| T014 | Accessibility QA with axe and keyboard | `docs/qa/a11y.md` | AC-12 contrast part, dialog focus (DP15) | T013 | E / US-4 |
| T015 | Performance gate on phone profile | `docs/qa/perf.md` | AC-13, AC-02 | T014 | E / US-4 |
| T016 | Anti-slop and constitution check, final QA PASS | `docs/qa/final.md` | AC-14, AC-15, AC-17, AC-19 (DP04, DP18) | T015 | E / US-1 to US-4 |
| T017 | Export tokens and motion handoff after T016 PASS | `tokens.json`, `motion-spec.json` | Exports match spec TD-3.1.0 | T016 | E / US-1 to US-4 |
| T018 | Exporter checks closure, names, imports, hashes and locks the version | `speckit-theme-design/handoff-lock.md` | Hashes recorded, no source change after export | T017 | E / US-1 to US-4 |

T012 maps to Wave 3 motion-a11y. T015 and T016 map to the Wave 4 gates. T017 and T018 run inside the token-handoff-exporter.
