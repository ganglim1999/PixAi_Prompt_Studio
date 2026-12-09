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
// v18: 카메라 구도별 의상 태그 자동 정리(상반신·얼굴·허벅지 위·포커스 구도)와 네거티브 구도 보강,
//      동작·효과가 요구하는 부위는 건드리지 않는 가드 (캐시를 올려 즉시 교체)
// v19: 얼굴 클로즈업에서 상의·코트·원피스 상단 유지(어깨선 맨살 방지), 앉기·무릎·눕기 자세 +
//      상반신 구도에서 thighs·legs·lower body 네거티브 자동 제외, 상반신·가슴·겨드랑이 구도 wide hips 유지
//      (캐시를 올려 즉시 교체)
// v20: 노벨AI(V4/V4.5/V5) 중심 대규모 개편 — NovelAI 문법 변환((tag:1.2)→1.2::tag ::, 언더스코어 제거·소문자화,
//      LoRA·PixAI 트리거 제거), 조립 순서 재정렬(화풍→인원→캐릭터→작품명→표정·동작→구도→배경(약하게)→품질 맨 뒤),
//      2인 이상 Base/Character 1·2·3 분리 + 개별 복사, 네거티브 nsfw 무조건 제외·프리셋(Heavy/Light/Human Focus),
//      화풍 프리셋 7종(sketch 자동 제거), 자동 검열 토글, 새 탭 「기본 이미지 (PixAI)」(전신·정면·무표정 고정,
//      대표 이미지 바로 등록), 도미넌트 huge breasts 상쇄 버그 수정, 가중치 UI·변수/랜덤·시드 메모·인페인트 모드·
//      CSV·일괄 행동·V5 코마와리 3요소·도움말 (캐시를 올려 즉시 교체)
// v23: 검수 수정 — 검열 화면 갤러리 불러오기 오류, 도미넌트 외모 괄호 깨짐 방지
const CACHE = "pixai-studio-v23";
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
