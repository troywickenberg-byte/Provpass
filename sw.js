// Provpass HP service worker: cachar appens filer så att den fungerar offline.
// Höj VERSION när du publicerar en ny version, så hämtas filerna på nytt.
const VERSION = 'provpass-v18';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './vendor/pdf.min.js', './vendor/pdf.worker.min.js',
  './forklaringar.js', './amnen.js', './huvudrakning.js',
  './fonts/fonts.css',
  './fonts/f1.woff2',
  './fonts/f10.woff2',
  './fonts/f11.woff2',
  './fonts/f12.woff2',
  './fonts/f2.woff2',
  './fonts/f3.woff2',
  './fonts/f4.woff2',
  './fonts/f5.woff2',
  './fonts/f6.woff2',
  './fonts/f7.woff2',
  './fonts/f8.woff2',
  './fonts/f9.woff2',
  './fonts/jakarta-latin.woff2',
  './fonts/jakarta-latin-ext.woff2',
  './fonts/caveat-latin.woff2',
  './fonts/caveat-latin-ext.woff2',
  './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Själva sidan: nätet först (så att uppdateringar syns direkt), cachen när du är offline.
  // Förklaringarna fylls på ofta: hämta nätverket först även för dem
  const path = new URL(req.url).pathname;
  const isExpl = path.endsWith('/forklaringar.js') || path.endsWith('/amnen.js');
  const dataFile = path.endsWith('/amnen.js') ? './amnen.js' : './forklaringar.js';
  if (req.mode === 'navigate' || isExpl) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(isExpl ? dataFile : './index.html', copy)); }
        return res;
      }).catch(() => caches.match(isExpl ? dataFile : './index.html'))
    );
    return;
  }
  // Övriga filer (pdf.js, typsnitt, ikoner): cachen först.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    })
  );
});
