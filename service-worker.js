/* EZEMTECH PWA: shell offline, recursos estáticos y actualización controlada. */
const CACHE = 'ezemtech-pwa-20260809153344';
const APP_SHELL = [
  '/', '/index.html', '/offline.html', '/manifest.json',
  '/assets/app.css?v=72', '/assets/app.js?v=68',
  '/data/catalogo_publico.json', '/data/cms.json', '/images/logo.png',
  '/icons/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  // Activa de inmediato la versión nueva (antes esperaba a cerrar todas las
  // pestañas, por eso el móvil "nunca actualizaba"). Con esto, al reabrir el
  // sitio o la PWA se toma la última versión sin depender de un clic.
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) =>
    Promise.allSettled(APP_SHELL.map((url) => cache.add(url)))
  ));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async (response) => {
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('text/html')) {
        const cache = await caches.open(CACHE);
        await cache.put('/index.html', response.clone());
      }
      return response;
    }).catch(() => caches.match('/index.html').then((response) => response || caches.match('/offline.html'))));
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then(async (response) => {
    if (response.ok && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/images/') || url.pathname.startsWith('/Imagenes/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/data/'))) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  }).catch(() => Response.error())));
});
