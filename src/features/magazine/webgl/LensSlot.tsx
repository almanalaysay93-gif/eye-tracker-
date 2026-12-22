import { useEffect, useRef, useState } from 'react';
import { featureFlags, withBase } from '@shared/config';
import { useTranslation } from '@shared/i18n';
import type { CorneaLensHandle } from './CorneaLens';

export interface LensSlotProps {
  readonly isActive: boolean;
  readonly isMotionReduced: boolean;
}

function hasWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

function afterLoadAndIdle(run: () => void): () => void {
  let cancelled = false;
  let idleId = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const schedule = () => {
    if (cancelled) return;
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) {
      idleId = idle(() => !cancelled && run());
    } else {
      timer = setTimeout(() => !cancelled && run(), 200);
    }
  };
  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
  return () => {
    cancelled = true;
    window.removeEventListener('load', schedule);
    const cancelIdle = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (idleId && cancelIdle) cancelIdle(idleId);
    if (timer) clearTimeout(timer);
  };
}

/**
 * Spread-02 lens box. PLATE-CORNEA is the poster and the fallback.
 * Three.js loads only by dynamic import, only on the first visit to spread-02,
 * after page load and idle, never under reduced motion or without WebGL (AC-17).
 */
export function LensSlot({ isActive, isMotionReduced }: LensSlotProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<CorneaLensHandle | null>(null);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isActive && !isMotionReduced && featureFlags.threeWebgl) {
      setWanted(true);
    }
  }, [isActive, isMotionReduced]);

  useEffect(() => {
    if (!wanted || isMotionReduced || !hasWebGL()) {
      return;
    }
    let disposed = false;
    const cancel = afterLoadAndIdle(() => {
      import('./CorneaLens')
        .then(({ createCorneaLens }) => {
          const canvas = canvasRef.current;
          if (disposed || !canvas) return null;
          return createCorneaLens(canvas, () => undefined);
        })
        .then((lens) => {
          if (!lens) return;
          if (disposed) {
            lens.dispose();
            return;
          }
          lensRef.current = lens;
          setReady(true);
        })
        .catch(() => undefined);
    });
    return () => {
      disposed = true;
      cancel();
      lensRef.current?.dispose();
      lensRef.current = null;
      setReady(false);
    };
  }, [wanted, isMotionReduced]);

  useEffect(() => {
    const lens = lensRef.current;
    if (!lens) return;
    if (isActive && ready) {
      lens.play();
    } else {
      lens.stop();
    }
  }, [isActive, ready]);

  return (
    <div className={ready ? 'share-lens share-lens--ready' : 'share-lens'}>
      <img
        className="share-lens__poster"
        src={withBase('/plates/cornea-line.svg')}
        alt={t('plate.corneaAlt')}
        loading="lazy"
        decoding="async"
      />
      {wanted && !isMotionReduced ? <canvas ref={canvasRef} className="share-lens__canvas" aria-hidden="true" /> : null}
    </div>
  );
}
