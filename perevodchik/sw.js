/* Оболочка в кэше: приложение открывается и без связи. VERSION ставит sobrat.sh по содержимому файлов. */
const VERSION = 'f911d01d87', KESH = 'perevodchik-' + VERSION;
const FILES = ['./', 'index.html', 'tokeny.css', 'vid.css', 'config.js', 'json-kusok.js', 'main.js', 'ustanovka.js', 'ustanovka/index.html', 'vendor/supabase.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'flagi/el.svg', 'flagi/en.svg'];
const SHRIFTY = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil(caches.open(KESH).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('perevodchik-') && k !== KESH).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin && u.pathname.startsWith(new URL(self.registration.scope).pathname)) {
    e.respondWith(caches.open(KESH).then(c => c.match(r.mode !== 'navigate' ? r : /\/ustanovka(\/|$)/.test(u.pathname) ? 'ustanovka/index.html' : 'index.html', { ignoreSearch: true })).then(async x => {
      if (x) return x;
      const o = await fetch(r);
      if (o.ok && /\/(flagi|vendor)\//.test(u.pathname)) (await caches.open(KESH)).put(r, o.clone());  /* флаг выбранного языка и распаковщик HEIC — один раз из сети */
      return o;
    }));
  } else if (SHRIFTY.test(r.url)) {
    e.respondWith(caches.open(KESH).then(async c => { const x = await c.match(r); if (x) return x; const o = await fetch(r); if (o.ok || o.type === 'opaque') c.put(r, o.clone()); return o; }));
  }
});
