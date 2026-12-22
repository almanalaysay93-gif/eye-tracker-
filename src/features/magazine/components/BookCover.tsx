import { animate } from 'animejs';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { withBase } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { DeskParticles, Seal } from '@shared/ui';

export interface BookCoverProps {
  readonly isMotionReduced: boolean;
  readonly onOpened: () => void;
  /** Bump to open the cover from outside (toolbar Next). */
  readonly openSignal?: number;
  /** Swing the cover shut on mount (Prev from the first spread). */
  readonly closeOnMount?: boolean;
  /** Phone flow: the cover is the first block of the page; a tap scrolls to spread 1. */
  readonly flow?: boolean;
}

/** Closed hard front cover. Opening turns it about the spine, then reveals spread 1. */
export function BookCover({ isMotionReduced, onOpened, openSignal = 0, closeOnMount = false, flow = false }: BookCoverProps) {
  const { t } = useTranslation();
  const coverRef = useRef<HTMLButtonElement>(null);
  const openingRef = useRef(false);

  useEffect(() => {
    const cover = coverRef.current;
    if (!cover || flow) return;
    cover.focus({ preventScroll: true });
    const ms = turnMs();
    if (!closeOnMount || isMotionReduced || ms <= 0) return;
    const stage = cover.parentElement;
    stage?.classList.add('share-cover-stage--opening');
    animate(cover, {
      rotateY: [-180, 0],
      opacity: [0, 1, 1],
      duration: ms * 1.2,
      ease: 'inOutCubic',
      onComplete: () => stage?.classList.remove('share-cover-stage--opening'),
    });
    // Mount-only: the close swing plays once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (openSignal > 0) open();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  function open() {
    const cover = coverRef.current;
    if (flow) {
      onOpened();
      return;
    }
    if (!cover || openingRef.current) return;
    openingRef.current = true;
    const ms = turnMs();
    if (isMotionReduced || ms <= 0) {
      onOpened();
      return;
    }
    // The stage goes clear so spread 1 shows under the cover while it swings open on the spine.
    cover.parentElement?.classList.add('share-cover-stage--opening');
    animate(cover, {
      rotateY: [0, -180],
      opacity: [1, 1, 0],
      duration: ms * 1.2,
      ease: 'inOutCubic',
      onComplete: () => {
        cover.style.transform = 'none';
        onOpened();
      },
    });
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      open();
    }
  }

  return (
    <div className="share-cover-stage">
      <DeskParticles isMotionReduced={isMotionReduced} />
      <button ref={coverRef} type="button" className="share-hardcover" onClick={open} onKeyDown={handleKey} aria-label={t('book.openCover')}>
        <img
          className="share-hardcover__art"
          src={withBase('/media/photos/02-sight.webp')}
          alt=""
          width={620}
          height={620}
          fetchPriority="high"
          decoding="async"
        />
        <span className="share-hardcover__mast">
          <span className="share-hardcover__kicker">{t('cover.publisher')}</span>
          <span className="share-hardcover__title">{t('book.coverTitle')}</span>
          <span className="share-hardcover__issue">
            <span>{t('book.coverIssue')}</span>
            <span>{t('masthead.dateline')}</span>
          </span>
        </span>
        <span className="share-hardcover__lines">
          <span className="share-hardcover__line share-hardcover__line--lead">
            <strong>{t('v13.cover.line1')}</strong>
            <span>{t('v13.cover.line1Sub')}</span>
          </span>
          <span className="share-hardcover__line">
            <strong>{t('v13.cover.line2')}</strong>
            <span>{t('v13.cover.line2Sub')}</span>
          </span>
          <span className="share-hardcover__line">
            <strong>{t('v13.cover.line3')}</strong>
          </span>
        </span>
        <span className="share-hardcover__seals">
          <Seal name="share" size="publisher" alt="" />
          <Seal name="spmc" size="publisher" alt="" />
        </span>
        <span className="share-hardcover__peel" aria-hidden="true" />
      </button>
    </div>
  );
}

function turnMs(): number {
  // The minifier may rewrite 800ms as .8s, so read both units.
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--dur-page-turn').trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  return raw.endsWith('ms') ? value : value * 1000;
}
