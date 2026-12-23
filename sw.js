// 네이비도트: 한 번 열면 인터넷 없이도 열리게 저장해 둡니다.
const CACHE = "navydot-v1";
const FILES = ["./", "index.html", "manifest.json", "icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("navydot-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// 저장된 화면을 먼저 보여주고, 인터넷이 되면 새 버전을 받아 다음에 열 때 적용합니다.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  const fresh = fetch(e.request.mode === "navigate" ? "./" : e.request.url, { cache: "no-cache" }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true })).then(hit => hit || fresh));
});
