import { DeskParticles } from '@shared/ui';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@shared/i18n';
import { BookToolbar, ContentsOverlay } from './ChapterRail';
import { MAGAZINE_SPREADS } from './config/spreads.config';
import { useReducedMotion } from './hooks/useReducedMotion';
import { usePhoneFlow } from './hooks/usePhoneFlow';
import { MagazineTrack } from './MagazineTrack';
import { BookCover } from './components/BookCover';
import { focusSpreadHeading } from './transition/usePageTurn';
import './styles/magazine.css';

export interface MagazinePageProps {
  readonly onNavigate: (path: string) => void;
}

const ZOOM_LEVELS = [1, 1.25, 1.5] as const;

export function MagazinePage({ onNavigate }: MagazinePageProps) {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollRequest, setScrollRequest] = useState<number | null>(null);
  const [coverOpen, setCoverOpen] = useState(false);
  const [coverOpenSignal, setCoverOpenSignal] = useState(0);
  const [coverClosing, setCoverClosing] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [zoomStep, setZoomStep] = useState(0);

  const { isMotionReduced } = useReducedMotion(false);
  const flow = usePhoneFlow();

  useEffect(() => {
    document.title = t('magazine.pageTitle');
  }, [t]);

  const goTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(MAGAZINE_SPREADS.length - 1, index));
    setCoverOpen(true);
    setScrollRequest(clamped);
  }, []);

  const handleSpreadChange = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const handleOpened = useCallback(() => {
    if (flow) {
      document.getElementById(MAGAZINE_SPREADS[0].id)?.scrollIntoView({ block: 'start' });
      return;
    }
    setCoverOpen(true);
    requestAnimationFrame(() => focusSpreadHeading(MAGAZINE_SPREADS[0].id));
  }, [flow]);

  const handlePrev = () => {
    if (!coverOpen) return;
    if (activeIndex === 0) {
      setCoverClosing(true);
      setCoverOpenSignal(0);
      setCoverOpen(false);
      return;
    }
    goTo(activeIndex - 1);
  };

  const handleNext = () => {
    if (!coverOpen) {
      setCoverOpenSignal((n) => n + 1);
      return;
    }
    // Past the back cover, Next opens the referral form.
    if (activeIndex === MAGAZINE_SPREADS.length - 1) {
      onNavigate('/refer');
      return;
    }
    goTo(activeIndex + 1);
  };

  const handleFullscreen = () => {
    const root = document.documentElement;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
    } else {
      void root.requestFullscreen?.().catch(() => undefined);
    }
  };

  const closeContents = useCallback(() => setContentsOpen(false), []);

  return (
    <main
      id="main-content"
      className="share-magazine-main"
      data-motion-reduced={isMotionReduced ? 'true' : 'false'}
      data-cover={coverOpen ? 'open' : 'closed'}
      data-flow={flow ? 'phone' : undefined}
      style={{ '--book-zoom': ZOOM_LEVELS[zoomStep] } as React.CSSProperties}
    >
      {flow ? null : (
      <BookToolbar
        canPrev={coverOpen}
        canNext
        canZoomIn={zoomStep < ZOOM_LEVELS.length - 1}
        canZoomOut={zoomStep > 0}
        contentsOpen={contentsOpen}
        onPrev={handlePrev}
        onNext={handleNext}
        onToggleContents={() => setContentsOpen((open) => !open)}
        onZoom={(step) => setZoomStep((z) => Math.max(0, Math.min(ZOOM_LEVELS.length - 1, z + step)))}
        onFullscreen={handleFullscreen}
      />
      )}

      <div className="share-magazine-stage">
        <DeskParticles isMotionReduced={isMotionReduced} />
        <div className="share-book-pages" inert={!flow && !coverOpen}>
        <MagazineTrack
          activeIndex={activeIndex}
          isMotionReduced={isMotionReduced}
          flow={flow}
          onSpreadChange={handleSpreadChange}
          onNavigate={onNavigate}
          scrollToIndexRequest={scrollRequest}
          onScrollRequestHandled={() => setScrollRequest(null)}
        />
        </div>
        {flow || !coverOpen ? <BookCover flow={flow} isMotionReduced={isMotionReduced} onOpened={handleOpened} openSignal={coverOpenSignal} closeOnMount={coverClosing} /> : null}
      </div>

      {contentsOpen ? (
        <ContentsOverlay
          spreads={MAGAZINE_SPREADS}
          activeIndex={activeIndex}
          onClose={closeContents}
          onSelect={(index) => {
            setContentsOpen(false);
            goTo(index);
          }}
        />
      ) : null}
    </main>
  );
}

export default MagazinePage;
