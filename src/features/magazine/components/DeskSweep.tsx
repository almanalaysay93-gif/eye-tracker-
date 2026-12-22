import { useEffect, useRef, useState } from 'react';
import { withBase } from '@shared/config';

/** True when a once-only clip may play: no reduced motion and no Save-Data (media contract v1.2). */
export function useClipAllowed(): boolean {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    setAllowed(!reduce && !saveData);
  }, []);
  return allowed;
}

export interface OnceClipProps {
  readonly name: 'desk-sweep' | 'cover-shimmer';
  readonly className: string;
  readonly label?: string;
}

/** Plays one local clip once, muted, with no loop. The poster is the last frame, so it ends still. */
export function OnceClip({ name, className, label }: OnceClipProps) {
  const allowed = useClipAllowed();
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const poster = withBase(`/media/${name}.jpg`);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => undefined);
  }, [allowed]);

  if (!allowed || failed) {
    return <img className={className} src={poster} alt={label ?? ''} decoding="async" />;
  }
  return (
    <video
      ref={videoRef}
      className={className}
      poster={poster}
      muted
      autoPlay
      playsInline
      preload="metadata"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      onError={() => setFailed(true)}
    >
      <source src={withBase(`/media/${name}.webm`)} type="video/webm" onError={() => undefined} />
      <source src={withBase(`/media/${name}.mp4`)} type="video/mp4" />
    </video>
  );
}

/** HyperFrames desk light sweep behind the pages (FR024): 4.5 s, once. */
export function DeskSweep() {
  return (
    <div className="share-desk-sweep" aria-hidden="true">
      <OnceClip name="desk-sweep" className="share-desk-sweep__media" />
    </div>
  );
}
