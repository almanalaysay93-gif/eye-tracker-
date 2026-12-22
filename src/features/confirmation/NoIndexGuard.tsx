import { useEffect } from 'react';
import { useTranslation } from '@shared/i18n';

export function NoIndexGuard() {
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const previousTitle = document.title;
    document.title = t('confirm.pageTitle');

    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let created = false;
    const previousContent = meta?.getAttribute('content') ?? null;

    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
      created = true;
    }
    meta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = previousTitle;
      if (!meta) {
        return;
      }
      if (created) {
        meta.remove();
      } else if (previousContent !== null) {
        meta.setAttribute('content', previousContent);
      } else {
        meta.removeAttribute('content');
      }
    };
  }, [t]);

  return null;
}
