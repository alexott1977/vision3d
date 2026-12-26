const CACHE_VERSION = 'av3d-v2.2-2026-12-26';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './pwa-icon.svg',
  './apple-touch-icon.png',
  './favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './cross-section/index.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch((err) => console.warn('SW skip cache:', url, err))
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => (k.startsWith('av3d-') || k.startsWith('lsvgz-')) && k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Wetterdaten und Höhenmodell immer vom Server: die X-Section speichert sie selbst (IndexedDB).
  // Aus diesem Speicher käme sonst dauerhaft der alte Stand.
  if (url.origin === location.origin && /\/(data|dem)\//.test(url.pathname)) return;
  // Rücksprung der NOTAM-Anmeldung: trägt einen Einmal-Code in der Adresse, gehört in keinen Speicher
  if (url.pathname.endsWith('/notam-login.html')) return;

  if (req.mode === 'navigate') {
    // Jede Seite unter ihrer eigenen Adresse ablegen: auch der X-Section-Rahmen ist eine Navigation
    // und darf die Startseite im Speicher nicht überschreiben.
    const root = new URL('./', self.registration.scope).pathname;
    const isStart = url.pathname === root || url.pathname === root + 'index.html';
    const key = isStart ? './index.html' : url.origin + url.pathname;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE_VERSION).then((c) => c.put(key, copy)));
          }
          return res;
        })
        .catch(() =>
          caches.match(key).then((hit) =>
            hit || (req.destination === 'iframe' ? Response.error() : caches.match('./index.html'))
          )
        )
    );
    return;
  }

  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res.ok && res.type === 'basic') {
              const copy = res.clone();
              caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).catch(() => cached))
  );
});
