# Claude handoff | SHARE Eye Donation v2 | 2026-12-23

Resume in D:\al ai\projects\eye-donation-referral on feat/v2-papercut. HEAD b15c7b7. All v2 changes are local, unstaged and uncommitted. Preserve the working tree including untracked files. Do not reset, clean, stage, commit, push or deploy. User requested handoff only. Wait for the next instruction.

Preview verified HTTP 200 at http://localhost:4186/eye-tracker-/ . This is the built site. Rebuild to see new edits. Read HANDOFF_ASTRA_6_3.md for the baseline, docs/v2-papercut-design-brief.md and both speckit folders for constraints. HANDOFF_OPUS_5_5.md predates this work. Later user choices below supersede earlier design directions.

## Latest user decisions

- The user meant the large outer panels behind the text on pages 2, 5 and 7. Keep torn newsprint, offset green or gold stock, tape, double rules and two shadows. See pc-folio in src/features/magazine/styles/papercut.css and the scene components. Pages 3 and 4 share this treatment. Compare v2-design/qa/garden/folio.png and folio-390-{2,5,7}.png. User has not yet approved the latest visuals.
- Keep the paper treatment across all routes. src/app/styles/paper.css controls data-paper sheets. Form fields must stay stable. src/shared/ui/ui.css and Seal.tsx handle the paper masthead, enlarged logos and removal of white backings. Preserve official seal art.
- Alternate art and copy on scenes 2 through 7. All ten myth and fact pairs stay visible in both languages. Do not restore flip cards. S6 uses public/papercut/referral-team.webp and links to /refer. Keep the large borderless cutouts in components/EditorialCutout.tsx.
- Maintain the layered cream, gold and green dove in components/Dove.tsx. motion/themeMotion.ts draws a Z then a mirrored Z with an edge climb. Keep the scene counter, reduced motion and lazy WebGL. webgl/sampaguita.ts drives the branches on both sides. v2-design/hyperframes contains the separate six-second preview and still generator. The website uses scroll, not video playback.

## Verification and open items

Latest local run passed TypeScript, both lints, 67 tests, production build and CSP prerender with empty forbiddenHits. Logs in v2-design/qa/garden/layout-tests.log and v2-design/qa/garden-build.log. Browser checks live in v2-design/qa/garden. folio.mjs checks the latest Filipino screens. Older screenshots and performance numbers predate recent visual edits. Recheck phone text near fixed nav and dove, field INP and accessibility before final lock. No clinical approval for SHARE-REVIEW copy. No release authorization.

From Git Bash in project root run

    export MSYS_NO_PATHCONV=1 BASE_PATH=/eye-tracker-/ SITE_URL=https://almanalaysay93-gif.github.io/eye-tracker-
    npx tsc --noEmit && npm run -s lint:architecture && npm run -s lint:tokens && npx vitest run
    npm run -s build && META_CSP=1 node scripts/prerender.mjs
    npm run -s preview -- --port 4186 --strictPort

Start preview only if stopped. Keep coordinator addresses, .env and apps-script/Code.gs private. Scan dist and staged files before release. Keep handoffs, QA, design and planning artifacts local pending user decision. Avoid git add -A. Three.js imports must remain dynamic under src/features/magazine/webgl. Tokens belong in src/styles/tokens.css.
