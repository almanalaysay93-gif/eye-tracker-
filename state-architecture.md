# State and Data Architecture: SHARE Eye Donation

Status: Phase 3 T004 implementation specification.
Owner: Agent 17 (State + Data).
Date: 2026-12-22.
Governing baseline: `constitution.md` v1.1, `spec.md` v1.1, `plan.md` v1.1, `rendering-decision.md`, and `architecture-rules.json`.

## 1. Scope and Fetch-Free Route Boundaries

The application serves three client routes: `/`, `/refer`, and `/thank-you`.
Routes `/` and `/thank-you` perform zero network fetches.
All educational content on `/` and confirmation guidance on `/thank-you` come from static TypeScript configuration and typed translation dictionaries.
Only `/refer` (and background offline sync for queued `/refer` payloads) sends an HTTP `POST` request to `VITE_APPS_SCRIPT_URL`.

## 2. Explicit Assessment of State Categories

Each Agent 17 state category is evaluated below against the three-route architecture and `architecture-rules.json`.

| Category | Decision | Rationale and Implementation Owner |
| --- | --- | --- |
| Local vs Global vs Server State | Split cleanly across three tiers | Ephemeral UI state stays local in components, language and connectivity snapshot stay in React Context, and referral submission is a single write-only server mutation. |
| Zustand and Redux Toolkit | Rejected | Two tiny global contexts (`LanguageContext` and `PortsContext`) need zero external store libraries, zero middleware, and zero extra bundle kilobytes. |
| TanStack Query | Rejected | The application has zero server read endpoints, zero paginated lists, zero query caches, and one idempotent `POST` mutation. |
| Choosing a Store | React Context + `react-hook-form@7.94.0` | React Context handles `LanguageContext` and `PortsContext`, while `react-hook-form` manages uncontrolled 9-field form state on `/refer` only. |
| Normalized State | Not applicable on client | No relational entity graphs or cross-referenced collections exist on the client. |
| Derived State | Computed synchronously during render | Group completion counts (`completedGroups` out of `3`), current folio labels (`01 / 06`), and translated error messages derive directly from current state without duplicate state variables. |
| Immutability | Enforced across domain and config objects | `APP_CONFIG`, `CONTACT_CONFIG`, `featureFlags`, and normalized `ReferralSubmissionPayload` objects use `readonly` TypeScript properties and `Object.freeze` where applicable. |
| Optimistic Updates | Rejected for online submit, explicit status for offline | Medical referral submission must never claim remote Google Sheet storage before confirmation, so online submit waits for `{ ok: true }` and offline submit reports `status: 'queued'` honestly. |
| Cache Invalidation | Static dictionary + explicit storage purge | Static i18n copy needs no invalidation, `share_eye_draft_v1` purges immediately on confirmed submit or offline queue handoff, and `share_eye_confirmation_v1` clears on `/thank-you` exit. |
| Form State | Uncontrolled DOM refs via `react-hook-form@7.94.0` | Validation rules return typed `ValidationErrorKey` codes instead of translated strings so live EN/FIL toggling re-translates visible errors without clearing typed inputs. |
| URL as State | Pathname only, zero PII in URL | Routes `/`, `/refer`, and `/thank-you` read pathname only, and query strings or hashes never hold referral data or reference codes. |
| State Machines | Explicit discriminated submission status | `ReferralSubmitState` models explicit `idle`, `submitting`, `error`, `unconfigured`, and `queued` or `submitted` transitions in `useReferralSubmit.ts`. |
| Signals | Rejected | React 19 state plus mutable `useRef` scroll coordinates on `/` and uncontrolled `react-hook-form` refs on `/refer` avoid adding a signals library. |
| Avoiding Prop Drilling | Context ports and feature-scoped hooks | `LanguageContext` and `PortsContext` provide global i18n, `OfflineQueuePort`, and `TelemetryPort` without deep prop chains. |
| Selectors | Memoized callbacks and snapshot subscriptions | `AppProviders.tsx` memoizes ports, and `OfflineBanner` subscribes directly to `OfflineQueuePort.subscribe()`. |
| Persisting State | Explicit `localStorage`, `sessionStorage`, and IndexedDB | `share_eye_lang` persists EN/FIL choice, `share_eye_draft_v1` persists local form drafts with explicit Clear Draft, `share_eye_confirmation_v1` holds transient non-PII handoff, and IndexedDB stores pending offline payloads in `T005`. |
| Sync Across Tabs | Scoped to language and IndexedDB | Browser `storage` or `online` events and `visibilitychange` triggers keep connectivity accurate, while active unsaved form typing stays local to one tab. |

## 3. Explicit Assessment of Networking Categories

Each Agent 17 networking category is evaluated below against the Apps Script integration in `src/shared/transport/appsScriptClient.ts`.

| Category | Decision | Rationale and Protocol Evidence Policy |
| --- | --- | --- |
| REST vs GraphQL | Single REST-style HTTPS `POST` | One write-only form endpoint (`doPost`) does not justify GraphQL schemas or client overhead. |
| HTTP Caching | `no-store` for `POST`, Service Worker for static assets | Apps Script `POST` responses contain submission outcomes and never enter HTTP cache or Cache Storage. |
| ETags | Not applicable | No cacheable `GET` JSON API endpoints exist in this application. |
| Pagination | Not applicable | No list or search endpoints exist in this application. |
| Infinite Scroll | Not applicable | No remote feed or paginated list exists. |
| Polling vs WebSockets vs SSE | Not applicable | Families submit a referral once and call `09496836024`, so no live server push stream is needed. |
| Retries and Backoff | Bounded jittered exponential backoff (max 3 attempts) | `retryPolicy.ts` retries only transient network, timeout, HTTP `429`, HTTP `5xx`, and `LOCK_BUSY` failures with `1000ms`, `2000ms`, and `4000ms` base delays plus `0ms` to `400ms` jitter. |
| Deduplication | Client UUID `requestId` + server `CacheService` and Sheet scan | Every retry and offline sync replay reuses the same `requestId`, and `apps-script/Code.gs` returns `{ ok: true, duplicate: true }` if `requestId` already exists. |
| Cancellation | `AbortController` per attempt + unmount abort | `appsScriptClient.ts` aborts stale requests on timeout or external `AbortSignal`, and `useReferralSubmit.ts` aborts in-flight requests on component unmount. |
| Batching | Not applicable | Each family submits one individual referral immediately. |
| BFF | Rejected (`apps-script/Code.gs` acts as server trust boundary) | A Node BFF would violate zero-cost static hosting, while `Code.gs` enforces validation, formula neutralization, locking, and hardcoded email recipients. |
| CORS | Simple CORS `POST` with `text/plain;charset=utf-8` | Using `text/plain;charset=utf-8`, `mode: 'cors'`, `redirect: 'follow'`, and `credentials: 'omit'` avoids `OPTIONS` preflight failures and follows Apps Script `302` redirects. |
| Rate Limits | Server `Retry-After` respect + client single-submit lock | Submit button disables while `isSubmitting` is true, and `retryPolicy.ts` honors numeric `Retry-After` headers on HTTP `429`. |
| Offline Queue | Port handoff to Agent 18 (`OfflineQueuePort`) | When offline or when network retries fail with `offlineSyncQueue` enabled, `/refer` calls `offlineQueue.enqueue()` and degrades to inline retry if storage is unavailable. |
| Error Handling | Explicit non-PII taxonomy | `appsScriptClient.ts` classifies failures into `offline`, `unconfigured_endpoint`, `timeout`, `network`, `validation`, `server`, or `aborted` without leaking raw PII or stack traces. |
| Timeouts | `12000ms` per attempt via `AbortController` | Each `fetch` attempt aborts cleanly at `12000ms` so mobile 4G users never face silent hangs. |
| API Contracts | Shared domain payload + clean-room `Code.gs` response | `src/shared/domain/referral.types.ts` defines `ReferralSubmissionPayload` and `ReferralSubmitResult` matching `apps-script/Code.gs` JSON contracts. |
| HTTP/2 and HTTP/3 | Protocol assumption, not application claim | Transport protocol selection depends on the hosting CDN and `script.google.com` edge infrastructure, which cannot be claimed from client JavaScript code. |

## 4. Route-to-State-Owner Mapping Table

| Route / Layer | State Owner | Store / Mechanism | Storage / Query Key | Lifetime and Invalidation | Persistence | Retry and Cancellation Policy |
| --- | --- | --- | --- | --- | --- | --- |
| `/` (`magazine`) | Agent 2 (`T003`), Agent 5 (`T006`) | React local state (`activeSpread`, `motionPaused`) + mutable `useRef` scroll progress | None | Component mount lifetime, zero server cache | None | Fetch-free route |
| `/refer` (`referral`) draft | Agent 17 (`T004`) | `useReferralDraft.ts` + `react-hook-form` | `share_eye_draft_v1` | Restored on mount, purged on submit/queue success or Clear Draft | `localStorage` (optional safe fallback) | Local synchronous debounce (`350ms`) |
| `/refer` (`referral`) submit | Agent 17 (`T004`) | `useReferralSubmit.ts` + `appsScriptClient.ts` | Client UUID `requestId` (`mutation:referral`) | Active until navigation or reset | None unless handed to `OfflineQueuePort` | Max `3` attempts jittered backoff for transient errors, `12000ms` timeout, abort on unmount |
| `/thank-you` (`confirmation`) | Agent 2 (`T003`), Agent 17 (`T004`) | `AppRouter` memory `ConfirmationState` + `sessionStorage` fallback | `share_eye_confirmation_v1` | Cleared on route exit or direct reload cleanup | `sessionStorage` (short-lived non-PII) | Fetch-free route |
| Global `i18n` | Agent 2 (`T003`), Agent 9 (`T015`) | `LanguageContext` | `share_eye_lang` | App lifetime, updated synchronously on toggle | `localStorage` | No network dependency |
| Global `offlineQueue` | Agent 18 (`T005`) via `PortsContext` | `OfflineQueuePort` (`share-eye-referral-db` v1) | `pendingReferrals` keyed by `requestId` | `72h` expiry, deleted upon `{ ok: true }` | IndexedDB | Reuses stable `requestId` across reconnect sync |

## 5. Verification Plan and Honest Current Status

Type checking (`npx tsc --noEmit`), architecture lint (`npm run lint:architecture`), token lint (`npm run lint:tokens`), and production build (`npm run build`) run after T004 edits finish.
Unit and integration tests against `scripts/mock-apps-script-server.mjs` and Playwright E2E checks execute in `T009` (Agent 8) after `T005` through `T008` complete.
Live Google Apps Script deployment remains `BLOCKED` until SPMC SHARE staff deploy `apps-script/Code.gs` and provide `VITE_APPS_SCRIPT_URL`.
