# Rollback Plan

Owner: Agent 19 (Observability).
Task: `T011`.

## Site

1. Find the last good build in the host deployment history.
2. Promote or redeploy that build.
3. Bump `CACHE_VERSION` in `public/service-worker.js` when the bad build changed cached shells, so old caches are deleted on `activate`.
4. Check `/`, `/refer`, and `/thank-you` load, and send one test referral with the name `TEST`.
5. Ask the coordinator to delete the `TEST` row.

## Feature flags (no code change, rebuild only)

| Problem | Flag |
| --- | --- |
| WebGL crashes or slow phones | `VITE_FLAG_THREE_WEBGL=false` |
| Glimmer distracts or flickers | `VITE_FLAG_GLIMMER_ANIMATION=false` |
| Offline queue misbehaves | `VITE_FLAG_OFFLINE_SYNC_QUEUE=false` |
| Telemetry problem | `VITE_FLAG_SENTRY_INGEST=false` |

## Apps Script

1. Open **Deploy > Manage deployments**.
2. Edit the deployment and select the previous version.
3. Click **Deploy**. The `/exec` URL stays the same.
4. Stored rows do not change.

## Data

- A rollback never deletes sheet rows.
- Devices with queued referrals keep them for up to 72 hours and resend them, and the server drops duplicates by `request_id`.
