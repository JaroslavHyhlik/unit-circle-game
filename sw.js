// Keeps a copy of the game so the icon on the phone also opens without internet.
// The newest version from the internet always comes first.
const BOX = 'big-wheel-1', PAGE = './';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll([PAGE, 'manifest.webmanifest', 'icon-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('big-wheel-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? PAGE : r;
  const net = fetch(r).then(a => { if (a.ok) { const copy = a.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(key, copy))); } return a; });
  const slow = new Promise((ok, no) => setTimeout(no, 5000));
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(key).then(a => a || net)));
});
