import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react';
import { playHingeFlip, type RunningTurn, type TurnDirection } from './hingeFlip';
import { capturePageSnapshot, type PageSnapshot } from './pageTexture';
import { detectTurnMode, markWebglContextLost, type TurnMode } from './turnCapability';

/**
 * Turn flow (plan v1.2 "Turn flow and input"):
 * 1. The caller captures the leaving page, then moves the DOM to the target at once.
 * 2. The overlay plays one turn above the track (pointer-events: none).
 * 3. A new request during a turn finishes the current turn at once, then starts the next.
 * 4. After the turn, focus moves to the target heading and the GPU resources are disposed.
 */
export interface DragTurn {
  update(progress: number): void;
  /** Completes the turn (commit) or snaps back; resolves when the layer is gone. */
  release(commit: boolean): Promise<void>;
}

export interface TurnPlayer {
  /** onReady fires once, when the first turn frame covers the leaving page. */
  play(mode: Exclude<TurnMode, 'instant'>, snapshot: PageSnapshot, direction: TurnDirection, onReady?: () => void): RunningTurn;
  drag?(mode: Exclude<TurnMode, 'instant'>, snapshot: PageSnapshot, direction: TurnDirection): DragTurn;
}

export interface TurnControllerDeps {
  readonly detect: () => TurnMode;
  readonly player: TurnPlayer;
  readonly focusTarget: (index: number) => void;
}

export interface TurnController {
  /** Returns the mode used, or null when the request was ignored. */
  /** onReady moves the DOM to the target. It runs when the turn covers the page, so the swap and the turn start together. */
  request(from: number, to: number, snapshot: PageSnapshot | null, onReady?: () => void): TurnMode | null;
  readonly isTurning: () => boolean;
  finishCurrent(): void;
  /** Starts a drag-to-turn. Returns null when the mode is instant. */
  beginDrag(from: number, to: number, snapshot: PageSnapshot | null): DragTurn | null;
}

export function createTurnController({ detect, player, focusTarget }: TurnControllerDeps): TurnController {
  let current: RunningTurn | null = null;
  let token = 0;

  const finishCurrent = () => {
    const running = current;
    current = null;
    running?.finish();
  };

  return {
    request(from, to, snapshot, onReady) {
      if (from === to) {
        return null;
      }
      finishCurrent();
      const mode = detect();
      if (mode === 'instant' || !snapshot) {
        onReady?.();
        focusTarget(to);
        return 'instant';
      }
      const direction: TurnDirection = to > from ? 1 : -1;
      const myToken = ++token;
      const running = player.play(mode, snapshot, direction, onReady);
      current = running;
      running.done.then(
        () => {
          if (myToken === token) {
            current = null;
            focusTarget(to);
          }
        },
        () => {
          if (myToken === token) {
            current = null;
            focusTarget(to);
          }
        },
      );
      return mode;
    },
    isTurning: () => current !== null,
    finishCurrent,
    beginDrag(from, to, snapshot) {
      if (from === to || !snapshot || !player.drag) return null;
      finishCurrent();
      const mode = detect();
      if (mode === 'instant') return null;
      const drag = player.drag(mode, snapshot, to > from ? 1 : -1);
      ++token;
      return {
        update: (progress) => drag.update(progress),
        release: async (commit) => {
          await drag.release(commit);
          if (commit) focusTarget(to);
        },
      };
    },
  };
}

function readMs(name: string, fallback: number): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  if (!raw || !Number.isFinite(value)) return fallback;
  return raw.endsWith('ms') ? value : value * 1000;
}

function cssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function readNumber(name: string, fallback: number): number {
  const value = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

/** Plays the WebGL curl, and falls back to the hinge flip for this session on any failure. */
function createDomPlayer(hostRef: RefObject<HTMLElement | null>): TurnPlayer {
  return {
    play(mode, snapshot, direction, onReady) {
      let readyFired = false;
      const ready = () => {
        if (readyFired) return;
        readyFired = true;
        onReady?.();
      };
      const host = hostRef.current;
      const duration = readMs('--dur-page-turn', 800);
      if (!host) {
        ready();
        return { done: Promise.resolve(), finish: () => undefined };
      }
      if (mode === 'hinge') {
        const hinge = playHingeFlip(host, snapshot, direction, duration);
        ready();
        return hinge;
      }

      const canvas = document.createElement('canvas');
      canvas.className = 'share-turn__gl';
      host.appendChild(canvas);
      let inner: RunningTurn | null = null;
      let finished = false;
      let resolveDone: () => void = () => undefined;
      const done = new Promise<void>((resolve) => {
        resolveDone = resolve;
      });
      const end = () => {
        if (finished) return;
        finished = true;
        ready();
        canvas.remove();
        resolveDone();
      };
      let start = performance.now();

      import('../webgl/PageCurl')
        .then(({ playPageCurl }) =>
          playPageCurl({
            canvas,
            snapshot,
            direction,
            duration,
            radiusRatio: readNumber('--page-curl-radius', 0.12),
            backCss: cssToken('--color-page-back'),
            shadowCss: cssToken('--color-page-curl-shade'),
          }),
        )
        .then((turn) => {
          if (finished) {
            turn.finish();
            return;
          }
          inner = turn;
          // The first curl frame is drawn: swap the page under it now.
          start = performance.now();
          ready();
          return turn.done;
        })
        .then(end)
        .catch(() => {
          markWebglContextLost();
          canvas.remove();
          if (finished) return;
          // Finish the remaining time with the hinge flip so exactly one turn shows.
          const remaining = Math.max(0, duration - (performance.now() - start));
          if (remaining < 120) {
            end();
            return;
          }
          inner = playHingeFlip(host, snapshot, direction, remaining);
          ready();
          inner.done.then(end);
        });

      return {
        done,
        finish: () => {
          inner?.finish();
          end();
        },
      };
    },
    drag(mode, snapshot, direction) {
      const host = hostRef.current;
      const duration = readMs('--dur-page-turn', 800);
      if (!host) {
        return { update: () => undefined, release: async () => undefined };
      }
      if (mode === 'hinge') {
        return dragHinge(host, snapshot, direction, duration);
      }
      const canvas = document.createElement('canvas');
      canvas.className = 'share-turn__gl';
      host.appendChild(canvas);
      let latest = 0;
      let fallback: DragTurn | null = null;
      const curl = import('../webgl/PageCurl')
        .then(({ playPageCurl }) =>
          playPageCurl({
            canvas,
            snapshot,
            direction,
            duration,
            radiusRatio: readNumber('--page-curl-radius', 0.12),
            backCss: cssToken('--color-page-back'),
            shadowCss: cssToken('--color-page-curl-shade'),
            manual: true,
          }),
        )
        .then((turn) => {
          turn.setProgress(latest);
          return turn;
        })
        .catch(() => {
          markWebglContextLost();
          canvas.remove();
          fallback = dragHinge(host, snapshot, direction, duration);
          fallback.update(latest);
          return null;
        });
      return {
        update: (progress) => {
          latest = progress;
          if (fallback) {
            fallback.update(progress);
            return;
          }
          void curl.then((turn) => turn?.setProgress(progress));
        },
        release: async (commit) => {
          const turn = await curl;
          if (turn) await turn.settle(commit);
          else if (fallback) await fallback.release(commit);
          canvas.remove();
        },
      };
    },
  };
}

/** Hinge drag: the rotation follows the pointer, then settles with Anime.js. */
function dragHinge(host: HTMLElement, snapshot: PageSnapshot, direction: TurnDirection, duration: number): DragTurn {
  const running = playHingeFlip(host, snapshot, direction, duration, true);
  return {
    update: (progress) => running.seek?.(progress),
    release: async (commit) => {
      await running.settle?.(commit);
    },
  };
}

export interface UsePageTurnOptions {
  readonly stageRef: RefObject<HTMLElement | null>;
  readonly overlayRef: RefObject<HTMLElement | null>;
  readonly spreadIds: readonly string[];
}

export interface PageTurnHandle {
  readonly capture: (index: number) => PageSnapshot | null;
  readonly request: (from: number, to: number, snapshot: PageSnapshot | null, onReady?: () => void) => TurnMode | null;
  /** Ends a running turn at once, so a pending page swap happens before the next request. */
  readonly flush: () => void;
  readonly drag: (from: number, to: number, snapshot: PageSnapshot | null) => DragTurn | null;
}

export function focusSpreadHeading(spreadId: string): void {
  const heading = document.getElementById(`${spreadId}-heading`);
  if (!heading) return;
  if (!heading.hasAttribute('tabindex')) {
    heading.setAttribute('tabindex', '-1');
  }
  heading.focus({ preventScroll: true });
}

export function usePageTurn({ stageRef, overlayRef, spreadIds }: UsePageTurnOptions): PageTurnHandle {
  const idsRef = useRef(spreadIds);
  idsRef.current = spreadIds;

  const controller = useMemo(
    () =>
      createTurnController({
        detect: detectTurnMode,
        player: createDomPlayer(overlayRef),
        focusTarget: (index) => {
          const id = idsRef.current[index];
          if (id) focusSpreadHeading(id);
        },
      }),
    [overlayRef],
  );

  useEffect(() => () => controller.finishCurrent(), [controller]);

  // Risk R2: warm the curl module and three when idle, only when the curl will be used.
  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      if (cancelled || detectTurnMode() !== 'webgl') return;
      import('../webgl/PageCurl')
        .then((mod) => mod.preloadPageCurl())
        .catch(() => undefined);
    };
    // Desktop warms at once, so the first turn already has the curl ready.
    // Phones wait, so the large three.js chunk does not compete with the first paint.
    const wide = window.matchMedia('(min-width: 1024px)').matches;
    const timer = setTimeout(warm, wide ? 0 : 2500);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const capture = useCallback(
    (index: number) => {
      const stage = stageRef.current;
      const id = idsRef.current[index];
      const spread = id ? document.getElementById(id) : null;
      if (!stage || !spread) return null;
      if (detectTurnMode() === 'instant') return null;
      return capturePageSnapshot(spread, stage);
    },
    [stageRef],
  );

  const request = useCallback(
    (from: number, to: number, snapshot: PageSnapshot | null, onReady?: () => void) =>
      controller.request(from, to, snapshot, onReady),
    [controller],
  );

  const drag = useCallback(
    (from: number, to: number, snapshot: PageSnapshot | null) => controller.beginDrag(from, to, snapshot),
    [controller],
  );

  const flush = useCallback(() => controller.finishCurrent(), [controller]);

  return useMemo(() => ({ capture, request, drag, flush }), [capture, request, drag, flush]);
}
