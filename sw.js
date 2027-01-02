// Offline play. Bump VERSION with GAME_VERSION in js/config.js. Only caches named ribbon-row- are ours.
const VERSION = '1.2.000', CACHE = 'ribbon-row-' + VERSION;
// Songs are kept apart: a missing one never stops an update, and a new version does not fetch them again. Change the number when a song file changes.
const SONGS = 'ribbon-row-songs-1', TUNES = ['carefree', 'cheery', 'bossa'].map(f => `songs/${f}.mp3`);
const PACKS = ['clover']; // the same list as in js/packs.js
const FILES = [...PACKS.map(f => `js/packs/${f}.js`), './', 'index.html', 'css.css', 'fonts/grandstander-600.woff2', 'fonts/grandstander-800.woff2', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', ...['app', 'backdrops', 'catalog', 'config', 'dom', 'gifts', 'music', 'packs', 'scene', 'sound', 'paintbox', 'shops', 'store', 'town', 'walls', 'world', 'art/rig', 'art/pieces', 'art/clothes', 'art/extras', 'art/face', 'art/figure'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ribbon-row-') && n !== CACHE && n !== SONGS).map(n => caches.delete(n)))).then(() => self.clients.claim()).then(() => { caches.open(SONGS).then(async c => { for (const f of TUNES) if (!await c.match(f)) await c.add(f).catch(() => {}); }).catch(() => {}); })));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) return;
  if (TUNES.some(f => u.pathname.endsWith('/' + f))) return e.respondWith(caches.open(SONGS).then(async c => { const had = await c.match(e.request, { ignoreSearch: true }); if (had) return had; const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }));
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(r => r || fetch(e.request)));
});
