/* PixelCore Studio 3.1 — Service Worker.
   Strategiya: sahifalar — avval tarmoq, oflayn bo'lsa kesh yoki offline.html; statik fayllar — kesh bilan tez ochilib, fonda yangilanadi.
   Firebase, Google Fonts va boshqa tashqi so'rovlarga tegmaydi. Yangi versiya: VERSION ni o'zgartiring. */
const VERSION = "pc-v3.3.0";
const SHELL = ["offline.html", "style.css", "firebase.js", "links.js", "js/dict.js", "js/i18n.js", "js/core.js", "js/pages.js", "js/v3.js", "js/v3-pages.js", "js/simple.js", "js/tg.js", "newyear.css", "js/newyear.js", "js/fx.js", "js/boot.js", "fx-trans.css", "favicon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest",
  "index.html", "games.html", "news.html", "about.html", "contact.html", "services.html", "ideas.html", "status.html", "bot.html", "bot-qr.svg", "brand.html", "achievements.html", "style32.css", "js/theme.js", "js/v32.js", "js/brand.js", "mascot/pixi.svg", "mascot/pixi-think.svg", "mascot/pixi-sad.svg", "mascot/pixi-sleep.svg", "mascot/pixi-wave.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); })); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("message", function (e) { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", function (e) {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/api/") === 0 || u.pathname === "/sw.js") return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); } return res; })
      .catch(function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match("offline.html"); }); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) {
    const net = fetch(r).then(function (res) { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return hit; });
    return hit || net;
  }));
});
