// 離線時至少打得開首頁殼：頁面走「網路優先，失敗用快取」。其他請求不攔。
const CACHE = "zzxd-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./manifest.webmanifest", "./icon-192.png"]))) });
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r.mode === "navigate" ? "./" : r, copy)) }
    return res;
  }).catch(() => caches.match(r.mode === "navigate" ? "./" : r).then((m) => m ?? Response.error())));
});
