import { forwardRef } from 'react';
import { Ground, Sampaguita, SceneActions, SceneFrame, headingId, plate, type SceneProps } from './shared';

export interface S1HeroProps extends SceneProps {
  readonly eyeReady: boolean;
}

/** SEC-S1: the paper eye is the largest object; text is HTML (AC-01). */
export const S1Hero = forwardRef<HTMLCanvasElement, S1HeroProps>(function S1Hero({ t, lang, onNavigate, eyeReady }, canvasRef) {
  return (
    <SceneFrame id="s1" lang={lang}>
      <div className="pc-stage">
        <Ground />
        <div className="pc-tier pc-s1__eye-tier" data-tier="1">
          <div className="pc-piece pc-s1__eye" data-static="" data-eye={eyeReady ? 'ready' : 'poster'}>
            <img
              className="pc-s1__poster"
              src={plate('12-paper-eye.webp')}
              width={1774}
              height={887}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
            <canvas ref={canvasRef} className="pc-s1__canvas" aria-hidden="true" />
          </div>
        </div>
        <div className="pc-tier pc-s1__text-tier" data-tier="2">
          <div data-paper="" className="pc-piece pc-plate pc-s1__plate" data-static="">
            <span aria-hidden="true" className="pc-piece pc-tape pc-s1__tape-a" />
            <span aria-hidden="true" className="pc-piece pc-tape pc-s1__tape-b" />
            <h1 id={headingId('s1')} tabIndex={-1} className="pc-s1__title">{t('v2.s1.title')}</h1>
            <p className="pc-s1__lead">{t('v2.s1.lead')}</p>
            <p className="pc-body">{t('v2.s1.body')}</p>
            <SceneActions t={t} onNavigate={onNavigate} />
          </div>
        </div>
        <div className="pc-tier pc-tier--overlay" data-tier="3" aria-hidden="true">
          <Sampaguita className="pc-s1__petal" />
        </div>
      </div>
    </SceneFrame>
  );
});
