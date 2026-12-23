# Wave 4 visual review

Status remains open. SHARE must approve the clinical copy marked [SHARE-REVIEW] before launch. AC-13 also needs field INP.

The [scene sheet](../../v2-design/qa/wave4/sheet.png) shows the seven scenes on phone and desktop. The hero tape now sits on the title plate edge. The dove stays in the right margin. The round controls display the scene number. On small screens, fixed controls can still cover text as it passes beneath them.

The [eye comparison](../../v2-design/qa/wave4/comparison.png) shows the reference on the left and the assembled renderer on the right. Both procedural versions use 30 outer, 30 offset and 28 inner petals. The rendered eye has less shading than the poster. The phone timeline now ends with the iris open. The renderer uses the latest scene position after it loads.

The review found no banned purple gradient, generic three-card hero, imitation glass, emoji icons or placeholder copy in the sampled scenes. The confirmation reference uses tabular numbers. Navigation art uses the specified paper SVG files in public/papercut with empty alt text and aria-hidden. Check the separate AC-17 public/icons rule before lock.

TypeScript, both lints, 67 tests, the production build and CSP prerender passed. The source and distribution scans found no coordinator email matches. No release approval or export lock was issued.
