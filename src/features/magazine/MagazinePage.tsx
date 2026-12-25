import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@shared/i18n';
import { RoundNav } from '@shared/ui';
import { ContentsPanel } from './components/ContentsPanel';
import { Dove } from './components/Dove';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { ScrollSystem } from './motion/scrollSystem';
import { S1Hero } from './scenes/S1Hero';
import { S2Why } from './scenes/S2Why';
import { S3Steps } from './scenes/S3Steps';
import { S4Myths } from './scenes/S4Myths';
import { S5Gift } from './scenes/S5Gift';
import { S6Refer } from './scenes/S6Refer';
import { S7BackPage } from './scenes/S7BackPage';
import { SCENE_IDS, SCENE_TITLE_KEY, headingId, sceneDomId, type SceneId } from './scenes/shared';
import './styles/papercut.css';

export interface MagazinePageProps {
  readonly onNavigate: (path: string) => void;
  /** Back or forward navigation: restore the saved scroll position (R11). */
  readonly restoreScroll?: boolean;
}

interface HeroEyeHandle {
  readonly setProgress: (p: number) => void;
  readonly dispose: () => void;
}

const SCROLL_KEY = 'share_v2_home_scroll';
const CONTENTS_ID = 'pc-contents';

/** Eye layers that are already together at load, so the eye is the largest object (AC-01). */
const EYE_AT_LOAD = 0.45;

/**
 * Maps the S1 scene timeline (assemble 0 to 0.5, hold to 0.7, take apart to 1)
 * to the eye progress: lids open and the iris turns on scroll in, layers fan out on scroll out.
 */
function eyeProgress(scene: number): number {
  if (scene <= 0.5) return EYE_AT_LOAD + (1 - EYE_AT_LOAD) * (scene / 0.5);
  if (scene <= 0.7) return 1;
  return Math.max(0, 1 - (scene - 0.7) / 0.3);
}

export function MagazinePage({ onNavigate, restoreScroll = false }: MagazinePageProps) {
  const { t, language } = useTranslation();
  const { isMotionReduced } = useReducedMotion(false);
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const garden = useRef<HTMLCanvasElement>(null);
  const latestEye = useRef(EYE_AT_LOAD);
  const eyeRef = useRef<HeroEyeHandle | null>(null);
  const systemRef = useRef<ScrollSystem | null>(null);
  const contentsButtonRef = useRef<HTMLButtonElement>(null);
  const [eyeReady, setEyeReady] = useState(false);
  const [active, setActive] = useState<SceneId>('s1');
  const [contentsOpen, setContentsOpen] = useState(false);

  useEffect(() => {
    document.title = t('magazine.pageTitle');
  }, [t]);

  // Scroll system: Lenis, scene timelines, dove and petals. Loaded on the home route only.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let disposed = false;
    if (restoreScroll) {
      const saved = Number(sessionStorage.getItem(SCROLL_KEY));
      if (Number.isFinite(saved) && saved > 0) window.scrollTo({ top: saved, behavior: 'auto' });
    }
    void import('./motion/scrollSystem').then(({ createScrollSystem }) => {
      if (disposed) return;
      systemRef.current = createScrollSystem(root, {
        onHeroProgress: (p) => {
          latestEye.current = eyeProgress(p);
          eyeRef.current?.setProgress(latestEye.current);
        },
      });
    });
    return () => {
      disposed = true;
      sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
      systemRef.current?.dispose();
      systemRef.current = null;
    };
  }, [restoreScroll]);

  // Share Three.js with the eye. The paper branches remain if WebGL fails.
  useEffect(() => {
    const canvas = garden.current;
    if (!canvas || isMotionReduced) return undefined;
    let cancelled = false;
    let release: (() => void) | undefined;
    const mount = async () => {
      const { makeJasmine } = await import('./webgl/sampaguita');
      if (cancelled) return;
      const rig = await makeJasmine(canvas);
      if (cancelled) return rig.dispose();
      let frame = 0;
      const draw = () => {
        frame = 0;
        rig.draw(window.scrollY / window.innerHeight * Math.PI);
      };
      const update = () => { if (!frame) frame = requestAnimationFrame(draw); };
      draw();
      canvas.dataset.ready = 'true';
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      release = () => {
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        cancelAnimationFrame(frame);
        delete canvas.dataset.ready;
        rig.dispose();
      };
    };
    const start = () => { void mount().catch(() => undefined); };
    if (window.scrollY) start();
    else window.addEventListener('scroll', start, { once: true, passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', start);
      release?.();
    };
  }, [isMotionReduced]);

  // Hero paper eye (M-EYE). Poster stays until WebGL is ready, and on failure or reduced motion.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isMotionReduced) return undefined;
    let cancelled = false;
    const startEye = () => {
      void import('./webgl/HeroEye')
        .then(({ mountHeroEye }) => mountHeroEye(canvas, { progress: latestEye.current }))
        .then((handle) => {
          if (!handle) return;
          if (cancelled) {
            handle.dispose();
            return;
          }
          handle.setProgress(latestEye.current);
          eyeRef.current = handle;
          setEyeReady(true);
        })
        .catch(() => undefined);
    };
    if (window.scrollY > 0) startEye();
    else window.addEventListener('scroll', startEye, { once: true, passive: true });
    return () => {
      window.removeEventListener('scroll', startEye);
      cancelled = true;
      eyeRef.current?.dispose();
      eyeRef.current = null;
      setEyeReady(false);
    };
  }, [isMotionReduced]);

  // Text length changes with language, so trigger bounds must be measured again.
  useEffect(() => {
    if (!systemRef.current) return;
    void import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [language]);

  // Current scene for the round nav and contents panel: the last one to pass a line near the top.
  // Scenes can be shorter than half the window, so the window centre would skip some.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>('.pc-scene'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const line = window.innerHeight * 0.3;
      const passed = scenes.filter((scene) => scene.getBoundingClientRect().top <= line);
      const current = atEnd ? scenes[scenes.length - 1] : (passed[passed.length - 1] ?? scenes[0]);
      if (current) setActive(current.dataset.scene as SceneId);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  const goToScene = useCallback((id: SceneId) => {
    const scene = document.getElementById(sceneDomId(id));
    if (!scene) return;
    if (systemRef.current) systemRef.current.scrollToScene(scene);
    else scene.scrollIntoView({ block: 'start' });
    document.getElementById(headingId(id))?.focus({ preventScroll: true });
  }, []);

  const activeIndex = SCENE_IDS.indexOf(active);
  const closeContents = useCallback(() => {
    setContentsOpen(false);
    requestAnimationFrame(() => contentsButtonRef.current?.focus());
  }, []);

  const sceneProps = { t, lang: language, onNavigate };

  return (
    <main
      id="main-content"
      ref={rootRef}
      className="pc-page"
      tabIndex={-1}
      data-motion-reduced={isMotionReduced ? 'true' : 'false'}
    >
      <div className="pc-garden" aria-hidden="true">
        <canvas ref={garden} />
      </div>
      <Dove />
      <S1Hero ref={canvasRef} {...sceneProps} eyeReady={eyeReady} />
      <S2Why {...sceneProps} />
      <S3Steps {...sceneProps} />
      <S4Myths {...sceneProps} />
      <S5Gift {...sceneProps} />
      <S6Refer {...sceneProps} />
      <S7BackPage {...sceneProps} />

      <RoundNav
        current={activeIndex + 1}
        total={SCENE_IDS.length}
        label={t('v2.nav.label')}
        prevLabel={t('v2.nav.prev')}
        nextLabel={t('v2.nav.next')}
        contentsLabel={t('v2.nav.contents')}
        prevDisabled={activeIndex <= 0}
        nextDisabled={activeIndex >= SCENE_IDS.length - 1}
        contentsOpen={contentsOpen}
        contentsId={CONTENTS_ID}
        contentsRef={contentsButtonRef}
        onPrev={() => goToScene(SCENE_IDS[Math.max(0, activeIndex - 1)]!)}
        onNext={() => goToScene(SCENE_IDS[Math.min(SCENE_IDS.length - 1, activeIndex + 1)]!)}
        onContents={() => setContentsOpen((open) => !open)}
      />

      {contentsOpen ? (
        <ContentsPanel
          id={CONTENTS_ID}
          title={t('v2.nav.contentsTitle')}
          closeLabel={t('v2.nav.close')}
          entries={SCENE_IDS.map((id) => ({ id: sceneDomId(id), label: t(SCENE_TITLE_KEY[id]) }))}
          activeId={sceneDomId(active)}
          onClose={closeContents}
          onSelect={(domId) => {
            setContentsOpen(false);
            const id = SCENE_IDS.find((s) => sceneDomId(s) === domId);
            if (id) goToScene(id);
          }}
        />
      ) : null}
    </main>
  );
}

export default MagazinePage;
