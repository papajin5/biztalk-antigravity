# API 테스트 결과 보고서 (Swagger / Local FastAPI)

- **테스트 일시**: 2026-12-23 16:45 (KST)
- **테스트 대상 서버**: `http://127.0.0.1:8000` (`uvicorn main:app --reload --port 8000`)
- **Swagger UI**: `http://localhost:8000/docs`
- **사용 모델**: Upstage `solar-pro4` (`langchain-upstage==0.7.7`)

---

## 1. 테스트 요약

| # | 테스트 케이스 | 메서드 | 엔드포인트 | 상태 코드 | 응답 시간 | 결과 |
|---|--------------|--------|------------|-----------|-----------|------|
| 1 | 서버 상태 확인 | `GET` | `/health` | `200 OK` | 68 ms | PASS |
| 2 | 말투 변환 — 상사/임원 (`boss`) | `POST` | `/api/convert` | `200 OK` | 1,013 ms | PASS |
| 3 | 말투 변환 — 타팀 동료 (`colleague`) | `POST` | `/api/convert` | `200 OK` | 1,058 ms | PASS |
| 4 | 말투 변환 — 고객/외부 (`client`) | `POST` | `/api/convert` | `200 OK` | 2,160 ms | PASS |
| 5 | 말투 변환 — 팀 내 동료 (`team`) | `POST` | `/api/convert` | `200 OK` | 881 ms | PASS |
| 6 | 입력 유효성 검증 (공백 문자열) | `POST` | `/api/convert` | `422 Unprocessable Entity` | 7 ms | PASS |

**총 6건 중 6건 통과 (Pass Rate: 100%)**

---

## 2. 상세 테스트 결과

### 2-1. `GET /health`
- **요청**: `GET http://127.0.0.1:8000/health`
- **응답 상태**: `200 OK` (`68 ms`)
- **응답 본문**:
  ```json
  {
    "status": "ok"
  }
  ```

### 2-2. `POST /api/convert` — `boss` (상사 / 임원)
- **요청 본문**:
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **응답 상태**: `200 OK` (`1,013 ms`)
- **응답 본문**:
  ```json
  {
    "converted_text": "금일 중으로 예정된 보고서 제출이 내일까지는 어려울 것으로 예상됩니다.",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```

### 2-3. `POST /api/convert` — `colleague` (타팀 동료)
- **요청 본문**:
  ```json
  {
    "text": "이번 주 금요일 회의 시간 3시로 옮길 수 있을까요?",
    "target_audience": "colleague"
  }
  ```
- **응답 상태**: `200 OK` (`1,058 ms`)
- **응답 본문**:
  ```json
  {
    "converted_text": "금요일 회의 시간을 오후 3시로 변경해도 괜찮을지 확인하고 싶습니다. 가능하시다면 일정 조정을 부탁드립니다. 회신 주시면 감사하겠습니다.",
    "target_audience": "colleague",
    "original_text": "이번 주 금요일 회의 시간 3시로 옮길 수 있을까요?"
  }
  ```

### 2-4. `POST /api/convert` — `client` (고객 / 외부)
- **요청 본문**:
  ```json
  {
    "text": "요청하신 수정 사항 반영 완료했고 확인 부탁드립니다.",
    "target_audience": "client"
  }
  ```
- **응답 상태**: `200 OK` (`2,160 ms`)
- **응답 본문**:
  ```json
  {
    "converted_text": "안녕하세요. 요청해 주신 수정 사항이 모두 반영 완료되어 현재 확인 가능한 상태입니다. 편하실 때 검토해 주시고,추가적으로 보완이 필요한 부분이나 궁금한 점이 있으면 언제든지 말씀해 주세요. 신속하고 정확하게 반영될 수 있도록 최선을 다하겠습니다. 감사합니다.",
    "target_audience": "client",
    "original_text": "요청하신 수정 사항 반영 완료했고 확인 부탁드립니다."
  }
  ```

### 2-5. `POST /api/convert` — `team` (팀 내 동료)
- **요청 본문**:
  ```json
  {
    "text": "배포 끝났고 로그 확인 중입니다.",
    "target_audience": "team"
  }
  ```
- **응답 상태**: `200 OK` (`881 ms`)
- **응답 본문**:
  ```json
  {
    "converted_text": "배포 완료, 현재 로그 확인 중입니다.",
    "target_audience": "team",
    "original_text": "배포 끝났고 로그 확인 중입니다."
  }
  ```

### 2-6. `POST /api/convert` — 입력 유효성 검증 (공백 문자열)
- **요청 본문**:
  ```json
  {
    "text": "   ",
    "target_audience": "boss"
  }
  ```
- **응답 상태**: `422 Unprocessable Entity` (`7 ms`)
- **검증 내용**: `ConvertRequest`의 공백 검증 로직이 정상 동작하여 빈 입력을 차단함.

---

## 3. Swagger UI (`/docs`) Playwright 검증 참고
- `http://localhost:8000/docs` 접속 후 `GET /health` 및 `POST /api/convert`의 `Try it out` → `Execute` 흐름 모두 `200 OK` 및 `access-control-allow-origin: *` 헤더 확인 완료.
