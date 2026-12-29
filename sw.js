const cacheName = 'sakinah-v13';
const files = ['./index.html', './style.css', './library.js', './library-bn.js', './app.js', './sakinah.png'];
const assetURLs = new Set(files.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(file, { cache: 'reload' })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('sakinah-') && key !== cacheName)
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === self.registration.scope || assetURLs.has(url.href))) {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html', { cacheName })));
    return;
  }

  if (assetURLs.has(url.href)) {
    event.respondWith(fetch(request).catch(() => caches.match(url.href, { cacheName })));
  }
});
