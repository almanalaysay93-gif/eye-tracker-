# Motion doctrine (TD-2.0.0)

Motion in this issue behaves like ink on paper.
Each motion shows reading order or position, and then it stops.

## Rules

1. Every duration comes from a token in `src/styles/tokens.css`.
2. Every motion uses `--ease-editorial`.
3. Motion runs once per spread visit, when the spread gets `share-spread--active`.
4. No motion loops. No motion runs longer than `--duration-lens-turn`.
5. The site has no pause control, so no motion may run longer than 5 s (WCAG 2.2.2).
6. Pages stay flat. No tilt, no parallax, no floating pages.
7. The only 3D is the spread-02 cornea lens (MO-8).
8. Under `prefers-reduced-motion: reduce` the token block sets every duration to `0ms`, `--distance-ink-in` to `0px` and `--scale-press` to `1`.
9. Under reduced motion Three.js does not load, and the line diagram poster shows.

## Map

The motion table is spec section 8.
`animation-plan.json` maps each MO ID to its selector or file.
