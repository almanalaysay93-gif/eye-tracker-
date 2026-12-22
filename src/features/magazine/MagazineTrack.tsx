import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import type { MagazineScrollHandle, MagazineScrollOptions, MagazineScrollPort } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { MAGAZINE_SPREADS } from './config/spreads.config';
import { MagazineSpread } from './MagazineSpread';
import { usePageFit } from './usePageFit';
import { keepFocusOnNoop, resolveEdgeTurn } from './transition/edgeTurn';
import { PageTurnOverlay } from './transition/PageTurnOverlay';
import { focusSpreadHeading, usePageTurn } from './transition/usePageTurn';

const SPREAD_IDS = MAGAZINE_SPREADS.map((spread) => spread.id);
const WHEEL_THRESHOLD = 48;
const WHEEL_COOLDOWN_MS = 450;
const SWIPE_MIN_PX = 48;
const EDGE_ZONE_PX = 56;
const DRAG_START_PX = 6;
const DRAG_COMMIT = 0.3;

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('a, button, input, select, textarea, label, video'));
}

function canScrollVertically(el: HTMLElement, deltaY: number): boolean {
  if (el.scrollHeight <= el.clientHeight + 1) {
    return false;
  }
  return deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
}

type MagazineScrollModule = {
  useMagazineScroll?: MagazineScrollPort;
  default?: MagazineScrollPort;
};

const scrollHookModules = import.meta.glob<MagazineScrollModule>('./hooks/useMagazineScroll.ts', {
  eager: true,
});
const scrollHookModule = scrollHookModules['./hooks/useMagazineScroll.ts'];

function useBaselineMagazineScroll({
  trackRef,
  spreadCount,
  onSpreadChange,
}: MagazineScrollOptions): MagazineScrollHandle {
  const progressRef = useRef(0);

  const scrollToSpread = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) {
        return;
      }
      const clamped = Math.max(0, Math.min(spreadCount - 1, index));
      const width = track.clientWidth || 1;
      track.scrollTo({
        left: clamped * width,
        behavior: 'auto',
      });
      onSpreadChange(clamped);
    },
    [trackRef, spreadCount, onSpreadChange],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    const handleScroll = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      progressRef.current = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
      const width = track.clientWidth;
      if (width > 0) {
        const nextIndex = Math.round(track.scrollLeft / width);
        if (nextIndex >= 0 && nextIndex < spreadCount) {
          onSpreadChange(nextIndex);
        }
      }
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', handleScroll);
    };
  }, [trackRef, spreadCount, onSpreadChange]);

  return { scrollToSpread, progressRef };
}

const useActiveMagazineScroll: MagazineScrollPort =
  scrollHookModule?.useMagazineScroll ??
  scrollHookModule?.default ??
  useBaselineMagazineScroll;

export interface MagazineTrackProps {
  readonly activeIndex: number;
  readonly isMotionReduced: boolean;
  /** Phone: pages stack in normal document scroll; no turns, swipes or wheel paging. */
  readonly flow?: boolean;
  readonly onSpreadChange: (index: number) => void;
  readonly onNavigate: (path: string) => void;
  readonly onProgressRefChange?: (ref: RefObject<number>) => void;
  readonly scrollToIndexRequest?: number | null;
  readonly onScrollRequestHandled?: () => void;
}

export function MagazineTrack({
  activeIndex,
  isMotionReduced,
  flow = false,
  onSpreadChange,
  onNavigate,
  onProgressRefChange,
  scrollToIndexRequest,
  onScrollRequestHandled,
}: MagazineTrackProps) {
  const { t, language } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  usePageFit(trackRef, [language]);
  const overlayRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(activeIndex);

  const handleSpreadChange = useCallback(
    (index: number) => {
      currentRef.current = index;
      onSpreadChange(index);
    },
    [onSpreadChange],
  );

  const { scrollToSpread, progressRef } = useActiveMagazineScroll({
    trackRef,
    spreadCount: MAGAZINE_SPREADS.length,
    activeIndex,
    reducedMotion: isMotionReduced,
    onSpreadChange: handleSpreadChange,
  });

  const turn = usePageTurn({ stageRef: trackRef, overlayRef, spreadIds: SPREAD_IDS });

  /** One chapter change: capture the leaving page, move the DOM at once, then play one turn. */
  const goToSpread = useCallback(
    (index: number) => {
      const to = Math.max(0, Math.min(MAGAZINE_SPREADS.length - 1, index));
      if (flow) {
        document.getElementById(SPREAD_IDS[to] ?? '')?.scrollIntoView({ block: 'start' });
        return;
      }
      // A pending swap from a running turn lands first, so "from" is the page on screen.
      turn.flush();
      const from = currentRef.current;
      if (to === from) {
        scrollToSpread(to);
        return;
      }
      const snapshot = turn.capture(from);
      // The DOM moves only when the turn's first frame covers the leaving page (no late start).
      turn.request(from, to, snapshot, () => scrollToSpread(to));
    },
    [flow, scrollToSpread, turn],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || flow) {
      return;
    }
    let wheelAccum = 0;
    let lockedUntil = 0;
    let swipeStart: { id: number; x: number; y: number } | null = null;

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!horizontal) {
        const spread = (event.target as HTMLElement | null)?.closest<HTMLElement>('.share-spread');
        if (spread && canScrollVertically(spread, event.deltaY)) {
          wheelAccum = 0;
          return;
        }
      }
      const current = currentRef.current;
      if ((delta < 0 && current === 0) || (delta > 0 && current === MAGAZINE_SPREADS.length - 1)) {
        return;
      }
      event.preventDefault();
      const now = performance.now();
      if (now < lockedUntil) return;
      wheelAccum += delta;
      if (Math.abs(wheelAccum) >= WHEEL_THRESHOLD) {
        const step = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        lockedUntil = now + WHEEL_COOLDOWN_MS;
        goToSpread(current + step);
      }
    };

    // Mouse and pen: click an outer page edge to turn, or drag from it to scrub the curl.
    let edge: { id: number; x: number; from: number; to: number; width: number } | null = null;
    let dragging: { handle: ReturnType<typeof turn.drag>; from: number; to: number; progress: number } | null = null;

    const edgeTarget = (event: PointerEvent) => {
      const current = currentRef.current;
      const page = document.getElementById(SPREAD_IDS[current] ?? '')?.querySelector<HTMLElement>('.share-page');
      if (!page || isInteractive(event.target)) return null;
      const r = page.getBoundingClientRect();
      const to = resolveEdgeTurn(current, SPREAD_IDS.length, event.clientX, event.clientY, r, EDGE_ZONE_PX);
      return to === null ? null : { to, width: r.width };
    };

    const handleMouseDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const hit = edgeTarget(event);
      if (!hit) {
        // F1: nothing to turn (first or last page). Keep focus on the current heading.
        if (!isInteractive(event.target)) {
          event.preventDefault();
          keepFocusOnNoop(document, () => focusSpreadHeading(SPREAD_IDS[currentRef.current] ?? ''));
        }
        return;
      }
      event.preventDefault();
      edge = { id: event.pointerId, x: event.clientX, from: currentRef.current, ...hit };
      track.setPointerCapture?.(event.pointerId);
    };

    const handleMouseMove = (event: PointerEvent) => {
      if (!edge || edge.id !== event.pointerId) return;
      const dx = (event.clientX - edge.x) * (edge.to > edge.from ? -1 : 1);
      if (!dragging && dx > DRAG_START_PX) {
        const snapshot = turn.capture(edge.from);
        const handle = turn.drag(edge.from, edge.to, snapshot);
        if (!handle) return;
        scrollToSpread(edge.to);
        dragging = { handle, from: edge.from, to: edge.to, progress: 0 };
      }
      if (dragging?.handle) {
        dragging.progress = Math.max(0, Math.min(1, dx / edge.width));
        dragging.handle.update(dragging.progress);
      }
    };

    const handleMouseUp = (event: PointerEvent) => {
      if (!edge || edge.id !== event.pointerId) return;
      const started = edge;
      edge = null;
      const drag = dragging;
      dragging = null;
      if (!drag?.handle) {
        goToSpread(started.to);
        return;
      }
      const commit = drag.progress >= DRAG_COMMIT;
      void drag.handle.release(commit).then(() => {
        if (!commit) scrollToSpread(drag.from);
      });
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        handleMouseDown(event);
        return;
      }
      swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        handleMouseUp(event);
        return;
      }
      const start = swipeStart;
      swipeStart = null;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
        goToSpread(currentRef.current + (dx < 0 ? 1 : -1));
      }
    };
    const handlePointerCancel = () => {
      swipeStart = null;
    };

    track.addEventListener('wheel', handleWheel, { passive: false });
    track.addEventListener('pointerdown', handlePointerDown);
    track.addEventListener('pointerup', handlePointerUp, { passive: true });
    track.addEventListener('pointermove', handleMouseMove, { passive: true });
    track.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    return () => {
      track.removeEventListener('wheel', handleWheel);
      track.removeEventListener('pointerdown', handlePointerDown);
      track.removeEventListener('pointerup', handlePointerUp);
      track.removeEventListener('pointermove', handleMouseMove);
      track.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [flow, goToSpread, scrollToSpread, turn]);

  useEffect(() => {
    onProgressRefChange?.(progressRef);
  }, [onProgressRefChange, progressRef]);

  useEffect(() => {
    if (scrollToIndexRequest !== null && scrollToIndexRequest !== undefined) {
      goToSpread(scrollToIndexRequest);
      onScrollRequestHandled?.();
    }
  }, [scrollToIndexRequest, goToSpread, onScrollRequestHandled]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (flow) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      // Past the back cover, the reader goes straight to the referral form.
      if (currentRef.current === MAGAZINE_SPREADS.length - 1) onNavigate('/refer');
      else goToSpread(currentRef.current + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSpread(currentRef.current - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToSpread(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToSpread(MAGAZINE_SPREADS.length - 1);
    }
  }

  const currentSpread = MAGAZINE_SPREADS[activeIndex] ?? MAGAZINE_SPREADS[0];

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {t('a11y.spreadAnnouncement', {
          current: activeIndex + 1,
          total: MAGAZINE_SPREADS.length,
          title: t(currentSpread.titleKey),
        })}
      </div>

      <div
        ref={trackRef}
        className="share-magazine-track"
        tabIndex={0}
        role="region"
        aria-label={t('a11y.chapterNavLabel')}
        onKeyDown={handleKeyDown}
      >
        {MAGAZINE_SPREADS.map((spread) => (
          <MagazineSpread
            key={spread.id}
            spread={spread}
            isActive={spread.index === activeIndex}
            isMotionReduced={isMotionReduced}
            onNavigate={onNavigate}
            onSelectSpread={goToSpread}
          />
        ))}
      </div>
      <PageTurnOverlay ref={overlayRef} />
    </>
  );
}
