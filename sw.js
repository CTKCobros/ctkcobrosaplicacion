const CACHE_NAME = 'ctk-cobros-modular-v15';
const ASSETS = [
  './',
  './index.html',
  './css/estilos.css',
  './js/config-menu.js',
  './js/pago-movil.js',
  './js/app.js',
  './js/excel-inventario.js',
  './js/nube-supabase.js',
  './js/email-verificacion.js',
  './js/regiones-latam.js',
  './js/soporte-admin.js',
  './js/diagnostico-sintaxis.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).catch(() => caches.match('./index.html'));
    })
  );
});
