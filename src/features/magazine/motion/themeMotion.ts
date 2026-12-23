import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionTokens } from './tokens';

/**
 * Scene timelines (SC-S1 to SC-S7, TM-ASM, TM-PAR, M-TILT, M-ARROW),
 * petals (SC-PETAL) and the dove follower (SC-DOVE).
 * Pieces are assembled in plain HTML and CSS. JS adds the start state only when it runs.
 */

export type SceneMode = 'pinned' | 'phone';

export interface SceneHandle {
  readonly scene: HTMLElement;
  readonly trigger: ScrollTrigger;
  readonly pinned: boolean;
  /** Timeline progress where the scene is fully assembled. */
  readonly holdProgress: number;
  readonly dispose: () => void;
}

/** Normalized timeline windows (fractions of one scene timeline). */
const ASSEMBLE_END = 0.5;
const PIECE_IN = 0.2;
const HOLD_END = 0.7;
const PIECE_OUT = 0.15;

function piecesOfTier(scene: HTMLElement, tier: number): HTMLElement[] {
  return Array.from(
    scene.querySelectorAll<HTMLElement>(`.pc-tier[data-tier="${tier}"] .pc-piece:not([data-static])`),
  );
}

function entryOffset(tokens: MotionTokens, tier: number): number {
  // z1 travels furthest, z3 (tape, arrows) the least (spec section 5 entry values).
  if (tier <= 1) return tokens.enterMaxPx;
  if (tier === 2) return (tokens.enterMaxPx + tokens.enterMinPx) / 2;
  return tokens.enterMinPx;
}

function startState(tokens: MotionTokens, tier: number, index: number): gsap.TweenVars {
  const sign = index % 2 === 0 ? 1 : -1;
  const offset = entryOffset(tokens, tier);
  return {
    x: sign * offset * 0.5,
    y: offset,
    rotation: sign * tokens.rotateMaxDeg,
    opacity: 0,
  };
}

const REST: gsap.TweenVars = { x: 0, y: 0, rotation: 0, opacity: 1 };

export interface BuildSceneOptions {
  readonly mode: SceneMode;
  readonly tokens: MotionTokens;
  readonly onProgress?: (progress: number) => void;
}

export function buildScene(scene: HTMLElement, opts: BuildSceneOptions): SceneHandle {
  const { tokens } = opts;
  const neverPin = scene.dataset.pin === 'false';
  const fits = scene.offsetHeight <= window.innerHeight;
  const pinned = opts.mode === 'pinned' && !neverPin && fits;
  const withExit = pinned;

  const ordered: Array<{ el: HTMLElement; tier: number }> = [];
  for (let tier = 0; tier <= 3; tier += 1) {
    for (const el of piecesOfTier(scene, tier)) ordered.push({ el, tier });
  }

  const tl = gsap.timeline({ paused: true, defaults: { ease: tokens.easePaper } });
  const n = Math.max(ordered.length - 1, 1);
  const inStagger = Math.min(tokens.stagger, (ASSEMBLE_END - PIECE_IN) / n);
  ordered.forEach(({ el, tier }, i) => {
    tl.fromTo(el, startState(tokens, tier, i), { ...REST, duration: PIECE_IN }, i * inStagger);
  });

  // S3 arrow draws with a scaled mask (M-ARROW).
  const arrowMask = scene.querySelector<SVGElement>('.pc-arrow-mask');
  if (arrowMask) {
    tl.fromTo(arrowMask, { scaleX: 0 }, { scaleX: 1, duration: PIECE_IN, ease: 'none' }, ASSEMBLE_END - PIECE_IN);
  }

  if (withExit) {
    // Disassembly: reverse order, so tape lifts first (SAC-03).
    const reversed = [...ordered].reverse();
    const outStagger = Math.min(tokens.stagger, (1 - HOLD_END - PIECE_OUT) / n);
    reversed.forEach(({ el, tier }, j) => {
      tl.to(el, { ...startState(tokens, tier, ordered.length - 1 - j), duration: PIECE_OUT }, HOLD_END + j * outStagger);
    });
    if (arrowMask) tl.to(arrowMask, { scaleX: 0, duration: PIECE_OUT, ease: 'none' }, HOLD_END);
  }

  // Depth tiers (M-PAR) and stage tilt (M-TILT).
  const total = withExit ? 1 : ASSEMBLE_END;
  scene.querySelectorAll<HTMLElement>('.pc-tier:not([data-fixed])').forEach((tierEl) => {
    const depth = tokens.depth[Number(tierEl.dataset.tier) || 0] ?? 0;
    const travel = depth * tokens.enterMaxPx;
    tl.fromTo(tierEl, { y: travel }, { y: withExit ? -travel : 0, duration: total, ease: 'none' }, 0);
  });
  const stage = scene.querySelector<HTMLElement>('.pc-stage');
  if (stage && scene.dataset.tilt !== 'false') {
    tl.fromTo(stage, { rotationX: tokens.tiltMaxDeg }, { rotationX: 0, duration: ASSEMBLE_END, ease: 'none' }, 0);
    if (withExit) tl.to(stage, { rotationX: -tokens.tiltMaxDeg, duration: 1 - HOLD_END, ease: 'none' }, HOLD_END);
  }
  if (tl.duration() < total) tl.set({}, {}, total);

  if (opts.onProgress) {
    const report = opts.onProgress;
    tl.eventCallback('onUpdate', () => report(withExit ? tl.progress() : tl.progress() * ASSEMBLE_END));
  }

  let held = false;
  const trigger = ScrollTrigger.create({
    trigger: scene,
    start: pinned ? 'top top' : tokens.triggerStartPhone,
    end: pinned ? tokens.pinEnd : tokens.triggerEndPhone,
    pin: pinned,
    pinSpacing: true,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (held) return;
      gsap.to(tl, { progress: self.progress, duration: tokens.scrub, ease: 'none', overwrite: true });
    },
  });
  // Back, forward and reload land on the right state with no replay (R11).
  tl.progress(trigger.progress);

  const holdProgress = withExit ? (ASSEMBLE_END + HOLD_END) / 2 : 1;
  const hold = (value: boolean) => {
    held = value;
    gsap.to(tl, {
      progress: value ? holdProgress : trigger.progress,
      duration: tokens.scrub,
      ease: 'none',
      overwrite: true,
    });
  };

  // Focus inside a pausing scene (S6) holds it assembled (AC-07).
  let dispose = () => undefined as void;
  if (scene.dataset.focusHold === 'true') {
    const onIn = () => hold(true);
    const onOut = (event: FocusEvent) => {
      if (!scene.contains(event.relatedTarget as Node | null)) hold(false);
    };
    scene.addEventListener('focusin', onIn);
    scene.addEventListener('focusout', onOut);
    dispose = () => {
      scene.removeEventListener('focusin', onIn);
      scene.removeEventListener('focusout', onOut);
    };
  }

  return { scene, trigger, pinned, holdProgress, dispose };
}

/** Sampaguita drift: follows scroll only, never idles (SC-PETAL, SAC-05). */
export function buildPetals(scene: HTMLElement, tokens: MotionTokens): void {
  scene.querySelectorAll<HTMLElement>('.pc-petal').forEach((petal, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    gsap.fromTo(
      petal,
      { y: 0, x: 0, rotation: -sign * tokens.petalRotateDeg },
      {
        y: tokens.petalDriftPx,
        x: sign * tokens.petalDriftPx * 0.5,
        rotation: sign * tokens.petalRotateDeg,
        ease: 'none',
        scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: tokens.scrub },
      },
    );
  });
}

/**
 * Dove follower (SC-DOVE, D34, SAC-04).
 * Flap phase advances with scroll distance: one cycle per --motion-dove-flap-distance.
 * Wings ease to 0deg when scroll stops. The ticker sleeps once the dove settles.
 */
export function createDoveFollower(dove: HTMLElement, tokens: MotionTokens, scenes: readonly SceneHandle[]): () => void {
  const near = dove.querySelector<SVGGElement>('[data-dove-part="near-wing"]');
  const far = dove.querySelector<SVGGElement>('[data-dove-part="far-wing"]');
  const tail = dove.querySelector<SVGGElement>('[data-dove-part="tail"]');
  const body = dove.querySelector<SVGGElement>('[data-dove-part="body"]');
  const TAU = Math.PI * 2;
  const FOLLOW = 0.12;
  const SCROLL_REST_MS = 120;

  let x = 0;
  let y = 0;
  let amp = 0;
  let lastScroll = 0;
  let awake = false;
  let placed = false;

  let direction = 1;
  let stops: number[] = [];
  let top = 0;
  const readingAreas = Array.from(dove.parentElement?.querySelectorAll<HTMLElement>(
    '.pc-plate, .pc-stage [data-tier="2"], .pc-myth, .pc-round-nav',
  ) ?? []).filter(el => !el.classList.contains('pc-s1__text-tier'));
  // Measure after pin spacing changes. Each scene draws one Z, then climbs to the next start.
  const measure = () => {
    const end = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    top = (document.querySelector('.share-topbar')?.getBoundingClientRect().height ?? 0) + 8;
    stops = [0];
    for (const { scene } of scenes.slice(1)) {
      const box = scene.closest('.pin-spacer') ?? scene;
      const top = box.getBoundingClientRect().top + window.scrollY;
      if (top > stops[stops.length - 1]! && top < end) stops.push(top);
    }
    stops.push(end);
  };
  const target = () => {
    const sy = window.scrollY;
    const last = stops.length - 1;
    let leg = 0;
    while (leg < last - 1 && sy >= stops[leg + 1]!) leg++;
    const start = stops[leg]!;
    const t = Math.min(1, Math.max(0, (sy - start) / Math.max(1, stops[leg + 1]! - start)));
    const edge = window.innerWidth * 0.025;
    const bottom = Math.max(top, window.innerHeight - dove.offsetHeight - 92);
    // Mirror alternate scenes. Stay at the last corner when the story ends.
    const stroke = t * (leg === last - 1 ? 3 : 4);
    const segment = Math.min(3, Math.floor(stroke));
    const u = (1 - Math.cos(Math.PI * (stroke - segment))) / 2;
    const across = segment === 3 ? 1 : segment === 1 ? 1 - u : u;
    const down = segment === 0 ? 0 : segment === 1 ? u : segment === 2 ? 1 : 1 - u;
    return {
      tx: edge + (window.innerWidth - dove.offsetWidth - 2 * edge) * (leg % 2 ? 1 - across : across),
      ty: top + (bottom - top) * down,
      phase: tokens.doveFlapDistancePx > 0 ? sy / tokens.doveFlapDistancePx : 0,
    };
  };

  const render = (phase: number) => {
    const wing = tokens.doveWingMaxDeg * amp;
    const beat = Math.sin(phase * TAU);
    near?.style.setProperty('transform', `rotate(${wing * beat}deg) scaleY(${1 - amp * (1 - beat) * 0.23})`);
    far?.style.setProperty('transform', `rotate(${-0.65 * wing * Math.sin((phase - 0.08) * TAU)}deg)`);
    tail?.style.setProperty('transform', `rotate(${(wing / tokens.doveWingMaxDeg || 0) * 6 * Math.sin((phase - 0.25) * TAU)}deg)`);
    body?.style.setProperty('transform', `translateY(${3 * amp * Math.sin(phase * TAU + Math.PI / 2)}px)`);
    const w = dove.offsetWidth;
    const h = dove.offsetHeight;
    const overCopy = readingAreas.some(el => {
      const r = el.getBoundingClientRect();
      return r.left < x + w && r.right > x && r.top < y + h && r.bottom > y;
    });
    dove.style.opacity = overCopy ? '0.16' : '1';
    dove.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${direction})`;
  };

  const tick = () => {
    const { tx, ty, phase } = target();
    if (!placed) {
      x = tx;
      y = ty;
      placed = true;
    }
    if (Math.abs(tx - x) > 0.75) direction = tx > x ? 1 : -1;
    x += (tx - x) * FOLLOW;
    y += (ty - y) * FOLLOW;
    const scrolling = performance.now() - lastScroll < SCROLL_REST_MS;
    amp += ((scrolling ? 1 : 0) - amp) * 0.15;
    render(phase);
    if (!scrolling && amp < 0.005 && Math.abs(tx - x) < 0.5 && Math.abs(ty - y) < 0.5) {
      amp = 0;
      render(phase);
      gsap.ticker.remove(tick);
      awake = false;
    }
  };

  const wake = () => {
    lastScroll = performance.now();
    if (!awake) {
      awake = true;
      gsap.ticker.add(tick);
    }
  };

  const onResize = () => {
    placed = false;
    wake();
    lastScroll = 0;
  };

  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', onResize);
  onResize();

  return () => {
    ScrollTrigger.removeEventListener('refresh', measure);
    dove.style.removeProperty('opacity');
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', onResize);
    gsap.ticker.remove(tick);
    for (const el of [near, far, tail, body]) el?.style.removeProperty('transform');
    dove.style.removeProperty('transform');
  };
}
