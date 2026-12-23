/**
 * Motion token bridge (SC-2.1.0 T005, SAC-14).
 * Every motion value comes from src/styles/tokens.css. No literal durations here.
 */
export interface MotionTokens {
  readonly depth: readonly [number, number, number, number];
  readonly enterMinPx: number;
  readonly enterMaxPx: number;
  readonly rotateMaxDeg: number;
  readonly stagger: number;
  readonly easePaper: string;
  readonly tiltMaxDeg: number;
  readonly doveWingMaxDeg: number;
  readonly petalDriftPx: number;
  readonly petalRotateDeg: number;
  readonly scrub: number;
  readonly doveFlapDistancePx: number;
  readonly triggerStartPhone: string;
  readonly triggerEndPhone: string;
  readonly pinEnd: string;
  readonly lenisDuration: number;
  readonly breakpointPinPx: number;
  readonly routeFadeMs: number;
}

function raw(style: CSSStyleDeclaration, name: string): string {
  return style.getPropertyValue(name).trim();
}

function num(style: CSSStyleDeclaration, name: string): number {
  const value = Number.parseFloat(raw(style, name));
  return Number.isFinite(value) ? value : 0;
}

/** Converts a px or vh token to pixels. */
function lengthPx(style: CSSStyleDeclaration, name: string): number {
  const value = raw(style, name);
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  if (value.endsWith('vh')) return (n / 100) * window.innerHeight;
  return n;
}

function durationMs(style: CSSStyleDeclaration, name: string): number {
  const value = raw(style, name);
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return value.endsWith('ms') ? n : n * 1000;
}

export function readMotionTokens(root: Element = document.documentElement): MotionTokens {
  const s = getComputedStyle(root);
  return {
    depth: [num(s, '--depth-z0'), num(s, '--depth-z1'), num(s, '--depth-z2'), num(s, '--depth-z3')],
    enterMinPx: lengthPx(s, '--motion-enter-min'),
    enterMaxPx: lengthPx(s, '--motion-enter-max'),
    rotateMaxDeg: num(s, '--motion-rotate-max'),
    stagger: num(s, '--motion-stagger'),
    easePaper: raw(s, '--motion-ease-paper') || 'none',
    tiltMaxDeg: num(s, '--motion-tilt-max'),
    doveWingMaxDeg: num(s, '--motion-dove-wing-max'),
    petalDriftPx: lengthPx(s, '--motion-petal-drift-max'),
    petalRotateDeg: num(s, '--motion-petal-rotate-max'),
    scrub: num(s, '--motion-scrub'),
    doveFlapDistancePx: lengthPx(s, '--motion-dove-flap-distance'),
    triggerStartPhone: raw(s, '--motion-trigger-start-phone'),
    triggerEndPhone: raw(s, '--motion-trigger-end-phone'),
    pinEnd: raw(s, '--motion-pin-end'),
    lenisDuration: num(s, '--motion-lenis-duration'),
    breakpointPinPx: num(s, '--breakpoint-pin'),
    routeFadeMs: durationMs(s, '--motion-route-fade'),
  };
}
