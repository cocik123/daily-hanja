// 화면, 글자 데이터, 글꼴을 폰에 저장해 두어 인터넷 없이도 열리게 한다.
// 고칠 때마다 이 번호와 index.html의 ?v= 번호를 함께 올린다. 주소가 달라져야 새 화면이 옛 파일과 섞이지 않는다.
const V = "radix-v16";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png",
  "./data.js", "./words.js", "./strokes.js", "./anki.js", "./fonts/fonts.css", "./fonts/kr1.woff2", "./fonts/kr2.woff2", "./fonts/kr3.woff2", "./fonts/kr4.woff2", "./fonts/kr5.woff2", "./fonts/kr6.woff2", "./fonts/jp1.woff2", "./fonts/jp2.woff2", "./fonts/jp3.woff2", "./fonts/jp4.woff2",
  "./vendor/sql-wasm.js", "./vendor/sql-wasm.wasm", "./vendor/jszip.min.js"];
// no-cache: 바뀐 파일만 새로 받는다. 그대로인 파일은 서버가 "그대로"라고만 답해 데이터를 아낀다.
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("radix-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 같은 번호가 붙은 파일, 글꼴, 부품은 내용이 바뀌지 않으므로 저장본을 바로 쓴다(cache-first).
// 화면(index.html)은 새것을 먼저 받아 보고, 1.5초 안에 안 오면 저장본을 쓴다(지하철처럼 신호가 약할 때 대비).
const same = u => "radix-v" + u.searchParams.get("v") === V || /\/(fonts|vendor)\/[^/]+\.(woff2|wasm|js)$/.test(u.pathname);
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const saved = () => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }));
  const load = () => fetch(e.request, { cache: "no-cache" }).then(async r => { if (r.ok) (await caches.open(V)).put(e.request, r.clone()); return r; });
  if (same(u)) return e.respondWith(saved().then(r => r || load()));
  const net = load();
  e.waitUntil(net.catch(() => {}));
  const late = new Promise(res => setTimeout(async () => { const r = await saved(); if (r) res(r); }, 1500));
  e.respondWith(Promise.race([net, late]).catch(async () => (await saved()) || Response.error()));
});
