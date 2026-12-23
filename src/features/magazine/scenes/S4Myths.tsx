import { EditorialCutout } from '../components/EditorialCutout';
import type { TranslationKey } from '@shared/i18n';
import { MythCard } from '../components/MythCard';
import { Ground, SceneFrame, headingId, type SceneProps } from './shared';

const MYTHS = Array.from({ length: 10 }, (_, i) => ({
  myth: `v2.s4.myth${i + 1}` as TranslationKey,
  fact: `v2.s4.fact${i + 1}` as TranslationKey,
}));

export function S4Myths({ t, lang }: SceneProps) {
  return (
    <SceneFrame id="s4" lang={lang}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s4__art" data-tier="1" aria-hidden="true">
          <EditorialCutout subject="family" />
        </div>
        <div className="pc-tier pc-folio pc-s4__text" data-tier="2">
          <span className="pc-folio__stock" aria-hidden="true" />
          <h2 id={headingId('s4')} tabIndex={-1} className="pc-heading">{t('v2.s4.heading')}</h2>
          <ol className="pc-myths">
            {MYTHS.map(item => (
              <MythCard
                key={item.myth}
                myth={t(item.myth)}
                fact={t(item.fact)}
                mythLabel={t('v2.s4.mythLabel')}
                factLabel={t('v2.s4.factLabel')}
              />
            ))}
          </ol>
        </div>
      </div>
    </SceneFrame>
  );
}
