# UI and UX design system (TD-2.0.0)

## Components

| ID | Implementation | Notes |
| --- | --- | --- |
| CMP-BTN-P | `GlimmerButton` variant `primary`, class `share-btn--primary` | Square corners (`--radius-print`), press scale, gold focus ring. The glimmer sweep is removed. |
| CMP-BTN-S | class `share-btn-s`, `share-btn-s--on-band` | Hair-rule border, underline on hover. |
| CMP-CARD | `share-hotline-box`, ledger rows, `share-colophon` | Not interactive. The inner link owns the state. |
| CMP-INPUT | `/refer` fields | Square corners on the print sheet. Error states unchanged. |
| CMP-BADGE | N/A | Pills are removed. |
| CMP-NAV | `TopBar`, `ChapterRail`, `Seal` | Chapter names only. Active chapter has `aria-current="true"` and a heavy green underline. |
| CMP-MODAL | `TopBar` sheet below 768 px | Focus moves in, Tab is trapped, Escape and backdrop close, focus returns to the trigger. |

## Laws applied

- Jakob: the nameplate is the home link.
- Fitts: every target is at least `--touch-target-min` (44 px).
- Hick: six named chapters in one row.
- Zeigarnik: the active chapter shows position without numbers.
- Peak-End: the green spread-02 field and the colophon close.
- von Restorff: only spread-02 is green.

## Routes

- `/`: masthead band, chapter bar, six spreads on the desk.
- `/refer`: masthead band, form on a cream page with the gold frame and the seal pair.
- `/thank-you`: masthead band, confirmation page with the colophon seal pair.
