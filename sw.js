// Service worker Catatan Tahsin: aplikasi bisa dipasang di HP, tampilan tetap terbuka saat offline,
// dan menerima voice note yang dibagikan dari WhatsApp (Android).
const CACHE = 'tahsin-v16';
const FILES = ['./', './index.html', './app.js', './huruf.js', './config.js', './manifest.json', './icon-192.png', './icon-512.png', './scheherazade-new.woff2', './quran.json'];
const TETAP = ['quran.json', 'scheherazade-new.woff2']; // jarang berubah: ambil dari simpanan dulu

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'tahsin-audio').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Voice note yang dibagikan ke aplikasi (Bagikan → Tahsin)
  if (e.request.method === 'POST' && u.pathname.endsWith('/terima-audio')) {
    e.respondWith((async () => {
      try {
        const form = await e.request.formData();
        const f = form.getAll('audio').find(x => x && x.size);
        if (f) {
          const c = await caches.open('tahsin-audio');
          await c.put('draft-audio', new Response(f, { headers: { 'content-type': f.type || 'audio/ogg', 'x-name': encodeURIComponent(f.name || '') } }));
        }
      } catch (err) { }
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (TETAP.some(f => u.pathname.endsWith('/' + f))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    })));
    return;
  }
  // Selain itu: ambil versi terbaru dari internet, pakai simpanan saat offline
  // cache: 'no-cache' = selalu cek ke server (tidak memakai simpanan browser 10 menit dari GitHub Pages)
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache' })).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
