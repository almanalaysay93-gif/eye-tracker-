# UI and UX design system: SHARE Eye Donation v2

Role: ui-ux-pro-max-agent.
All values come from theme spec TD-3.1.0.
The local `ui-ux-pro-max` search script ran (domains style and ux).

## 1. Form card (S6)

- The form sits on a white plate (`--surface-plate`) inside a paper frame.
- Only the frame pieces animate. The form stays static (SC-S6).
- Focus inside S6 pauses the scene timeline.
- Width is `--width-form-max`. Below 768 px the form is full width.
- Labels sit above fields in `--text-default`. Field borders use `--rule-medium`.
- Errors use `--color-status-error-ink` on `--color-status-error-bg`, with text and an icon, not colour alone.
- The submit button is the teal pill from UI-preview.png with `--action-fill`.

## 2. Scene nav (buttons 27 to 30)

- 27 Previous, 28 Next, 29 Contents, 30 Close.
- Round fill `--nav-round-fill`, glyph `--color-paper-cream`, ring and base edge as in UI-preview.png.
- Size is at least `--touch-target-min` (44 px).
- Hover ring `--color-ink-deep-mid`. Focus ring `--color-brand-green`. Pressed ring `--color-ink-deep-strong`.
- Previous on S1 and Next on S7 use `aria-disabled` and 50% opacity.
- Each button has an accessible name in the current language.

## 3. Pill buttons (23 to 26)

- 23 Call: dark green pill, cream text.
- 24 Referral: gold pill, dark green text.
- 25 Sight: cream pill, dark green text.
- 26 Magazine: mid green pill, cream text.
- Each pill has a round icon disc on the left and a chevron on the right.

## 4. Contents panel

- Button 29 opens a newsprint panel that lists S1 to S7.
- The panel is a dialog with a focus trap, `Escape` to close, and button 30 to close.
- Focus returns to button 29 on close.
- Each entry scrolls to its scene in the assembled state.

## 5. EN and Tagalog toggle

- One toggle with two options, `EN` and `Tagalog`, in the top bar.
- It uses `aria-pressed` on each option and updates `lang` on `<html>`.
- The choice persists between pages.

## 6. Focus and targets

- Every control has a visible ring of `--focus-ring-width` with `--focus-ring-offset`.
- Focus is never removed without a replacement.
- Every target is at least 44 by 44 px with space between adjacent targets.
- Tab order follows reading order. Tab into a pinned scene scrolls it to the assembled state.
