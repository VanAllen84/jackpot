/* Jackpot für uns: Offline-Speicher. Bei jeder Änderung VERSION hochzählen. */
const VERSION = "v43";
const KERN = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "app-config.js", "schriften/pacifico.woff2", "schriften/bangers.woff2", "qr.js", "karte/leaflet.js", "karte/leaflet.css"];

self.addEventListener("install", function (e) {
  // Kein automatisches Übernehmen: die App zeigt "Neue Version verfügbar" und übernimmt erst nach dem Tippen
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(KERN.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});
self.addEventListener("message", function (e) { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    // Die verkleinerten Bilder der App (jfu-…) bleiben erhalten, nur alte App-Versionen werden gelöscht
    return Promise.all(ks.filter(function (k) { return k !== VERSION && k.indexOf("jfu-") !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  // Bilder: die App speichert selbst verkleinerte Kopien, die großen Originale gehen direkt übers Netz
  if (/\/bilder\//.test(r.url)) return;
  // Seite und Dateien: zuerst Netz, ohne Netz aus dem Speicher
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { const k = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, k); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || (r.mode === "navigate" ? caches.match("index.html") : undefined); });
  }));
});

// Mitteilungen (werden mit dem Worker-Schritt aktiv)
self.addEventListener("push", function (e) {
  let t = "Jackpot", b = "Neue Nachricht", tag = "jackpot";
  try { if (e.data) { const j = e.data.json(); if (j && j.b) { t = j.t || t; b = j.b; tag = j.g || tag; } } } catch (x) {}
  e.waitUntil(self.registration.showNotification(t, { body: b, icon: "icon-192.png", badge: "icon-192.png", tag: tag, data: { url: "./" } }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    if (cs[0]) return cs[0].focus();
    return self.clients.openWindow("./");
  }));
});
