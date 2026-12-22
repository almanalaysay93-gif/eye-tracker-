import { useTranslation, type TranslationKey } from '@shared/i18n';
import { Seal } from '@shared/ui';

export interface RunningFootProps {
  readonly chapterKey: TranslationKey;
}

/** SEC-FOLIO: running foot. No page number (AC-4). */
export function RunningFoot({ chapterKey }: RunningFootProps) {
  const { t } = useTranslation();
  return (
    <footer className="share-folio">
      <Seal name="share" size="folio" alt="" />
      <span>{t('folio.publication')}</span>
      <span aria-hidden="true">·</span>
      <span>{t(chapterKey)}</span>
    </footer>
  );
}
