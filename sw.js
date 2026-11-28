/* Simulateur 2027 : service worker. Toujours le réseau d'abord (contenu à jour), copie locale seulement pour fonctionner hors connexion. */
var CACHE = "p27-v3";
var CORE = ["/", "/philosophie", "/candidats", "/sondages-presidentielle-2027", "/site.webmanifest", "/img/icon-192.png?v=2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request; if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin || u.pathname.indexOf("/api/") === 0 || u.pathname.indexOf("/_vercel/") === 0) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () {
    return caches.match(r).then(function (m) { return m || (r.mode === "navigate" ? caches.match("/") : undefined) || Response.error(); });
  }));
});
