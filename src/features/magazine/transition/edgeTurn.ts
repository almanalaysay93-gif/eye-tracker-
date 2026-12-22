/** Outer-edge hit test for click and drag turns (T025b). Pure, so it is unit tested. */
export interface EdgeRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export function resolveEdgeTurn(
  current: number,
  total: number,
  x: number,
  y: number,
  rect: EdgeRect,
  zone: number,
): number | null {
  if (y < rect.top || y > rect.bottom) return null;
  if (x >= rect.right - zone && x <= rect.right + zone / 2) {
    return current < total - 1 ? current + 1 : null;
  }
  if (x <= rect.left + zone && x >= rect.left - zone / 2) {
    return current > 0 ? current - 1 : null;
  }
  return null;
}

/**
 * F1: a press on a page edge that turns nothing must not drop focus to the body.
 * Returns true when it restored focus to the current heading.
 */
export function keepFocusOnNoop(doc: Document, focusCurrent: () => void): boolean {
  const active = doc.activeElement;
  if (active && active !== doc.body && active !== doc.documentElement) return false;
  focusCurrent();
  return true;
}
