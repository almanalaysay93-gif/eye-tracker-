/** A-EYE-MESH: maps S1 scroll progress to the three paper-eye phases. No three import. */
export interface HeroEyePhases {
  readonly assembly: number;
  readonly lidOpen: number;
  readonly irisUnfurl: number;
}

const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/** Close fit of --motion-ease-paper (ease-out, soft landing). */
export const easePaper = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);

const window01 = (p: number, start: number, end: number): number => easePaper((p - start) / (end - start));

/** Layers fly in first (0 to 0.45), lids open (0.3 to 0.7), iris unfurls and the sun rises (0.55 to 1). */
export function heroEyePhases(progress: number): HeroEyePhases {
  const p = clamp01(progress);
  return {
    assembly: window01(p, 0, 0.45),
    lidOpen: window01(p, 0.3, 0.7),
    irisUnfurl: window01(p, 0.55, 1),
  };
}
