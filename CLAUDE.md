# CLAUDE.md — it-radar 공통 규칙

IT 행사·해커톤·바운티 추천 리스트를 보여 주는 공개 페이지다. 행사 데이터는 맥미니의 IT 행사 탐지기가 모은다.

## 구조
- `index.html` — 화면 뼈대. 로컬에서 열면 `src/`, `data/events.json`을 불러온다.
- `src/events.css`, `src/events.js` — 디자인과 표·필터.
- `data/events.json` — 추천 리스트 데이터(형식은 README).
- `scripts/build.cjs` — 위 파일을 합쳐 `dist/index.html` 한 파일로 만든다.
- `scripts/verify.cjs` — events.json 형식, 금지 문자열 검사. 실패하면 배포가 멈춘다.
- `dist/` — 빌드 결과물. 커밋하지 않는다.

## 작업 방식
- 화면을 고칠 때는 브랜치를 따로 만들고(`<pc이름>/<작업>`) PR로 main에 합친다.
- PR 전에 `node scripts/build.cjs && node scripts/verify.cjs`를 통과시킨다.

## 예외: data/events.json
- `data/events.json`은 맥미니 탐지기가 main에 직접 커밋하는 유일한 예외 파일이다. 사람과 다른 세션은 이 파일을 손대지 않는다.
- 탐지기는 커밋 전에 형식을 검사하고 build·verify를 통과시킨다. 내용이 안 바뀌면 커밋하지 않는다.
- 화면(`index.html`, `src/`)을 바꿀 때는 이 형식을 깨지 않는다.

## 금지
- 비밀번호, API 키, 토큰, 텔레그램·웹훅 정보, 서버 주소(IP·도메인·포트), 개인 경로를 커밋하지 않는다.
- 탐지기 코드(파이썬)는 이 레포에 넣지 않는다.
