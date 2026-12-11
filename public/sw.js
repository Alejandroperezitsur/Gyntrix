const PREFIX = 'gyntrix-shell-';
const CACHE = PREFIX + '__BUILD_ID__';
const assets = /*BUILD_ASSETS*/[];
const url = value => new URL(value, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets.map(url))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const asset = request.mode === 'navigate' ? url('index.html') : request.url;
    const match = await cache.match(asset, { ignoreVary: true });
    return match || fetch(request);
  })());
});
