const CACHE_NAME = 'ctk-cobros-modular-v10.13.9';
const ASSETS = [
  './',
  './app.html',
  './index.html',
  './css/estilos.css',
  './js/config-menu.js',
  './js/pago-movil.js',
  './js/app.js',
  './js/clientes.js',
  './js/credito-clientes.js',
  './js/credito-bascula.js',
  './js/proveedores.js',
  './js/ajustes-caja.js',
  './js/excel-inventario.js',
  './js/nube-supabase.js',
  './js/email-verificacion.js',
  './js/regiones-latam.js',
  './js/soporte-admin.js',
  './js/admin-pro.js',
  './js/admin-suite.js',
  './js/device-sessions.js',
  './js/ai-copilot.js',
  './js/soporte-bot.js',
  './js/acceso-rapido.js',
  './js/diagnostico-sintaxis.js',
  './icons/blanco-azul-real.png',
  './icons/portada-blanco-azul-real.jpg',
  './manifest.json',
  './favicon.ico',
  './icon-48.png',
  './icon-192.png',
  './icon-512.png',
  './logo-ctk.png',
  './logo-ctk-blanco.png',
  './icons/azul-real.png',
  './icons/telegram.png',
  './icons/oscuro-cian.png',
  './icons/grafito-dorado.png',
  './icons/esmeralda.png',
  './icons/indigo-violeta.png',
  './icons/blanco-ios.png',
  './icons/coral-naranja.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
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
  const req = event.request;
  // No interceptar POST/PUT/DELETE ni peticiones externas (Supabase, EmailJS, CDNs)
  if (req.method !== 'GET') return;
  let reqUrl;
  try {
    reqUrl = new URL(req.url);
  } catch (e) {
    return;
  }
  if (reqUrl.origin !== self.location.origin) return;
  // Nunca interceptar verificacion Android (.well-known) ni descargas de APK
  if (reqUrl.pathname.startsWith('/.well-known/') || reqUrl.pathname.startsWith('/api/') || reqUrl.pathname.endsWith('.apk')) return;

  // Network-first para HTML, JS, CSS y manifest.json (siempre toma los cambios nuevos de GitHub/Vercel)
  const isNavOrManifest =
    req.mode === 'navigate' ||
    reqUrl.pathname.endsWith('.html') ||
    reqUrl.pathname.endsWith('.js') ||
    reqUrl.pathname.endsWith('.css') ||
    reqUrl.pathname.endsWith('manifest.json') ||
    reqUrl.pathname === '/';

  if (isNavOrManifest) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('./app.html')))
    );
    return;
  }

  // Cache-first para estáticos locales (JS, CSS, iconos)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
