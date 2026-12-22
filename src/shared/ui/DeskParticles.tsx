import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
}

interface Glow {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
  clear: string;
}

/**
 * Desk layer behind the book: slow gold motes and soft drifting hue glows.
 * Decorative only. Off for reduced motion, fewer motes on small screens, paused when hidden.
 */
export function DeskParticles({ isMotionReduced, fixed = false }: { readonly isMotionReduced?: boolean; readonly fixed?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const reduced = isMotionReduced ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || !ctx || reduced) return;

    const css = getComputedStyle(document.documentElement);
    const glimmer = css.getPropertyValue('--color-accent-gold-glimmer').trim();
    // Fade stops must keep the hue: plain 'transparent' fades through black and leaves a dark ring.
    const read = (name: string) => css.getPropertyValue(name).trim();
    const goldSoft = read('--color-particle-gold-soft');
    const goldClear = read('--color-particle-gold-clear');
    const hues = (['gold', 'teal', 'rose'] as const).map((hue) => ({
      color: read(`--color-desk-glow-${hue}`),
      clear: read(`--color-desk-glow-${hue}-clear`),
    }));

    let width = 0;
    let height = 0;
    let motes: Mote[] = [];
    let glows: Glow[] = [];
    let frame = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const seed = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, Math.max(24, (width * height) / 16000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 2.2,
        vy: 6 + Math.random() * 14,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5,
      }));
      glows = hues.filter((h) => h.color).flatMap(({ color, clear }, i) =>
        [0, 1].map((k) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.max(width, height) * (0.22 + Math.random() * 0.12),
          phase: (i * 2 + k) * 1.3,
          speed: 0.05 + Math.random() * 0.05,
          color,
          clear,
        })),
      );
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'source-over';
      for (const g of glows) {
        const gx = g.x + Math.sin(t * g.speed + g.phase) * width * 0.12;
        const gy = g.y + Math.cos(t * g.speed * 0.8 + g.phase) * height * 0.1;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, g.r);
        grad.addColorStop(0, g.color);
        grad.addColorStop(1, g.clear);
        ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.4 + g.phase);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.globalCompositeOperation = 'source-over';
      for (const m of motes) {
        m.y -= m.vy * dt;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        const x = m.x + Math.sin(t * 0.6 + m.phase) * m.sway;
        const twinkle = 0.6 + 0.4 * Math.sin(t * 1.7 + m.phase);
        ctx.globalAlpha = m.alpha * twinkle;
        const halo = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 4);
        halo.addColorStop(0, glimmer);
        halo.addColorStop(0.3, goldSoft);
        halo.addColorStop(1, goldClear);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, m.y, m.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!frame && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    seed();
    start();
    const resize = new ResizeObserver(seed);
    resize.observe(canvas);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      resize.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isMotionReduced]);

  return <canvas ref={canvasRef} className={fixed ? 'share-desk-particles share-desk-particles--fixed' : 'share-desk-particles'} aria-hidden="true" />;
}

