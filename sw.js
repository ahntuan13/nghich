// NGHỊCH: always ask the server for the newest page and version stamp, so no player is left on an old copy kept by the browser.
// Only the page itself and version.txt go through here; a conditional request (no-cache) costs little when nothing changed.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/version.txt')) e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(r)));
});
