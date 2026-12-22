import { readThemeTokens } from '@shared/theme/readThemeTokens';

/** WEBGL-LENS (spec section 5, MO-8): one lathe mesh, one key light, no texture, no post-processing. */
export interface CorneaLensHandle {
  /** Plays one turn of --duration-lens-turn, then stops the render loop. */
  readonly play: () => void;
  /** Stops the loop and resets the yaw so the next visit replays. */
  readonly stop: () => void;
  readonly dispose: () => void;
}

const MAX_DPR = 2;

function easeEditorial(t: number): number {
  // Close fit of cubic-bezier(0.22, 1, 0.36, 1) (--ease-editorial).
  return 1 - Math.pow(1 - t, 4);
}

export async function createCorneaLens(
  canvas: HTMLCanvasElement,
  onFirstFrame: () => void,
): Promise<CorneaLensHandle | null> {
  const tokens = readThemeTokens();
  if (!tokens.isReady) {
    return null;
  }
  // Dynamic import keeps three in its own chunk (bundleIsolation.threeJs).
  const {
    AmbientLight,
    Color,
    DoubleSide,
    DirectionalLight,
    LatheGeometry,
    Mesh,
    MeshStandardMaterial,
    PerspectiveCamera,
    Scene,
    Vector2,
    WebGLRenderer,
  } = await import('three');

  let renderer: InstanceType<typeof WebGLRenderer>;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
  renderer.setClearAlpha(0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 20);
  camera.position.set(0, 0, 3.6);
  camera.lookAt(0, 0, 0);

  // A spherical cap profile: the cornea dome.
  const profile: InstanceType<typeof Vector2>[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * (Math.PI * 0.42);
    profile.push(new Vector2(Math.sin(a) * 1.1, Math.cos(a) * 1.1 - 0.62));
  }
  const geometry = new LatheGeometry(profile, 28);
  geometry.center();
  const material = new MeshStandardMaterial({
    color: new Color(...tokens.statOnBandRgb),
    emissive: new Color(...tokens.statOnBandRgb),
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0,
    side: DoubleSide,
    transparent: true,
    opacity: 0.9,
    // Line-drawn dome, matching the stroke-only print diagram (PLATE-CORNEA).
    wireframe: true,
  });
  const mesh = new Mesh(geometry, material);
  // Dome axis lies horizontal, like a cornea seen in profile. The turn swings it towards the reader.
  mesh.scale.setScalar(0.85);
  mesh.rotation.z = -Math.PI * 0.5;
  const restYaw = -0.9;
  mesh.rotation.y = restYaw;
  scene.add(mesh);

  const key = new DirectionalLight(new Color(...tokens.statOnBandRgb), 2.4);
  key.position.set(2, 3, 4);
  scene.add(key);
  scene.add(new AmbientLight(new Color(...tokens.inkOnBandRgb), 0.55));

  function resize() {
    const size = canvas.clientWidth || 1;
    renderer.setSize(size, size, false);
  }
  resize();

  let rafId = 0;
  let startedAt = 0;
  let firstFrameSent = false;

  function render() {
    renderer.render(scene, camera);
    if (!firstFrameSent) {
      firstFrameSent = true;
      onFirstFrame();
    }
  }

  function tick(now: number) {
    if (!startedAt) {
      startedAt = now;
    }
    const duration = tokens.lensTurnMs;
    const progress = duration > 0 ? Math.min(1, (now - startedAt) / duration) : 1;
    mesh.rotation.y = restYaw + easeEditorial(progress) * tokens.lensTurnRad;
    render();
    // Hard stop: the loop ends at rest (MO-8, AC-17).
    rafId = progress < 1 ? requestAnimationFrame(tick) : 0;
  }

  render();

  return {
    play() {
      if (rafId) {
        return;
      }
      resize();
      startedAt = 0;
      mesh.rotation.y = restYaw;
      rafId = requestAnimationFrame(tick);
    },
    stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      mesh.rotation.y = restYaw;
    },
    dispose() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
