// Ollie: opens at once from the copy kept on the phone, also without internet. Meanwhile the newest page and parts are
// fetched and kept, so a new version shows the next time the app is opened. The test recordings are kept by the app itself
// (IndexedDB), so they are left alone here.
const C = 'ollie-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/')) return;
  const key = r.mode === 'navigate' ? new Request(new URL('./', location).href) : r;   // the page under 1 key, whatever its address (?…, index.html)
  const fresh = fetch(r).then(res => { if(res.ok){ const c = res.clone(); caches.open(C).then(x => x.put(key, c)); } return res; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key, {ignoreSearch: true}).then(kept => kept || fresh).catch(() => fresh));
});
