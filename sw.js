// 离线缓存：本站文件先用缓存打开，同时在后台取新版本更新缓存
const C = 'sa-history-c2806646';
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "data-core.js", "data-pol.js", "data-rul.js", "data-people.js", "data-events.js", "data-laws.js", "data-world.js", "data-places.js", "data-mapnames.js", "data-china.js", "data-stories.js", "data-relations.js", "data-videos.js", "app.js", "lib/echarts.min.js", "maps/modern-lines.js", "maps/m1000.js", "maps/m1400.js", "maps/m1492.js", "maps/m1530.js", "maps/m1650.js", "maps/m1783.js", "maps/m1815.js", "maps/m1880.js", "maps/m1920.js", "maps/m1960.js", "maps/m2010.js", "maps/m500.js", "maps/mbc1000.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sa-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
