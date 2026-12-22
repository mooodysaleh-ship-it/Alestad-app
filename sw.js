// جووول SW: هيكل التطبيق فقط؛ البيانات الحية لا تُخزَّن أبدًا حتى لا تظهر نتائج قديمة.
const CACHE = 'goool-shell-v3';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // بيانات حية ومصادر خارجية: شبكة فقط، بلا تخزين
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  if (e.request.mode === 'navigate') {
    // الصفحة: شبكة أولًا، والكاش احتياطي عند انقطاع النت فقط
    e.respondWith(fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put('./index.html', copy));
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // أصول ثابتة بأسماء ممهورة بالإصدار: كاش أولًا
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  })));
});
