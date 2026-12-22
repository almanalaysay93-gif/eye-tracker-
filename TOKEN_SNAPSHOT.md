# Token Snapshot

Owner: Agent 12 (Token Snapshotter).
Phase 3 task: `T013`.
Date: 2026-12-22.

## Token baseline

| Item | Value |
| --- | --- |
| Source | `src/styles/tokens.css` |
| SHA-256 | `c0fbb3eb0cf6ec14af727077303fb0ff5da19fc95bd27eb51addc8e942082347` |
| Custom properties | 110 |
| `lint:tokens` | `PASS` (71 consumer files, 0 hardcoded color or spacing values) |

The token file did not change during `T004` to `T013`.
Repairs in this phase used existing tokens only.

## Captures

Command: `node scripts/snapshot.mjs phase3` against `vite preview` with reduced motion on.
Folder: `.buildme/snapshots/phase3/`.

| Width | Language | `/` | `/refer` | `/thank-you` |
| --- | --- | --- | --- | --- |
| `1440px` | EN | `1440-en-home.png` | `1440-en-refer.png` | `1440-en-thank-you.png` |
| `1440px` | FIL | `1440-fil-home.png` | `1440-fil-refer.png` | `1440-fil-thank-you.png` |
| `390px` | EN | `390-en-home.png` | `390-en-refer.png` | `390-en-thank-you.png` |
| `390px` | FIL | `390-fil-home.png` | `390-fil-refer.png` | `390-fil-thank-you.png` |

Each capture shows `<html lang>` equal to the chosen language and the translated `<h1>` (`summary.json`).
`/thank-you` captures show the neutral state, because no referral was sent in the capture run.

## Visual drift found and repaired

| ID | Drift | Repair |
| --- | --- | --- |
| `V1` | Rail pills compressed against their borders at `1440px`. | Pills do not shrink. |
| `V2` | At `1024px` to `1439px` the 6 pills did not fit, mostly in FIL. | The rail uses the full width, and the 3 rail controls show icons only in that range. |
| `V3` | Group 1 legend overlapped its description on `/refer`. | Fixed in `T004` (`BUG5`). |

## Phase 5 refresh

`T020` reruns `node scripts/snapshot.mjs phase5` on the final prerendered build and compares the SHA-256 and the captures with this baseline.

## Phase 5 snapshot (`T020`)

Command: `node scripts/snapshot.mjs phase5` on the final prerendered build.
Folder: `.buildme/snapshots/phase5/` (12 captures, same matrix as Phase 3).

| Item | Phase 3 | Phase 5 | Result |
| --- | --- | --- | --- |
| `tokens.css` SHA-256 | `c0fbb3eb...2347` | `c0fbb3eb...2347` | No drift |
| Custom properties | 110 | 110 | No drift |

Visible changes since Phase 3 come from copy (`T015`) and the rail repair (`V1`, `V2`), not from tokens.
A review of `390-fil-refer.png` showed no clipping and no overlap.
