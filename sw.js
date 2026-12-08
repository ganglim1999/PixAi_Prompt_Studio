// PixAI 프롬프트 조합기 서비스워커
// v6: 삽입 없는 도미넌트·애무 단계 가드, 솔로 climax 정액 태그 정리, 감은 눈 유지, 노출 모드 팬티 모순 제거,
//     엘리 마이그레이션 1회 제한, 액션 편집 입력 보호, 백업 복원 검증·19금 누수 차단 (캐시를 올려 즉시 교체)
const CACHE = "pixai-studio-v11";
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

// 캐시를 거치지 않고 바로 네트워크로 보낼 호스트(외부 API·CDN)
const NETWORK_ONLY_HOSTS = [
  "generativelanguage.googleapis.com",
  "aistudio.google.com",
  "cdn.jsdelivr.net",
  "huggingface.co",
  "cdn-lfs.huggingface.co"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE.map(u => new Request(u, { cache: "reload" })));
    // 12MB 모델은 실패해도 설치를 막지 않는다
    await c.add(new Request("./model.onnx", { cache: "reload" })).catch(() => {});
  })());
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // 외부 출처(API·CDN)는 캐시하지 않고 네트워크로 통과
  if (url.origin !== self.location.origin) return;
  if (NETWORK_ONLY_HOSTS.includes(url.hostname)) return;
  // 서비스워커 자체와 range 요청은 캐시 제외
  if (url.pathname.endsWith("/sw.js")) return;
  if (req.headers.get("range")) return;

  e.respondWith((async () => {
    const hit = await caches.match(req);
    const net = fetch(req).then(r => {
      if (r && (r.ok || r.type === "opaque")) {
        const cp = r.clone();
        caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {});
      }
      return r;
    }).catch(() => hit);
    return hit || net;
  })());
});
