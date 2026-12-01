const CACHE_NAME = 'mewlo-prod-v1';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.0.1',
  './manifest.webmanifest',
  './js/app.js?v=1.0.1',
  './js/audio.js?v=1.0.1',
  './js/preys.js?v=1.0.1',
  './js/engine.js?v=1.0.1',
  './js/previews.js?v=1.0.1',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Bypass stale HTTP disk cache on GitHub Pages (max-age=600) while preserving offline support
  const netReq = new Request(event.request, { cache: 'no-cache' });
  event.respondWith(
    fetch(netReq)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((exact) => exact || caches.match(event.request, { ignoreSearch: true }))
      )
  );
});
