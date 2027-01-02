// Offline play. Bump VERSION with GAME_VERSION in js/config.js. Only caches named ribbon-row- are ours.
const VERSION = '1.1.000', CACHE = 'ribbon-row-' + VERSION;
const PACKS = ['clover']; // the same list as in js/packs.js
const FILES = [...PACKS.map(f => `js/packs/${f}.js`), './', 'index.html', 'css.css', 'fonts/grandstander-600.woff2', 'fonts/grandstander-800.woff2', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', ...['app', 'backdrops', 'catalog', 'config', 'dom', 'gifts', 'packs', 'scene', 'sound', 'paintbox', 'shops', 'store', 'town', 'walls', 'world', 'art/rig', 'art/pieces', 'art/clothes', 'art/extras', 'art/face', 'art/figure'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ribbon-row-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(r => r || fetch(e.request)));
});
