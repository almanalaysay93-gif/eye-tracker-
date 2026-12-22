# Voice

Owner: Agent 9 (Content Voice).
Phase 3 task: `T015`.
Date: 2026-12-22.
Sources: `src/shared/i18n/en.ts` and `src/shared/i18n/fil.ts` (161 keys each).

## Voice rules

1. Speak to a grieving family member, one person at a time.
2. Offer condolence before any request (`A9-1`).
3. Use plain words and short sentences.
4. State a fact only when the approved brief supports it.
5. Never press for a decision. Describe the 12-hour guidance as help to protect tissue, not as a deadline (`A9-5`).
6. Write validation messages as requests that begin with "Please" (EN) or "Paki-" with `po` (FIL). Never blame the reader (`A9-5`).
7. In Filipino, use `po` and `opo` and the respectful `ninyo` and `inyo` (`A9-4`).
8. Use no em dashes, no en dashes, and no sales words.

## Word counts per spread (`A9-2`, `A9-3`)

Headline limit: 4 to 8 words in EN, at most 10 words in FIL.
Body limit: 45 to 60 words in at most 2 paragraphs or 3 short steps.
Labels, eyebrows, stat captions, and the next-chapter link are not body copy.

| Spread | EN headline | EN body | FIL headline | FIL body | Result |
| --- | --- | --- | --- | --- | --- |
| 01 Condolence | 6 | 45 | 5 | 47 | `PASS` |
| 02 Sight | 5 | 46 | 5 | 45 | `PASS` |
| 03 Dignity | 5 | 46 | 7 | 45 | `PASS` |
| 04 Cost and law | 5 | 47 | 6 | 48 | `PASS` |
| 05 Timing | 5 | 48 | 5 | 54 | `PASS` |
| 06 Refer | 6 | 45 | 7 | 45 | `PASS` |

Before this task, EN spreads 02, 03, 04, and 06 and FIL spreads 04 and 06 were under 45 words.

## Filipino tone audit (`A9-4`)

- `po` or `pong` appears 60 times in `fil.ts`.
- `opo` opens the family consent statement: "Opo, pinatutunayan ko na sumasang-ayon ang aming pamilya...".
- Every validation message uses `Paki-` and `po`, for example "Pakikumpirma po ang pahintulot...".
- The word `bulag` (blind) was replaced with `mga naghihintay` (those who are waiting), because it is gentler.

## Claims removed

| Old text | Reason | New text |
| --- | --- | --- |
| "Our team stands ready day and night" / "araw at gabi" | The brief does not confirm 24-hour staffing. | "Our team stands ready to answer your questions..." |
| "SPMC SHARE 24/7 Hotline" | Same reason. | "SPMC SHARE Coordinator Hotline" |

The owner must confirm before any 24-hour claim returns.

## Punctuation

All 12 em dashes in the copy were replaced with commas, periods, or `|` in page titles.

## Banned words

A scan for `seamless`, `cutting-edge`, `revolutionary`, `empower`, `unlock`, `leverage`, `game changer`, `innovative`, `world-class`, `synergy`, `next-gen`, `robust`, `journey`, `elevate`, and `transform` found 0 hits in EN and FIL.

## Email exclusion

The copy contains no coordinator email address.
The only `@` text is the format example `name@example.com`.

## Evidence

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Exit `0`, so EN and FIL keys match |
| `npm run lint:architecture` | `PASSED`, 0 forbidden strings |
| `npx vitest run` | 43 of 43 pass |
| Word-count script | All 12 spread rows inside the limits |

## Open item for the owner

`V1`: The copy names Republic Act 7885 next to Republic Act 7170, as the brief directs.
The owner should confirm that RA 7885 is the correct second law before launch.
