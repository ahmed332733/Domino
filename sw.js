// خدمة تخلي اللعبة تشتغل من غير نت بعد أول فتح
// لو غيّرت في اللعبة ارفع نسخة جديدة وغيّر رقم VERSION هنا علشان التحديث يوصل للناس
const VERSION = "v1";
const CACHE = "domino-cafe-" + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  const req = e.request;
  const url = new URL(req.url);
  // الإذاعة وأي حاجة من برا الموقع بتعدي من غير تخزين
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      const net = fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit || caches.match("./index.html"); });
      return hit || net;
    })
  );
});
