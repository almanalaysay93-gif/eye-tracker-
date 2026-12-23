import { useEffect, type MouseEvent } from 'react';
import { withBase } from '@shared/config';
import { useTranslation, type TranslationKey } from '@shared/i18n';
import { Icon } from '@shared/ui';

export interface PrivacyPageProps {
  readonly onNavigate: (path: string) => void;
}

/** LCH-8.7 effective date of the notice. Change it with every text change. */
export const PRIVACY_EFFECTIVE_DATE = '2026-12-22';

const SECTIONS: readonly { readonly title: TranslationKey; readonly body: TranslationKey }[] = [
  { title: 'privacy.collect.title', body: 'privacy.collect.body' },
  { title: 'privacy.purpose.title', body: 'privacy.purpose.body' },
  { title: 'privacy.recipients.title', body: 'privacy.recipients.body' },
  { title: 'privacy.retention.title', body: 'privacy.retention.body' },
  { title: 'privacy.device.title', body: 'privacy.device.body' },
  { title: 'privacy.rights.title', body: 'privacy.rights.body' },
  { title: 'privacy.contact.title', body: 'privacy.contact.body' },
];

/** LCH-8.8: bilingual Data Privacy Act (RA 10173) notice for the referral form. */
export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('privacy.pageTitle');
  }, [t]);

  function handleBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigate('/refer');
  }

  return (
    <main id="main-content" className="share-route-status-main">
      <article className="share-route-status-sheet share-privacy">
        <p className="share-route-status__eyebrow">{t('privacy.eyebrow')}</p>
        <h1>{t('privacy.title')}</h1>
        <p className="share-route-status__body">
          {t('privacy.effective')} <time dateTime={PRIVACY_EFFECTIVE_DATE}>{PRIVACY_EFFECTIVE_DATE}</time>
        </p>
        <p className="share-route-status__body">{t('privacy.intro')}</p>
        {SECTIONS.map((section) => (
          <section key={section.title} data-paper="" className="share-privacy__section">
            <h2>{t(section.title)}</h2>
            <p className="share-route-status__body">{t(section.body)}</p>
          </section>
        ))}
        <div className="share-route-status__actions">
          <a href={withBase('/refer')} className="share-route-status__link" onClick={handleBack}>
            <Icon name="arrow_back" size="sm" />
            <span>{t('privacy.back')}</span>
          </a>
        </div>
      </article>
    </main>
  );
}
