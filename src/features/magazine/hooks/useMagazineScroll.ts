import { useCallback, useEffect, useRef } from 'react';
import type { MagazineScrollHandle, MagazineScrollOptions } from '@shared/config';

const REST_DELAY_MS = 140;

/**
 * Horizontal magazine position controller (v1.2).
 * - The DOM moves to a spread at once (scroll-behavior auto). The page turn is a visual
 *   overlay only, so layout and focus never wait (plan v1.2 "Turn flow and input").
 * - Wheel and swipe turns are handled by MagazineTrack, so each input path asks for one turn.
 * - One rAF loop reads scroll position and reports the visible spread.
 * - Pages stay flat like print: no tilt and no parallax.
 */
export function useMagazineScroll({
  trackRef,
  spreadCount,
  reducedMotion: _reducedMotion,
  onSpreadChange,
}: MagazineScrollOptions): MagazineScrollHandle {
  const progressRef = useRef(0);
  const lastIndexRef = useRef(-1);
  const onSpreadChangeRef = useRef(onSpreadChange);
  onSpreadChangeRef.current = onSpreadChange;

  const scrollToSpread = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) {
        return;
      }
      const clamped = Math.max(0, Math.min(spreadCount - 1, index));
      track.scrollTo({
        left: clamped * (track.clientWidth || 1),
        behavior: 'auto',
      });
      onSpreadChangeRef.current(clamped);
    },
    [trackRef, spreadCount],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    let rafId = 0;
    let restTimer: ReturnType<typeof setTimeout> | null = null;
    let moving = false;

    const spreads = () => Array.from(track.children) as HTMLElement[];

    const frame = () => {
      rafId = 0;
      // Reads
      const left = track.scrollLeft;
      const width = track.clientWidth || 1;
      const maxScroll = Math.max(0, track.scrollWidth - width);

      // Writes. Pages stay flat like print: no tilt and no parallax.
      progressRef.current = maxScroll > 0 ? left / maxScroll : 0;

      const index = Math.max(0, Math.min(spreadCount - 1, Math.round(left / width)));
      if (index !== lastIndexRef.current) {
        lastIndexRef.current = index;
        onSpreadChangeRef.current(index);
      }
      if (moving) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const handleScroll = () => {
      moving = true;
      schedule();
      if (restTimer !== null) {
        clearTimeout(restTimer);
      }
      restTimer = setTimeout(() => {
        moving = false;
        schedule();
      }, REST_DELAY_MS);
    };

    const handleResize = () => schedule();

    track.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    schedule();

    return () => {
      track.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (restTimer !== null) {
        clearTimeout(restTimer);
      }
      for (const item of spreads()) {
        item.style.transform = '';
        const inner = item.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.transform = '';
        }
      }
    };
  }, [trackRef, spreadCount]);

  return { scrollToSpread, progressRef };
}

export default useMagazineScroll;
