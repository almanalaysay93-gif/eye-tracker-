/** v1.2 capability probe (FR022, plan "Capability probe and fallback chain"). */
export type TurnMode = 'webgl' | 'hinge' | 'instant';

export interface TurnEnvironment {
  readonly reducedMotion: boolean;
  readonly webglAvailable: boolean;
  readonly contextLost: boolean;
  readonly saveData: boolean;
  readonly deviceMemory?: number;
  readonly hardwareConcurrency?: number;
}

export function selectTurnMode(env: TurnEnvironment): TurnMode {
  if (env.reducedMotion) {
    return 'instant';
  }
  const lowMemory = typeof env.deviceMemory === 'number' && env.deviceMemory < 4;
  const lowCores = typeof env.hardwareConcurrency === 'number' && env.hardwareConcurrency < 4;
  if (!env.webglAvailable || env.contextLost || env.saveData || lowMemory || lowCores) {
    return 'hinge';
  }
  return 'webgl';
}

let sessionContextLost = false;
let webglProbe: boolean | null = null;

/** Called when a WebGL context is lost during a turn. The session stays on hinge. */
export function markWebglContextLost(): void {
  sessionContextLost = true;
}

function probeWebgl(): boolean {
  if (webglProbe !== null) {
    return webglProbe;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    webglProbe = Boolean(gl);
    const lose = gl?.getExtension('WEBGL_lose_context');
    lose?.loseContext();
  } catch {
    webglProbe = false;
  }
  return webglProbe;
}

type NavigatorHints = Navigator & {
  readonly connection?: { readonly saveData?: boolean };
  readonly deviceMemory?: number;
};

export function readTurnEnvironment(): TurnEnvironment {
  const reducedMotion =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as NavigatorHints;
  return {
    reducedMotion,
    webglAvailable: reducedMotion ? false : probeWebgl(),
    contextLost: sessionContextLost,
    saveData: Boolean(nav.connection?.saveData),
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
  };
}

export function detectTurnMode(): TurnMode {
  return selectTurnMode(readTurnEnvironment());
}
