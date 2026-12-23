import { gsap } from 'gsap';

/**
 * Reduced path, the gsap-timeline-reduced equivalent (CR-11, SAC-12, AC-11).
 * No Lenis, no pin, no scrub. Every scene shows its assembled collage and the dove rests.
 * The assembled state is the plain CSS state, so this only clears any inline motion state.
 */
export function applyReducedState(root: HTMLElement): void {
  const targets = root.querySelectorAll<HTMLElement | SVGElement>(
    '.pc-piece, .pc-tier, .pc-stage, .pc-petal, .pc-arrow-mask, [data-dove], [data-dove-part]',
  );
  if (targets.length > 0) gsap.set(targets, { clearProps: 'transform,opacity' });
}
