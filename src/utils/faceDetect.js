// face-api.js 를 CDN 에서 동적 로드하여 얼굴 랜드마크(68점)를 추출하고,
// 관상용 삼정(三停) 선 + 오관(五官) 포인트 좌표(0~1 비율)를 계산한다.

let faceapi = null
let modelsLoaded = false

const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights'

// face-api.js 스크립트 동적 로드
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

// 이미지 엘리먼트에서 얼굴 1개 감지 → 정규화 좌표 반환
// 반환: { ok, box, points, samjeong } 또는 { ok:false, reason }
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
  const pos = lm.positions // 68 points

  const norm = (p) => ({ x: p.x / W, y: p.y / H })
  const avg = (arr) => {
    const s = arr.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), { x: 0, y: 0 })
    return { x: s.x / arr.length, y: s.y / arr.length }
  }

  // face-api 68점 인덱스 기준
  // 턱선 0-16, 눈썹 17-26, 코 27-35, 눈 36-47, 입 48-67
  const leftBrow = avg(pos.slice(17, 22).map(norm))
  const rightBrow = avg(pos.slice(22, 27).map(norm))
  const leftEye = avg(pos.slice(36, 42).map(norm))
  const rightEye = avg(pos.slice(42, 48).map(norm))
  const noseTip = norm(pos[30])
  const mouth = avg(pos.slice(48, 68).map(norm))
  const jawBottom = norm(pos[8])
  const leftJaw = norm(pos[0])
  const rightJaw = norm(pos[16])

  // 삼정 경계선 (정규화 y)
  const browY = (leftBrow.y + rightBrow.y) / 2
  const noseBottomY = norm(pos[33]).y
  const topY = Math.max(0, browY - (noseBottomY - browY) * 1.1) // 이마 윗선 추정
  const samjeong = {
    top: topY,          // 이마 시작
    line1: browY,       // 상정/중정 경계 (눈썹)
    line2: noseBottomY, // 중정/하정 경계 (코밑)
    bottom: jawBottom.y // 턱끝
  }

  // 귀 위치 추정 (눈 높이, 얼굴 좌우 바깥)
  const earY = (leftEye.y + rightEye.y) / 2
  const earL = { x: Math.max(0.02, leftJaw.x - 0.02), y: earY }
  const earR = { x: Math.min(0.98, rightJaw.x + 0.02), y: earY }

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
    samjeong
  }
}
