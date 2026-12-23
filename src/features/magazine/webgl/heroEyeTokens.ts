import type { PaperEyePalette } from './paperEye';

/** design-dna.json colour names mapped to their CSS custom properties. */
export const HERO_EYE_TOKEN_VARS: Readonly<Record<keyof PaperEyePalette, string>> = {
  forest: '--color-ink-deep',
  forestMid: '--color-ink-deep-mid',
  leaf: '--color-ink-deep-mid',
  sage: '--color-brand-green',
  cream: '--color-paper-cream',
  gold: '--color-accent-gold-decorative',
  ink: '--color-ink-newsprint',
};

export function parseCssColor(raw: string): number | null {
  const v = raw.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1];
    return Number.parseInt(h, 16);
  }
  const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(v);
  if (rgb) return (Number(rgb[1]) << 16) | (Number(rgb[2]) << 8) | Number(rgb[3]);
  return null;
}

/** Returns null when any token is missing, so the caller shows the static fallback image. */
export function readHeroEyePalette(el: Element = document.documentElement): PaperEyePalette | null {
  const cs = getComputedStyle(el);
  const out = {} as Record<keyof PaperEyePalette, number>;
  for (const key of Object.keys(HERO_EYE_TOKEN_VARS) as Array<keyof PaperEyePalette>) {
    const value = parseCssColor(cs.getPropertyValue(HERO_EYE_TOKEN_VARS[key]));
    if (value === null) return null;
    out[key] = value;
  }
  return out;
}
