# AGENTS.md — 업무 말투 변환기 (`biztalk_antigravity`)

이 문서는 Antigravity 에이전트가 `biztalk_antigravity` 프로젝트를 개발·유지보수할 때 따라야 할 프로젝트 개요, 아키텍처 기준 및 행동 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **서비스명**: 업무 말투 변환기 (BizTalk)
- **목적**: 사용자가 입력한 일상적인 문장을 수신 대상에 맞는 적절한 비즈니스 언어로 변환해주는 웹 서비스 (One Day 바이브 코딩 프로젝트)
- **현재 상태**: STEP 1(환경 준비), STEP 2(`backend/` 구현 및 로컬 API 검증), STEP 3(`frontend/` 구현 및 브라우저 검증) 완료. STEP 4(배포) 진행 예정
- **참고 문서**:
  - [개요서_업무말투변환기.md](./개요서_업무말투변환기.md)
  - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)

---

## 2. 기술 스택 및 목표 구조

### 기술 스택
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+, 별도 프레임워크 없음)
- **Backend**: Python 3.11+, FastAPI, Uvicorn, Pydantic
- **AI / LLM**: `langchain`, `langchain-upstage`, Upstage `Solar-Pro4`
  > 참고: 개요서 일부에 `Solar-Pro3` 표기가 있으나, PRD 기준 목표 모델은 `Solar-Pro4`입니다. 구현 전 `context7` MCP 또는 Upstage 공식 문서에서 최신 모델 ID와 `langchain-upstage` 사용법을 먼저 확인하세요.
- **환경 변수**: `python-dotenv` (`.env`의 `UPSTAGE_API_KEY` 사용)
- **배포**: GitHub + Vercel

### 목표 디렉토리 구조 (PRD 기준)
```text
biztalk_antigravity/
├── .agents/                    # 에이전트 스킬 및 MCP 설정
├── .venv/                      # Python 가상환경
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS, 정적 페이지(index.html) 라우팅
│   ├── routers/convert.py      # POST /api/convert 라우터
│   ├── services/tone_converter.py  # LangChain + Solar-Pro4 연동
│   ├── prompts/templates.py    # 수신 대상별 프롬프트 템플릿
│   ├── models/schemas.py       # Pydantic 요청/응답 스키마
│   └── requirements.txt        # 최신 패키지 버전 명시
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── .env                        # API 키 (Git 제외, 절대 노출/수정 금지)
├── .gitignore
├── AGENTS.md
├── 개요서_업무말투변환기.md
└── PRD_업무말투변환기.md
```

---

## 3. 핵심 기능 및 API 명세

### 수신 대상 (`target_audience`) 4종
- `boss`: 상사 / 임원 (격식 있고 공손한 경어체)
- `colleague`: 타팀 동료 (정중하고 협조적인 어조)
- `client`: 고객 / 외부 (친절하고 신뢰감을 주는 서비스 어조)
- `team`: 팀 내 동료 (간결하고 실무적인 어조)

### 필수 엔드포인트
- `GET /health` → `{"status": "ok"}`
- `POST /api/convert` → 요청 `{ text, target_audience }` / 응답 `{ converted_text, target_audience, original_text }`
- `GET /` (또는 정적 라우팅) → `frontend/index.html` 서빙
- `GET /docs` → FastAPI 기본 Swagger UI 제공

### 범위 제외 (Out of Scope)
PRD에 명시된 One Day 범위 외 기능은 요청이 없는 한 **절대 임의로 추가하지 않습니다**:
- 로그인 / 회원 기능
- 변환 이력 저장 및 데이터베이스 연동
- 과도한 디자인 고도화 및 복잡한 에러 재시도 로직

---

## 4. Antigravity 개발 규칙
### A. 소통 및 작업 원칙
1. **한국어 우선**: 모든 설명, 계획, 에러 분석은 명확한 한국어로 작성합니다.
2. **바이브 코딩 3원칙 준수 (`PRD_업무말투변환기.md`)**:
   - **완료 기준 우선**: PRD의 완료 체크리스트 범위 내에서만 구현하고, 요청받지 않은 기능을 덧붙이지 않습니다.
   - **조사 먼저, 구현 나중**: 외부 라이브러리(`fastapi`, `langchain-upstage` 등)나 API 연동 코드를 작성하기 전에 `context7` MCP 등을 통해 최신 버전과 정확한 시그니처를 먼저 확인합니다.
   - **분석 먼저, 수정 나중**: 버그나 에러가 발생하면 임의로 코드를 고치지 말고, 발생 원인을 먼저 설명한 뒤 수정을 진행합니다.

### B. 코딩 스타일 및 행동 지침 (`.agents/skills/karpathy-guidelines/SKILL.md`)
- **코딩 전 생각하기**: 구현 전 가정과 모호한 점을 명시하고, 여러 해석이 가능하면 사용자에게 확인합니다.
- **단순성 우선**: 한 번만 쓰이는 코드에 불필요한 추상화나 과도한 설정 옵션을 넣지 않습니다.
- **외과적 변경**: 요청과 직접 관련된 파일과 라인만 수정합니다. 기존 코드 스타일을 유지하고, 본인의 수정으로 인해 생긴 미사용 import/변수만 정리합니다.
- **목표 기반 실행**: 구현 후 반드시 로컬 서버 실행, API 응답, 화면 동작 등 검증 가능한 기준으로 결과를 확인합니다.

### C. 보안 및 환경 관리
- **`.env` 보호**: `.env` 파일의 내용을 읽거나 출력하지 않으며, Git에 커밋되지 않도록 관리합니다.
- **`.gitignore` 유지**: 현재 `.env`만 등록되어 있으므로, 개발 진행 시 `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/` 등을 `.gitignore`에 포함해야 합니다.
- **파괴적 작업 금지**: 강제 푸시, 임의의 파일 대량 삭제, 사용자 확인 없는 커밋/푸시를 수행하지 않습니다.

### D. 스킬 및 MCP 도구 활용
- **문서/버전 확인 (`context7` MCP)**: `requirements.txt` 작성 및 LangChain/Upstage 연동 시 최신 API 문서를 조회해 구버전 코드 작성을 방지합니다.
- **UI 구현 (`.agents/skills/frontend-design/SKILL.md`)**: 프론트엔드 UI 작업 시 가독성과 일관된 톤을 유지하되, PRD의 단순성 원칙(Vanilla HTML/CSS/JS)을 벗어나지 않도록 합니다.
- **브라우저 검증 (`playwright` MCP)**: 프론트엔드 구현 후 입력, 수신 대상 선택, 변환 요청, 로딩 상태, 복사 버튼 동작을 검증합니다.

---

## 5. 로컬 실행 및 검증 명령어

```bash
# 1. 가상환경 활성화 및 패키지 설치 (Windows PowerShell 기준)
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

# 2. 백엔드 서버 실행 (backend 디렉토리 기준)
cd backend
uvicorn main:app --reload --port 8000

# 3. 동작 확인
# - Health Check: http://localhost:8000/health
# - Swagger UI:   http://localhost:8000/docs
# - Frontend:     http://localhost:8000/ (또는 frontend/index.html)
```
### 6. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.

## 7, Plan을 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요.
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 문서를 @plans/ 폴더 아래에 작성하세요.
* Plan을 작성하고 확인을 받으세요.