// Ollie: opens without internet too. Each page and part is fetched fresh when online (so updates show at once) and kept;
// offline, the kept copy is used. The test recordings are kept by the app itself (IndexedDB), so they are left alone here.
const C = 'ollie-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/')) return;
  e.respondWith(fetch(r).then(res => {
    if(res.ok){ const c = res.clone(); caches.open(C).then(x => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('./') : undefined)).then(m => m || Response.error())));
});
