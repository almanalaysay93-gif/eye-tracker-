# UX laws audit: SHARE Eye Donation v2 (motion and accessibility scope)

Date: 2026-12-23.
Source: designme `references/ux-laws.md` (14 laws).
Evidence: browser runs in `v2-design/motion-a11y.md` and screenshots in `v2-design/qa/a11y/`.
Scope: motion, navigation and accessibility behaviour. Copy and visual taste belong to other gates.

| # | Law | Status | Evidence |
|---|---|---|---|
| 1 | Fitts | Compliant | RoundNav buttons are 44 px or larger and sit at the bottom right thumb zone on 390 px. The Privacy link was 23 px high and is now 52 px (C13). |
| 2 | Hick | Compliant | RoundNav has 3 controls. The Contents panel lists 7 scenes. Each scene has at most 2 CTAs. |
| 3 | Jakob | Compliant | Native scroll in reduced mode, a skip link, a standard modal dialog with Escape, and a familiar hamburger menu. |
| 4 | Miller | Compliant | 7 scenes. The S3 steps list has 4 items. The S4 myth set is in one grid of cards with one fact each. |
| 5 | Tesler | Compliant | The system keeps the motion complexity. Keyboard focus into a pinned scene scrolls it to the assembled state, so the user does not scrub to read. |
| 6 | Aesthetic-usability | Compliant | The paper-cut look stays in reduced mode as a static collage (C2). |
| 7 | Doherty | Compliant | Reduced route and panel changes are instant (A-ROUTE, A-PANEL). The skip link transition is about 400 ms or less. |
| 8 | Peak-end | Compliant | S5 Gift is the peak and S7 Back page is a calm end. Both are fully readable in both modes. |
| 9 | Serial position | Compliant | The primary Refer action is in S1 and again in S6 near the end. |
| 10 | Von Restorff | Compliant | The FACT stamp is the one gold isolated element on each myth card. |
| 11 | Pareto | Compliant | The two main tasks, read and refer, are reachable from the header Refer CTA and RoundNav on every scene. |
| 12 | Occam | Compliant | The reduced path is one function that clears inline motion state. No second animation engine. |
| 13 | Postel | Compliant | The page accepts both motion preferences and a live switch between them, plus EN and Tagalog (C3, C14). |
| 14 | Zeigarnik | Partial | RoundNav shows position by disabled Previous and Next only. No visible "scene N of 7" progress cue. Reason: progress UI is outside the motion-a11y scope. Recommendation for the layout owner: add a short scene counter to RoundNav. |

## Fixes from this audit

- Law 1: `.pc-link` minimum height of 44 px in `src/features/magazine/styles/papercut.css`.

## Open items

- Law 14: scene progress cue, owner is the layout agent.
- Dove overlap with S4 text on 390 px (motion-a11y F1), owner is the dove motion owner.
