# img2threejs report: paper eye

Source: `D:/Downloads/New folder (9)/12-paper-eye.webp`.
Output: `paperEye.js`, an ES module that imports only from `three`.
The model is deterministic and uses no textures.

## Result (pass 3, final)

- Triangles: 1952 (budget 20000). Count is the same open and closed.
- Layers: outerLeaf, sclera, irisBase, goldRim, irisOuterPetals, irisInnerPetals, pupil, upperLid, lowerLid.
- The API is unchanged: `setAssembly`, `setLidOpen`, `setIrisUnfurl`, `triangleCount`.

## Pass 2 changes

- G1 closed: the outer iris has 60 petals in two interleaved tiers, with sage under green.
- G2 closed: each lid band is a strip with all vertices in x from -1 to 1, so it ends at the almond corners.
- G3 closed: the iris radius is 0.43 of the half width, as in the source.
- G4 closed: `setLidOpen` moves the inner edge of each band along its arc toward the centre line. The sage band closes first, then gold, then forest.

## Render check

Pass 2 rendered in headless Chromium 1248 with SwiftShader WebGL.
The file is `img2threejs-passes/pass-2-render.png`.
It shows the reference, the open eye, a half-closed state, and an exploded state.

## Pass 3 changes

- G5 closed: petals unfurl by scale and swirl, and stay flat in their layer. A test at unfurl 0, 0.3, 0.6, and 1 gave a maximum petal z of 0.092, below the lid z of 0.14.
- G6 closed: each petal has a vertex-colour gradient from 0.62 at the base to 1.0 at the tip.
- G7 closed: the outer leaf is three tapered green sheets, skewed in opposite directions.

The pass 3 render is `img2threejs-passes/pass-3-render.png`.

## Residual items

- R1: The taper of the outer leaf is subtle at render scale.
- R2: The petals cast no shadows. Shadow maps are off to keep the frame budget.

Fallback image for no WebGL or reduced motion: `12-paper-eye.webp`.
