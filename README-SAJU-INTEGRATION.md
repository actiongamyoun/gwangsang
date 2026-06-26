# 사주 통합 패치 — Vercel용

기존 사주앱 로직을 AI 점집 안으로 통합합니다.

## 적용 방법

### 1. 추가/덮어쓸 파일 (ZIP 그대로 풀어서 덮어쓰기)

```
ai-jeomsin/
├── api/
│   └── saju.js              ← 신규 (Vercel용 사주 스트리밍 API)
└── src/
    ├── App.jsx              ← 덮어쓰기 (Saju → SajuPage 라우트)
    └── pages/
        └── SajuPage.jsx     ← 신규 (사주 풀이 페이지 본체)
```

### 2. 삭제할 파일

```
src/pages/Saju.jsx           ← 더 이상 사용 안 함 (placeholder)
```

### 3. Vercel 환경변수 확인

- `ANTHROPIC_API_KEY` 이미 설정돼 있다면 그대로 사용 (관상 API와 공유)
- 없으면 Settings → Environment Variables 에 추가 후 **Redeploy**

---

## 무엇이 바뀌었나

### 사주앱 원본 대비 변경
1. **API 경로**: Netlify Functions(`/api/saju` via `netlify/functions/saju.js`)
   → Vercel Serverless(`api/saju.js`)로 이전. URL은 `/api/saju` 그대로 유지.
2. **모델 ID**: `claude-sonnet-4-20250514` (deprecated)
   → `claude-sonnet-4-6` 으로 교체.
3. **라우팅**: 단일 컴포넌트 → React Router `/saju` 라우트로 진입.
4. **헤더**: 큰 검은 그라데이션 배너 → 관상앱 공통 topbar(뒤로가기 + 작은 제목)로 통일.
   단계 표시(Step 1/2/3)는 topbar 아래에 그대로 유지.
5. **색상 토큰**:
   - 종이(`#f5f0e8` → `#fafaf7`), 먹(`#1a1208` → `#1a1a1a`), 금색·테두리·회색 모두
     관상앱 토큰으로 통일.
   - **사주 시그니처 와인색(`#8b1a1a`)은 유지** — 사주팔자 카드의 십신, 신강신약 배지,
     CTA 버튼 그라데이션, AI 해석 카드 강조 테두리에 사용. 관상앱의 인주색(`#b3261e`)과
     명확히 구분되어 사주 화면임을 시각적으로 알림.
6. **면책 문구**: 관상앱과 톤 통일 + Anthropic API 전송/7일 삭제 안내 한 줄 추가.

### 사주 로직은 손대지 않음
- 만세력 계산(연주/월주/일주/시주), 오행 점수, 신강신약, 합충형, 십신 계산 등
  핵심 알고리즘은 **원본 그대로**. 검증된 로직이므로 결과 값에 변화 없음.

---

## 동작 확인 절차

1. `/` (홈) → "사 주 보 기" 카드 클릭
2. `/saju` 로 진입, Step 0(생년월일시+성별 입력) 화면 표시
3. 다음 단계 → Step 1(관심사 선택)
4. ✦ 사주 풀이 보기 → 500ms 만세력 계산 → Step 2(결과) 자동 진입
5. AI 해석이 스트리밍으로 출력됨
6. 뒤로가기 버튼:
   - Step 0 에서 → `/` (홈)
   - Step 1 에서 → Step 0
   - Step 2 에서 → Step 0 (전체 초기화)

---

## 트러블슈팅

| 증상 | 원인 | 해결 |
|---|---|---|
| `/saju` 가 빈 화면 | `SajuPage.jsx` 가 `src/pages/` 에 없음 | ZIP 다시 풀기 |
| AI 해석 자리에 "오류 (404)" | `api/saju.js` 가 루트 `api/` 폴더에 없음 | Vercel Dashboard → Functions 탭에서 `api/saju` 잡혔는지 확인 |
| AI 해석 자리에 "오류 (500)" | `ANTHROPIC_API_KEY` 미설정 또는 재배포 안 됨 | 환경변수 확인 후 Redeploy |
| AI 해석이 한 글자도 안 나옴 | 스트리밍 응답이 버퍼링됨 | `api/saju.js` 의 `responseLimit: false` 와 `X-Accel-Buffering: no` 헤더 확인 |
| 사주팔자 결과가 이상함 | 만세력 계산은 원본 그대로 — 통합 패치와 무관 | 원본 사주앱과 동일한 결과가 나오는지 비교 |

---

## 다음 단계 제안 (선택)

- 면책 표기를 결과 화면뿐 아니라 Step 0(입력) 하단에도 두면 신뢰도 ↑
- 사주 결과를 캡처/공유 기능 — 관상의 `share()` 함수 패턴 재사용 가능
- 양력/음력 토글, 윤달 처리 — 만세력 라이브러리(`lunar-calendar` 등) 도입 검토
