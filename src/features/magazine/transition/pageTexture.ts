/**
 * Text-less page raster for the turn (plan v1.2 "Rule 1 decision").
 * Draws the paper colour, the gold hair frame, the print rules and the already
 * loaded images and clip frames (plates, seals) of the leaving page at their real positions.
 * Text is never rasterized.
 */
export interface PageSnapshot {
  readonly canvas: HTMLCanvasElement;
  /** Visible page box in stage coordinates (CSS px). */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly stageWidth: number;
  readonly stageHeight: number;
}

const MAX_DPR = 2;

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function capturePageSnapshot(spread: HTMLElement, stage: HTMLElement): PageSnapshot | null {
  const page = spread.querySelector<HTMLElement>('.share-page') ?? spread;
  const stageRect = stage.getBoundingClientRect();
  const pageRect = page.getBoundingClientRect();
  const left = Math.max(pageRect.left, stageRect.left);
  const top = Math.max(pageRect.top, stageRect.top);
  const right = Math.min(pageRect.right, stageRect.right);
  const bottom = Math.min(pageRect.bottom, stageRect.bottom);
  const width = Math.round(right - left);
  const height = Math.round(bottom - top);
  if (width < 8 || height < 8) {
    return null;
  }

  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }
  ctx.scale(dpr, dpr);
  ctx.translate(-(left - pageRect.left), -(top - pageRect.top));
  const offsetX = -pageRect.left;
  const offsetY = -pageRect.top;

  ctx.fillStyle = cssVar('--color-page');
  ctx.fillRect(0, 0, pageRect.width, pageRect.height);

  ctx.fillStyle = cssVar('--color-page-ink-rule');
  for (const rule of Array.from(page.querySelectorAll<HTMLElement>('.share-rule'))) {
    const r = rule.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      ctx.fillRect(r.left + offsetX, r.top + offsetY, r.width, r.height);
    }
  }

  for (const img of Array.from(page.querySelectorAll<HTMLImageElement | HTMLVideoElement>('img, video'))) {
    const ready =
      img instanceof HTMLVideoElement ? img.readyState >= 2 && img.videoWidth > 0 : img.complete && img.naturalWidth > 0;
    if (!ready) continue;
    const r = img.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    try {
      const sw = img instanceof HTMLVideoElement ? img.videoWidth : img.naturalWidth;
      const sh = img instanceof HTMLVideoElement ? img.videoHeight : img.naturalHeight;
      if (getComputedStyle(img).objectFit === 'cover' && sw > 0 && sh > 0) {
        // Match the on-screen object-fit: cover crop, so the photo does not stretch mid-turn.
        const scale = Math.max(r.width / sw, r.height / sh);
        const cw = r.width / scale;
        const ch = r.height / scale;
        ctx.drawImage(img, (sw - cw) / 2, (sh - ch) / 2, cw, ch, r.left + offsetX, r.top + offsetY, r.width, r.height);
      } else {
        ctx.drawImage(img, r.left + offsetX, r.top + offsetY, r.width, r.height);
      }
    } catch {
      // A failed draw leaves paper only.
    }
  }

  return {
    canvas,
    x: left - stageRect.left,
    y: top - stageRect.top,
    width,
    height,
    stageWidth: stageRect.width,
    stageHeight: stageRect.height,
  };
}
