import { useEffect, useRef } from 'react';
import { withBase } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { Icon } from '@shared/ui';
import type { SpreadConfig } from './config/spreads.config';

export interface BookToolbarProps {
  readonly canPrev: boolean;
  readonly canNext: boolean;
  readonly canZoomIn: boolean;
  readonly canZoomOut: boolean;
  readonly contentsOpen: boolean;
  readonly onPrev: () => void;
  readonly onNext: () => void;
  readonly onToggleContents: () => void;
  readonly onZoom: (step: 1 | -1) => void;
  readonly onFullscreen: () => void;
}

/**
 * Top glass toolbar (v1.2 flipbook amendment T025a to T025c).
 * Prev, next, contents, zoom and full screen only. No chapter pills, no numbers, no pause.
 */
export function BookToolbar(props: BookToolbarProps) {
  const { t } = useTranslation();
  return (
    <nav className="share-book-bar" aria-label={t('book.toolbarLabel')}>
      <div className="share-book-bar__group">
        <button
          type="button"
          className="share-chapter share-book-bar__btn"
          aria-expanded={props.contentsOpen}
          aria-controls="share-book-contents"
          onClick={props.onToggleContents}
        >
          <Icon name="menu_book" size="md" />
          <span className="share-book-bar__label">{t('book.contents')}</span>
        </button>
        <button type="button" className="share-chapter share-book-bar__btn share-book-bar__btn--zoom" onClick={() => props.onZoom(-1)} disabled={!props.canZoomOut} aria-label={t('book.zoomOut')}>
          <span aria-hidden="true">−</span>
        </button>
        <button type="button" className="share-chapter share-book-bar__btn share-book-bar__btn--zoom" onClick={() => props.onZoom(1)} disabled={!props.canZoomIn} aria-label={t('book.zoomIn')}>
          <span aria-hidden="true">+</span>
        </button>
        <button type="button" className="share-chapter share-book-bar__btn" onClick={props.onFullscreen} aria-label={t('book.fullscreen')}>
          <span aria-hidden="true">⛶</span>
        </button>
      </div>
      <div className="share-book-bar__group">
        <button type="button" className="share-chapter share-book-bar__btn" onClick={props.onPrev} disabled={!props.canPrev} aria-label={t('book.prev')}>
          <Icon name="chevron_left" size="md" />
        </button>
        <button type="button" className="share-chapter share-book-bar__btn" onClick={props.onNext} disabled={!props.canNext} aria-label={t('book.next')}>
          <Icon name="chevron_right" size="md" />
        </button>
      </div>
    </nav>
  );
}



export interface ContentsOverlayProps {
  readonly spreads: readonly SpreadConfig[];
  readonly activeIndex: number;
  readonly onSelect: (index: number) => void;
  readonly onClose: () => void;
}

/** Thumbnail grid: the way to jump to a chapter. Labels use chapter names only. */
export function ContentsOverlay({ spreads, activeIndex, onSelect, onClose }: ContentsOverlayProps) {
  const { t } = useTranslation();
  const firstRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div id="share-book-contents" className="share-contents" role="dialog" aria-modal="true" aria-labelledby="share-contents-title">
      <div className="share-contents__panel">
        <div className="share-contents__head">
          <h2 id="share-contents-title" className="share-contents__title">{t('book.contentsTitle')}</h2>
          <button type="button" className="share-chapter share-book-bar__btn" onClick={onClose} aria-label={t('book.closeContents')}>
            <Icon name="close" size="md" />
          </button>
        </div>
        <ul className="share-contents__grid">
          {spreads.map((spread, i) => {
            return (
              <li key={spread.id}>
                <button
                  ref={i === 0 ? firstRef : undefined}
                  type="button"
                  className={`share-contents__thumb share-contents__thumb--${spread.layoutVariant}`}
                  aria-current={spread.index === activeIndex ? 'true' : undefined}
                  onClick={() => onSelect(spread.index)}
                >
                  <span className="share-contents__page" aria-hidden="true">
                    <img src={withBase(`/media/photos/${spread.thumb}.webp`)} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="share-contents__name">{t(spread.pillKey)}</span>
                  <span className="share-contents__sub">{t(spread.titleKey)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
