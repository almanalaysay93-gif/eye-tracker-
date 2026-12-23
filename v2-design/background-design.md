# Background design

The ground is light newsprint.
The page has no dark background.

## Layers

1. Paper: warm newsprint fill `#f4efe3` with a fine grain.
2. Halftone: a dot pattern in forest green at low opacity. It moves at 0.15 of the scroll speed.
3. Columns: faint column rules and headline blocks. They move at 0.3 of the scroll speed.
4. Paper cuts: a small number of cutout leaves and sampaguita. They move at 0.5 of the scroll speed.

## Rules

- Move layers with `translate3d` only.
- Use one `requestAnimationFrame` loop for all layers.
- With reduced motion, keep all layers still.
- Keep the halftone and column opacity low, so body text keeps a contrast of 4.5:1 or better.
- The 3D eye canvas and the dove overlay sit above layer 4.
