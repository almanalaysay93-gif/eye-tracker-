// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { keepFocusOnNoop, resolveEdgeTurn } from '../../src/features/magazine/transition/edgeTurn';

const rect = { left: 100, right: 1100, top: 0, bottom: 800 };

describe('resolveEdgeTurn (F1)', () => {
  it('turns forward from the right edge', () => {
    expect(resolveEdgeTurn(2, 6, 1090, 400, rect, 56)).toBe(3);
  });
  it('turns back from the left edge', () => {
    expect(resolveEdgeTurn(2, 6, 110, 400, rect, 56)).toBe(1);
  });
  it('is a no-op on the right edge of the last spread', () => {
    expect(resolveEdgeTurn(5, 6, 1090, 400, rect, 56)).toBeNull();
  });
  it('is a no-op on the left edge of the first spread', () => {
    expect(resolveEdgeTurn(0, 6, 110, 400, rect, 56)).toBeNull();
  });
});

describe('keepFocusOnNoop (F1)', () => {
  it('restores focus to the current heading when focus fell to the body', () => {
    (document.activeElement as HTMLElement | null)?.blur();
    const focus = vi.fn();
    expect(keepFocusOnNoop(document, focus)).toBe(true);
    expect(focus).toHaveBeenCalledOnce();
  });
  it('leaves focus alone when an element holds it', () => {
    const h = document.createElement('h2');
    h.tabIndex = -1;
    document.body.appendChild(h);
    h.focus();
    const focus = vi.fn();
    expect(keepFocusOnNoop(document, focus)).toBe(false);
    expect(focus).not.toHaveBeenCalled();
  });
});
