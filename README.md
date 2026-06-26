# AI 점집 (관상 · 사주)

얼굴 사진으로 보는 AI 관상 PWA. 사주는 추후 추가 예정 (라우팅 자리 마련됨).

## 스택
- Vite + React + React Router
- face-api.js (얼굴 랜드마크 → 삼정/오관 좌표)
- Claude Vision (Netlify Functions 프록시)
- PWA (vite-plugin-pwa)

## 로컬 실행
```bash
npm install --legacy-peer-deps
npm run dev
```
> 로컬에서 관상 분석을 테스트하려면 Netlify Functions 가 필요합니다:
> `npm i -g netlify-cli` 후 `netlify dev` 로 실행하면 `/.netlify/functions/gwansang` 가 동작합니다.

## 배포 (Netlify)
1. GitHub 에 푸시
2. Netlify 에서 이 저장소 연결 (빌드 설정은 `netlify.toml` 자동 적용)
3. **환경변수 설정**: Site settings → Environment variables
   - `ANTHROPIC_API_KEY` = (Anthropic API 키)

## AdSense 적용 (승인 후)
1. `index.html` 의 adsbygoogle 스크립트 주석 해제 + `ca-pub-XXXX` 교체
2. `src/components/AdSlot.jsx`
   - `SHOW_ADS = true`
   - `AD_CLIENT`, `AD_SLOT` 교체

## 사주앱 연결 (확장)
- 라우트 `/saju` → `src/pages/Saju.jsx` 가 placeholder
- 기존 사주앱 컴포넌트를 `src/pages/Saju.jsx` 자리에 넣으면 통합 완료
- 홈(`src/pages/Home.jsx`)에서 이미 "사주보기" 버튼이 `/saju` 로 연결됨

## 폴더 구조
```
src/
  pages/
    Home.jsx        통합 홈 (관상/사주 선택)
    Gwansang.jsx    관상 (입력→미리보기→로딩→결과)
    Saju.jsx        사주 placeholder
  components/
    FaceOverlay.jsx 사진 위 삼정선+오관점
    AdSlot.jsx      광고 자리
  utils/
    faceDetect.js   face-api 랜드마크→좌표
    analyze.js      Netlify Function 호출
netlify/functions/
  gwansang.js       Claude Vision 프록시
```

## 프라이버시
사진은 서버/DB 에 저장하지 않으며, 분석 요청 시에만 메모리에서 처리됩니다.
```
```
