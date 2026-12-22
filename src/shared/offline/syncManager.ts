import type { ConnectivitySnapshot, OfflineQueueItemInput, OfflineQueuePort } from '../config/ports';
import type { ReferralSubmissionPayload, ReferralSubmitResult } from '../domain';
import { submitReferralToAppsScript } from '../transport';
import {
  QUEUE_MAX_RETRIES,
  QUEUE_TTL_MS,
  createIndexedDbQueueStore,
  type PendingReferralRecord,
  type ReferralQueueStore,
} from './referralQueueDb';

export interface SyncManagerOptions {
  readonly storeFactory?: () => Promise<ReferralQueueStore>;
  readonly submit?: (payload: ReferralSubmissionPayload) => Promise<ReferralSubmitResult>;
  readonly now?: () => number;
  readonly isOnline?: () => boolean;
}

function defaultIsOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

/**
 * IndexedDB-backed OfflineQueuePort. Drains on `online`, on visible `visibilitychange`,
 * on start, and on manual flush. Does not rely on the Background Sync API (absent on iOS Safari).
 */
export function createSyncManager(options: SyncManagerOptions = {}): OfflineQueuePort & {
  start(): () => void;
} {
  const storeFactory = options.storeFactory ?? (() => createIndexedDbQueueStore());
  const submit = options.submit ?? ((payload) => submitReferralToAppsScript(payload));
  const now = options.now ?? Date.now;
  const isOnline = options.isOnline ?? defaultIsOnline;

  let storePromise: Promise<ReferralQueueStore> | null = null;
  const getStore = () => (storePromise ??= storeFactory());

  const listeners = new Set<(s: ConnectivitySnapshot) => void>();
  let snapshot: ConnectivitySnapshot = {
    isOnline: isOnline(),
    pendingCount: 0,
    isSyncing: false,
    storageAvailable: true,
    lastSyncErrorCode: null,
  };
  let flushing: Promise<{ syncedCount: number; remainingCount: number }> | null = null;

  function update(patch: Partial<ConnectivitySnapshot>) {
    snapshot = { ...snapshot, ...patch };
    for (const listener of listeners) {
      listener(snapshot);
    }
  }

  async function refreshCount() {
    try {
      const store = await getStore();
      update({ pendingCount: await store.count(), storageAvailable: store.available });
    } catch {
      update({ storageAvailable: false });
    }
  }

  async function drain(): Promise<{ syncedCount: number; remainingCount: number }> {
    const store = await getStore();
    let syncedCount = 0;
    if (!isOnline()) {
      update({ isOnline: false });
      return { syncedCount, remainingCount: await store.count() };
    }
    update({ isSyncing: true, isOnline: true, lastSyncErrorCode: null });
    try {
      const records = (await store.getAll()).sort((a, b) => a.createdAt - b.createdAt);
      for (const record of records) {
        if (record.expiresAt <= now() || record.retryCount >= record.maxRetries) {
          await store.delete(record.requestId);
          update({ lastSyncErrorCode: 'expired' });
          continue;
        }
        const result = await submit(record.payload as unknown as ReferralSubmissionPayload);
        if (result.ok) {
          await store.delete(record.requestId);
          syncedCount += 1;
          continue;
        }
        if (result.code === 'validation') {
          // Server rejected the payload: retrying cannot succeed.
          await store.delete(record.requestId);
          update({ lastSyncErrorCode: result.code });
          continue;
        }
        const next: PendingReferralRecord = {
          ...record,
          retryCount: record.retryCount + 1,
          lastAttemptAt: now(),
          status: record.retryCount + 1 >= record.maxRetries ? 'failed' : 'pending',
        };
        await store.put(next);
        update({ lastSyncErrorCode: result.code });
        if (result.code === 'offline' || result.code === 'unconfigured_endpoint') {
          break;
        }
      }
    } finally {
      const remainingCount = await store.count();
      update({ isSyncing: false, pendingCount: remainingCount });
    }
    return { syncedCount, remainingCount: snapshot.pendingCount };
  }

  const port = {
    getSnapshot: () => snapshot,
    subscribe(listener: (s: ConnectivitySnapshot) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async enqueue(item: OfflineQueueItemInput) {
      try {
        const store = await getStore();
        const createdAt = now();
        await store.put({
          requestId: item.requestId,
          schemaVersion: 1,
          payload: item.payload,
          createdAt,
          expiresAt: createdAt + QUEUE_TTL_MS,
          retryCount: 0,
          maxRetries: QUEUE_MAX_RETRIES,
          lastAttemptAt: null,
          status: 'pending',
        });
        await refreshCount();
        return { queued: true, storageAvailable: store.available };
      } catch {
        update({ storageAvailable: false });
        return { queued: false, storageAvailable: false };
      }
    },
    flush() {
      flushing ??= drain().finally(() => {
        flushing = null;
      });
      return flushing;
    },
    async getPendingCount() {
      const store = await getStore();
      return store.count();
    },
    start() {
      if (typeof window === 'undefined') {
        return () => undefined;
      }
      const onOnline = () => {
        update({ isOnline: true });
        void port.flush();
      };
      const onOffline = () => update({ isOnline: false });
      const onVisible = () => {
        if (document.visibilityState === 'visible' && isOnline()) {
          void port.flush();
        }
      };
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);
      document.addEventListener('visibilitychange', onVisible);
      void refreshCount().then(() => (isOnline() ? port.flush() : undefined));
      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
        document.removeEventListener('visibilitychange', onVisible);
      };
    },
  };
  return port;
}
