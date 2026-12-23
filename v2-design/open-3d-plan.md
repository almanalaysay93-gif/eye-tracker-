# Open 3D plan

## Decision

Use the procedural Three.js eye in `img2threejs/paperEye.js`.
Do not use a cloud image-to-3D service.
The procedural model has 1136 triangles, which is far below the 20000 budget.

## Scene

- One `WebGLRenderer` with `alpha: true`, so the newsprint ground shows through.
- Pixel ratio: `Math.min(devicePixelRatio, 2)`.
- Lights: one ambient light and one directional light from the upper left, to match the paper shadows of the source.
- Camera: perspective, 30° field of view, slow pointer parallax of ±4°.

## Scroll states

1. Exploded: `setAssembly(eye, 0)`, lids closed, petals folded.
2. Assembly: `t` goes from 0 to 1 over the first section.
3. Lid open: `open` goes from 0 to 1.
4. Iris unfurl: `u` goes from 0 to 1.
5. Hold: assembled eye with a slow pointer tilt.

## Performance

- Render only while the canvas is in view, with an IntersectionObserver.
- Stop the loop on `visibilitychange` to hidden.
- Show `12-paper-eye.webp` when WebGL fails or reduced motion is on.
