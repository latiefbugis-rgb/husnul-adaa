// Service worker Catatan Tahsin: aplikasi bisa dipasang di HP dan tetap jalan offline.
const CACHE = 'tahsin-v2';
const FILES = ['./', './index.html', './app.js', './manifest.json', './icon-192.png', './icon-512.png', './amiri-quran.woff2', './quran.json'];
const TETAP = ['quran.json', 'amiri-quran.woff2']; // jarang berubah: ambil dari simpanan dulu

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (TETAP.some(f => u.pathname.endsWith('/' + f))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    })));
    return;
  }
  // Selain itu: ambil versi terbaru dari internet, pakai simpanan saat offline
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
