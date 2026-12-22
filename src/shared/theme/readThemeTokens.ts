export type NormalizedRgb = readonly [number, number, number];

/** Runtime token bridge for the spread-02 cornea lens (spec SEC-02, MO-8). */
export interface WebGLThemeTokens {
  readonly isReady: boolean;
  readonly inkOnBandCss: string;
  readonly statOnBandCss: string;
  readonly inkOnBandRgb: NormalizedRgb;
  readonly statOnBandRgb: NormalizedRgb;
  readonly lensTurnMs: number;
  readonly lensTurnRad: number;
}

const EMPTY_RGB: NormalizedRgb = [0, 0, 0];

const EMPTY_TOKENS: WebGLThemeTokens = Object.freeze({
  isReady: false,
  inkOnBandCss: '',
  statOnBandCss: '',
  inkOnBandRgb: EMPTY_RGB,
  statOnBandRgb: EMPTY_RGB,
  lensTurnMs: 0,
  lensTurnRad: 0,
});

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function parseHexColor(raw: string): NormalizedRgb | null {
  const hex = raw.slice(1).trim();
  if (hex.length === 3 || hex.length === 4) {
    const r = Number.parseInt(hex[0] + hex[0], 16);
    const g = Number.parseInt(hex[1] + hex[1], 16);
    const b = Number.parseInt(hex[2] + hex[2], 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
      return null;
    }
    return [clampUnit(r / 255), clampUnit(g / 255), clampUnit(b / 255)];
  }
  if (hex.length === 6 || hex.length === 8) {
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
      return null;
    }
    return [clampUnit(r / 255), clampUnit(g / 255), clampUnit(b / 255)];
  }
  return null;
}

function parseRgbFunction(raw: string): NormalizedRgb | null {
  const openIdx = raw.indexOf('(');
  const closeIdx = raw.lastIndexOf(')');
  if (openIdx === -1 || closeIdx <= openIdx) {
    return null;
  }
  const inner = raw.slice(openIdx + 1, closeIdx).trim();
  const parts = inner.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) {
    return null;
  }
  const r = Number.parseFloat(parts[0]);
  const g = Number.parseFloat(parts[1]);
  const b = Number.parseFloat(parts[2]);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return null;
  }
  return [clampUnit(r / 255), clampUnit(g / 255), clampUnit(b / 255)];
}

export function parseCssColorToRgb(rawValue: string): NormalizedRgb | null {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith('#')) {
    return parseHexColor(trimmed);
  }
  if (trimmed.toLowerCase().startsWith('rgb')) {
    return parseRgbFunction(trimmed);
  }
  return null;
}

function parseDurationMs(raw: string): number {
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) {
    return 0;
  }
  return raw.trim().endsWith('ms') ? value : value * 1000;
}

export function readThemeTokens(): WebGLThemeTokens {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.documentElement) {
    return EMPTY_TOKENS;
  }

  const computed = window.getComputedStyle(document.documentElement);
  const inkOnBandCss = computed.getPropertyValue('--color-ink-on-band').trim();
  const statOnBandCss = computed.getPropertyValue('--color-stat-on-band').trim();
  const inkOnBandRgb = parseCssColorToRgb(inkOnBandCss);
  const statOnBandRgb = parseCssColorToRgb(statOnBandCss);

  if (!inkOnBandRgb || !statOnBandRgb) {
    return EMPTY_TOKENS;
  }

  return Object.freeze({
    isReady: true,
    inkOnBandCss,
    statOnBandCss,
    inkOnBandRgb,
    statOnBandRgb,
    lensTurnMs: parseDurationMs(computed.getPropertyValue('--duration-lens-turn')),
    lensTurnRad: Number.parseFloat(computed.getPropertyValue('--angle-lens-turn')) || 0,
  });
}
