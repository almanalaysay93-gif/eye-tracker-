# UX Laws Audit

Owner: Agent 4 (UI/UX Auditor).
Task: `T007`.
Date: 2026-12-22.
Build: local `vite preview` on `http://localhost:4319`, viewports `1440x900` and `390x844`.

## Method

The audit used three probe scripts on the built site:

- `tests/e2e/ux-measure.e2e.mjs` measures interactive targets, clipped text, and page overflow on `/`, `/refer`, `/thank-you`, and a 404 path.
- `tests/e2e/ux-laws.e2e.mjs` counts header controls, filled primary CTAs, rail controls, the folio text, the language switch time, and the field order.
- `tests/e2e/offline-queue.e2e.mjs` and `tests/e2e/magazine-motion.e2e.mjs` cover the offline, success handoff, motion, and reduced-motion states.

## Findings and repairs

| ID | Finding | Owner | Repair | Re-audit |
| --- | --- | --- | --- | --- |
| `F1` | At `1440px` the rail controls "Previous chapter", "Next chapter", and "Resume Motion" clipped their labels. | Agent 2 | Rail controls and pills no longer shrink. The rail uses the full width from `1024px`. From `1024px` to `1439px` the 3 rail controls show icons only, with the same `aria-label`. | All 6 pills fit and 0 controls clip at `1024`, `1280`, `1439`, `1440`, and `1920px` in EN and FIL. |
| `F2` | At `390px` the top bar brand "SHARE Eye Donation" clipped on `/refer`, `/thank-you`, and 404. | Agent 2 | Below `480px` the brand text wraps. | 0 clipped controls. |
| `F3` | `/refer` crashed with React error 185 (update depth exceeded) because the connectivity snapshot was not stable. | Agent 17 | The form reads connectivity through `useConnectivity` with state and a subscription. | `/refer` renders with 0 page errors. |
| `F4` | The group 1 legend overlapped its description. | Agent 17 | The legend now floats full width above the description. | Visual check at `390px` shows no overlap. |

## Law grades

| # | Law | Grade | Evidence |
| --- | --- | --- | --- |
| 1 | Fitts's Law | Met | 0 interactive targets under `44x44px` on all 4 routes at both widths. The submit CTA is `52px` high and full width. |
| 2 | Hick's Law | Met | 3 header controls on every route. 1 filled primary CTA in the viewport on `/` and on `/thank-you`. `/refer` has 1 filled submit button. |
| 3 | Jakob's Law | Met | Brand link top left, utilities top right, native `<form>`, `<label>`, `<fieldset>`, `<legend>`, and a `tel:` anchor. Pointer drag is not intercepted. |
| 4 | Miller's Law | Met | 6 spreads, 3 form groups with 3, 4, and 2 fields, 3 next steps on `/thank-you`. |
| 5 | Tesler's Law | Met | The system normalizes phone numbers, saves the draft, deduplicates by `requestId`, queues offline, and routes email server-side. |
| 6 | Aesthetic-Usability Effect | Met | Token-only styling (`lint:tokens` passes). Captures at both widths show the forest green, white, and antique gold system. |
| 7 | Doherty Threshold | Met | EN to FIL switch took `59ms` at `1440px` and `50ms` at `390px`. The submit button shows "Sending" in the same frame as the click. `three` is not requested on `/refer`. |
| 8 | Peak-End Rule | Met | Success and offline-queued submits land on `/thank-you`. A failed send shows a calm retry panel and the hotline, and keeps all entered data. |
| 9 | Serial Position Effect | Met | `/refer` starts with `refer-patient-full-name` and ends with `refer-privacy-consent` before submit. Spread 01 opens with the "Refer a Loved One" CTA. |
| 10 | Von Restorff Effect | Met | 1 filled glimmer CTA per viewport on `/`. The top bar "Refer Now" is outlined. Glimmer stops under reduced motion (`animationName: none`). |
| 11 | Pareto Principle | Met | The router has `/`, `/refer`, `/thank-you`, and a 404 fallback only. |
| 12 | Occam's Razor | Met | Vite static site, one Apps Script file, CSS scroll snap, plain text location, no screening logic. |
| 13 | Postel's Law | Met | The form accepts `0949 683 6024` and `+63 949 683 6024` forms. Unit tests for the normalizer are scheduled in `T009`. |
| 14 | Zeigarnik Effect | Met | Rail folio shows `01 / 06`. The form header shows `n / 3` group progress and marks done groups. A restored draft shows a notice. |

## States checked

| State | Route | Result |
| --- | --- | --- |
| Loading | all | Lazy route fallback renders a status message. |
| Empty submit | `/refer` | Error summary with 9 links, focus moves to the summary. |
| Field error | `/refer` | Inline error above the hint, `aria-invalid` and `aria-describedby` set. |
| Draft restore | `/refer` | Values restored after reload, notice shown, Clear Draft resets. |
| Network error and retry | `/refer` | Error panel takes focus, button reads "Try Again". |
| Offline | `/refer` | Offline notice shown, submit queues and navigates to `/thank-you`. |
| Success | `/thank-you` | Confirmation sheet with the coordinator call button. |
| Not found | `/nope` | 404 sheet with home link and hotline. |
| Reduced motion | `/` | Static backdrop, no `three` request, glimmer frozen. |

## Mobile rail

At `390px` the rail shows 4 controls and the `01 / 06` chapter menu trigger.

## Result

0 unresolved `Violated` items across all 14 laws.
