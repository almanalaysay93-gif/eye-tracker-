# Motion doctrine: SHARE Eye Donation v2

Role: motion-design-agent (Wave 2).
Inputs: theme spec TD-3.1.0, scroll spec SC-2.1.0, brief D1 to D35 and R1 to R11, `design-dna.json`, `style-spec.md`, `thesis.md`, `copy-draft.md`.
This file adds no token values.
Every value below is a token from TD-3.1.0 section 4 or an existing token named in SC-2.1.0 section 3.

## 1. Weight

- Motion feels like paper weight: pieces settle and do not bounce.
- Forbidden: bounce ease, elastic ease, idle loops, timed autoplay, one fade-up for every scene (SR-02, SR-10).
- Only `transform` and `opacity` animate.
- A scene has 12 moving pieces or fewer, companions included.

## 2. Timing and eases

| Use | Duration | Ease |
|---|---|---|
| Scene assembly (M-ASM) | Scrubbed, smoothing `--motion-scrub` | `--motion-ease-paper` per piece |
| Parallax (M-PAR) and tilt (M-TILT) | Scrubbed | linear |
| Dove and petal | Follows scroll distance | linear |
| Hero eye (M-EYE) | Scrubbed by S1 progress | `--motion-ease-paper` |
| Myth flip and FACT stamp | `--motion-flip` | `--motion-ease-paper` |
| Route fade | `--motion-route-fade` | `--ease-editorial` |
| Contents panel | `--duration-ui-fast` | `--ease-editorial` |
| Button ripple | `--dur-ripple` | existing `buttonMotion` |

- Stagger between pieces is `--motion-stagger` of the scene timeline.
- Pinned scenes (≥ `--breakpoint-pin`): S1 to S6, start `top top`, end `--motion-pin-end`.
- Unpinned scrubs (< `--breakpoint-pin`, and S7 at every width): start `--motion-trigger-start-phone`, end `--motion-trigger-end-phone`.

## 3. Assembly grammar

1. z0 ground settles first.
2. z1 cut-outs enter from `--motion-enter-max`.
3. z2 plates and labels enter.
4. z3 tape, arrows and stamps enter from `--motion-enter-min` and land last.

- Each piece enters with translate3d, rotation up to `--motion-rotate-max`, and opacity 0 to 1.
- Disassembly is the same timeline in reverse, so tape lifts first (SAC-03).
- Assembled state is the HTML and CSS default; JS sets the start state only when it runs (TM-ASM).
- Text inside a plate does not move relative to its plate.

## 4. Scene choreography

| Scene | Assemble | Disassemble | Pin |
|---|---|---|---|
| S1 Hero paper eye | Eye layers in from the edges, iris turns, gold sun rises in the pupil (Three.js), title plate lands, CTAs land, tape last | Tape lifts, eye layers fan apart in Z | Yes, ≥ 768px |
| S2 Why it matters | Morning view folds down (rotateX), two gold labels pin on | Labels peel, view folds up | Yes |
| S3 How it works | Step cards deal from a stack, arrow draws through its mask | Arrow erases, cards gather into the stack | Yes |
| S4 Myths and facts | Cards place in pairs; flip and stamp are UI transitions, not scroll | Cards slide out | Yes |
| S5 Stories | Family plate and sampaguita layers in, quote plate taped | Tape lifts, layers drift apart | Yes |
| S6 Refer | Frame pieces only; the form never moves; gold tab on call button | Frame pieces slide out | Yes, form static |
| S7 Back page | Doves and seals settle, colophon lines print in order | Reverse on scroll up | Never |

- Focus inside S6 pauses the S6 timeline (AC-07).
- Tabbing into a pinned scene scrolls it to the assembled state.
- Back and forward restore scroll and set passed scenes to assembled without replay (R11).

## 5. Companions

### Dove (M-DOVE, SC-DOVE)

- Layered SVG: body plus two wing parts (D22).
- The dove follows a scroll-mapped path across each scene.
- Flap phase advances with scroll distance: one full cycle per `--motion-dove-flap-distance` (D34).
- Wings rotate up to ±`--motion-dove-wing-max`.
- Flap rate follows scroll velocity because phase follows distance (R5).
- When scroll stops, wings ease to 0deg through the `--motion-scrub` smoothing and then hold.
- The dove never moves without scroll.

### Sampaguita (M-PETAL, SC-PETAL)

- Scene progress maps to translate 0 to `--motion-petal-drift-max` and rotate ±`--motion-petal-rotate-max`.
- No idle motion (R6).

## 6. Reduced motion intent

- Lenis off, native scroll.
- No pin, no parallax, no tilt.
- Every scene shows its assembled state.
- Dove static with wings at 0deg. Petals static.
- Hero shows poster `12-paper-eye.webp`, no WebGL.
- Myth flip swaps faces without rotation. Stamp is shown.
- Route change is an instant swap. Panel opens instantly. No ripple.

## 7. Failure intent

- JS fails: assembled HTML scenes, all text visible (SAC-11).
- WebGL fails: poster eye.
- Interrupted route fade: the new route wins and the fade restarts from the current opacity.
