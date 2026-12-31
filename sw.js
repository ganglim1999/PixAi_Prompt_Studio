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
// v24: 노벨AI 출력에 의상·노출 상태(알몸·속옷·젖음·가슴노출·갈아입힌 의상) 반영 및 알몸 네거티브 보강
// v25: 단색 기본 배경 색깔 9종 선택 추가(검정·흰색·회색·크림·하늘·분홍·연보라·연두·딥네이비)
// v26: 연한 빨강·주황·노랑·민트·갈색 단색 배경 5종 추가(총 14종)
// v27: 사이버펑크(2)·판타지(4)·현대물(4) 배경 10종 추가
// v28: 아파트 앞·운동장(학교 앞)·등굣길·길가 배경 4종 추가
// v29: 계절·날씨 선택 칩 추가(봄·벚꽃, 여름·맑음, 가을·단풍, 겨울·눈, 비·빗방울, 흐림·구름), 네온·호텔 조명 제거 및 호텔 방 배경 추가
// v30: 배경·장소 및 기본 이미지 탭의 단색 배경 14종을 '🎨 단색 배경' 하나로 통합(누르면 팔레트 펼침)
// v31: 앱 버전 배지(v31) 동기화, safeMode 가중치/NAI 태그 우회 차단 강화, Gemini 저장 버튼 API 키 형식 검증 추가
// v32: 검수 수정 — 검열 화면 갤러리 불러오기 오류, 도미넌트 외모 괄호 깨짐 방지
// v33: 노벨AI 기본 출력에 눈·손 디테일 태그(beautiful detailed eyes, detailed hands, detailed fingers) 자동 포함,
//      품질 기본 칩 표시, 감은 눈·중복 태그 예외 처리, 네거티브 기본값에 눈 손상 태그(bad eyes, blurry eyes,
//      mismatched pupils) 추가 및 Human Focus에도 적용
// v34: 표정 5종(아헤가오·절정·발정·흥분·입 가리며 부끄러움·턱 들고 혀 내밀기)의 웃음 네거티브(smile, happy) 해제
//      (캐시를 올려 즉시 교체)
// v35: 단색 배경 남색 이름·태그 명확화(남색 (네이비) — navy blue background), 짙은 청록(엘리 배경색) 단색 추가
//      (캐시를 올려 즉시 교체)
// v36: g2 계정 새 화풍 반영 — 모델 Tsubaki.3 + Ratatatat74 Style(Mk.1) 0.4 / Quality Booster:DiT.3 0.5 /
//      Webtoon style 0.6, 트리거에서 gok.youguang·high-res 제거, STYLE_TAIL에서 glossy 3종 제거 및
//      웹툰·만화풍 꼬리 태그 추가, 엘리 기본값 갱신과 1회성 마이그레이션 (캐시를 올려 즉시 교체)
// v37: 성적인 상황·표정·의상이면 긍정 프롬프트에 시청등급 태그 자동 삽입 — 직접 성행위·성기 노출은
//      nsfw, explicit / 유혹 표정·노출 의상·노출 포즈·일반 애무는 nsfw / 일상 상태는 없음,
//      19금 묘사 숨기기(safeMode) ON이면 항상 없음 (PixAI posOut + 노벨AI Base, 네거티브 제외)
//      + 마무리: 멘붕(mind_break)은 단독 선택 시 nsfw 없음, 탭 제목·상단 주석 v37 통일,
//        safeMode에서 직접 입력한 nsfw·explicit도 제거 (캐시를 올려 즉시 교체)
// v38: 갤러리 UX — 사진 아래에 이름(라벨) 표시·직접 입력·수정(카드 라벨 바 + 크게 보기),
//      새 사진은 파일명에서 확장자를 뗀 이름이 기본 라벨, 기존 사진은 원본 파일명으로 표시,
//      캐릭터별 접기/펼치기(localStorage pixai_gallery_collapsed 유지), 사진 이름을 파일 백업에도 보존,
//      크게 보기에서 이름을 바꾸면 그리드 카드 라벨도 저장 후 함께 갱신,
//      이름 입력에서 Esc는 이름만 취소하고 크게 보기는 유지,
//      표정 「메스가키」 추가(일반 0단계),
//      앱 아이콘 고양이 샬럿(스티커 테두리)으로 교체 (캐시를 올려 즉시 교체)
// v39: 한글·태그 입력 칸을 여러 줄 textarea로(자동 높이 + 손으로 크기 조절, 변환 버튼은 위쪽 고정),
//      여러 줄 칸에서 Enter는 줄바꿈·Ctrl/⌘+Enter가 변환,
//      내장 한글→단부루 사전 보강(순한 실눈·사슴상·씨스루뱅·다크브라운·슬렌더체형·발마칸 코트·베이지 니트·
//      짧은 치마·검정 롱부츠·반지 등)과 B컵·키 158 같은 숫자·영문 표현 변환,
//      기본 이미지(PixAI) ↔ 조합기(노벨AI) 양방향 캐릭터 추가·이동 (캐시를 올려 즉시 교체)
// v40: 유륜 크기 선택(small/medium/large/huge areolae) · 유륜 색깔 선택(light pink/pink/light brown/brown/dark brown areolae),
//      함몰유두 토글(inverted nipples 자동 추가, erect nipples 자동 제거),
//      세이프 모드 ON이거나 일반 착장(노출 동작 없음)이면 최종 프롬프트에서 자동 제외(선택값은 유지),
//      노출 단계(젖음·반탈의·알몸)이거나 가슴·유두 노출 동작일 때만 출력 (캐시를 올려 즉시 교체)
// v41: 학교 배경 3종 추가 — 🚶 학교 복도(school_hallway) · 🗂️ 교무실(teachers_office) · 🧑‍🏫 교탁 앞 (칠판)(classroom_podium),
//      조합기·기본 이미지 탭 배경 목록에 노출 (캐시를 올려 즉시 교체)
// v42: detailed hands·detailed fingers 손동작 조건부 출력, 노벨AI Base/캐릭터·PixAI(posOut·기본 이미지)
//      중복 태그 제거(1girl, solo · gentle smile · looking at viewer 등), 단수 반지 positive 시 multiple rings 자동 네거티브,
//      캐릭터별 부정 프롬프트(char.neg) 입력·자동 병합
// v43: 정상위 등 pixai_action_edits 빈 climax/base 덮어쓰기 잠김 버그 수정(BUILTIN_ACTION_DEFAULTS 보존),
//      정상위 기본(하는 중) cum in pussy 제거, 전 카테고리·단계·표정·의상 자동 sweat/sweat droplets 제거,
//      신규 토글 💦 전신 땀(shiny/glossy/oily 제외)·😏 요염한 미소(seductive smile) 추가,
//      동작 기본(auto) 성행위·절정 시 자동 smile, happy 네거티브 차단 해제(noSmile 표정은 유지),
//      자동 검열 → 하얀 칠 검열(censored, blank censor, white censor / neg mosaic·bar·black censor, uncensored),
//      교배프레스 가로 컷인(inset)·딥쓰로트 side view/two people/다인·잘림 차단 네거티브 고정,
//      캐릭터 다른 작품으로 이동 버튼 추가 (캐시를 올려 즉시 교체)
// v44: 🍑 스팽킹 토글(EFFECT_OPTS), 🔸 배 볼록(stomach_bulge)·🥰 다이슈키 홀드(daisuki_hold) 토글(EFFECT_OPTS, 세이프 모드 숨김),
//      내장 동작 「기본값 복원」 버튼(pixai_action_edits 기록 삭제),
//      1boy, 1girl 커플 구도에서 캐릭터 외모 solo/solo focus 자동 제거 + 다인 난입 차단 네거티브 자동 추가,
//      ACTIONS.sex 27종 open mouth 제거, 넣기 전/하는 중/여자 절정 단계 cum in pussy 제거 (캐시를 올려 즉시 교체)
// v45: 교배프레스(mating_press) 구도 교체(뒤에서 본 남성 등·엉덩이·다리 + 우측 상단 사각 인셋 컷인, neg에 duplicate body·extra torso),
//      교배프레스 선택 시 네거티브 단독 duplicate·clone·comparison·cropped 자동 제외(PixAI negOut·노벨AI Undesired Content),
//      수정 모드에서 표정·동작·시간대·장소 칩 꾹 눌러 끌어 순서 바꾸기(localStorage pixai_chip_order, JSON 백업/복원 포함) (캐시를 올려 즉시 교체)
// v45+: 애널 교배프레스(anal_mating_press)도 같은 인셋 컷인 구도·얼굴 태그 인셋 뒤 배치·full body 제거·standing/reference sheet/character sheet 네거티브,
//      들박(suspended) 측면 마주보기 + 남자 앵커 + solo/on bed/pov 긍정 제거 + 전용 네거티브,
//      복장 상태 가슴노출(top_exposed)·하의탈의(bottom_exposed) 분리 + 니트 컷아웃 방지(밑단 걷어 올리기/단추형 스마트 분기),
//      커스텀 연출 토글 추가·수정·삭제(pixai_custom_effects·pixai_effect_edits, 백업 포함), 천박 키스(sloppy_kiss) 토글,
//      애널 정상위·애널 입위·입위(standing_behind)·림잡+파이즈리(rimjob_paizuri) 동작 추가,
//      수정 컷인(fertilization_inset) 토글(EFFECT_OPTS, 세이프 모드 숨김) + negTags(x-ray, transparent body, belly cutout, glowing uterus, overlay) 자동 병합,
//      세이프 모드에서 커스텀 연출 토글 숨김·선택 해제·출력/요약 바 제외(세이프 중 추가 시 저장만),
//      빈 배열·빈 객체 백업 덮어쓰기, 노벨AI 가중치 그룹 안 단독 duplicate·clone·comparison·cropped 제거 (캐시를 올려 즉시 교체)
// v46: 질내사정(creampie) 동작·💭 수정 컷인(fertilization_inset) 토글에서 x-ray·cross-section·uterus 단면 태그 제거 →
//      동그란 말풍선 인셋(1.2::inset, cut-in, circular inset, thought bubble, round bubble, inset border ::) + 정자·난자 수정 그림으로 교체,
//      둘 다 negTerms로 x-ray·cross-section·uterus·transparent body·belly cutout·anatomy diagram·overlay 자동 네거티브,
//      폰 실기기 롱프레스 순서 이동 수정(터치 드래그 칩 touch-action none + user-select/touch-callout 차단 + pointercancel 원인 제거,
//      손가락이 잡은 칩이 따라오는 고스트(fixed) + 원래 자리 자리표시(.chip-drag-placeholder) + elementsFromPoint 로 대상 칩 탐지, 8px→16px 허용 오차, 스와이프는 직접 스크롤),
//      기본 장소 🎬 영화관(movie_theater)·🎡 놀이동산(amusement_park) 추가(영화관은 시간대·계절 햇살 태그 충돌 제거),
//      스타킹(pantyhose/tights) + 하의탈의·가슴노출·하의탈의(exposed) → pantyhose pulled down 자동 추가 (캐시를 올려 즉시 교체)
// v47: 폰 롱프레스 칩 드래그를 touch 이벤트(touchstart·touchmove{passive:false}·touchend·touchcancel)+마우스 이중 경로로 재작성(pointercancel 무시·문서 레벨 touchmove preventDefault·누르는 중 표시·진동 25ms·상태 배지),
//      수정 모드 4그룹(표정·동작·시간대·장소)에 ◀ ▶ 순서 이동 바(.chip-order-ctl) 추가,
//      갤러리 외부 호스팅 모달 추가 — imgbb 자동 업로드(localStorage pixai_imgbb_key·진행률·hostedUrl 기록·백업 포함), itimg.kr 무압축 store ZIP + URL 목록, si-ran.com 미리보기 링크(복사·열기·.html 바로가기) (캐시를 올려 즉시 교체)
// v48: 갤러리 다중 선택·전체 삭제 — 툴바 「☑️ 선택」 토글(사진 왼쪽 위 체크박스·카드 탭으로 선택/해제·선택 액션 바: 전체 선택/선택 해제/선택 N장 삭제/취소),
//      「🗑️ 전체 삭제」(캐릭터 필터면 그 캐릭터만, 전체 보기면 모든 사진 M장) — 확인 창 뒤 IndexedDB pixai_gallery_db/photos 한 트랜잭션 일괄 삭제(galleryRemoveMany),
//      대표 이미지(pixai_char_thumbs) 재지정·재렌더·토스트 "N장을 삭제했어요" (캐시를 올려 즉시 교체)
// v49: 🖊️ 점 찍기 · 이미지 수정 편집기 — 메뉴·홈·갤러리 툴바·사진 카드·크게 보기에서 진입, 원본 해상도 캔버스 + 1×·2×·4×·6× 확대/이동(휠·핀치),
//      점 크기 0.5~8px(지름)·투명도 20~100%·번짐 0~80%·색 #240000+프리셋 4종·컬러피커·💧 스포이드, ↩ 되돌리기·↪ 다시 실행(50단계)·🔄 초기화,
//      IndexedDB pixai_gallery_db/photos 무손실 PNG 덮어쓰기·새 사진 저장·PNG 다운로드 (캐시를 올려 즉시 교체)
const CACHE = "pixai-studio-v49";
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
