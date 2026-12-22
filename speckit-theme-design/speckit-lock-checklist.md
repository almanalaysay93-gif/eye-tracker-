# Speckit Lock Checklist

Release: TD-2.0.0
Date: 2026-12-22
Input: `.designme/brief.json` plus `.designme/thesis-draft.md`, approved 2026-12-22 (D1, Q1 to Q4, Q3 changed 2026-12-22 to one subtle Three.js accent).
This checklist is the builder's self-check. It is not review approval.

## Baseline hashes (SHA-256, after repair of review issue I1)

| File | SHA-256 |
| --- | --- |
| project_context.md | d21df8cc6ed48092fae7a2480d530dc506407a4f42ae7c609cfbdb214fe11160 |
| constitution.md | 71934a7187409d95a93e341aa92cb1423c70cfbc0f8dc6c5ed3c6a5b327b7209 |
| spec.md | 93f434bf6f99cd3b21ef1167e8d556d3674df2ff0c1113a70ec7df85fc4f46c6 |
| plan.md | 12b0d16b43c1d14575ee70e1154db6242aafd527e2c60c460089139f90868986 |
| tasks.md | 7ade9aae258bbeb66cd2a8a3af12281fd2a3c336aa472b6034946febeb898153 |

## Checks

| Check | Result | Note |
| --- | --- | --- |
| All five files present, same release and input identity | PASS | TD-2.0.0 in all five |
| project_context sections 1 to 9 | PASS | open questions: none for design values |
| constitution rules and banned list verbatim | PASS | C2 |
| spec tokens, sections, components, motion, responsive, a11y, acceptance | PASS | AC-1 to AC-17 |
| plan phases A to E, token layers, rendering, database N/A | PASS | |
| tasks T001 to T018 with Do, Files, Acceptance, Depends on | PASS | backward dependencies only |
| Provenance of every design value | PASS | TD-D1 to TD-D12; TD-D11 desk chosen from brief candidates with measured reason |
| Literal values only in spec section 2 tables | PASS | |
| Component state coverage with N/A reasons | PASS | spec section 6 |
| Reduced mapping for every motion | PASS | MO-1 to MO-8 |
| Story and task traceability | PASS | US-1 to US-4 |
| Scope (no backend) | PASS | |
| Placeholders, TODO, lorem ipsum | PASS | none |
| DP01 to DP20 five-file trace | PASS | context section 9, constitution C9, spec items, plan section 8, tasks DP tags |
| Q3 change applied in all five files | PASS | TD-D8, C4, SEC-02, MO-8, WEBGL-LENS, AC-17, plan 6, T008, T011, T012, T015 |
