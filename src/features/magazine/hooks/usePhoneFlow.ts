import { useEffect, useState } from 'react';

const PHONE_QUERY = '(max-width: 599px)';

/** Phones read the magazine as one long page with normal scroll, not as a flipbook. */
export function usePhoneFlow(): boolean {
  const [flow, setFlow] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => setFlow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return flow;
}
