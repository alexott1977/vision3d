/* Service Worker: App-Huelle offline verfuegbar machen.
 * Wetterdaten (/data/) werden NICHT hier gecacht, sondern von index.html in IndexedDB gespeichert.
 */
const CACHE = 'querschnitt-shell-v6';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './gafor.json', './ofm/freq.json', './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css'];

/* Kartenbilder fremder Server 7 Tage lang aufbewahren.
 * Betrifft die openAIP-Karte, OpenTopoMap (auch als Grundlage der 3D-Landkarte)
 * und den hellen ArcGIS-Hintergrund. Vorher lagen die nur im fluechtigen Cache des
 * Browsers: nach ein paar Tagen oder beim Aufraeumen war die Karte wieder leer.
 * Die Hoehenkacheln von mapterhorn stehen NICHT hier - die legt index.html selbst
 * in IndexedDB ab, dauerhaft und ohne Verfallszeit.
 * Zum Stempeln wird die Kachel mit mode 'cors' geholt: Leaflet fordert sie ohne an,
 * und eine solche undurchsichtige Antwort laesst keinen eigenen Kopfeintrag zu.
 * Alle drei Server senden Access-Control-Allow-Origin: * (am 31.12.2026 geprueft). */
const KACHEL_CACHE = 'querschnitt-kacheln-v1';
const KACHEL_MS = 7 * 24 * 3600e3;
const KACHEL_MAX = 4000;                 // rund 400 MB bei 100 kB je Kachel
const KACHEL_HOST = /(^|\.)tile\.opentopomap\.org$|^api\.tiles\.openaip\.net$|^server\.arcgisonline\.com$/;

let putzt = false;
async function kachelnPutzen(cache) {
  if (putzt) return;
  putzt = true;
  try {
    const keys = await cache.keys();
    // Aelteste zuerst: die Cache API gibt die Eintraege in der Reihenfolge des Einfuegens
    for (const k of keys.slice(0, Math.max(0, keys.length - KACHEL_MAX))) await cache.delete(k);
  } catch (e) { /* Aufraeumen darf nie die Karte verhindern */ } finally { putzt = false; }
}

async function kachelHolen(request) {
  const cache = await caches.open(KACHEL_CACHE);
  const hit = await cache.match(request);
  const jetzt = Date.now();
  if (hit && jetzt - Number(hit.headers.get('sw-zeit') || 0) < KACHEL_MS) return hit;
  try {
    const res = await fetch(request.url, { mode: 'cors', credentials: 'omit' });
    if (!res || !res.ok) return hit || res;
    const kopf = new Headers(res.headers);
    kopf.set('sw-zeit', String(jetzt));
    const abzug = new Response(await res.clone().blob(), { status: res.status, statusText: res.statusText, headers: kopf });
    await cache.put(request, abzug);
    kachelnPutzen(cache);
    return res;
  } catch (e) {
    if (hit) return hit;        // ohne Netz ist eine alte Kachel besser als ein Loch
    throw e;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => (k.startsWith('querschnitt-shell') && k !== CACHE)
                    || (k.startsWith('querschnitt-kacheln') && k !== KACHEL_CACHE))
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Daten zum Planen (GAFOR-Strecken, Frequenzen, Lufträume, Orte): sofort aus dem Cache, im Hintergrund erneuern
const PLAN = /\/(gafor|places)\.json$|\/ofm\/\w+\.json$/;
async function planFirst(event) {
  const cache = await caches.open(CACHE), hit = await cache.match(event.request);
  const net = fetch(event.request).then((res) => { if (res.ok) cache.put(event.request, res.clone()); return res; });
  if (!hit) return net;
  event.waitUntil(net.catch(() => {}));
  return hit;
}

// Netz zuerst (aktuelle Version), bei Offline-Betrieb aus dem Cache
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  // Kartenbilder fremder Server: 7 Tage aus dem eigenen Speicher
  if (KACHEL_HOST.test(url.hostname)) { event.respondWith(kachelHolen(event.request)); return; }
  if (url.origin !== self.location.origin) return;
  // Wetterdaten und Höhenmodell liegen in IndexedDB, nicht im Cache der App-Hülle
  if (url.pathname.includes('/data/') || url.pathname.includes('/dem/')) return;
  if (PLAN.test(url.pathname)) { event.respondWith(planFirst(event)); return; }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('./index.html'))),
  );
});
