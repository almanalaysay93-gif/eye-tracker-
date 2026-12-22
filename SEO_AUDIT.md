# SEO and AI Discoverability Audit

Owner: Agent 6 (AI Discoverability).
Phase 3 task: `T014`.
Date: 2026-12-22.

## Build-time prerender

Command: `npm run build` and then `node scripts/prerender.mjs`.
The script renders `dist/` in local Chromium with reduced motion and the EN language.
It copies the rendered `#root` markup into a static HTML file for each route.
React mounts with `createRoot` and replaces the static markup, so no hydration mismatch can occur.

| Route | File | `<h1>` | Robots | JSON-LD |
| --- | --- | --- | --- | --- |
| `/` | `dist/index.html` | With Deepest Sympathy to Your Family | `index, follow` | `MedicalWebPage` with `MedicalOrganization` publisher |
| `/refer` | `dist/refer/index.html` | Submit an Eye Donation Referral | `index, follow` | `MedicalWebPage` with `MedicalOrganization` publisher |
| `/thank-you` | `dist/thank-you/index.html` | SPMC SHARE Coordinator Support Is Ready | `noindex, nofollow` | none |

- JSON-LD names `SPMC SHARE`, Davao City, and the hotline `09496836024` only.
- `/thank-you` is rendered with empty `sessionStorage`, so it holds no reference code and no form value.
- The script removes inline `style` attributes from the static markup, because the CSP blocks them.
- The script scans every emitted file, source maps included, for coordinator emails and server-only names, and it exits `1` on any hit.
- Results: `reports/seo-static.json` (0 forbidden hits).

## Static files

| File | Content |
| --- | --- |
| `public/robots.txt` | Allows `/`, disallows `/thank-you`, and names the sitemap. |
| `public/sitemap.xml` | Lists `/` and `/refer` only. |
| `public/llms.txt` | Site summary, 2 pages, 6 key facts from the approved brief, link to the full text. |
| `public/llms-full.txt` | Full English text of the 6 chapters and the 5 referral steps. |

Neither `llms.txt` file contains a coordinator email.
Every fact in them comes from `BUILD_BRIEF.md`, `PRODUCT.md`, or the approved `en.ts` copy.

## Blocked item

`OP2`: No live site URL exists.
A sitemap needs absolute URLs, and a canonical link needs the live origin.
Until `SITE_URL` is set, the prerender script leaves `dist/sitemap.xml` out, removes the `Sitemap:` line from `dist/robots.txt`, and writes no canonical link.
Release command after `OP2`: `SITE_URL=https://<live-host> node scripts/prerender.mjs`.

## Evidence

| Check | Result |
| --- | --- |
| `node scripts/prerender.mjs` | Exit `0`, 3 routes, 0 forbidden hits |
| Each prerendered file has 1 `<h1>` | `PASS` |
| `/` and `/refer` have JSON-LD, `/thank-you` has none | `PASS` |
| `/thank-you` has `noindex, nofollow` and no `SHARE-XXXXXXXX` code | `PASS` |
| `tests/e2e/browser-qa.mjs` on the prerendered QA build | 21 of 21 `PASS` |
| First run before the inline-style fix | `B3` failed with 15 CSP inline-style violations, then passed after the fix |
| Offline queue and magazine motion E2E | `PASS` |

## Findings

| ID | Finding | Status |
| --- | --- | --- |
| `SEO1` | Lighthouse `robots-txt` failed because the SPA shell answered `/robots.txt`. | Fixed. Recheck in `T019`. |
| `SEO2` | Lighthouse `llms-txt` failed because the file did not exist. | Fixed. Recheck in `T019`. |
| `SEO3` | A host that sends unknown paths to `index.html` serves the `/` head tags on the 404 page. | Accepted. The 404 page sets its own title at runtime. |
| `SEO4` | Sitemap and canonical links wait for `OP2`. | `BLOCKED (OP2)` |
