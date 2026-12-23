# Lock checklist: theme TD-3.1.0

Date: 2026-12-23.
Builder checklist only. It is not review approval.

## Baseline (SHA-256, first 16 hex)

| File | Hash |
|---|---|
| project_context.md | 5deed83cb422a597 |
| constitution.md | 011312d0f6ff0f71 |
| spec.md | c32b049928cb8215 |
| plan.md | 46a0b7dd50434c52 |
| tasks.md | 3afc5c434e050da9 |

## Checks

| Check | Result | Note |
|---|---|---|
| All required sections in five files | PASS | Per builder contract sections 1 to 5 |
| Same version and brief identity | PASS | TD-3.1.0, D1 to D35, R1 to R11 |
| Provenance of every value | PASS | Flap distance from D34, phone and S7 start/end from D35 |
| Token consistency, raw values only in token tables | PASS | grep: no hex in plan.md or tasks.md |
| Component states, 7 components x 8 states | PASS | Spec section 6, N/A cells give reasons |
| Reduced-motion mapping for every animation | PASS | Spec section 7 |
| Tasks T001 to T018, stories US-1 to US-4 | PASS | 18 rows, sequential dependencies |
| Scope: no backend | PASS | Database marked Not Applicable |
| Placeholders, banned content | PASS | grep: no TODO, lorem, [___] outside the banned-list quote |
| Coordinator emails absent | PASS | grep: no email address |
| Lock status | PASS | LOCKED, NQ-1 and NQ-2 closed |

## DP01 to DP20 traceability

| DP | Context §8 | Spec | Tasks |
|---|---|---|---|
| DP01 | Yes | AC-03 | T008 |
| DP02 | Yes | AC-18 | T010 |
| DP03 | Yes | AC-01 | T007 |
| DP04 | Yes | Typography | T016 |
| DP05 | Yes | AC-09 | T003 |
| DP06 | Yes | AC-07 | T008 |
| DP07 | Yes | AC-01 | T007 |
| DP08 | Yes | AC-20 | T008 |
| DP09 | Yes | AC-01 | T007 |
| DP10 | Yes | AC-18 | T009 |
| DP11 | Yes | AC-18 | T009 |
| DP12 | Yes | AC-17 | T005 |
| DP13 | Yes | AC-16 | T002 |
| DP14 | Yes | AC-10 | T009 |
| DP15 | Yes | AC-12 | T014 |
| DP16 | Yes | AC-12 | T013 |
| DP17 | Yes | AC-03 | T008 |
| DP18 | Yes | AC-15 | T016 |
| DP19 | Yes | AC-02 | T005 |
| DP20 | Yes | AC-11 | T011 |
