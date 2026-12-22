import { withBase } from '@shared/config';
import { useTranslation, type TranslationKey } from '@shared/i18n';
import { OnceClip } from './DeskSweep';

export interface PlateProps {
  readonly src: string;
  readonly altKey: TranslationKey;
  readonly variant: 'cover' | 'still';
  readonly className?: string;
  readonly priority?: boolean;
}

/** Duotone print plate with caption under a hair rule. The box reserves its aspect ratio. */
export function Plate({ src, altKey, variant, className, priority = false }: PlateProps) {
  const { t } = useTranslation();
  return (
    <figure className={['share-plate', `share-plate--${variant}`, 'share-ink-plate', className ?? ''].filter(Boolean).join(' ')}>
      <div className="share-plate__box">
        {variant === 'cover' ? (
          // Remotion cover shimmer (FR024): 4.5 s, once, ends on the plate itself.
          <OnceClip name="cover-shimmer" className="share-plate__img" label={t(altKey)} />
        ) : (
          <img
            className="share-plate__img"
            src={withBase(src)}
            alt={t(altKey)}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
          />
        )}
      </div>
      <figcaption className="share-plate__caption">{t('plate.caption')}</figcaption>
    </figure>
  );
}
