import { useEffect, useState } from 'react';

export interface ReducedMotionState {
  readonly systemReducedMotion: boolean;
  readonly isMotionReduced: boolean;
}

export function useReducedMotion(userPaused = false): ReducedMotionState {
  // Hydrate deterministically as false to match prerendered HTML, then sync in useEffect
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => {
        mediaQuery.removeEventListener('change', handleChange);
      };
    }

    mediaQuery.addListener(handleChange);
    return () => {
      mediaQuery.removeListener(handleChange);
    };
  }, []);

  return {
    systemReducedMotion,
    isMotionReduced: systemReducedMotion || userPaused,
  };
}
