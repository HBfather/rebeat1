const CACHE = 'rebeat-app-v1.1.0';
const FILES = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('rebeat-app-') && key !== CACHE)
      .map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  const index = new URL('index.html', scope);
  if (url.origin !== scope.origin ||
      (url.pathname !== scope.pathname && url.pathname !== index.pathname)) return;

  event.respondWith((async () => {
    try {
      return await fetch(event.request);
    } catch {
      const cache = await caches.open(CACHE);
      return await cache.match(index.href) || Response.error();
    }
  })());
});
