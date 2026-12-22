export const QUEUE_DB_NAME = 'share-eye-referral-db';
export const QUEUE_DB_VERSION = 1;
export const QUEUE_STORE = 'pendingReferrals';
export const QUEUE_TTL_MS = 72 * 60 * 60 * 1000;
export const QUEUE_MAX_RETRIES = 8;

export interface PendingReferralRecord {
  readonly requestId: string;
  readonly schemaVersion: 1;
  readonly payload: Record<string, unknown>;
  readonly createdAt: number;
  readonly expiresAt: number;
  readonly retryCount: number;
  readonly maxRetries: number;
  readonly lastAttemptAt: number | null;
  readonly status: 'pending' | 'failed';
}

export interface ReferralQueueStore {
  readonly available: boolean;
  put(record: PendingReferralRecord): Promise<void>;
  getAll(): Promise<PendingReferralRecord[]>;
  delete(requestId: string): Promise<void>;
  count(): Promise<number>;
}

function promisify<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function openDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(QUEUE_DB_NAME, QUEUE_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: 'requestId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('blocked'));
  });
}

/** In-memory fallback for private browsing or blocked IndexedDB. Lost on reload. */
export function createMemoryQueueStore(): ReferralQueueStore {
  const map = new Map<string, PendingReferralRecord>();
  return {
    available: false,
    async put(record) {
      map.set(record.requestId, record);
    },
    async getAll() {
      return [...map.values()];
    },
    async delete(requestId) {
      map.delete(requestId);
    },
    async count() {
      return map.size;
    },
  };
}

export async function createIndexedDbQueueStore(
  factory: IDBFactory | undefined = typeof indexedDB !== 'undefined' ? indexedDB : undefined,
): Promise<ReferralQueueStore> {
  if (!factory) {
    return createMemoryQueueStore();
  }
  let db: IDBDatabase;
  try {
    db = await openDb(factory);
  } catch {
    return createMemoryQueueStore();
  }

  const tx = (mode: IDBTransactionMode) => db.transaction(QUEUE_STORE, mode).objectStore(QUEUE_STORE);

  return {
    available: true,
    async put(record) {
      await promisify(tx('readwrite').put(record));
    },
    async getAll() {
      return promisify(tx('readonly').getAll() as IDBRequest<PendingReferralRecord[]>);
    },
    async delete(requestId) {
      await promisify(tx('readwrite').delete(requestId));
    },
    async count() {
      return promisify(tx('readonly').count());
    },
  };
}
