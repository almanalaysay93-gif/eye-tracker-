import { featureFlags, noopOfflineQueuePort, type OfflineQueuePort } from '../config';
import { createSyncManager } from './syncManager';

let instance: OfflineQueuePort | null = null;

/** Picked up by AppProviders through import.meta.glob. */
export function getOfflineQueuePort(): OfflineQueuePort {
  if (instance) {
    return instance;
  }
  if (!featureFlags.offlineSyncQueue || typeof window === 'undefined') {
    instance = noopOfflineQueuePort;
    return instance;
  }
  const manager = createSyncManager();
  manager.start();
  instance = manager;
  return instance;
}

export { createSyncManager, type SyncManagerOptions } from './syncManager';
export {
  createIndexedDbQueueStore,
  createMemoryQueueStore,
  QUEUE_DB_NAME,
  QUEUE_MAX_RETRIES,
  QUEUE_TTL_MS,
  type PendingReferralRecord,
  type ReferralQueueStore,
} from './referralQueueDb';
export { useConnectivity } from './useConnectivity';
