import { animate } from 'animejs';

/**
 * v1.2 glass control motion (FR018, NFR013).
 * - Sheen: one sweep per hover entry, in --dur-sheen (<= 600ms).
 * - Ripple: one ring per press, in --dur-ripple.
 * - Both are skipped when prefers-reduced-motion: reduce matches.
 * Event delegation on the document covers every glass control, including
 * controls that are not GlimmerButton (chapter row, top bar).
 */
export const GLASS_SELECTOR = [
  '.share-btn',
  '.share-btn-s',
  '.share-chapter',
  '.share-lang-toggle',
  '.share-topbar__hotline',
  '.share-topbar__refer',
  '.share-topbar__menu-trigger',
  '.share-topbar__sheet-close',
  '.share-refer__draft-clear',
  '.share-contents__thumb',
  '.pc-round',
].join(',');

const SHEEN_FALLBACK_MS = 600;
const RIPPLE_FALLBACK_MS = 500;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function readDurationToken(name: string, fallbackMs: number): number {
  if (typeof document === 'undefined') {
    return fallbackMs;
  }
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) {
    return fallbackMs;
  }
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) {
    return fallbackMs;
  }
  return raw.endsWith('ms') ? value : value * 1000;
}

function isDisabled(el: Element): boolean {
  return el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true';
}

/** Plays one sheen sweep. Returns false when no animation started. */
export function playSheen(el: HTMLElement): boolean {
  if (prefersReducedMotion() || isDisabled(el)) {
    return false;
  }
  const duration = Math.min(SHEEN_FALLBACK_MS, readDurationToken('--dur-sheen', SHEEN_FALLBACK_MS));
  if (duration <= 0) {
    return false;
  }
  const sheen = document.createElement('span');
  sheen.className = 'share-glass__sheen';
  sheen.setAttribute('aria-hidden', 'true');
  el.appendChild(sheen);
  animate(sheen, {
    translateX: ['-120%', '220%'],
    duration,
    ease: 'outQuad',
    onComplete: () => sheen.remove(),
  });
  return true;
}

/** Plays one press ripple at the pointer position. Returns false when no animation started. */
export function playRipple(el: HTMLElement, clientX: number, clientY: number): boolean {
  if (prefersReducedMotion() || isDisabled(el)) {
    return false;
  }
  const duration = readDurationToken('--dur-ripple', RIPPLE_FALLBACK_MS);
  if (duration <= 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const ripple = document.createElement('span');
  ripple.className = 'share-glass__ripple';
  ripple.setAttribute('aria-hidden', 'true');
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${clientX - rect.left - size / 2}px`;
  ripple.style.top = `${clientY - rect.top - size / 2}px`;
  el.appendChild(ripple);
  animate(ripple, {
    scale: [0, 1],
    opacity: [1, 0],
    duration,
    ease: 'outCubic',
    onComplete: () => ripple.remove(),
  });
  return true;
}

let installedOn: Document | null = null;

/** Installs the delegated hover and press listeners once per document. */
export function installGlassMotion(doc: Document = document): () => void {
  if (installedOn === doc) {
    return () => undefined;
  }
  installedOn = doc;
  const hovered = new WeakSet<Element>();

  const findControl = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element ? target.closest<HTMLElement>(GLASS_SELECTOR) : null;

  const handleOver = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const control = findControl(event.target);
    if (!control || hovered.has(control)) return;
    hovered.add(control);
    playSheen(control);
  };

  const handleOut = (event: PointerEvent) => {
    const control = findControl(event.target);
    if (!control) return;
    const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (related && control.contains(related)) return;
    hovered.delete(control);
  };

  const handleDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const control = findControl(event.target);
    if (control) playRipple(control, event.clientX, event.clientY);
  };

  doc.addEventListener('pointerover', handleOver, { passive: true });
  doc.addEventListener('pointerout', handleOut, { passive: true });
  doc.addEventListener('pointerdown', handleDown, { passive: true });

  return () => {
    doc.removeEventListener('pointerover', handleOver);
    doc.removeEventListener('pointerout', handleOut);
    doc.removeEventListener('pointerdown', handleDown);
    if (installedOn === doc) installedOn = null;
  };
}
