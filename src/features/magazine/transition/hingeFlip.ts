import { animate } from 'animejs';
import type { PageSnapshot } from './pageTexture';

export type TurnDirection = 1 | -1;

export interface RunningTurn {
  readonly done: Promise<void>;
  /** Ends the turn at once and removes its layer. */
  readonly finish: () => void;
  /** Manual mode only: sets the rotation progress (0 to 1). */
  readonly seek?: (progress: number) => void;
  /** Manual mode only: animates to the end (complete) or back to the start. */
  readonly settle?: (complete: boolean) => Promise<void>;
}

/**
 * Hinge-flip fallback (plan v1.2): the text-less page canvas rotates about the spine.
 * The transform exists only during the turn and resets to none at the end (C007).
 */
export function playHingeFlip(
  host: HTMLElement,
  snapshot: PageSnapshot,
  direction: TurnDirection,
  duration: number,
  manual = false,
): RunningTurn {
  const sheet = snapshot.canvas;
  sheet.className = 'share-turn__sheet';
  sheet.style.left = `${snapshot.x}px`;
  sheet.style.top = `${snapshot.y}px`;
  sheet.style.width = `${snapshot.width}px`;
  sheet.style.height = `${snapshot.height}px`;
  sheet.style.transformOrigin = direction === 1 ? 'left center' : 'right center';
  host.appendChild(sheet);

  let resolveDone: () => void = () => undefined;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });
  let finished = false;
  const endAngle = direction === 1 ? -100 : 100;
  let animation: { pause: () => unknown } | null = null;
  let progress = 0;
  const applyProgress = (p: number) => {
    progress = p;
    sheet.style.transform = `rotateY(${endAngle * p}deg)`;
    sheet.style.opacity = String(p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2);
  };

  if (!manual) {
    animation = animate(sheet, {
      rotateY: [0, endAngle],
      opacity: [1, 0],
      duration,
      ease: 'inOutCubic',
      onComplete: () => finish(),
    });
  } else {
    applyProgress(0);
  }

  function finish() {
    if (finished) return;
    finished = true;
    animation?.pause();
    sheet.style.transform = 'none';
    sheet.remove();
    resolveDone();
  }

  const settle = (complete: boolean) =>
    new Promise<void>((resolve) => {
      const state = { p: progress };
      animation = animate(state, {
        p: complete ? 1 : 0,
        duration: Math.max(120, duration * (complete ? 1 - progress : progress)),
        ease: 'outCubic',
        onUpdate: () => applyProgress(state.p),
        onComplete: () => {
          finish();
          resolve();
        },
      });
    });

  return { done, finish, seek: applyProgress, settle };
}
