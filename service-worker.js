/* SHARE Eye Donation service worker.
 * - Never caches POST requests or any cross-origin request (Apps Script is Network-Only).
 * - Navigations: Network-First, cached shell fallback.
 * - Same-origin static assets: Cache-First (hashed names are immutable).
 * - Old share-eye-* caches are deleted on activate when CACHE_VERSION changes.
 */
const CACHE_VERSION = 'v2';
const PAGES_CACHE = `share-eye-pages-${CACHE_VERSION}`;
const ASSETS_CACHE = `share-eye-assets-${CACHE_VERSION}`;
// BASE is the deploy subpath (for example /eye-tracker-/ on GitHub Pages), taken from the scope.
const BASE = new URL(self.registration.scope).pathname;
const SHELL_URLS = [BASE, `${BASE}refer`, `${BASE}manifest.webmanifest`, `${BASE}icons/app-icon.svg`];
const ASSET_PATTERN = /\/(assets|icons)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .catch(() => undefined),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('share-eye-') && key !== PAGES_CACHE && key !== ASSETS_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(request, url));
    return;
  }

  if (ASSET_PATTERN.test(url.pathname) && !url.pathname.endsWith('.map')) {
    event.respondWith(cacheFirstAsset(request));
  }
});

async function networkFirstPage(request, url) {
  const cache = await caches.open(PAGES_CACHE);
  // Cache by path only, so query strings never create PII-bearing keys.
  const key = url.pathname === `${BASE}refer` || url.pathname === BASE ? url.pathname : null;
  try {
    const response = await fetch(request);
    if (key && response.ok && response.type === 'basic') {
      cache.put(key, response.clone());
    }
    return response;
  } catch {
    return (
      (key && (await cache.match(key))) ||
      (await cache.match(BASE)) ||
      new Response('Offline. Please call the SHARE coordinator.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    );
  }
}

async function cacheFirstAsset(request) {
  const cache = await caches.open(ASSETS_CACHE);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response.ok && response.type === 'basic') {
    cache.put(request, response.clone());
  }
  return response;
}
