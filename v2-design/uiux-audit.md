# UI and UX audit: SHARE Eye Donation v2

Role: ui-ux-pro-max-agent.
Date: 2026-12-23.
Method: WCAG 2.x contrast formula run locally on the locked token values.

## 1. Contrast on newsprint and plates

| ID | Foreground | Background | Ratio | Text result |
|---|---|---|---|---|
| A1 | ink #1F2A2A | newsprint #FAF6EC | 13.68 | PASS AA and AAA |
| A2 | teal #1F6F71 | newsprint #FAF6EC | 5.45 | PASS AA |
| A3 | white #FFFFFF | teal #1F6F71 | 5.88 | PASS AA |
| A4 | gold text #8C651F | newsprint #FAF6EC | 4.87 | PASS AA |
| A5 | gold text #8C651F | white #FFFFFF | 5.25 | PASS AA |
| A6 | cream #FFF5DB | ink deep #103F33 | 10.86 | PASS AAA |
| A7 | cream #FFF5DB | ink deep mid #256654 | 6.22 | PASS AA |
| A8 | ink deep #103F33 | tape gold #E2B352 | 6.07 | PASS AA (solid fill only) |
| A9 | error #A61C2B | error bg #FDF2F3 | 6.79 | PASS AA |
| A10 | ink #1F2A2A | gold tint #FBF6EA | 13.69 | PASS AAA |
| A11 | brand green #2A9D9F | newsprint #FAF6EC | 3.03 | FAIL text, PASS 3:1 non-text |
| A12 | gold decor #B68938 | newsprint #FAF6EC | 2.94 | FAIL text and FAIL 3:1 non-text |

## 2. Findings

- F1: `--color-brand-green` passes 3:1 for the focus ring on newsprint (3.03) but has almost no margin. On white it is 3.27. It must never carry text.
- F2: `--color-accent-gold-decorative` is 2.94 on newsprint. It is decoration only. A gold frame must not be the only boundary of a control.
- F3: The gold pill (24) needs a solid `--color-tape-gold` fill for A8. At 85% opacity over a photo the ratio is not verified.
- F4: All nav and pill targets must measure at least 44 px in the built page. Not tested yet.
- F5: Reduced motion, keyboard flow and screen reader names are not tested yet. They need a browser check after the build.
