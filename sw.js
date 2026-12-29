// Offline: the app files and data are cached on first visit; a new VERSION replaces the cache.
const VERSION = 'cavylife-web-6';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'logic.js', 'zip.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png',
  'data/stages.json', 'data/text.json', 'data/foods.json', 'data/exercises.json', 'data/meals.json', 'data/swaps.json', 'wardrobe.js', 'mealplan.js', 'brains.js', 'maker.js', 'fonts/rubik.ttf'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k.startsWith('cavylife-web')).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// App files: cache first. Exercise photos (GitHub): cached once seen, so they show offline later.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).pathname.includes('/desk/')) return; // tasks and notes on the PC: always the newest
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok && (new URL(e.request.url).origin === location.origin || e.request.url.includes('free-exercise-db'))) { const c = r.clone(); caches.open(VERSION).then((x) => x.put(e.request, c)); }
    return r;
  })));
});
