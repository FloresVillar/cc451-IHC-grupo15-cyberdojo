// Service worker (RF21, RNF04): guarda la app y el banco de escenarios para entrenar sin conexión.
// Estrategia: archivos de la app = red primero (siempre la versión nueva) y caché si no hay conexión; /api nunca se cachea.
const CACHE = 'cyberdojo-v0.5.1';
const ASSETS = ['./', './index.html', './escenarios.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './css/fonts.css', './css/estilos.css',
  './fonts/inter-400.woff2', './fonts/inter-500.woff2', './fonts/inter-600.woff2', './fonts/inter-700.woff2',
  './fonts/sora-400.woff2', './fonts/sora-600.woff2', './fonts/sora-700.woff2', './fonts/sora-800.woff2',
  './js/reglas.js', './js/voz.js', './js/emocion.js', './js/api.js', './js/ui.js', './js/evaluacion.js', './js/app.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(cache =>
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; })
      .catch(async () => (await cache.match(e.request, { ignoreSearch: true })) || Response.error())));
});
