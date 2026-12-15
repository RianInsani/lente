const scope = self.registration.scope;
const prefix = 'lente:' + scope + ':';
const cacheName = prefix + 'e617bbd58935822e';
const gameUrl = new URL('./index.html', scope).href;
const shell = ['./index.html', './woodblock-title-4k.webp', './woodblock-title-compact.webp', './manifest.webmanifest', './icon-192.png',
  './icon-512.png', './apple-touch-icon.png'].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(async cache => {
    await cache.addAll(shell.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;

  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    if (url.pathname !== new URL(scope).pathname && url.pathname !== new URL(gameUrl).pathname) return;
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
        return (await (await caches.open(cacheName)).match(gameUrl)) || response;
      } catch {
        return (await (await caches.open(cacheName)).match(gameUrl)) || Response.error();
      }
    })());
    return;
  }

  if (shell.includes(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(request)) || fetch(request)
    ));
  }
});
