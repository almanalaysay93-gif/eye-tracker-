import { EditorialCutout } from '../components/EditorialCutout';
import { Ground, SceneActions, SceneFrame, headingId, type SceneProps } from './shared';

/**
 * SEC-S6: a paper frame around the referral card. The card never moves (AC-07):
 * it sits outside the moving tiers and stage, and focus inside S6 holds the frame.
 * The real form lives on /refer (no feature-to-feature import, DP02).
 */
export function S6Refer({ t, lang, onNavigate }: SceneProps) {
  return (
    <SceneFrame id="s6" lang={lang} tilt={false} focusHold>
      <div className="pc-stage" aria-hidden="true">
        <Ground />
        <div className="pc-tier pc-s6__art" data-tier="1">
          <EditorialCutout subject="referral" />
        </div>
      </div>
      <div data-paper="" className="pc-plate pc-s6__card">
        <h2 id={headingId('s6')} tabIndex={-1} className="pc-heading">{t('v2.s6.heading')}</h2>
        <p className="pc-body">{t('v2.s6.lead')}</p>
        <SceneActions t={t} onNavigate={onNavigate} />
      </div>
    </SceneFrame>
  );
}
