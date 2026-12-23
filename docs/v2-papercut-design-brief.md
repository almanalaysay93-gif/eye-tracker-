# SHARE Eye Donation v2: Vox paper-cut 3D parallax brief

Date: 2026-12-23.
Status: understanding confirmed by the user.

## Goal

Build a Vox-style paper-cut animated 3D parallax website.
Every paper-cut element is a parallax layer.
Each scene assembles as the user scrolls in and disassembles as the user scrolls out.

## Decision log

| ID | Decision | Alternatives | Reason |
|---|---|---|---|
| D1 | Vox explainer paper-cut collage look | Voxel blocks, both | Fits an explainer and uses real photos |
| D2 | v2 replaces v1 at the same link | Separate /v2/, fresh concept | User choice |
| D3 | Vertical scrollytelling with pinned scenes | Horizontal, mixed | Phone and accessibility |
| D4 | Real photo cut-outs plus code-drawn labels, arrows, tape | Photos only, code only | Credible and free of licence risk |
| D5 | CSS 3D layers plus one lazy Three.js paper eye in the hero | All Three.js, all CSS | Speed and readable text |
| D6 | Newsprint look | Kraft paper, brand only | Vox look |
| D8 | Palette is teal, white and gold only (replaces D6 accent) | Coral or yellow accent | User choice (Q8) |
| D7 | Story order: hero, why it matters, how it works, myths and facts, stories, refer a donor, back page | Custom order | Follows the approved v1 order |
| D9 | Hero title stays "Give the gift of sight" | New title | User choice (Q9) |
| D10 | Paper-cut pieces assemble on scroll in and disassemble on scroll out | One-way reveal | User goal |

| D11 | User supplies more Vox-style images; agent sends a needed-asset list | Recolour 09 to 11 only | User choice (Wave 1 Q1) |
| D12 | Add `gsap` and `lenis` dependencies | No new deps | User approved (Q2) |
| D13 | Myths, facts and stories copy comes from new sourced research | User-supplied copy | User asked for research (Q3) |
| D14 | Hero paper eye rebuilt as an animated procedural 3D model (img2threejs approved) | Textured planes | User choice (Q4) |
| D15 | Keep `magazine` folder name; do not recolour sampaguita and doves | Rename, recolour | User said no (Q5) |
| D16 | Sampaguita and dove appear in every scene, animated; the dove flaps its wings and follows the scroll | Static ornaments | User choice (Q5) |

| D17 | Drop the "one donor, two people" figure; message is "eyes can be recovered after death" | Keep unsourced figure | User choice |
| D18 | Do not state an hour window; say eyes can be recovered after death and the family must call fast | 6 to 12 h figure | User choice |
| D19 | Cite RA 7170 (Organ Donation Act of 1991) | RA 7885 | User choice |
| D20 | Leave the religion myth out | Unsourced religion claim | User choice |
| D21 | New assets 15 to 32 and UI-preview.png are approved art: scene plates 15 to 22 become torn-edge framed collage pieces on light newsprint; 23 to 30 are the button and nav style; 31 and 32 are table cards | Code-only UI | User supplied |
| D22 | Dove flapping: rebuild the dove as layered SVG (body plus two wing parts) drawn from 14-doves.webp, since the asset has no wing frames | Ask for frames | Asset has fused wings |

| D23 | Drop timing card 32 | Steps card without hours | User choice (C1) |
| D24 | Agent drafts the hero sub-headline in EN and Tagalog, marked for SHARE review | User-supplied | User choice (C2) |
| D25 | Agent drafts S2 to S7 copy in EN and Tagalog from sourced research, marked for SHARE review | SHARE-supplied | User choice (C3) |
| D26 | Core claim: "One call after death can give someone their sight back." | Other wording | User choice (C4) |
| D27 | No donor age limit on the site | SHARE policy | User choice (C5) |

| D28 | `v2-design/eye_donation_database.md` (user-supplied) is the primary content source; web research is secondary | content-research.md | User supplied |
| D29 | File wins: "one donor can restore sight to two people" is used (supersedes D17) | Earlier decision | User approved X1 |
| D30 | File wins: ideal recovery within 6 hours, up to 12 to 24 hours refrigerated (supersedes D18) | Earlier decision | User approved X2 |
| D31 | File wins: religion myth 7 is used (supersedes D20) | Earlier decision | User approved X3 |
| D32 | File wins: no strict upper age limit and myth 3 are used (supersedes D27) | Earlier decision | User approved X4 |

| D33 | Technical defaults R1 to R11 approved as proposed (see below) | None | User approved |

R1 newsprint `#FAF6EC`, ink `#1F2A2A`, teal halftone 12%, gold tape `#E2B352` at 85%, torn-edge shadow 0 2px 0 15% ink.
R2 depth tier speeds 0.2 / 0.5 / 0.8 / 1.1; pieces enter from 40 to 120 px, rotate ±6°, stagger 0.06.
R3 asset dark green maps to new token `--color-ink-deep`; asset gold maps to the existing gold token; both only in tokens.css.
R4 hero eye under 20k triangles, DPR cap 2, 60 fps target, static fallback `12-paper-eye.webp`.
R5 dove flap speed follows scroll velocity and stops at rest; wings ±35°; dove follows a scroll-mapped path; static under reduced motion.
R6 sampaguita petals drift 0 to 30 px, rotate ±10° with scroll; no idle motion.
R7 at 768 px and wider: pin each scene, end +150% viewport, scrub 0.6; below 768 px: no pin, assemble on scroll into view.
R8 Lenis duration 1.1, native touch, off under reduced motion.
R9 S7 not pinned; route changes to /refer, /privacy, /thank-you use a 300 ms paper fade.
R10 round buttons 27 to 30 form scene nav plus a contents panel; myth card flip 400 ms.
R11 rebuild ScrollTriggers on crossing 768 px; back/forward restores scroll position without replaying scenes.

| D34 | NQ-1: one full dove wing flap per 25% of viewport height scrolled | None | User approved |
| D35 | NQ-2: phone (< 768 px) and S7 triggers start `top 85%`, end `top 35%`, scrub 0.6 | None | User approved |

All clinical lines from the file stay flagged for SHARE clinical review before launch.

## Constraints

- No dark backgrounds.
- Free and local tools only.
- English and Tagalog.
- Keep the referral form, Apps Script endpoint, privacy page and thank-you page.
- Coordinator emails and `apps-script/Code.gs` never appear in the public repo or build output.
- `three` is imported only by dynamic import in `src/features/magazine/webgl/**` (or its v2 equivalent).
- Tokens only in `src/styles/tokens.css`.

## Assumptions

- A1: Phone LCP under 2.5 s. The hero WebGL loads lazily and has a static fallback. The JS budget is about 250 KB gzip.
- A2: With reduced motion, the scenes render as static collages with no parallax.
- A3: Low traffic. The existing Apps Script rate limits are enough.
- A4: Form fields, the 24 h draft TTL, the CSP and the 5-year retention text stay unchanged.
- A5: WCAG 2.2 AA. All text is real HTML. Full keyboard support.
- A6: Same repo and stack. Existing tests are updated.
- A7: Photo cut-outs come from `D:\Downloads\New folder (9)`, and the user has the rights to use them.

## Wave 2 resolutions (2026-12-23)

- D36: Hero eye model accepted at pass 3 (E1); build adds lighting, paper grain and layer shadows, verified against the reference in a real browser.
- D37: OC-1 approved. Route fade, contents panel, myth flip and FACT stamp use CSS transitions with locked tokens.
- D38: OC-4a approved. Text plates drift with their tier while scrolling and stop at rest; text never moves inside its plate.
- D39: OC-2 nested layers (tier wrapper = parallax, piece = assembly, stage = tilt). OC-3 retire hingeFlip.ts and BookCover.tsx animejs use.
