import { describe, expect, it, vi } from 'vitest';
import type { ReferralSubmitResult } from '@shared/domain';
import { createMemoryQueueStore, createSyncManager } from '@shared/offline';

const item = (id: string) => ({ requestId: id, language: 'en' as const, submittedAt: 'x', payload: { requestId: id } });

function setup(results: ReferralSubmitResult[], now = () => 1_000) {
  const store = createMemoryQueueStore();
  const submit = vi.fn(async () => results.shift() ?? ({ ok: true, referenceCode: 'SHARE-X', duplicate: false, emailQueued: true, requestId: 'x' } as const));
  const manager = createSyncManager({ storeFactory: async () => store, submit, now, isOnline: () => true });
  return { store, submit, manager };
}

describe('syncManager', () => {
  it('deletes a record after ok (including duplicate)', async () => {
    const { manager } = setup([{ ok: true, referenceCode: 'SHARE-A', duplicate: true, emailQueued: false, requestId: 'a' }]);
    await manager.enqueue(item('a'));
    expect(await manager.flush()).toEqual({ syncedCount: 1, remainingCount: 0 });
  });

  it('keeps a record on retryable failure and increments retryCount', async () => {
    const { manager, store } = setup([{ ok: false, code: 'server', retryable: true, requestId: 'a' }]);
    await manager.enqueue(item('a'));
    expect((await manager.flush()).remainingCount).toBe(1);
    expect((await store.getAll())[0].retryCount).toBe(1);
  });

  it('keeps a record when the endpoint is not configured', async () => {
    const { manager } = setup([{ ok: false, code: 'unconfigured_endpoint', retryable: false, requestId: 'a' }]);
    await manager.enqueue(item('a'));
    expect((await manager.flush()).remainingCount).toBe(1);
  });

  it('drops a record the server rejects as invalid', async () => {
    const { manager } = setup([{ ok: false, code: 'validation', retryable: false, requestId: 'a' }]);
    await manager.enqueue(item('a'));
    expect((await manager.flush()).remainingCount).toBe(0);
  });

  it('purges records older than 72 hours without sending', async () => {
    let t = 0;
    const { manager, submit } = setup([], () => t);
    await manager.enqueue(item('a'));
    t = 72 * 3600 * 1000 + 1;
    await manager.flush();
    expect(submit).not.toHaveBeenCalled();
    expect(manager.getSnapshot().lastSyncErrorCode).toBe('expired');
  });

  it('runs one drain at a time', async () => {
    const { manager, submit } = setup([]);
    await manager.enqueue(item('a'));
    await Promise.all([manager.flush(), manager.flush()]);
    expect(submit).toHaveBeenCalledTimes(1);
  });
});
