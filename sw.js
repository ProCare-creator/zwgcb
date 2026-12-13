// Keep the release version separate from this development shell revision.
const VERSION = 'v6.15.0';
const CACHE = 'zwgcb-' + VERSION + '-today-1';
const ASSETS = ['./', './index.html', './today.css', './today.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  // cache:'reload' skips the browser's own HTTP cache, so a new version never caches old files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache:'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('zwgcb-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const net = fetch(url.href, { cache:'no-cache' }).then(async res => {
    if (res && res.ok) { const copy = res.clone(); const c = await caches.open(CACHE); await c.put(key, copy); }
    return res;
  }).catch(() => null);
  e.waitUntil(net.then(() => {}));
  // Cloudflare redirects /index.html to /. A cached redirected response cannot
  // satisfy a navigation whose redirect mode is manual; return its final body.
  const forNavigation = res => req.mode === 'navigate' && res.redirected
    ? new Response(res.body, { status:res.status, statusText:res.statusText, headers:res.headers }) : res;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true })).then(hit => hit || net.then(res => res || new Response('离线，而且这个文件还没有缓存。联网打开一次就好。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))).then(forNavigation));
});

