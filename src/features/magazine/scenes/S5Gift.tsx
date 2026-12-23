import { EditorialCutout } from '../components/EditorialCutout';
import { Ground, Sampaguita, SceneFrame, headingId, type SceneProps } from './shared';

/** SEC-S5: no named person or invented story (AC-06). */
export function S5Gift({ t, lang }: SceneProps) {
  return (
    <SceneFrame id="s5" lang={lang}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s5__art" data-tier="1" aria-hidden="true">
          <EditorialCutout subject="conversation" />
        </div>
        <div className="pc-tier pc-folio pc-s5__text" data-tier="2">
          <span className="pc-folio__stock" aria-hidden="true" />
          <h2 id={headingId('s5')} tabIndex={-1} className="pc-heading">{t('v2.s5.heading')}</h2>
          <blockquote data-paper="" className="pc-piece pc-plate pc-quote">
            <p className="pc-body">{t('v2.s5.body1')}</p>
          </blockquote>
          <div data-paper="" className="pc-piece pc-plate">
            <p className="pc-body">{t('v2.s5.body2')}</p>
            <p className="pc-body">{t('v2.s5.body3')}</p>
          </div>
        </div>
        <div className="pc-tier pc-tier--overlay" data-tier="3" aria-hidden="true">
          <Sampaguita className="pc-s5__petal-a" />
          <Sampaguita className="pc-s5__petal-b" />
        </div>
      </div>
    </SceneFrame>
  );
}
