# Tasks: SHARE Eye Donation v2 scroll and transitions

Version: SC-2.1.0.
Input brief: `docs/v2-papercut-design-brief.md` D1 to D35, R1 to R11. Theme: TD-3.1.0.
Date: 2026-12-23.
Status: LOCKED with project_context.md, constitution.md, spec.md, plan.md SC-2.1.0. NQ-1 and NQ-2 closed by D34 and D35 (see project_context.md section 10).
Change history: 2026-12-23 SC-2.0.0 review candidate. 2026-12-23 SC-2.1.0 closes NQ-1 (D34) and NQ-2 (D35), LOCKED.

No implementation starts here.

## User stories

| ID | Story |
|---|---|
| US-1 | Theme Identity |
| US-2 | Scroll Story |
| US-3 | Continuous Transitions |
| US-4 | Theme Motion |
| US-5 | Accessible and Fast |

## Tasks

| Task | Do | Files | Acceptance | Depends on | Story / Phase |
|---|---|---|---|---|---|
| T001 | Confirm SC-2.1.0 and TD-3.1.0 inputs | `speckit-scrollme/*` | No open question, versions match | Approved input gate | US-1 / A |
| T002 | Remove v1 motion code | `src/features/magazine/transition/*`, `MagazineTrack.tsx`, hooks `useMagazineScroll`, `usePhoneFlow` | Referral routes unchanged | T001 | US-1 / A |
| T003 | Confirm tokens.json holds section 3 tokens | `tokens.json` | All names present | T002 | US-1 / A |
| T004 | Write motion-spec.json from sections 2 and 5 to 9 | `motion-spec.json` | Every SC, PT, UT, TM row present with reduced variant | T003 | US-4 / A |
| T005 | Wire tokens and motion-spec to consumers | `src/features/magazine/motion/tokens.ts` | SAC-14 | T004 | US-1 / A |
| T006 | Configure fonts and images | `src/styles/fonts.css`, `public/plates/v2/*` | Sizes set, refresh after load | T005 | US-5 / A |
| T007 | Build nav, contents panel shell and footer | `src/app/AppShell.tsx`, `src/shared/ui/RoundNav.tsx` | Real targets, keyboard | T006 | US-3 / B |
| T008 | Build SC-S1 layout | `scenes/S1Hero.tsx` | Assembled static HTML | T007 | US-2 / B |
| T009 | Build SC-S2 to SC-S7 layouts | `scenes/S2Why.tsx` to `S7BackPage.tsx` | Spec order | T008 | US-2 / B |
| T010 | Build components with all states | `src/shared/ui/*` | Section 10 | T009 | US-3 / C |
| T011 | Refactor consumers to tokens | `scenes/*`, `src/shared/ui/*` | SAC-14 | T010 | US-1 / C |
| T012 | Scroll-system core | `motion/scrollSystem.ts` | One Lenis, one owner, cleanup | T011 | US-2 / D |
| T013 | Scene timelines SC-S1 to SC-S7 | `motion/themeMotion.ts` | SAC-01, SAC-03 | T012 | US-2 / D |
| T014 | Mobile and edge cases | `motion/scrollSystem.ts` | SAC-02, SAC-09, SAC-10 | T013 | US-2 / D |
| T015 | Page transitions | `src/app/transitionManager.ts` | SAC-06 | T014 | US-3 / E |
| T016 | UI transitions UT-PANEL, UT-NAV, UT-FLIP, UT-STAMP | `src/shared/ui/*` | SAC-07, SAC-08 | T015 | US-3 / E |
| T017 | Theme-motion consumer, dove, petals, eye | `motion/themeMotion.ts`, `components/Dove.tsx`, `webgl/PaperEye.ts` | SAC-04, SAC-05 | T016 | US-4 / E |
| T018 | Reduced motion and JS-fails | `src/shared/hooks/useReducedMotion.ts`, `motion/*` | SAC-11, SAC-12 | T017 | US-5 / E |
| T019 | Responsive QA and scroll recording at 320, 768, 1024, 1440 | `docs/qa/scroll-responsive.md` | BP-1, BP-2 | T018 | US-5 / F |
| T020 | Accessibility QA | `docs/qa/scroll-a11y.md` | Keyboard, focus, no-JS | T019 | US-5 / F |
| T021 | Performance gate | `docs/qa/scroll-perf.md` | SAC-13 with limits stated | T020 | US-5 / F |
| T022 | Anti-slop and constitution check | `docs/qa/scroll-final.md` | SR-01 to SR-11 | T021 | US-1 / F |
| T023 | Export motion handoff | `motion-spec.json` | Matches SC-2.1.0 | T022 | US-4 / F |
| T024 | Final verification and lock | `speckit-scrollme/handoff-lock.md` | Hashes recorded | T023 | US-5 / F |
