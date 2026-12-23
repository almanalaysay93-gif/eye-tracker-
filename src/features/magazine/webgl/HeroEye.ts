import { heroEyePhases } from './heroEyeProgress';
import { readHeroEyePalette } from './heroEyeTokens';

/** S1 hero paper eye (A-EYE-MESH). Render on demand only: progress change, resize, visibility. */
export interface HeroEyeHandle {
  readonly setProgress: (p: number) => void;
  readonly dispose: () => void;
}

export interface HeroEyeOptions {
  /** Initial progress, 0..1. */
  readonly progress?: number;
  /** Test hook: force reduced motion. Defaults to the media query. */
  readonly reducedMotion?: boolean;
}

const MAX_DPR = 2;
const GRAIN_SIZE = 128;

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Small deterministic grayscale noise (0.88..1) for a paper-fibre look. */
function makeGrainCanvas(): HTMLCanvasElement | null {
  const c = document.createElement('canvas');
  c.width = c.height = GRAIN_SIZE;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(GRAIN_SIZE, GRAIN_SIZE);
  let seed = 7;
  for (let i = 0; i < GRAIN_SIZE * GRAIN_SIZE; i++) {
    seed = (seed * 16807) % 2147483647;
    const v = 224 + ((seed % 1000) / 1000) * 31;
    img.data.set([v, v, v, 255], i * 4);
  }
  g.putImageData(img, 0, 0);
  return c;
}

/**
 * Mounts the eye into `canvas`. Resolves null on reduced motion or WebGL failure,
 * so the caller keeps the static poster 12-paper-eye.webp.
 */
export async function mountHeroEye(canvas: HTMLCanvasElement, opts: HeroEyeOptions = {}): Promise<HeroEyeHandle | null> {
  if (opts.reducedMotion ?? prefersReducedMotion()) return null;
  const palette = readHeroEyePalette(canvas);
  if (!palette) return null;
  let THREE: typeof import('three');
  let eyeMod: typeof import('./paperEye');
  try {
    [THREE, eyeMod] = await Promise.all([import('three'), import('./paperEye')]);
    eyeMod.bindThree(THREE);
  } catch {
    return null;
  }

  let renderer: import('three').WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const grainCanvas = makeGrainCanvas();
  const grain = grainCanvas ? new THREE.CanvasTexture(grainCanvas) : null;
  if (grain) {
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.repeat.set(3, 3);
    grain.colorSpace = THREE.SRGBColorSpace;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, -0.35, 3.45);
  camera.zoom = 1.62;
  camera.lookAt(0, 0, 0.2);
  scene.add(new THREE.HemisphereLight(palette.cream, palette.forest, 0.9)); // fill
  const key = new THREE.DirectionalLight(palette.cream, 2.2);
  key.position.set(-2, 3, 4);
  scene.add(key);

  const eye = eyeMod.createPaperEyeModel(palette, grain);
  eye.rotation.x = -0.12;
  scene.add(eye);

  let progress = -1;
  let visible = true;
  let dirty = true;
  let raf = 0;
  let disposed = false;

  const draw = (): void => {
    raf = 0;
    if (disposed || !visible || !dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  };
  const request = (): void => {
    dirty = true;
    if (!raf && visible && !disposed) raf = requestAnimationFrame(draw);
  };

  const resize = (): void => {
    const w = canvas.clientWidth || canvas.width || 1;
    const h = canvas.clientHeight || canvas.height || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  };

  const setProgress = (p: number): void => {
    const next = Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0));
    if (next === progress || disposed) return;
    progress = next;
    const ph = heroEyePhases(next);
    eyeMod.setAssembly(eye, ph.assembly);
    eyeMod.setLidOpen(eye, ph.lidOpen);
    eyeMod.setIrisUnfurl(eye, ph.irisUnfurl);
    request();
  };

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) request();
    })
    : null;
  io?.observe(canvas);

  resize();
  setProgress(opts.progress ?? 0);

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    ro?.disconnect();
    io?.disconnect();
    const geos = new Set<import('three').BufferGeometry>();
    const mats = new Set<import('three').Material>();
    eye.traverse((o) => {
      const m = o as import('three').Mesh;
      if (m.isMesh) {
        geos.add(m.geometry);
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    grain?.dispose();
    scene.clear();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { setProgress, dispose };
}
