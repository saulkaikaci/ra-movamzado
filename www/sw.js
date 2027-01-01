// ინტერნეტის გარეშეც რომ გაიხსნას. ფაილების შეცვლისას ვერსია გაზარდე.
importScripts('data.js');
const V = 'rm-6', CORE = ['./', 'app.css', 'data.js', 'credits.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/geo.woff2', 'fonts/lat.woff2', ...INGS.map(i => `ing/${i[0]}.webp`), ...DISHES.map(d => `photo/${d.id}-s.webp`)];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
const net = r => fetch(r).then(a => { if (a.ok) { const c = a.clone(); caches.open(V).then(x => x.put(r, c)); } return a; });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  // ფოტოები ჯერ მეხსიერებიდან, დანარჩენი ჯერ ინტერნეტიდან; დიდი ფოტო თუ არ არის, პატარა გამოჩნდება
  e.respondWith(/\.(webp|woff2)$/.test(u.pathname) ? saved().then(r => r || net(e.request).catch(() => caches.match(u.pathname.replace(/(-s)?\.webp$/, '-s.webp')).then(r => r || Response.error()))) : net(e.request).catch(() => saved().then(r => r || caches.match('./'))));
});
