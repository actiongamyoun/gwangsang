// face-api.js 로 얼굴 랜드마크(68점)를 추출하고,
// 관상용 삼정/오관 좌표 + 객관 측정값(metrics) 을 계산한다.

let faceapi = null
let modelsLoaded = false

const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights'

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.faceapi) { resolve(window.faceapi); return }
    const s = document.createElement('script')
    s.src = src
    s.onload = () => resolve(window.faceapi)
    s.onerror = () => reject(new Error('face-api 로드 실패'))
    document.head.appendChild(s)
  })
}

export async function ensureModels() {
  if (modelsLoaded) return
  faceapi = await loadScript('https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/dist/face-api.min.js')
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
  modelsLoaded = true
}

// ─────────────────────────────────────────────────────────────
//  기하 유틸
// ─────────────────────────────────────────────────────────────
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) }
function avg(arr) {
  const s = arr.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), { x: 0, y: 0 })
  return { x: s.x / arr.length, y: s.y / arr.length }
}

// ─────────────────────────────────────────────────────────────
//  객관 측정값 (마의상법 분석용 8종)
// ─────────────────────────────────────────────────────────────
// face-api 68점 인덱스:
//  0-16  : 턱선 (jawline)
//  17-21 : 왼쪽 눈썹
//  22-26 : 오른쪽 눈썹
//  27-30 : 코대 (콧등)
//  31-35 : 코밑 (콧방울)
//  36-41 : 왼쪽 눈
//  42-47 : 오른쪽 눈
//  48-67 : 입
function computeMetrics(pos) {
  // 정규화 단위로 변환은 비율만 쓰므로 픽셀 그대로 사용 (분모/분자 동일 단위)
  const jawL = pos[0]
  const jawR = pos[16]
  const jawBottom = pos[8]
  const browLs = pos.slice(17, 22)
  const browRs = pos.slice(22, 27)
  const browL = avg(browLs)
  const browR = avg(browRs)
  const browY = (browL.y + browR.y) / 2
  const noseTop = pos[27]
  const noseTip = pos[30]
  const noseBottom = pos[33]
  const eyeL = avg(pos.slice(36, 42))
  const eyeR = avg(pos.slice(42, 48))
  const mouthL = pos[48]
  const mouthR = pos[54]

  // 얼굴 너비 (광대~광대)
  const faceWidth = dist(jawL, jawR)
  // 얼굴 높이 추정 (이마 윗선~턱끝)
  const browToNose = noseBottom.y - browY  // 中停 높이
  const foreheadTopY = browY - browToNose * 1.1  // 이마 시작점 추정
  const faceHeight = jawBottom.y - foreheadTopY

  // ── 1) 얼굴형 분류 (가로/세로 비율 기반)
  const aspectRatio = faceWidth / faceHeight
  let faceShape
  if (aspectRatio >= 0.95) faceShape = 'square'    // 사각형 (가로가 거의 같거나 더 큼)
  else if (aspectRatio >= 0.85) faceShape = 'round' // 둥근형
  else if (aspectRatio >= 0.75) faceShape = 'oval'  // 계란형
  else if (aspectRatio >= 0.70) faceShape = 'long'  // 긴형
  else faceShape = 'oblong'                          // 말상

  // ── 2) 삼정 비율 (上停/中停/下停)
  const sangH = browY - foreheadTopY
  const jungH = noseBottom.y - browY
  const haH = jawBottom.y - noseBottom.y
  const totalH = sangH + jungH + haH
  const samjeongPct = {
    sang: Math.round(sangH / totalH * 100),
    jung: Math.round(jungH / totalH * 100),
    ha: Math.round(haH / totalH * 100),
  }

  // ── 3) 눈 간격 비율 (양 눈 사이 거리 / 한쪽 눈 너비)
  //   표준 1.0 = "한 눈 폭만큼 떨어져 있음"
  const eyeWidthAvg = (dist(pos[36], pos[39]) + dist(pos[42], pos[45])) / 2
  const innerEyeDist = dist(pos[39], pos[42]) // 안쪽 눈꼬리 사이
  const eyeGapRatio = +(innerEyeDist / eyeWidthAvg).toFixed(2)

  // ── 4) 입 너비 / 얼굴 너비 (표준 0.40)
  const mouthWidth = dist(mouthL, mouthR)
  const mouthRatio = +(mouthWidth / faceWidth).toFixed(2)

  // ── 5) 코 길이 / 얼굴 길이 (표준 0.32)
  const noseLen = dist(noseTop, noseBottom)
  const noseRatio = +(noseLen / faceHeight).toFixed(2)

  // ── 6) 눈썹 각도 (좌/우, 음수=올라감, 양수=내려감, 단위: 도)
  //   왼쪽 눈썹: 17(안쪽) → 21(바깥쪽) 가는 동안의 기울기
  //   오른쪽 눈썹: 26(바깥) → 22(안쪽)
  const browLAngle = Math.round(
    Math.atan2(pos[21].y - pos[17].y, pos[21].x - pos[17].x) * 180 / Math.PI
  )
  const browRAngle = Math.round(
    Math.atan2(pos[22].y - pos[26].y, pos[22].x - pos[26].x) * 180 / Math.PI
  )
  // 양쪽 평균 (오른쪽은 방향 반대라 부호 조정)
  // 실제로는 좌우 모두 "바깥에서 안쪽으로 봤을 때 위로 올라가는지" 보는 게 직관적이라
  // 절대값 평균보다는 개별 값을 그대로 줘서 AI 가 해석하게 둠
  const browAngle = Math.round((browLAngle + (-browRAngle)) / 2)

  // ── 7) 좌우 대칭도 (코 중심선 기준 양쪽 너비 차이)
  //   1.0 = 완벽 대칭, 0.0 = 완전 비대칭
  const noseCenterX = noseTip.x
  const leftWidth = noseCenterX - jawL.x
  const rightWidth = jawR.x - noseCenterX
  const symmetry = +Math.max(0,
    1 - Math.abs(leftWidth - rightWidth) / faceWidth
  ).toFixed(2)

  // ── 8) 입 위치 (얼굴 중심선 대비 좌우 치우침) — 표정 단서
  //   현재는 사용 안 하지만 추후 확장 가능
  const mouthCenterX = (mouthL.x + mouthR.x) / 2
  const mouthOffset = +(((mouthCenterX - noseCenterX) / faceWidth) * 100).toFixed(1)

  return {
    faceShape,
    aspectRatio: +aspectRatio.toFixed(2),
    samjeongPct,
    eyeGapRatio,
    mouthRatio,
    noseRatio,
    browAngleL: browLAngle,
    browAngleR: browRAngle,
    browAngle,            // 좌우 종합 (음수=올라감)
    symmetry,
    mouthOffset,
  }
}

// ─────────────────────────────────────────────────────────────
//  메인: detectFace
// ─────────────────────────────────────────────────────────────
export async function detectFace(imgEl) {
  await ensureModels()
  const opts = new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.4 })
  const result = await faceapi
    .detectSingleFace(imgEl, opts)
    .withFaceLandmarks()

  if (!result) return { ok: false, reason: 'no_face' }

  const W = imgEl.naturalWidth || imgEl.width
  const H = imgEl.naturalHeight || imgEl.height
  const lm = result.landmarks
  const pos = lm.positions // 픽셀 좌표

  const norm = (p) => ({ x: p.x / W, y: p.y / H })

  // 정규화 좌표 (오버레이용)
  const leftBrow = avg(pos.slice(17, 22).map(norm))
  const rightBrow = avg(pos.slice(22, 27).map(norm))
  const leftEye = avg(pos.slice(36, 42).map(norm))
  const rightEye = avg(pos.slice(42, 48).map(norm))
  const noseTip = norm(pos[30])
  const mouth = avg(pos.slice(48, 68).map(norm))
  const jawBottom = norm(pos[8])
  const leftJaw = norm(pos[0])
  const rightJaw = norm(pos[16])

  const browY = (leftBrow.y + rightBrow.y) / 2
  const noseBottomY = norm(pos[33]).y
  const topY = Math.max(0, browY - (noseBottomY - browY) * 1.1)
  const samjeong = {
    top: topY,
    line1: browY,
    line2: noseBottomY,
    bottom: jawBottom.y
  }

  const earY = (leftEye.y + rightEye.y) / 2
  const earL = { x: Math.max(0.02, leftJaw.x - 0.02), y: earY }
  const earR = { x: Math.min(0.98, rightJaw.x + 0.02), y: earY }

  // 객관 측정값 (픽셀 좌표 기반)
  const metrics = computeMetrics(pos)

  return {
    ok: true,
    box: {
      x: result.detection.box.x / W,
      y: result.detection.box.y / H,
      w: result.detection.box.width / W,
      h: result.detection.box.height / H
    },
    points: {
      eyebrowL: leftBrow, eyebrowR: rightBrow,
      eyeL: leftEye, eyeR: rightEye,
      nose: noseTip, mouth,
      earL, earR
    },
    samjeong,
    metrics,   // ★ AI 풀이의 객관 근거
  }
}
