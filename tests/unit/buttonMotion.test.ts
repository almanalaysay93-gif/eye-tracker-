import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const animateMock = vi.fn();
vi.mock('animejs', () => ({ animate: (...args: unknown[]) => animateMock(...args) }));

import { installGlassMotion, playRipple, playSheen } from '../../src/shared/ui/motion/buttonMotion';

function setReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function makeButton(): HTMLButtonElement {
  const button = document.createElement('button');
  button.className = 'share-btn share-btn--primary';
  button.innerHTML = '<span class="share-btn__content">Refer</span>';
  document.body.appendChild(button);
  return button;
}

describe('buttonMotion', () => {
  beforeEach(() => {
    animateMock.mockReset();
    document.body.innerHTML = '';
  });
  afterEach(() => vi.restoreAllMocks());

  it('plays one sheen within 600ms', () => {
    setReducedMotion(false);
    const button = makeButton();
    expect(playSheen(button)).toBe(true);
    expect(animateMock).toHaveBeenCalledTimes(1);
    const [target, params] = animateMock.mock.calls[0] as [HTMLElement, { duration: number }];
    expect(target.className).toBe('share-glass__sheen');
    expect(params.duration).toBeLessThanOrEqual(600);
  });

  it('plays one ripple per press', () => {
    setReducedMotion(false);
    const button = makeButton();
    expect(playRipple(button, 5, 5)).toBe(true);
    expect(animateMock).toHaveBeenCalledTimes(1);
    expect((animateMock.mock.calls[0][0] as HTMLElement).className).toBe('share-glass__ripple');
  });

  it('starts no animation under reduced motion', () => {
    setReducedMotion(true);
    const button = makeButton();
    expect(playSheen(button)).toBe(false);
    expect(playRipple(button, 5, 5)).toBe(false);
    expect(animateMock).not.toHaveBeenCalled();
    expect(button.querySelector('.share-glass__sheen, .share-glass__ripple')).toBeNull();
  });

  it('starts no animation on a disabled control', () => {
    setReducedMotion(false);
    const button = makeButton();
    button.disabled = true;
    expect(playSheen(button)).toBe(false);
    expect(animateMock).not.toHaveBeenCalled();
  });

  it('delegates: sheen once per hover entry, ripple on press', () => {
    setReducedMotion(false);
    const button = makeButton();
    const uninstall = installGlassMotion(document);
    const over = new Event('pointerover', { bubbles: true }) as PointerEvent;
    Object.defineProperty(over, 'pointerType', { value: 'mouse' });
    button.dispatchEvent(over);
    button.querySelector('span')!.dispatchEvent(Object.assign(new Event('pointerover', { bubbles: true }), { pointerType: 'mouse' }));
    expect(animateMock).toHaveBeenCalledTimes(1);
    const down = new Event('pointerdown', { bubbles: true });
    Object.assign(down, { button: 0, clientX: 1, clientY: 1 });
    button.dispatchEvent(down);
    expect(animateMock).toHaveBeenCalledTimes(2);
    uninstall();
  });
});
