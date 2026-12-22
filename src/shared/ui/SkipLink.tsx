import { useTranslation } from '../i18n';

export interface SkipLinkProps {
  readonly targetId?: string;
}

export function SkipLink({ targetId = 'main-content' }: SkipLinkProps) {
  const { t } = useTranslation();

  return (
    <a className="share-skip-link" href={`#${targetId}`}>
      {t('a11y.skipToMain')}
    </a>
  );
}
