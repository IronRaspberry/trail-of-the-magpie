// Keeps the whole game on the computer, so that it opens without the internet. The page always comes from the kept copy; only "Update now"
// in the game (js/web.js) puts a new one in its place. This file should hardly ever change.
const HOME = new URL('./', self.location).href, FILES = [HOME, HOME + 'manifest.webmanifest', HOME + 'icon-192.png', HOME + 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open('magpie');
  for (const f of FILES) if (!(await c.match(f))) { const r = await fetch(f, { cache: 'reload' }); if (!r.ok) throw Error(f); await c.put(f, r); }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), key = u.origin + u.pathname.replace(/index\.html$/, '');
  if (e.request.method !== 'GET' || u.searchParams.has('t') || !FILES.includes(key)) return; // ?t= is the question for a new version: straight to the internet
  e.respondWith((async () => {
    const c = await caches.open('magpie'), kept = await c.match(key); if (kept) return kept;
    const r = await fetch(key, { cache: 'reload' }); if (r.ok) await c.put(key, r.clone()); return r;
  })());
});
