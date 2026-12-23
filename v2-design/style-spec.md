# Style spec: SHARE Eye Donation v2

Role: visual-style-agent.
Constraints: theme spec TD-3.1.0 and scroll spec SC-2.1.0 are locked.
This file adds no token values.

## 1. Style choice

- Primary style: Vox papercut explainer collage.
- Supporting style: halftone newsprint.
- No third style is allowed.

## 2. Material

- The ground is light newsprint (`--color-newsprint`) with teal halftone dots (`--color-halftone-teal`) on z0.
- Photo cut-outs have a torn white paper edge and `--shadow-torn-edge`.
- Text sits on white plates (`--surface-plate`) so text never sits on a photo.
- Tape strips use `--color-tape-gold` at 85% opacity, at a small angle, on the corners of plates.
- Code-drawn arrows, circles and labels use ink lines (`--rule-medium`).
- Buttons copy UI-preview.png: flat paper layers, a darker offset base edge, a gold swoosh highlight, a round icon disc on the left.
- Sampaguita and the dove are paper layers in every scene (D16).

## 3. Motion grammar

- Pieces enter in depth order: z0, z1, z2, z3. Tape lands last.
- Each piece starts `--motion-stagger` after the previous one.
- Entry is translate3d from 40 to 120 px, rotation up to 6deg, opacity 0 to 1, ease `power3.out`.
- Disassembly runs the same timeline in reverse, so tape lifts first.
- Only transform and opacity animate.
- The dove flaps one full cycle per 25vh of scroll, wings up to 35deg, and stops when scroll stops.
- Petals drift up to 30 px and rotate up to 10deg with scroll, with no idle motion.
- Myth cards flip in 400 ms. Routes change with a 300 ms paper fade.

## 4. Camera

- One flat stage per scene with `--perspective-stage` 1200px.
- Scroll-linked stage tilt is at most 6deg.
- Depth speeds are 0.2, 0.5, 0.8 and 1.1 for z0 to z3.
- At 768 px and wider, scenes S1 to S6 pin for +150% with scrub 0.6.
- Below 768 px, no scene pins. Scenes assemble between `top 85%` and `top 35%`.
- S7 never pins.
- The hero paper eye is the only Three.js object, with a 20k triangle cap and DPR cap 2.

## 5. Anti-slop list

- No dark backgrounds or dark mode scenes.
- No gradients, glass blur, neon glow or particle fields.
- No coral, yellow or any colour outside teal, white and gold plus the asset greens.
- No soft drop shadows. Use the torn-edge offset shadow only.
- No text on photos without a plate.
- No idle looping motion except when the user scrolls.
- No horizontal scroll.
- No more than 12 moving pieces per scene.
- No stock 3D icons or emoji.
- No rounded generic cards. Paper pieces are torn or cut.
- `--color-brand-green` and `--color-accent-gold-decorative` never carry text.
