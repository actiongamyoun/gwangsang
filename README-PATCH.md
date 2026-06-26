# 패치 안내 — Vercel 배포용 수정

## 적용 방법

### 1. 추가할 파일 (ZIP 그대로 덮어쓰기)

```
ai-jeomsin/
├── api/
│   └── gwansang.js          ← 신규 (Vercel Serverless Function)
├── vercel.json              ← 신규 (SPA 라우팅)
└── src/
    └── utils/
        └── analyze.js       ← 덮어쓰기 (호출 URL을 /api/gwansang 으로)
```

### 2. 삭제할 파일/폴더 (GitHub 저장소에서)

```
netlify/                     ← 폴더 통째 삭제
netlify.toml                 ← 삭제
```

(있어도 Vercel은 무시하지만, 혼동 방지를 위해 삭제 권장)

### 3. Vercel 환경변수 재확인

- Settings → Environment Variables
- `ANTHROPIC_API_KEY` = (Anthropic 콘솔에서 발급한 키)
- **Production / Preview / Development 모두 체크**
- 저장 후 **Redeploy** 필수 (환경변수는 재배포해야 적용됨)

---

## 무엇이 바뀌었나

### 핵심 버그 두 가지 수정

1. **API 경로**: Netlify Functions(`netlify/functions/`) → Vercel Serverless(`api/`)로 이동.
   호출 URL도 `/.netlify/functions/gwansang` → `/api/gwansang` 으로 변경.
2. **모델 ID 최신화**: `claude-sonnet-4-20250514` (deprecated) → **`claude-sonnet-4-6`**.
   비용을 더 줄이고 싶다면 `api/gwansang.js` 상단의 `MODEL` 상수를
   `claude-haiku-4-5-20251001` 로 바꾸세요.

### 디버깅 강화

- 에러 응답이 구체적 코드(`api_key_missing`, `claude_api_error`, `parse_error` 등)로 옴.
- Vercel 대시보드 → Deployments → Functions 로그에서 실제 원인 확인 가능.

---

## 면책 문구 보강 (선택 — `src/pages/Gwansang.jsx`)

개인정보 안내를 더 명확히 하려면, 결과 화면 하단 `disclaimer` 부분을 아래로 바꾸세요:

```jsx
<div className="disclaimer">
  ※ 본 결과는 재미를 위한 콘텐츠이며 실제 운세나 인격과는 무관합니다<br />
  ※ 분석을 위해 사진이 Anthropic API로 전송되며,<br />
  Anthropic 정책에 따라 모델 학습에 사용되지 않고 7일 후 자동 삭제됩니다
</div>
```

---

## 배포 후 동작 안 할 때 체크리스트

1. Vercel 대시보드 → Deployments → 최신 배포의 **Functions** 탭에 `api/gwansang` 함수가
   잡혔는지 확인 (없으면 `api/` 폴더가 루트에 있는지 다시 확인).
2. 환경변수 저장 후 **Redeploy** 했는지.
3. 브라우저 개발자도구 → Network 탭에서 `/api/gwansang` 호출의 응답 코드/내용 확인:
   - `404` → `api/gwansang.js` 가 루트에 없음
   - `500 api_key_missing` → 환경변수 미설정 또는 재배포 안 됨
   - `502 claude_api_error` → API 키가 잘못됐거나 크레딧 부족
   - `502 parse_error` → JSON 파싱 실패 (드물지만 모델이 형식 어겼을 때)
4. 일반 사용자라면 카메라 권한 거부했을 수도 — 갤러리 선택 버튼으로 우회 가능.
