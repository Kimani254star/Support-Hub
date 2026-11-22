/* Acacia Support Hub - install only. This worker caches nothing and never changes a request;
   it exists so the browser offers "Install app". The site always loads from the network. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf('acx-support-') === 0; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function () { /* pass-through: the browser handles every request as normal */ });
