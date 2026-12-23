import { withBase } from '../config/basePath';

export type SealName = 'doh' | 'philnos' | 'share' | 'spmc';

export interface SealProps {
  readonly name: SealName;
  /** Accessible name. Pass an empty string when the seal is decorative. */
  readonly alt: string;
  /** Size role. Maps to a --size-seal-* token in ui.css. */
  readonly size: 'masthead' | 'issue' | 'publisher' | 'folio' | 'colophon' | 'refer';
  readonly className?: string;
}

const INTRINSIC: Record<SealName, { readonly width: number; readonly height: number }> = {
  doh: { width: 104, height: 104 },
  philnos: { width: 104, height: 61 },
  share: { width: 104, height: 104 },
  spmc: { width: 91, height: 120 },
};

/** Official seal with no backing. Seal pixels are never recoloured (AC-2). */
export function Seal({ name, alt, size, className }: SealProps) {
  const base = withBase(`/brand/${name}-seal`);
  const dims = INTRINSIC[name];
  return (
    <span className={['share-seal', `share-seal--${size}`, `share-seal--${name}`, className ?? ''].filter(Boolean).join(' ')}>
      <picture>
        <source type="image/webp" srcSet={`${base}@2x.webp`} />
        <img
          className="share-seal__img"
          src={`${base}@2x.png`}
          width={dims.width}
          height={dims.height}
          alt={alt}
          decoding="async"
        />
      </picture>
    </span>
  );
}
