const scope = new URL(self.registration.scope);
const home = scope.href;
const indexPath = new URL('index.html', scope).pathname;
const cachePrefix = `littlestep:single-file:${scope.pathname}:`;
const cacheName = `${cachePrefix}92b4356004ff`;
const assets = [
  home,
  ...["icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon.svg", "manifest.webmanifest"].map(path => new URL(path, scope).href),
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin ||
      !url.pathname.startsWith(scope.pathname)) return;

  const isHome = request.mode === 'navigate' &&
    (url.pathname === scope.pathname || url.pathname === indexPath);
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(isHome ? home : request);
    return saved || fetch(request);
  })());
});
