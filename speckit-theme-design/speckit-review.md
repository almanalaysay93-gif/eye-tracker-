# Speckit review: theme TD-3.1.0

Reviewer: speckit-theme-reviewer (independent, fresh read of contract).
Review attempt: 1 of 2.
Date: 2026-12-23.
Inputs: `docs/v2-papercut-design-brief.md` D1 to D35, R1 to R11; `v2-design/*`; `v2-design/eye_donation_database.md`; `src/styles/tokens.css`; assets in `D:\Downloads\New folder (9)`.
Prior review conclusions were not used. The previous review was archived outside the repo.

## Reviewed files (SHA-256, first 16 hex)

| File | Hash |
|---|---|
| project_context.md | 5deed83cb422a597 |
| constitution.md | 011312d0f6ff0f71 |
| spec.md | c32b049928cb8215 |
| plan.md | 46a0b7dd50434c52 |
| tasks.md | 3afc5c434e050da9 |
| speckit-lock-checklist.md | 35e369992508df12 |

## Per file

| File | Result | Evidence |
|---|---|---|
| project_context.md | PASS | Status LOCKED, section 10 NQ-1 closed by D34, NQ-2 closed by D35, DP01 to DP20 present (20 rows) |
| constitution.md | PASS | TD-3.1.0, LOCKED, "lorem" appears only inside the banned-list quote |
| spec.md | PASS | New tokens `--motion-dove-flap-distance` 25vh (D34), `--motion-trigger-start-phone` top 85%, `--motion-trigger-end-phone` top 35% (D35), `--motion-scrub` 0.6 (R7, D35); M-DOVE, SEC-S7 and < 768px row reference them; no OPEN QUESTION left |
| plan.md | PASS | TD-3.1.0, LOCKED, no raw hex |
| tasks.md | PASS | T001 to T018 sequential, US-1 to US-4, T001 gate "no open question" now satisfied |

## Per check

| Check | Result | Evidence |
|---|---|---|
| 1 Completeness | PASS | Five files, same version TD-3.1.0, LOCKED, no TODO, [___] or OPEN QUESTION |
| 2 Source and scope | PASS | Every motion value traces to R1 to R11, D34 or D35; database Not Applicable; no backend |
| 3 Consistency | PASS | All `--` tokens resolve in spec token tables or existing `src/styles/tokens.css`; D34 25% viewport height equals 25vh |
| 4 Constitution | PASS | No hex in plan, tasks or constitution; no email address in any file |
| 5 Section quality | PASS | SEC-S1 to SEC-S7 keep ID, copy ref, plate, motion, mobile, AC |
| 6 Component state matrix | PASS | 7 components x 8 states, N/A cells have reasons (spec section 6) |
| 7 Motion and responsive | PASS | Every M-* has reduced-motion mapping; 320, 768, 1024, 1440 covered; phone triggers now concrete |
| 8 Plan/task traceability | PASS | Phases A to E, T001 to T018, DP01 to DP20 traced in lock checklist |
| 9 Release sequencing | PASS | T012 before T013 to T016; T017 after T016 PASS; T018 is exporter lock |

## Issues

None. R-T1 is closed by D34. R-T2 is closed by D35.

Observation (not blocking): plates 10 to 13 and 22 are not yet in the repo; T005 imports them to `public/plates/v2/*` from the approved asset folder.

## Verdict

PASS to Wave 2.
