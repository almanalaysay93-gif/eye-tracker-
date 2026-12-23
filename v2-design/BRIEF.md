# Website brief

Status: DRAFT. Awaiting user confirmation of open questions Q1 to Q7 in `brief.json`.

## Institution and goal

- Name: SHARE Eye Donation (Southern Philippines Medical Center).
- Purpose and audience: Explain eye donation and move families, nurses and doctors to refer a donor. English and Tagalog.
- Primary action and destination: "Refer a donor" opens the 9-field referral form. The form sends to the existing Apps Script endpoint.
- Approved copy and factual sources: Reuse v1 copy in `src/shared/i18n/en.ts` and `fil.ts`. Myth and fact text needs sign-off (Q4).

## Story and visual direction

- Desired feeling and style: Warm, dignified, hopeful. Vox paper-cut collage on light newsprint (D1, D6).
- Ordered sections (D7):
  1. Hero paper eye, title "Give the gift of sight" (D9).
  2. Why it matters.
  3. How it works.
  4. Myths and facts.
  5. Stories.
  6. Refer a donor form.
  7. Back page colophon.
- Motion: Every paper piece is a parallax layer. Each scene assembles on scroll in and disassembles on scroll out (D10).
- Reference sites: Vox paper-cut explainers and pinned scrollytelling. These notes are from general knowledge and are not verified.
- Brand colors and typography: Teal, white and gold only (D8). Existing tokens in `src/styles/tokens.css`. No dark backgrounds.
- Photos versus stylized visuals: Cut-outs from `D:\Downloads\New folder (9)` plus code-drawn tape, labels, arrows and halftone (D4). The files are paper-art illustrations, not photographs (Q1, Q2).
- Available images and permissions: 14 WebP files. The user has the rights (A7).

## Delivery constraints

- Target repository and framework: Same repo, Vite 6, React 19, TypeScript (A6).
- Devices, browsers and hosting: Phone first, evergreen browsers, GitHub Pages `/eye-tracker-/`, v2 replaces v1 (D2).
- Accessibility and reduced-motion treatment: WCAG 2.2 AA, all text in HTML, full keyboard (A5). Reduced motion shows static collages (A2).
- Performance targets: Phone LCP under 2.5 s, about 250 KB gzip JS, lazy hero WebGL with static fallback (A1).
- Use: Non-commercial public health service.
- motion-web: excluded.
- Asset license policy: CC0 or MIT tools only. GSAP and Lenis need approval (Q5).

## Unresolved choices

See `openQuestions` Q1 to Q7 in `brief.json`.

## Confirmation record

Not confirmed. The user must fill this in.
