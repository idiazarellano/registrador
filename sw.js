/* Service worker de Registrador.
   La app (index.html) se pide primero a la red y, si no hay conexión, se sirve
   la copia guardada. Así las actualizaciones llegan al instante cuando hay red
   y la app sigue abriéndose sin ella. Nunca toca los datos del usuario, que
   viven en localStorage. */
const CACHE = 'registrador-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png?v=2', './icon-512.png?v=2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // propio: red primero (saltándose la caché HTTP de 10 min de GitHub Pages), caché de respaldo
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else {
    // fuentes y otros recursos externos: caché primero
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }).catch(() => r)));
  }
});
