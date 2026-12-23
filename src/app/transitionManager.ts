/**
 * Page transitions PT-1 to PT-4 (SC-2.1.0 section 7, T015).
 * Paper fade on newsprint: the old route fades out over --motion-route-fade,
 * then the new route mounts and fades in. Reduced motion sets the token to 0ms,
 * so the swap is instant. A newer navigation cancels a pending one (the new route wins).
 */
export function readRouteFadeMs(): number {
  if (typeof document === 'undefined') return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--motion-route-fade').trim();
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n)) return 0;
  return raw.endsWith('ms') ? n : n * 1000;
}

export interface RouteTransition {
  readonly run: (apply: () => void, onLeaveStart: () => void) => void;
  readonly cancel: () => void;
}

export function createRouteTransition(): RouteTransition {
  let timer: number | undefined;
  return {
    run(apply, onLeaveStart) {
      if (timer !== undefined) window.clearTimeout(timer);
      const ms = readRouteFadeMs();
      if (ms <= 0) {
        timer = undefined;
        apply();
        return;
      }
      onLeaveStart();
      timer = window.setTimeout(() => {
        timer = undefined;
        apply();
      }, ms);
    },
    cancel() {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
    },
  };
}

/** Focus the new page h1 after a route change (PT-1 to PT-3). Home focuses main (PT-4). */
export function focusRouteTarget(path: string): () => void {
  // The route chunk loads lazily, so retry for a short time until the page heading exists.
  const MAX_FRAMES = 120;
  let frame = 0;
  let id = 0;
  const attempt = () => {
    const main = document.getElementById('main-content');
    const target = path === '/' ? main : main?.querySelector<HTMLElement>('h1');
    if (!target) {
      frame += 1;
      if (frame < MAX_FRAMES) id = window.requestAnimationFrame(attempt);
      return;
    }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  id = window.requestAnimationFrame(attempt);
  return () => window.cancelAnimationFrame(id);
}
