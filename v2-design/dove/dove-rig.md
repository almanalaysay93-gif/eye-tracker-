# Dove rig

Source: `14-doves.webp`.
Rig file: `dove.svg` (viewBox 240 x 160, head to the right).

## Groups and pivots

| Group | Pivot (viewBox) | Motion |
|---|---|---|
| `far-wing` | 118 72 | rotate, phase offset 0.15 cycle, amplitude 0.8 of near wing |
| `tail` | 70 92 | rotate ±6°, follows flap with phase offset 0.25 cycle |
| `body` | none | translate and bob only |
| `near-wing` | 128 76 | rotate ±35° |

Each group has `transform-origin` set to its pivot.
Paint order is far wing, tail, body, near wing.

## Flap

- Flap phase: `phase = scrollY / (0.25 * innerHeight)`.
- Near wing angle: `35 * sin(phase * 2π)` degrees.
- Far wing angle: `28 * sin((phase - 0.15) * 2π)` degrees.
- Tail angle: `6 * sin((phase - 0.25) * 2π)` degrees.
- Body bob: `translateY(3 * sin(phase * 2π + π/2))` px.

One flap cycle is one quarter of the viewport height of scroll.

## Follow on scroll (R5, D34)

- The dove is a fixed overlay in all sections.
- Target Y follows scroll progress across the page. Target X drifts on a slow sine.
- Ease the position toward the target with a factor of 0.12 for each frame.
- With no scroll for 1.5 s, the flap continues at a slow idle of 0.5 cycle per second with half amplitude.
- With `prefers-reduced-motion: reduce`, show the static SVG and do not flap.
- Apply transforms with `transform` and `rotate` only, so the browser composites them on the GPU.
