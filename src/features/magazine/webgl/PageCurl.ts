import type { PageSnapshot } from '../transition/pageTexture';
import { PAGE_CURL_FRAGMENT, PAGE_CURL_VERTEX, PAGE_SHADOW_FRAGMENT, PAGE_SHADOW_VERTEX } from './pageCurl.glsl';

/**
 * WebGL cylinder-bend page curl (FR020, FR021, NFR015).
 * One 64 x 1 plane, one shader, one uniform drives the fold.
 * Every turn builds its own renderer and disposes it at the end, then forces
 * a context loss so the GPU memory is released. A real context loss rejects
 * with "context-lost" so the caller can switch the session to the hinge flip.
 */
export interface PageCurlOptions {
  readonly canvas: HTMLCanvasElement;
  readonly snapshot: PageSnapshot;
  readonly direction: 1 | -1;
  readonly duration: number;
  readonly radiusRatio: number;
  readonly backCss: string;
  readonly shadowCss: string;
  /** Drag mode: progress comes from setProgress until settle is called. */
  readonly manual?: boolean;
}

export interface PageCurlTurn {
  readonly done: Promise<void>;
  readonly finish: () => void;
  /** Drag mode only: sets the fold progress (0 to 1). */
  readonly setProgress: (progress: number) => void;
  /** Drag mode only: animates to 1 (complete) or back to 0 (snap back), then disposes. */
  readonly settle: (complete: boolean) => Promise<void>;
}

const MAX_DPR = 2;
const SEGMENTS_X = 64;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Warms the three chunk when idle so the first turn starts on its first frame (risk R2). */
export function preloadPageCurl(): Promise<unknown> {
  return import('three');
}

export async function playPageCurl(options: PageCurlOptions): Promise<PageCurlTurn> {
  const { canvas, snapshot, direction, duration, radiusRatio, backCss, shadowCss, manual = false } = options;
  // Dynamic import keeps three in its own chunk (bundleIsolation.threeJs).
  const {
    CanvasTexture,
    Color,
    DoubleSide,
    Mesh,
    OrthographicCamera,
    PlaneGeometry,
    LinearSRGBColorSpace,
    Scene,
    ShaderMaterial,
    WebGLRenderer,
  } = await import('three');

  const { stageWidth, stageHeight, width, height } = snapshot;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: false });
  renderer.setPixelRatio(Math.min(MAX_DPR, window.devicePixelRatio || 1));
  renderer.setSize(stageWidth, stageHeight, false);

  const camera = new OrthographicCamera(0, stageWidth, 0, -stageHeight, -4000, 4000);
  camera.position.z = 1000;
  const scene = new Scene();

  const geometry = new PlaneGeometry(width, height, SEGMENTS_X, 1);
  geometry.translate(width / 2, -height / 2, 0);

  const texture = new CanvasTexture(snapshot.canvas);
  // The shader writes raw texels, so no colour-space conversion is applied in or out.

  const material = new ShaderMaterial({
    vertexShader: PAGE_CURL_VERTEX,
    fragmentShader: PAGE_CURL_FRAGMENT,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      uProgress: { value: 0 },
      uRadius: { value: Math.max(8, width * radiusRatio) },
      uWidth: { value: width },
      uDir: { value: direction },
      uMap: { value: texture },
      uBack: { value: new Color().setStyle(backCss, LinearSRGBColorSpace) },
      uFade: { value: 1 },
    },
  });

  // Moving shadow on the page beneath, next to the fold.
  const shadowGeometry = new PlaneGeometry(width, height, 1, 1);
  shadowGeometry.translate(width / 2, -height / 2, 0);
  const shadowMaterial = new ShaderMaterial({
    vertexShader: PAGE_SHADOW_VERTEX,
    fragmentShader: PAGE_SHADOW_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uProgress: material.uniforms.uProgress,
      uRadius: material.uniforms.uRadius,
      uWidth: material.uniforms.uWidth,
      uDir: material.uniforms.uDir,
      uShade: { value: new Color().setStyle(shadowCss, LinearSRGBColorSpace) },
    },
  });
  const shadow = new Mesh(shadowGeometry, shadowMaterial);
  shadow.position.set(snapshot.x, -snapshot.y, -1);
  shadow.renderOrder = 0;
  scene.add(shadow);

  const mesh = new Mesh(geometry, material);
  mesh.position.set(snapshot.x, -snapshot.y, 0);
  mesh.renderOrder = 1;
  scene.add(mesh);

  let disposing = false;
  let finished = false;
  let rafId = 0;
  let resolveDone: () => void = () => undefined;
  let rejectDone: (reason: Error) => void = () => undefined;
  const done = new Promise<void>((resolve, reject) => {
    resolveDone = resolve;
    rejectDone = reject;
  });

  const handleLost = (event: Event) => {
    event.preventDefault();
    if (disposing) return;
    cleanup();
    rejectDone(new Error('context-lost'));
  };
  canvas.addEventListener('webglcontextlost', handleLost);

  function cleanup() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    disposing = true;
    canvas.removeEventListener('webglcontextlost', handleLost);
    scene.remove(mesh);
    scene.remove(shadow);
    shadowGeometry.dispose();
    shadowMaterial.dispose();
    geometry.dispose();
    material.dispose();
    texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  const apply = (progress: number) => {
    material.uniforms.uProgress.value = progress;
    material.uniforms.uFade.value = progress < 0.85 ? 1 : Math.max(0, 1 - (progress - 0.85) / 0.15);
    renderer.render(scene, camera);
  };

  /** Animates the fold from its current value to target, then resolves. */
  const animateTo = (target: number, ms: number) =>
    new Promise<void>((resolve) => {
      const from = material.uniforms.uProgress.value as number;
      const start = performance.now();
      const frame = (now: number) => {
        rafId = 0;
        if (finished) return resolve();
        const t = Math.min(1, (now - start) / Math.max(1, ms));
        apply(from + (target - from) * easeInOutCubic(t));
        if (t >= 1) return resolve();
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    });

  apply(0);
  if (!manual) {
    animateTo(1, duration).then(() => {
      cleanup();
      resolveDone();
    });
  }

  return {
    done,
    finish: () => {
      cleanup();
      resolveDone();
    },
    setProgress: (progress) => {
      if (!finished) apply(Math.max(0, Math.min(1, progress)));
    },
    settle: async (complete) => {
      const from = material.uniforms.uProgress.value as number;
      const ms = Math.max(120, duration * (complete ? 1 - from : from));
      await animateTo(complete ? 1 : 0, ms);
      cleanup();
      resolveDone();
    },
  };
}
