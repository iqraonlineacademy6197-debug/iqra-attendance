/* Qibla Finder service worker - self-updating, offline-safe.
   No version numbers to edit: the cache keeps one fixed name and its
   contents are refreshed from the network on every online open. */
const CACHE = 'iqra-qibla';
const INDEX = './index.html';
const MANIFEST = './manifest.json';
const CORE = ['./', INDEX, MANIFEST, './icon-brand-192.png', './icon-brand-512.png', './icon-brand-maskable-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const stale = keys.filter(k => k !== CACHE);
    await Promise.all(stale.map(k => caches.delete(k)));
    await self.clients.claim();
    /* Upgrade from an older worker: pull open windows onto the new build once. */
    if (stale.length) {
      const wins = await self.clients.matchAll({ type: 'window' });
      for (const w of wins) { try { await w.navigate(w.url); } catch (err) {} }
    }
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (isHTML) { e.respondWith(networkFirst(req, INDEX)); return; }
  if (url.pathname.slice(-13) === '/manifest.json') { e.respondWith(networkFirst(req, MANIFEST)); return; }
  e.respondWith(staleWhileRevalidate(req));
});

async function networkFirst(req, key) {
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res && res.ok) {
      const c = await caches.open(CACHE);
      c.put(key, res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    const hit = await caches.match(key, { ignoreSearch: true });
    if (hit) return hit;
    const shell = await caches.match(INDEX, { ignoreSearch: true });
    return shell || Response.error();
  }
}

async function staleWhileRevalidate(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req, { ignoreSearch: true });
  const net = fetch(req).then(res => {
    if (res && res.ok) c.put(req, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);
  if (hit) return hit;
  const res = await net;
  if (res) return res;
  return (await c.match(INDEX, { ignoreSearch: true })) || Response.error();
}
