import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { withBase } from '@shared/config';
import { useTranslation, type TranslationKey } from '@shared/i18n';
import { GlimmerButton, Icon, Seal } from '@shared/ui';
import type { SpreadConfig } from './config/spreads.config';
import { MAGAZINE_SPREADS } from './config/spreads.config';
import { Photo } from './components/Photo';
import { RunningFoot } from './components/RunningFoot';

export interface MagazineSpreadProps {
  readonly spread: SpreadConfig;
  readonly isActive: boolean;
  readonly isMotionReduced: boolean;
  readonly onNavigate: (path: string) => void;
  readonly onSelectSpread: (index: number) => void;
}

/** MO-1 stagger slot (max 4 items). */
function ink(order: number): CSSProperties {
  return { '--ink-order': Math.min(order, 3) } as CSSProperties;
}

interface ColumnProps {
  readonly subKey: TranslationKey;
  readonly bodyKey: TranslationKey;
}

/** v1.3 article column: bold serif subhead, then small body text. */
function Column({ subKey, bodyKey }: ColumnProps) {
  const { t } = useTranslation();
  return (
    <div className="share-col">
      <h3 className="share-col__sub">{t(subKey)}</h3>
      <p className="share-col__body">{t(bodyKey)}</p>
    </div>
  );
}

export function MagazineSpread({ spread, isActive, onNavigate, onSelectSpread }: MagazineSpreadProps) {
  const { t } = useTranslation();
  const headingId = `${spread.id}-heading`;

  function handleReferClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate('/refer');
  }

  function handleChapterLink(event: MouseEvent<HTMLAnchorElement>, index: number) {
    event.preventDefault();
    onSelectSpread(index);
  }

  /** Thin serif line with one bold word (AC-21). */
  const headline = (className = '') => (
    <h2 id={headingId} className={['share-headline', 'share-ink', className].filter(Boolean).join(' ')} style={ink(0)}>
      <span className="share-headline__lead">{spread.headLeadKey ? t(spread.headLeadKey) : ''}</span>{' '}
      <strong className="share-headline__bold">{spread.headBoldKey ? t(spread.headBoldKey) : ''}</strong>
    </h2>
  );

  const referButton = (labelKey: TranslationKey) => (
    <GlimmerButton as="a" href={withBase('/refer')} variant="primary" size="lg" onClick={handleReferClick}>
      <span>{t(labelKey)}</span>
      <Icon name="arrow_forward" size="md" />
    </GlimmerButton>
  );

  const leaves = (left: ReactNode, right: ReactNode, leftBleed = false, rightBleed = false) => (
    <div className="share-leaves">
      <div className={['share-leaf', 'share-leaf--left', leftBleed ? 'share-leaf--bleed' : ''].filter(Boolean).join(' ')}>{left}</div>
      <div className={['share-leaf', 'share-leaf--right', rightBleed ? 'share-leaf--bleed' : ''].filter(Boolean).join(' ')}>{right}</div>
    </div>
  );

  let content: ReactNode = null;
  switch (spread.layoutVariant) {
    case 'contents-editor':
      content = leaves(
        <>
          <h1 className="share-contents-page__mast share-ink" style={ink(0)}>
            {t('book.coverTitle')} · {t('book.coverIssue')}
          </h1>
          <h2 className="share-contents-page__title share-ink" style={ink(0)}>
            {t('v13.contents.title')}
          </h2>
          <p className="share-kicker share-ink" style={ink(0)}>{t('v13.contents.lead')}</p>
          <ul className="share-toc share-ink" style={ink(1)}>
            {MAGAZINE_SPREADS.slice(1).map((target) => (
              <li key={target.id}>
                <a href={`#${target.id}`} className="share-toc__link" onClick={(event) => handleChapterLink(event, target.index)}>
                  <span className="share-toc__name">{t(target.pillKey)}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="share-strip share-ink" style={ink(2)}>
            <Photo name="01-condolence" altKey="v13.photo.condolence" />
            <Photo name="03-dignity" altKey="v13.photo.dignity" />
            <Photo name="05-timing" altKey="v13.photo.timing" />
          </div>
        </>,
        <div className="share-editor">
          <Photo className="share-editor__photo" name="07-referral" altKey="v13.photo.referral" priority />
          <div className="share-editor__text">
            <h2 id={headingId} className="share-editor__title share-ink" style={ink(0)}>
              {t('v13.editor.title')}
            </h2>
            <p className="share-kicker share-ink" style={ink(1)}>{t('v13.editor.deck')}</p>
            <p className="share-col__body share-ink" style={ink(1)}>{t('v13.editor.body1')}</p>
            <p className="share-col__body share-ink" style={ink(2)}>{t('v13.editor.body2')}</p>
            <p className="share-editor__sign share-ink" style={ink(3)}>{t('v13.editor.sign')}</p>
          </div>
        </div>,
      );
      break;

    case 'condolence':
      content = leaves(
        <Photo className="share-photo--bleed" name="01-condolence" altKey="v13.photo.condolence" />,
        <>
          {headline()}
          <div className="share-cols share-ink" style={ink(1)}>
            <Column subKey="v13.s1.sub1" bodyKey="magazine.spread1.body1" />
            <Column subKey="v13.s1.sub2" bodyKey="magazine.spread1.body2" />
          </div>
          <blockquote className="share-quote share-ink" style={ink(2)}>
            <p>{t('v13.s1.quote')}</p>
          </blockquote>
          <div className="share-actions share-ink" style={ink(3)}>{referButton('magazine.spread1.cta')}</div>
        </>,
        true,
      );
      break;

    case 'sight':
      content = leaves(
        <>
          {headline()}
          <div className="share-cols share-ink" style={ink(1)}>
            <Column subKey="v13.s2.sub1" bodyKey="magazine.spread2.body1" />
            <Column subKey="v13.s2.sub2" bodyKey="magazine.spread2.body2" />
          </div>
          <div className="share-stat-row share-ink" style={ink(2)}>
            <p className="share-stat-row__fig">
              <span className="share-stat-row__num">{t('magazine.spread2.statNumber')}</span>{' '}
              <span className="share-stat-row__cap">{t('magazine.spread2.statCaption')}</span>
            </p>
          </div>
        </>,
        <>
          <Photo className="share-photo--bleed" name="02-sight" altKey="v13.photo.sight" />
          <blockquote className="share-quote share-quote--photo share-ink" style={ink(2)}>
            <p>{t('magazine.spread2.title')}</p>
          </blockquote>
        </>,
        false,
        true,
      );
      break;

    case 'dignity':
      content = leaves(
        <>
          {headline()}
          <div className="share-cols share-ink" style={ink(1)}>
            <Column subKey="v13.s3.sub1" bodyKey="magazine.spread3.body1" />
            <Column subKey="v13.s3.sub2" bodyKey="magazine.spread3.body2" />
          </div>
        </>,
        <div className="share-framed">
          <Photo className="share-framed__photo" name="03-dignity" altKey="v13.photo.dignity" />
          <blockquote className="share-quote share-ink" style={ink(2)}>
            <p>{t('magazine.spread3.pullQuote')}</p>
          </blockquote>
        </div>,
      );
      break;

    case 'law':
      content = leaves(
        <Photo className="share-photo--bleed" name="04-law" altKey="v13.photo.law" />,
        <>
          {headline()}
          <div className="share-cols share-cols--stack share-ink" style={ink(1)}>
            <Column subKey="magazine.spread4.col1Title" bodyKey="magazine.spread4.col1Body" />
            <Column subKey="magazine.spread4.col2Title" bodyKey="magazine.spread4.col2Body" />
          </div>
          <blockquote className="share-quote share-ink" style={ink(2)}>
            <p>{t('magazine.spread4.title')}</p>
          </blockquote>
        </>,
        true,
      );
      break;

    case 'timing':
      content = leaves(
        <>
          {headline()}
          <ol className="share-steps share-ink" style={ink(1)}>
            {([
              ['magazine.spread5.step1Title', 'magazine.spread5.step1Body'],
              ['magazine.spread5.step2Title', 'magazine.spread5.step2Body'],
              ['magazine.spread5.step3Title', 'magazine.spread5.step3Body'],
            ] as const).map(([titleKey, bodyKey]) => (
              <li key={titleKey} className="share-steps__item">
                <Column subKey={titleKey} bodyKey={bodyKey} />
              </li>
            ))}
          </ol>
        </>,
        <Photo className="share-photo--bleed" name="05-timing" altKey="v13.photo.timing" />,
        false,
        true,
      );
      break;

    case 'coordinator':
      content = leaves(
        <div className="share-grid2">
          <Photo className="share-grid2__a" name="06-coordinator" altKey="v13.photo.coordinator" />
          <Photo className="share-grid2__b" name="07-referral" altKey="v13.photo.referral" />
          <blockquote className="share-quote share-grid2__q share-ink" style={ink(2)}>
            <p>{t('magazine.spread6.title')}</p>
          </blockquote>
        </div>,
        <>
          {headline()}
          <div className="share-cols share-ink" style={ink(1)}>
            <Column subKey="v13.s6.sub1" bodyKey="magazine.spread6.body1" />
            <Column subKey="v13.s6.sub2" bodyKey="magazine.spread6.body2" />
          </div>
          <div className="share-actions share-ink" style={ink(2)}>
            {referButton('magazine.spread6.cta')}
          </div>
        </>,
      );
      break;

    case 'back-cover':
      content = (
        <div className="share-back">
          <p className="share-back__lead share-ink" style={ink(0)}>{t('v13.back.lead')}</p>
          <div className="share-back__main">
            <Photo className="share-back__photo" name="08-follow-up" altKey="v13.photo.followup" />
            <div className="share-back__side">
              <div className="share-back__call">
                <p>{t('v13.back.callTitle')}</p>
                <blockquote>{t('v13.back.callExample')}</blockquote>
              </div>
              <h2 id={headingId} className="share-back__title share-ink" style={ink(1)}>
                {t('v13.back.title')}
              </h2>
              <div className="share-actions share-ink" style={ink(2)}>
                {referButton('v13.back.referLink')}
              </div>
              <div className="share-back__seals share-ink" style={ink(3)}>
                <Seal name="share" size="colophon" alt={t('seal.shareAlt')} />
                <Seal name="spmc" size="colophon" alt={t('seal.spmcAlt')} />
              </div>
            </div>
          </div>
          <div className="share-back__foot">
            <p className="share-back__name">{t('book.coverTitle')}</p>
            <p className="share-back__issue">
              <span>{t('v13.back.issue')}</span>
              <span>{t('v13.back.place')}</span>
            </p>
          </div>
          <p className="share-back__credit">{t('colophon.publisher')}</p>
        </div>
      );
      break;
  }

  const spreadClasses = ['share-spread', `share-spread--${spread.layoutVariant}`, isActive ? 'share-spread--active' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section id={spread.id} className={spreadClasses} data-layout-variant={spread.layoutVariant} aria-labelledby={headingId}>
      <div className="share-page">
        <div className="share-page__body">{content}</div>
        <RunningFoot chapterKey={spread.pillKey} />
        {spread.index > 0 ? <span className="share-page__peel share-page__peel--left" aria-hidden="true" /> : null}
        {spread.index < MAGAZINE_SPREADS.length - 1 ? <span className="share-page__peel" aria-hidden="true" /> : null}
      </div>
    </section>
  );
}
