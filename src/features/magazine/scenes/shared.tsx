import type { MouseEvent, ReactNode } from 'react';
import { CONTACT_CONFIG, withBase } from '@shared/config';
import type { TranslationKey } from '@shared/i18n';

export type Translate = (key: TranslationKey) => string;

export interface SceneProps {
  readonly t: Translate;
  readonly lang: string;
  readonly onNavigate: (path: string) => void;
}

/** Public URL of a paper-cut plate in public/papercut. */
export function plate(name: string): string {
  return withBase(`/papercut/${name}`);
}

export const SCENE_IDS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export const SCENE_TITLE_KEY: Record<SceneId, TranslationKey> = {
  s1: 'v2.s1.title',
  s2: 'v2.s2.heading',
  s3: 'v2.s3.heading',
  s4: 'v2.s4.heading',
  s5: 'v2.s5.heading',
  s6: 'v2.s6.heading',
  s7: 'v2.s7.org',
};

export function sceneDomId(id: SceneId): string {
  return `scene-${id}`;
}

export function headingId(id: SceneId): string {
  return `scene-${id}-title`;
}

interface SceneFrameProps {
  readonly id: SceneId;
  readonly lang: string;
  readonly children: ReactNode;
  readonly pin?: boolean;
  readonly tilt?: boolean;
  readonly focusHold?: boolean;
}

/** One scene: section, then stage, tiers and pieces nest inside (D39). */
export function SceneFrame({ id, lang, children, pin = true, tilt = true, focusHold = false }: SceneFrameProps) {
  return (
    <section
      id={sceneDomId(id)}
      className={`pc-scene pc-${id}`}
      data-scene={id}
      data-pin={pin ? undefined : 'false'}
      data-tilt={tilt ? undefined : 'false'}
      data-focus-hold={focusHold ? 'true' : undefined}
      aria-labelledby={headingId(id)}
      lang={lang}
    >
      {children}
    </section>
  );
}

/** Halftone ground (z0) shared by all scenes. */
export function Ground() {
  return (
    <div className="pc-tier pc-tier--overlay" data-tier="0" aria-hidden="true">
      <div className="pc-piece pc-halftone" />
    </div>
  );
}

/** Sampaguita companion (z3, D15). */
export function Sampaguita({ className = '' }: { readonly className?: string }) {
  return (
    <img
      className={`pc-petal ${className}`}
      src={plate('13-sampaguita.webp')}
      width={1536}
      height={1024}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}

function plainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return !(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
}

interface ActionsProps {
  readonly t: Translate;
  readonly onNavigate: (path: string) => void;
  readonly referKey?: TranslationKey;
}

/** One teal primary CTA and the call link (AC-18). */
export function SceneActions({ t, onNavigate, referKey = 'v2.s1.refer' }: ActionsProps) {
  return (
    <div className="pc-actions">
      <a
        href={withBase('/refer')}
        className="share-btn share-btn--primary pc-cta pc-cta--primary"
        onClick={(event) => {
          if (!plainClick(event)) return;
          event.preventDefault();
          onNavigate('/refer');
        }}
      >
        <span>{t(referKey)}</span>
      </a>
      <a href={CONTACT_CONFIG.hotlineHref} className="share-btn pc-cta pc-cta--call">
        <span className="pc-cta__tab" aria-hidden="true" />
        <span>{t('v2.s1.call')}</span>
      </a>
    </div>
  );
}

export function navigateLink(onNavigate: (path: string) => void, path: string) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (!plainClick(event)) return;
    event.preventDefault();
    onNavigate(path);
  };
}
