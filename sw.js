// PixAI 프롬프트 조합기 서비스워커
// v6: 삽입 없는 도미넌트·애무 단계 가드, 솔로 climax 정액 태그 정리, 감은 눈 유지, 노출 모드 팬티 모순 제거,
//     엘리 마이그레이션 1회 제한, 액션 편집 입력 보호, 백업 복원 검증·19금 누수 차단 (캐시를 올려 즉시 교체)
// v15: 🏠 홈 화면·🖼️ 캐릭터 갤러리(IndexedDB) 추가, 화면 전환 setAppView 통합,
//      캐릭터 이름으로 사진 저장, 캐릭터별 기본(대표) 이미지 썸네일 (캐시를 올려 즉시 교체)
// v16: 프롬프트 박스 자동 높이, 커마 결과 요약 sticky 해제·칩 전부 펼침, 커마 19칸 가독성,
//      사진 추출 헤어 태그(bob cut·side-parted hair 등) 슬롯 매칭 보강 (캐시를 올려 즉시 교체)
// v17: 삭제 기록(pixai_deleted_items)·대표 이미지(pixai_char_thumbs) 복원 규칙 추가,
//      파일 백업에 갤러리 사진(IndexedDB) 포함·복원, 수정 모드 이탈 시 전체 자동 저장,
//      Gemini 키 붙여넣기 형식 검증, 폰 뒤로가기로 홈 복귀, 작품명 XSS 안전 처리 (캐시를 올려 즉시 교체)
const CACHE = "pixai-studio-v17";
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
