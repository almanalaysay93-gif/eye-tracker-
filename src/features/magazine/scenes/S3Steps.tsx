import { EditorialCutout } from '../components/EditorialCutout';
import type { TranslationKey } from '@shared/i18n';
import { Ground, Sampaguita, SceneFrame, headingId, type SceneProps } from './shared';

const STEPS: readonly TranslationKey[] = ['v2.s3.step1', 'v2.s3.step2', 'v2.s3.step3', 'v2.s3.step4'];

/** SEC-S3: four steps in order, card 31 layout, no card 32 (AC-04). */
export function S3Steps({ t, lang }: SceneProps) {
  return (
    <SceneFrame id="s3" lang={lang}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s3__art" data-tier="1" aria-hidden="true">
          <EditorialCutout subject="coordinator" />
          <svg className="pc-piece pc-arrow" viewBox="0 0 200 60" focusable="false">
            <defs>
              <mask id="pc-arrow-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="60">
                <rect className="pc-arrow-mask" x="0" y="0" width="200" height="60" />
              </mask>
            </defs>
            <path
              className="pc-arrow__line"
              mask="url(#pc-arrow-reveal)"
              d="M6 40 C 50 8, 120 8, 180 32 M168 20 L 182 33 L 164 40"
            />
          </svg>
        </div>
        <div className="pc-tier pc-folio pc-s3__text" data-tier="2">
          <span className="pc-folio__stock" aria-hidden="true" />
          <h2 id={headingId('s3')} tabIndex={-1} className="pc-heading">{t('v2.s3.heading')}</h2>
          <ol className="pc-steps">
            {STEPS.map((key, index) => (
              <li key={key} data-paper="" className="pc-piece pc-card pc-step">
                <span className="paper-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <p className="pc-body">{t(key).replace(/^\d+\.\s*/, '')}</p>
              </li>
            ))}
          </ol>
          <p data-paper="" className="pc-body pc-note">{t('v2.s3.timing')}</p>
          <p data-paper="" className="pc-body pc-note">{t('v2.s3.cost')}</p>
        </div>
        <div className="pc-tier pc-tier--overlay" data-tier="3" aria-hidden="true">
          <Sampaguita className="pc-s3__petal" />
        </div>
      </div>
    </SceneFrame>
  );
}
