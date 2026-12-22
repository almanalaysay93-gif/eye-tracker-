import { useEffect, useState } from 'react';
import { useOfflineQueuePort, type ConnectivitySnapshot } from '../config';

/** Subscribes to the active OfflineQueuePort connectivity snapshot. */
export function useConnectivity(): ConnectivitySnapshot {
  const port = useOfflineQueuePort();
  const [snapshot, setSnapshot] = useState<ConnectivitySnapshot>(() => port.getSnapshot());
  useEffect(() => {
    setSnapshot(port.getSnapshot());
    return port.subscribe(setSnapshot);
  }, [port]);
  return snapshot;
}
