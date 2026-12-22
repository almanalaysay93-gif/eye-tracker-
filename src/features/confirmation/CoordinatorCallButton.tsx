import { CONTACT_CONFIG } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import { GlimmerButton, Icon } from '@shared/ui';

export function CoordinatorCallButton() {
  const { t } = useTranslation();

  return (
    <div className="share-confirm__cta-wrap">
      <GlimmerButton
        as="a"
        href={CONTACT_CONFIG.hotlineHref}
        variant="primary"
        size="lg"
        fullWidth
        className="share-confirm__call-btn"
      >
        <Icon name="call" size="md" />
        <span className="share-confirm__call-text">
          <span className="share-confirm__call-title">{t('confirm.callButtonLabel')}</span>
          <span className="share-confirm__call-sub tabular-nums">
            {t('confirm.callButtonSubtext')}
          </span>
        </span>
      </GlimmerButton>
    </div>
  );
}
