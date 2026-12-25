import { EditorialCutout } from '../components/EditorialCutout';
import { withBase } from '@shared/config';
import { Seal } from '@shared/ui';
import { Ground, Sampaguita, SceneFrame, headingId, navigateLink, type SceneProps } from './shared';

/** SEC-S7: doves, seals, colophon. Never pinned (R9, AC-08). */
export function S7BackPage({ t, lang, onNavigate }: SceneProps) {
  return (
    <SceneFrame id="s7" lang={lang} pin={false}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s7__art" data-tier="1" aria-hidden="true">
          <EditorialCutout subject="caller" />
        </div>
        <div className="pc-tier pc-folio pc-s7__text" data-tier="2">
          <span className="pc-folio__stock" aria-hidden="true" />
          <div className="pc-piece pc-s7__seals">
            <Seal name="doh" alt="Department of Health" size="colophon" />
            <Seal name="philnos" alt="PhilNOS, Philippine Network for Organ Sharing" size="colophon" />
            <Seal name="spmc" alt="Southern Philippines Medical Center" size="colophon" />
            <Seal name="share" alt="SHARE" size="colophon" />
          </div>
          <h2 id={headingId('s7')} tabIndex={-1} className="pc-heading">{t('v2.s7.org')}</h2>
          <p data-paper="" className="pc-piece pc-body">{t('v2.s7.law')}</p>
          <p data-paper="" className="pc-piece pc-body pc-s7__closing">{t('v2.s7.closing')}</p>
          <div className="pc-piece pc-actions">
            <a href={withBase('/refer')} className="share-btn share-btn--primary pc-cta pc-cta--primary" onClick={navigateLink(onNavigate, '/refer')}>
              <span>{t('v2.s1.refer')}</span>
            </a>
            <a href={withBase('/privacy')} className="share-btn pc-cta pc-cta--call" onClick={navigateLink(onNavigate, '/privacy')}>
              <span className="pc-cta__tab" aria-hidden="true" />
              <span>{t('v2.s7.privacy')}</span>
            </a>
          </div>
        </div>
        <div className="pc-tier pc-tier--overlay" data-tier="3" aria-hidden="true">
          <Sampaguita className="pc-s7__petal" />
        </div>
      </div>
    </SceneFrame>
  );
}
