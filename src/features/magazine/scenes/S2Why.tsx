import { EditorialCutout } from '../components/EditorialCutout';
import { Ground, Sampaguita, SceneFrame, headingId, type SceneProps } from './shared';

/** SEC-S2: gold labels show only C-S2-2 and C-S2-3 (AC-03). */
export function S2Why({ t, lang }: SceneProps) {
  return (
    <SceneFrame id="s2" lang={lang}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s2__art" data-tier="1" aria-hidden="true">
          <EditorialCutout subject="sight" />
        </div>
        <div className="pc-tier pc-folio pc-s2__text" data-tier="2">
          <span className="pc-folio__stock" aria-hidden="true" />
          <h2 id={headingId('s2')} tabIndex={-1} className="pc-heading">{t('v2.s2.heading')}</h2>
          <p className="pc-piece pc-label">{t('v2.s2.label1')}</p>
          <p className="pc-piece pc-label pc-label--stat">{t('v2.s2.label2')}</p>
          <div data-paper="" className="pc-piece pc-plate">
            <p className="pc-body">{t('v2.s2.body1')}</p>
            <p className="pc-body">{t('v2.s2.body2')}</p>
            <p className="pc-body">{t('v2.s2.body3')}</p>
          </div>
        </div>
        <div className="pc-tier pc-tier--overlay" data-tier="3" aria-hidden="true">
          <Sampaguita className="pc-s2__petal" />
        </div>
      </div>
    </SceneFrame>
  );
}
