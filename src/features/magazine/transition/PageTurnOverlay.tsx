import { forwardRef } from 'react';

/** Host layer for the page turn. It never takes input (pointer-events: none). */
export const PageTurnOverlay = forwardRef<HTMLDivElement>(function PageTurnOverlay(_props, ref) {
  return <div ref={ref} className="share-turn" aria-hidden="true" />;
});
