# Motionmaxxing plan: SHARE Eye Donation v2

Mode: contribution, plan only.
No film, no renderer, no source edits.
Review runs later on the built site in `motionmaxxing-review.md`.

## 1. Craft laws applied to this site

- M1: Each scene has one hero object: S1 eye, S2 morning view, S3 card stack, S4 card pairs, S5 quote plate, S6 form, S7 seals.
- M2: Every motion has a cause: scroll moves pieces, a click flips a card, a press ripples a button.
- M3: Text holds still to be read. Plates settle before their text is legible.
- M4: Continuity: the S1 pupil sun becomes the S2 sun. The dove carries the eye across scenes.
- M5: Variety: fold (S2), deal (S3), place and flip (S4), tape (S5), frame (S6), print (S7). No repeated fade-up.
- M6: No dead frames inside a pin: the hero object finishes by the end of the pin, with a short assembled hold.
- M7: The ending is calm: S7 settles and stops, no end card.

## 2. Review checks for the built site

| ID | Check | Viewport | Evidence |
|---|---|---|---|
| MX-1 | Each pinned scene reaches assembled state before the pin ends | 768, 1024, 1440 | Frames at progress 0, 0.5, 1 |
| MX-2 | Scroll up disassembles with tape first | 1440 | Frame sequence |
| MX-3 | Dove wings at 0deg two seconds after scroll stops | 390, 1440 | Paired frames |
| MX-4 | No element moves with no input | All | 5 s still capture |
| MX-5 | Plate text readable at progress 1 | 320, 1440 | Screenshot |
| MX-6 | 12 moving pieces or fewer per scene | All | DOM count |
| MX-7 | Reduced motion shows assembled scenes | 390, 1440 | Screenshot |

## 3. Gates that do not apply

- Film gates (continuous motion, no page chrome, end card) are N/A for site UI.
- Missing review execution is BLOCKED, never PASS.
