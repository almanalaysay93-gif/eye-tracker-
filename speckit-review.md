# Speckit Theme Review

Release reviewed: TD-2.0.0
Date: 2026-12-22
Input: `.designme/brief.json` plus `.designme/thesis-draft.md`, approved 2026-12-22 (D1, Q1 to Q4, Q3 changed 2026-12-22).
Reviewed files: `speckit-theme-design/` five files plus `speckit-lock-checklist.md`.

## Attempt 1

| ID | Severity | File and line | Rule | Problem | Fix | Owner | Retest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| I1 | Minor | spec.md line 46 and line 113 | Consistency, check 3 | `--duration-spread-turn` "replaces" `--duration-spread-snap`, but the retired-token list did not name `--duration-spread-snap` | Add `--duration-spread-snap` to the retired list | speckit-theme-builder | grep both lines agree |

Verdict attempt 1: FAIL — fixes for speckit-theme-builder.

## Attempt 2

Hashes reviewed are the ones in `speckit-lock-checklist.md`. I1 is fixed at spec.md line 46.

### Per file

| File | Result | Evidence |
| --- | --- | --- |
| project_context.md | PASS | real stack facts, TD-D1 to TD-D12 with sources, no open design question, DP audit |
| constitution.md | PASS | banned list verbatim, two fonts, no Inter, transform/opacity, LCP/CLS/INP, Three.js limits |
| spec.md | PASS | literal values only in section 2, 10 section specs, 7-component state matrix, MO-1 to MO-8 with reduced mappings, AC-1 to AC-17 |
| plan.md | PASS | phases A to E, three token layers, rendering decision, database N/A, compliance table |
| tasks.md | PASS | T001 to T018 in order, four stories, backward dependencies |

### Per check

| Check | Result | Note |
| --- | --- | --- |
| 1 Completeness | PASS | |
| 2 Source and scope | PASS | Q3 change traced to the user decision. Desk tone picked from brief candidates with measured contrast. New copy from brief.heroBeat |
| 3 Consistency | PASS | after I1 |
| 4 Constitution | PASS | gold decorative never carries text on green (2.55:1 measured) |
| 5 Section quality | PASS | |
| 6 Component states | PASS | N/A cells carry scope reasons |
| 7 Motion and responsive | PASS | lens turn capped at 5 s, so no pause control is needed. Existing breakpoints only |
| 8 Traceability | PASS | |
| 9 Release sequencing | PASS | T012 before T015 and T016. T016 PASS before T017. T018 is the exporter's own lock |
| DP01 to DP20 | PASS | each ID in all five files |

### Notes for the coordinator (not blocking)

- CF-1: `refer.reassuranceBanner` "anytime" is removed by SEC-REF-1 to respect Q4.
- CF-2: Filipino text for new keys needs the `fil.ts` owner.
- Assumption: Pillow is present for seal conversion. T005 verifies.

## Final verdict

PASS to Wave 2
