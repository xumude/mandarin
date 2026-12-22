// Ollie: the page is kept on the phone. At each open the site is asked only whether it changed (a tiny request):
// no change opens the kept copy at once; a new version is downloaded then (with the loading ring) and kept.
// Offline, or when the site does not answer within 4 s, the kept copy opens. The parts have the hash of their content in
// their names, so a kept one is always right. The test recordings are kept by the app itself (IndexedDB): left alone here.
const C = 'ollie-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (key, res) => { if(res.ok){ const c = res.clone(); caches.open(C).then(x => x.put(key, c)); } return res; };
async function page(r){
  const key = new URL('./', location).href, kept = await caches.match(key);
  if(!kept) return keep(key, await fetch(r));
  const h = {}, tag = kept.headers.get('ETag'), mod = kept.headers.get('Last-Modified');
  if(tag) h['If-None-Match'] = tag;
  if(mod) h['If-Modified-Since'] = mod;
  try{
    const res = await Promise.race([fetch(key, {headers: h, cache: 'no-store'}), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    return res.status === 200 ? keep(key, res) : kept;   // 304: not changed
  }catch(e){ return kept; }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/')) return;
  if(r.mode === 'navigate'){ e.respondWith(page(r)); return; }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(kept => kept || fetch(r).then(res => keep(r, res))));
});
