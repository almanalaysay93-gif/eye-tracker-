import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { applyReducedState } from './reducedMotion';
import { buildPetals, buildScene, createDoveFollower, type SceneHandle } from './themeMotion';
import { readMotionTokens } from './tokens';

/**
 * Scroll-system core (SC-2.1.0 section 6, T012 to T014).
 * One Lenis, one owner. ScrollTrigger is the only progress source.
 * Scenes never pin: every width scrolls as one long page, so no scroll is spent on empty space.
 * gsap.matchMedia serves the reduced path when prefers-reduced-motion is set.
 */
export interface ScrollSystem {
  readonly scrollToScene: (scene: HTMLElement) => void;
  readonly dispose: () => void;
}

export interface ScrollSystemOptions {
  readonly onHeroProgress?: (progress: number) => void;
}

let registered = false;

export function createScrollSystem(root: HTMLElement, opts: ScrollSystemOptions = {}): ScrollSystem {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }

  let lenis: Lenis | null = null;
  let handles: SceneHandle[] = [];
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      const { reduce } = ctx.conditions as { motion: boolean; reduce: boolean };
      if (reduce) {
        applyReducedState(root);
        handles = [];
        return undefined;
      }

      const tokens = readMotionTokens();
      const scenes = Array.from(root.querySelectorAll<HTMLElement>('.pc-scene'));
      handles = scenes.map((scene) =>
        buildScene(scene, {
          tokens,
          onProgress: scene.dataset.scene === 's1' ? opts.onHeroProgress : undefined,
        }),
      );
      scenes.forEach((scene) => buildPetals(scene, tokens));

      const instance = new Lenis({ duration: tokens.lenisDuration });
      lenis = instance;
      instance.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const dove = root.querySelector<HTMLElement>('[data-dove]');
      const stopDove = dove ? createDoveFollower(dove, tokens, handles) : () => undefined;

      ScrollTrigger.refresh();

      return () => {
        stopDove();
        handles.forEach((h) => h.dispose());
        handles = [];
        gsap.ticker.remove(raf);
        instance.destroy();
        lenis = null;
      };
    },
  );

  // Bounds refresh after fonts and images load (section 6).
  const refresh = () => ScrollTrigger.refresh();
  void document.fonts?.ready.then(refresh).catch(() => undefined);
  const images = Array.from(root.querySelectorAll('img'));
  images.forEach((img) => {
    if (!img.complete) img.addEventListener('load', refresh, { once: true });
  });

  return {
    scrollToScene(scene) {
      const y = sceneTop(scene);
      if (lenis) lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: 'auto' });
    },
    dispose() {
      images.forEach((img) => img.removeEventListener('load', refresh));
      mm.revert();
    },
  };
}

function sceneTop(scene: HTMLElement): number {
  const header = document.querySelector<HTMLElement>('.share-topbar');
  return scene.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 0);
}
