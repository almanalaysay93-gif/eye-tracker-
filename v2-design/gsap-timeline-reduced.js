/**
 * gsap-timeline-reduced.js (motion-a11y-agent, Wave 3).
 * Documentation mirror of src/features/magazine/motion/reducedMotion.ts plus the
 * reduce branch of createScrollSystem (scrollSystem.ts gsap.matchMedia "reduce").
 * The runtime source of truth is the TypeScript module. This file is a dependency-free
 * adapter with the same inputs (root element) and lifecycle (create -> kill).
 * No Lenis, no pin, no scrub, no parallax, no loop, no autoplay. Final usable states only.
 */

/** Normal -> reduced mapping for all 26 animation IDs in animation-plan.json. */
export const REDUCED_MAP = Object.freeze({
  'A-LENIS': 'off (native scroll)',
  'A-STAGE-TILT': 'none',
  'A-PAR-Z0': 'none',
  'A-PAR-Z1': 'none',
  'A-PAR-Z2': 'none',
  'A-PAR-Z3': 'none',
  'A-ASM-S1': 'assembled (CSS end state)',
  'A-EYE-PROGRESS': 'not created',
  'A-EYE-MESH': 'poster 12-paper-eye.webp, no WebGL',
  'A-ASM-S2': 'assembled',
  'A-ASM-S3': 'assembled',
  'A-ARROW-S3': 'complete',
  'A-ASM-S4': 'assembled, fronts shown',
  'A-ASM-S5': 'assembled',
  'A-ASM-S6': 'assembled',
  'A-ASM-S7': 'assembled',
  'A-DOVE-PATH': 'static',
  'A-DOVE-WING-L': '0deg',
  'A-DOVE-WING-R': '0deg',
  'A-PETAL': 'static',
  'A-FLIP': 'face swap, no rotation',
  'A-STAMP': 'shown',
  'A-ROUTE': 'instant',
  'A-PANEL': 'instant',
  'A-BTN': 'no ripple',
  'A-NAV': 'native jump',
});

const MOTION_SELECTOR =
  '.pc-piece, .pc-tier, .pc-stage, .pc-petal, .pc-arrow-mask, [data-dove], [data-dove-part]';
const CLEARED = ['transform', 'opacity'];

/**
 * Reduced timeline factory. Safe during SSR (no DOM access without a root).
 * @param {HTMLElement | null | undefined} root the .pc-page element
 * @returns {{ progress: (p: number) => void, kill: () => void, reduced: true }}
 */
export function createReducedTimeline(root) {
  if (root && typeof root.querySelectorAll === 'function') {
    root.querySelectorAll(MOTION_SELECTOR).forEach((el) => {
      CLEARED.forEach((prop) => el.style.removeProperty(prop));
    });
  }
  return {
    reduced: true,
    // Every progress value maps to the assembled state, so scroll position changes nothing.
    progress() {},
    // Nothing to tear down: no ticker, no RAF, no listeners were added.
    kill() {},
  };
}

export default createReducedTimeline;
