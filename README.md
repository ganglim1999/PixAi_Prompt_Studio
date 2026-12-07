# 🎨 PixAI 프롬프트 조합기

Danbooru 태그를 중요도 순서로 자동 정렬하고 원터치로 복사하는 모바일 PWA입니다.

## 폰에서 쓰는 법 (GitHub Pages)
1. GitHub에서 새 저장소를 만들고 **Add file → Upload files**로 이 파일 7개를 폴더 없이 그대로 전부 올린 뒤 Commit 합니다.
2. 저장소 **Settings → Pages**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)**로 저장합니다.
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소명>/` 로 접속하고, 브라우저 메뉴에서 **홈 화면에 추가**하면 앱처럼 실행됩니다.

## 참고
- 수정·저장한 캐릭터, 동작, 표정, 배경은 브라우저 localStorage(`pixai_*`)에 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.
- 업데이트 후 화면이 그대로면 `sw.js`의 `CACHE` 버전 숫자를 올리세요.
