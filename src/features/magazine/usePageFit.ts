import { useEffect, type RefObject } from 'react';

/** Design widths tried for a desktop spread. The widest one that still fits wins. */
const DESIGN_WIDTHS = [1120, 1280, 1440, 1600] as const;
const DESKTOP_QUERY = '(min-width: 1024px)';

/**
 * Desktop: scale each spread so the whole page fits the stage with no scroll.
 * The page is laid out at a fixed design width, measured, then zoomed to fit.
 */
export function usePageFit(trackRef: RefObject<HTMLElement | null>, deps: readonly unknown[]): void {
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    let frame = 0;

    const fitAll = () => {
      frame = 0;
      const pages = [...track.querySelectorAll<HTMLElement>('.share-page')];
      if (!desktop.matches) {
        for (const page of pages) {
          for (const prop of ['zoom', 'width', 'max-width', 'min-height']) page.style.removeProperty(prop);
        }
        return;
      }
      const spread = pages[0]?.parentElement;
      if (!spread) return;
      const cs = getComputedStyle(spread);
      const availW = spread.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const availH = spread.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
      if (availW <= 0 || availH <= 0) return;
      const userZoom = parseFloat(getComputedStyle(pages[0]).getPropertyValue('--book-zoom')) || 1;

      // One size for every page: per design width, the tallest page sets the fit.
      for (const page of pages) {
        page.style.zoom = '1';
        page.style.maxWidth = 'none';
        page.style.minHeight = '0';
      }
      let best = { width: DESIGN_WIDTHS[0] as number, fit: 0 };
      for (const width of DESIGN_WIDTHS) {
        for (const page of pages) page.style.width = `${width}px`;
        const tallest = Math.max(...pages.map((page) => page.offsetHeight));
        const fit = Math.min(availW / width, availH / tallest);
        if (fit > best.fit + 0.01) best = { width, fit };
      }
      for (const page of pages) {
        page.style.width = `${best.width}px`;
        // Fill the stage height so every sheet has the same height.
        page.style.minHeight = `${Math.floor(availH / best.fit)}px`;
        page.style.zoom = String(best.fit * userZoom);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fitAll);
    };
    schedule();
    const resize = new ResizeObserver(schedule);
    resize.observe(track);
    const main = track.closest('main');
    const zoomWatch = new MutationObserver(schedule);
    if (main) zoomWatch.observe(main, { attributes: true, attributeFilter: ['style'] });
    desktop.addEventListener('change', schedule);
    // Late images change page height, so refit when any image loads.
    track.addEventListener('load', schedule, true);
    void document.fonts?.ready.then(schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      zoomWatch.disconnect();
      desktop.removeEventListener('change', schedule);
      track.removeEventListener('load', schedule, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
