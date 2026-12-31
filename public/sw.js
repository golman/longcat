// Версию кэша и список файлов подставляет сборка: см. плагин в vite.config.js.
const CACHE = 'longcat-v4';
const SHELL = './index.html';
const ASSETS = [
  './',
  './index.html',
  './favicon.svg',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => {
        // Первая установка активируется сразу, обновление ждёт команды.
        if (!self.registration.active) return self.skipWaiting();
      }),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function storeResponse(request, response, alsoAsShell) {
  if (!response.ok) return;
  const requestCopy = response.clone();
  const shellCopy = alsoAsShell ? response.clone() : null;
  caches
    .open(CACHE)
    .then((cache) => {
      const writes = [cache.put(request, requestCopy)];
      if (shellCopy) writes.push(cache.put(SHELL, shellCopy));
      return Promise.all(writes);
    })
    .catch(() => {});
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // Оболочка всегда берётся из сети: новая сборка сразу видна после активации.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          storeResponse(request, response, true);
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match(SHELL))
            .then((cached) => cached || Response.error()),
        ),
    );
    return;
  }

  // Статика: отдаём из кэша сразу и обновляем в фоне.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          storeResponse(request, response);
          return response;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return network.then((response) => response || Response.error());
    }),
  );
});
