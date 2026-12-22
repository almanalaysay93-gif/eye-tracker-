# Caching Strategy

Owner: Agent 18 (Caching + Offline).
Task: `T005`.
Date: 2026-12-22.

## Resource caching matrix

| Resource class | Cache name | Strategy | Invalidation | Privacy rule |
| --- | --- | --- | --- | --- |
| Hashed JS, CSS, and `/icons/*` | `share-eye-assets-v1` | Cache-First, runtime fill | Deleted on `activate` when `CACHE_VERSION` changes | Same-origin static files only |
| Navigations `/` and `/refer` | `share-eye-pages-v1` | Network-First, cached shell fallback | Refreshed on each online visit, deleted on version change | Keyed by path only, so a query string never becomes a cache key |
| `/thank-you` navigation | None | Network-First, falls back to the `/` shell | Not cached | The page shows transient data only |
| Apps Script `POST` | None | Network-Only | Never cached | The worker ignores every non-`GET` and every cross-origin request |
| Source maps `*.map` | None | Not cached | Not applicable | Hidden source maps are not served to users |

## Service worker lifecycle

1. `install` precaches `/`, `/refer`, `/manifest.webmanifest`, and `/icons/app-icon.svg`.
2. `activate` deletes every `share-eye-*` cache that is not the current version.
3. `activate` claims open clients.
4. The worker calls `skipWaiting` only on a `SKIP_WAITING` message, so an update never interrupts an open form.

The lazy `three` chunk enters the asset cache only after a visit to `/`.
The `/refer` route never requests it.

## Offline referral queue

The queue is in `src/shared/offline/`.
`AppProviders.tsx` loads it through `import.meta.glob` and `getOfflineQueuePort()`.

- Database: `share-eye-referral-db`, version 1, store `pendingReferrals`, key `requestId`.
- Record: `requestId`, `schemaVersion`, `payload`, `createdAt`, `expiresAt` (72 hours), `retryCount`, `maxRetries` (8), `lastAttemptAt`, `status`.
- Drain triggers: app start, the `online` event, `visibilitychange` to visible, and the manual Sync Now button.
- The queue does not use the Background Sync API, because iOS Safari does not support it.
- A record is deleted after `ok: true`, including `duplicate: true`.
- A record is deleted after a server `validation` rejection, because a retry cannot succeed.
- A record stays queued on `offline`, `timeout`, `network`, `server`, and `unconfigured_endpoint` results.
- A record is deleted after 72 hours or after 8 failed attempts, and the snapshot reports `expired`.
- When IndexedDB is blocked, the queue uses memory and reports `storageAvailable: false`.

The queue stores referral data on the device in IndexedDB.
Cache Storage never holds referral data.
The draft key `share_eye_draft_v1` is purged when a referral is sent or queued.

## Evidence

- `node tests/e2e/offline-queue.e2e.mjs` on `vite preview`: `PASS`.
  Result: offline notice shown, route `/thank-you`, 1 queued IndexedDB record, draft purged, 0 page errors.
- The same check before the queue fix returned 0 queued records, so the check can fail.
- A browser check listed only `share-eye-pages-v1` with `/`, `/refer`, `/manifest.webmanifest`, and `/icons/app-icon.svg`.
- `npx tsc --noEmit`, `npm run lint:architecture`, `npm run lint:tokens`, and `npm run build` exit `0`.
