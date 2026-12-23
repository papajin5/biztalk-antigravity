# STEP 3. 프론트엔드 구현 계획 (Plan)

- **작성일**: 2026-12-23
- **대상 단계**: `PRD_업무말투변환기.md` — `8. 단계별 구현 순서` > `STEP 3. 프론트엔드 구현`
- **목표**: FastAPI 백엔드(`POST /api/convert`)와 연동되는 업무 말투 변환기 웹 화면(`HTML5 / CSS3 / Vanilla JS`)을 구현하고 브라우저에서 동작을 검증한다.

---

## 1. 완료 기준 (`PRD_업무말투변환기.md` 체크리스트)

구현이 완료되면 아래 6개 항목이 모두 동작해야 합니다.

- [x] 텍스트 입력창이 있다
- [x] 수신 대상 선택 버튼이 있다 (4종: `boss`, `colleague`, `client`, `team`)
- [x] `[변환하기]` 버튼 클릭 시 `POST /api/convert` API를 호출한다
- [x] 처리 중 로딩 표시가 나타난다
- [x] 변환 결과가 화면에 출력된다
- [x] `[복사하기]` 버튼이 작동한다

> **범위 제한 (Out of Scope)**: 로그인, 변환 이력 저장, DB 연동, 과도한 애니메이션이나 복잡도 높은 UI 프레임워크 도입은 하지 않습니다.

---

## 2. UI/UX 디자인 방향 (`frontend-design` 스킬 반영)

- **컨셉**: 직장인이 빠르게 문장을 입력하고 다듬는 실무용 라이팅 워크스페이스
- **컬러 팔레트**:
  - 배경: `#F7F8FA` / 카드 표면: `#FFFFFF`
  - 본문 텍스트: `#111827` / 보조 텍스트: `#4B5563`
  - 보더: `#E5E7EB`
  - 주요 액션(Primary): `#1D4ED8` (호버 `#1E40AF`, 선택 배경 `#EFF6FF`)
- **레이아웃 & 접근성**:
  - 단일 컬럼 중앙 정렬(최대 너비 `720px`)로 시선 분산 최소화
  - 수신 대상 4종 버튼 그룹은 한 번에 하나만 활성화(`aria-pressed` 및 `.active` 클래스 동기화)
  - 키보드 포커스(`:focus-visible`) 명확히 표시, 모바일(`<= 640px`) 반응형 대응

---

## 3. 구현 대상 파일 및 상세 설계

### 3-1. `frontend/index.html`
- 시맨틱 HTML5 구조 (`<main>`, `<section>`, `<label>`, `<textarea>`, `<button>`)
- 구성 요소:
  - 서비스 제목 및 한 줄 안내 문구
  - 수신 대상 선택 버튼 4개 (`data-target="boss" | "colleague" | "client" | "team"`)
  - 원문 입력 `<textarea id="inputText">`
  - 변환 실행 `<button id="convertBtn">변환하기</button>` 및 로딩 상태 영역(`#loadingIndicator`)
  - 결과 출력 `<textarea id="outputText" readonly>`
  - 복사 실행 `<button id="copyBtn">복사하기</button>`

### 3-2. `frontend/css/style.css`
- CSS 변수(`:root`)로 색상·간격·반경 통일
- `.target-btn` 기본/호버/`.active` 상태 스타일
- 로딩 상태(`.loading`, 스피너 또는 상태 텍스트) 스타일
- 반응형 미디어 쿼리 (`@media (max-width: 640px)`)

### 3-3. `frontend/js/app.js`
- `API_BASE` 설정: FastAPI 정적 서빙(`http://localhost:8000/`) 환경에서는 동일 오리진(`""`)으로 동작하고, 별도 정적 서버/로컬 파일로 열었을 때는 `http://localhost:8000`을 바라보도록 설정
- 수신 대상 버튼 클릭 이벤트: 기존 `.active` 제거 후 클릭한 버튼에만 `.active` 적용
- `convertTone()`:
  - 원문 공백 여부 및 수신 대상 선택 여부 검증
  - 로딩 상태 진입 (`setLoading(true)`: 버튼 비활성화 및 로딩 표시)
  - `fetch(\`${API_BASE}/api/convert\`, { method: "POST", ... })` 호출 및 오류 응답(`!response.ok`) 처리
  - 결과 `#outputText` 반영 및 `finally`에서 `setLoading(false)`
- `copyResult()`:
  - `#outputText` 값이 있을 때 `navigator.clipboard.writeText()` 실행 및 버튼 텍스트 일시 피드백(`복사됨`)

---

## 4. 검증 계획

1. 로컬 FastAPI 서버 실행 (`cd backend && uvicorn main:app --port 8000`)
2. `playwright` MCP를 이용해 `http://localhost:8000/` 접속 및 브라우저 테스트:
   - 페이지 정상 렌더링 및 콘솔 에러 여부 확인
   - 수신 대상 버튼 4종 선택 토글 확인
   - 원문 입력 후 `[변환하기]` 클릭 → 로딩 표시 → 실제 변환 결과 출력 확인
   - `[복사하기]` 버튼 클릭 동작 확인

---

## 5. 문서 최신화 계획

- 검증 완료 후 [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 `2. 완료 체크리스트`(프론트엔드 항목) 및 `8. 단계별 구현 순서`의 `STEP 3. 프론트엔드 구현`에 `[x]` 체크 표시
- [AGENTS.md](../AGENTS.md)의 현재 프로젝트 상태를 STEP 3 완료 상태로 업데이트
