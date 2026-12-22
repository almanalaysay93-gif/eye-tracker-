import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// v1.2 cover shimmer (FR024): 4.5 s, plays once over the real cover plate,
// then rests on the plate itself so the last frame equals the static poster.
const LIGHT = 'rgba(243, 230, 200, 0.55)';

export const Cover = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const end = durationInFrames - 15;
  const x = interpolate(frame, [6, end], [-0.6 * width, 1.4 * width], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.45, 0, 0.25, 1),
  });
  const glow = interpolate(frame, [6, end * 0.5, end], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: 'transparent' }}>
      <Img src={staticFile('cover-lens.svg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: glow }}>
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: 0,
            width: width * 0.42,
            height: '140%',
            transform: `translateX(${x}px) rotate(14deg)`,
            background: `linear-gradient(90deg, rgba(243,230,200,0) 0%, ${LIGHT} 50%, rgba(243,230,200,0) 100%)`,
            filter: 'blur(14px)',
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
