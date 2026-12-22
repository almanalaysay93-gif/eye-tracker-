import { withBase } from '@shared/config';
import { useTranslation, type TranslationKey } from '@shared/i18n';

export type PhotoName =
  | '01-condolence'
  | '02-sight'
  | '03-dignity'
  | '04-law'
  | '05-timing'
  | '06-coordinator'
  | '07-referral'
  | '08-follow-up';

export interface PhotoProps {
  readonly name: PhotoName;
  readonly altKey: TranslationKey;
  readonly className?: string;
  readonly priority?: boolean;
}

/** One of the eight user photos (620 x 620). CSS crops with object-fit: cover and caps the size at 2x. */
export function Photo({ name, altKey, className, priority = false }: PhotoProps) {
  const { t } = useTranslation();
  return (
    <figure className={['share-photo', className ?? ''].filter(Boolean).join(' ')}>
      <img
        className="share-photo__img"
        src={withBase(`/media/photos/${name}.webp`)}
        alt={t(altKey)}
        width={620}
        height={620}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    </figure>
  );
}
