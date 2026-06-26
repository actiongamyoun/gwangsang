import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { detectFace } from '../utils/faceDetect.js'
import { analyzeFace } from '../utils/analyze.js'
import { shareAsImage, copyAsText, formatGwansangText } from '../utils/shareResult.js'
import FaceOverlay from '../components/FaceOverlay.jsx'
import AdSlot from '../components/AdSlot.jsx'
import './Gwansang.css'

const STAGE = { INPUT: 'input', PREVIEW: 'preview', LOADING: 'loading', RESULT: 'result', ERROR: 'error' }

const LOADING_MSGS = [
  '오백 년 묵은 관상가가 얼굴을 살피는 중',
  '삼정(三停)의 균형을 가늠하는 중',
  '오관(五官)을 하나씩 들여다보는 중',
  '올해의 운을 헤아리는 중'
]

export default function Gwansang() {
  const nav = useNavigate()
  const [stage, setStage] = useState(STAGE.INPUT)
  const [imgSrc, setImgSrc] = useState(null)
  const [imgB64, setImgB64] = useState(null)
  const [mediaType, setMediaType] = useState('image/jpeg')
  const [faceData, setFaceData] = useState(null)
  const [result, setResult] = useState(null)
  const [errMsg, setErrMsg] = useState('')
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MSGS[0])

  const cameraRef = useRef(null)
  const galleryRef = useRef(null)
  const hiddenImgRef = useRef(null)

  function pickFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMediaType(file.type || 'image/jpeg')
    const reader = new FileReader()
    reader.onload = () => {
      setImgSrc(reader.result)
      setImgB64(String(reader.result).split(',')[1])
      setFaceData(null)
      setStage(STAGE.PREVIEW)
    }
    reader.readAsDataURL(file)
  }

  async function startAnalyze() {
    setStage(STAGE.LOADING)
    let msgIdx = 0
    const timer = setInterval(() => {
      msgIdx = (msgIdx + 1) % LOADING_MSGS.length
      setLoadingMsg(LOADING_MSGS[msgIdx])
    }, 1800)

    try {
      const imgEl = hiddenImgRef.current
      let detected = null
      try { detected = await detectFace(imgEl) } catch { detected = null }

      if (detected && detected.ok === false && detected.reason === 'no_face') {
        clearInterval(timer)
        setErrMsg('얼굴을 찾지 못했어요. 밝은 곳에서 정면 사진을 다시 올려주세요.')
        setStage(STAGE.ERROR)
        return
      }
      if (detected?.ok) setFaceData(detected)

      const hint = detected?.ok ? {
        points: detected.points,
        metrics: detected.metrics,
        samjeong: detected.samjeong,
      } : null
      const res = await analyzeFace(imgB64, mediaType, hint)

      clearInterval(timer)

      if (res?.error === 'no_face') {
        setErrMsg('얼굴을 또렷하게 인식하지 못했어요. 정면 사진으로 다시 시도해주세요.')
        setStage(STAGE.ERROR)
        return
      }
      if (res?.error) {
        setErrMsg('분석 중 문제가 생겼어요. 잠시 후 다시 시도해주세요.')
        setStage(STAGE.ERROR)
        return
      }

      setResult(res)
      setStage(STAGE.RESULT)
      window.scrollTo(0, 0)
    } catch (e) {
      clearInterval(timer)
      setErrMsg('분석에 실패했어요. 네트워크를 확인하고 다시 시도해주세요.')
      setStage(STAGE.ERROR)
    }
  }

  function reset() {
    setImgSrc(null); setImgB64(null); setFaceData(null)
    setResult(null); setErrMsg('')
    setStage(STAGE.INPUT)
  }

  return (
    <div className="screen">
      <input ref={cameraRef} type="file" accept="image/*" capture="user"
        style={{ display: 'none' }} onChange={pickFile} />
      <input ref={galleryRef} type="file" accept="image/*"
        style={{ display: 'none' }} onChange={pickFile} />
      {imgSrc && <img ref={hiddenImgRef} src={imgSrc} alt="" crossOrigin="anonymous"
        style={{ display: 'none' }} />}

      {stage === STAGE.INPUT && (
        <>
          <div className="topbar">
            <button className="back" onClick={() => nav('/')}>
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h2>관 상 보 기</h2>
            <span className="spacer" />
          </div>
          <div className="input-body fade-up">
            <div className="upload-area">
              <div className="face-frame" />
              <div className="guide-text serif">정 면 사 진 을</div>
              <div className="guide-sub">밝은 곳에서 또렷하게</div>
            </div>
            <div className="two-btn">
              <button className="btn primary" onClick={() => cameraRef.current?.click()}>
                <span className="material-symbols-outlined">photo_camera</span>즉시 촬영
              </button>
              <button className="btn" onClick={() => galleryRef.current?.click()}>
                <span className="material-symbols-outlined">image</span>갤러리
              </button>
            </div>
            <p className="privacy-note">
              <span className="material-symbols-outlined">lock</span>
              사진은 저장되지 않으며 분석 후 사라집니다
            </p>
          </div>
        </>
      )}

      {stage === STAGE.PREVIEW && (
        <>
          <div className="topbar">
            <button className="back" onClick={reset}>
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h2>확 인</h2>
            <span className="spacer" />
          </div>
          <div className="input-body fade-up">
            <div className="preview-wrap">
              <img src={imgSrc} alt="미리보기" className="preview-img" />
              <span className="corner tl" /><span className="corner tr" />
              <span className="corner bl" /><span className="corner br" />
            </div>
            <div className="two-btn">
              <button className="btn" onClick={reset}>
                <span className="material-symbols-outlined">refresh</span>다시 찍기
              </button>
              <button className="btn primary" onClick={startAnalyze}>
                <span className="material-symbols-outlined">auto_awesome</span>관상 분석
              </button>
            </div>
          </div>
        </>
      )}

      {stage === STAGE.LOADING && (
        <div className="loading-body">
          <div className="loading-mark serif" />
          <h3 className="serif">관 상 풀 이 중</h3>
          <p>{loadingMsg}</p>
          <div className="dots"><span /><span /><span /></div>
        </div>
      )}

      {stage === STAGE.ERROR && (
        <div className="loading-body">
          <span className="material-symbols-outlined" style={{ fontSize: 56, color: 'var(--muted)' }}>
            sentiment_dissatisfied
          </span>
          <h3 className="serif" style={{ marginTop: 16 }}>다 시 한 번</h3>
          <p style={{ maxWidth: 280 }}>{errMsg}</p>
          <button className="btn primary" style={{ marginTop: 24, width: 220 }} onClick={reset}>
            <span className="material-symbols-outlined">photo_camera</span>다시 시도
          </button>
        </div>
      )}

      {stage === STAGE.RESULT && result && (
        <Result result={result} imgSrc={imgSrc} faceData={faceData}
          onReset={reset} onHome={() => nav('/')} />
      )}
    </div>
  )
}

function Result({ result, imgSrc, faceData, onReset, onHome }) {
  const year = new Date().getFullYear()
  const captureRef = useRef(null)
  const [shareMsg, setShareMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const scoreItems = [
    { hanja: '財', en: 'WEALTH', kr: '재물운', key: 'wealth', icon: 'savings' },
    { hanja: '愛', en: 'LOVE', kr: '애정운', key: 'love', icon: 'favorite' },
    { hanja: '健', en: 'HEALTH', kr: '건강운', key: 'health', icon: 'spa' },
    { hanja: '人', en: 'PEOPLE', kr: '대인운', key: 'people', icon: 'group' }
  ]

  const summaryText = result
    ? `[AI 관상소] 나의 관상은 "${result.type}(${result.typeHanja})" - ${result.typeDesc}`
    : ''

  async function handleShareImage() {
    if (busy) return
    setBusy(true)
    setShareMsg('이미지 만드는 중…')
    try {
      const r = await shareAsImage(captureRef, {
        title: 'AI 관상소',
        summaryText,
        fileName: `gwansang-${Date.now()}.png`,
      })
      if (r.mode === 'download') setShareMsg('이미지를 저장했어요')
      else if (r.mode === 'share') setShareMsg('공유 완료!')
      else setShareMsg('')
    } catch (e) {
      setShareMsg('공유에 실패했어요. 텍스트 복사를 이용해보세요.')
    } finally {
      setBusy(false)
      setTimeout(() => setShareMsg(''), 2500)
    }
  }

  async function handleCopyText() {
    if (busy) return
    setBusy(true)
    try {
      const text = formatGwansangText(result, year)
      const r = await copyAsText(text, 'AI 관상소')
      if (r.mode === 'share') setShareMsg('공유 완료!')
      else setShareMsg('전체 결과를 복사했어요')
    } catch (e) {
      setShareMsg('복사에 실패했어요')
    } finally {
      setBusy(false)
      setTimeout(() => setShareMsg(''), 2500)
    }
  }

  return (
    <div className="result fade-up">
      {/* ─── 캡처 대상 영역 시작 ─── */}
      <div ref={captureRef} className="capture-area">
      <div className="result-header">
        <button className="rh-home" onClick={onHome} data-html2canvas-ignore="true">
          <span className="material-symbols-outlined">home</span>
        </button>
        <div className="year">{year} · 丙午年 · 붉은 말의 해</div>
        <h2 className="serif">당 신 의 관 상 은</h2>
        <div className="type serif">{result.type}</div>
        <div className="type-en serif">{result.typeHanja} · {result.typeDesc}</div>
      </div>

      <AdSlot label="상단" style={{ margin: 12 }} />

      <div className="result-body">
        {/* 사진 + 오버레이 */}
        <Section icon="center_focus_weak" title="관상 포인트">
          <FaceOverlay src={imgSrc} faceData={faceData} />
          <div className="overlay-legend">
            <span><i className="lg-dash" /> 삼정(三停)</span>
            <span><i className="lg-dot" /> 오관(五官)</span>
          </div>
          {!faceData && <p className="overlay-note">※ 얼굴 좌표를 못 잡아 포인트 표시는 생략됐어요</p>}
        </Section>

        {/* 삼정 */}
        <Section icon="timeline" title="삼정 · 인생의 흐름">
          {result.samjeong?.map((s, i) => (
            <div className="sj-card" key={i}>
              <div className="sj-age serif">{s.stage?.[0] || '·'}<small>{s.age}</small></div>
              <div className="sj-text">
                <div className="sj-name serif">{s.stage} · {s.title}</div>
                <div className="sj-desc">{s.desc}</div>
              </div>
            </div>
          ))}
        </Section>

        {/* ★ 4축 운세 - 큰 카드 그리드 (Modern Mystic 풍) ★ */}
        <Section icon="equalizer" title="사주 운세">
          <div className="score-cards">
            {scoreItems.map((it) => {
              const v = result.scores?.[it.key] ?? 0
              return (
                <div className="score-card" key={it.key}>
                  <div className="sc-top">
                    <span className="sc-tag serif">{it.hanja} · {it.en}</span>
                    <span className="material-symbols-outlined sc-icon">{it.icon}</span>
                  </div>
                  <div className="sc-num serif">{v}<small>%</small></div>
                  <div className="sc-sub">{it.kr}</div>
                  <div className="sc-bar"><div className="sc-fill" style={{ width: `${v}%` }} /></div>
                </div>
              )
            })}
          </div>
        </Section>

        {/* 오관 */}
        <Section icon="face" title="오관 · 부위별 풀이">
          {result.ogwan?.map((o, i) => (
            <div className="part-card" key={i}>
              <div className="part-header">
                <span className="part-name serif">{o.name} · {o.hanja} {o.gwan ? `(${o.gwan})` : ''}</span>
                <span className="part-tag">{o.tag}</span>
              </div>
              <p className="part-desc">{o.desc}</p>
            </div>
          ))}
        </Section>

        {/* 강점/주의 */}
        <Section icon="balance" title="한눈에 보기">
          <div className="pros-cons">
            <div className="pc-box pros">
              <div className="pc-title serif"><span className="material-symbols-outlined">trending_up</span>강점</div>
              <ul>{result.pros?.map((p, i) => <li key={i}>{p}</li>)}</ul>
            </div>
            <div className="pc-box cons">
              <div className="pc-title serif"><span className="material-symbols-outlined">warning</span>주의점</div>
              <ul>{result.cons?.map((c, i) => <li key={i}>{c}</li>)}</ul>
            </div>
          </div>
        </Section>

        {/* ★ 올해 운세 - 큰따옴표 인용 카드 (DAILY INSIGHT 풍) ★ */}
        <Section icon="auto_awesome" title={`${year} 올해의 운세`}>
          <div className="year-fortune-quote">
            <div className="yfq-bg serif">運</div>
            <div className="yfq-label">{year} 丙午年 · 올해의 한 줄</div>
            <div className="yfq-quote-mark serif">"</div>
            <div className="yfq-text brush">{result.yearFortune}</div>
            <div className="yfq-quote-mark closing serif">"</div>
          </div>
        </Section>

        </div>{/* ─── 캡처 대상 영역 끝 ─── */}

        {/* 공유 버튼 - 하이브리드 (이미지 메인 + 텍스트 보조) */}
        <div className="share-block">
          <button className="btn primary" onClick={handleShareImage} disabled={busy}>
            <span className="material-symbols-outlined">share</span>
            이미지로 공유
          </button>
          <div className="two-btn" style={{ marginTop: 8 }}>
            <button className="btn" onClick={handleCopyText} disabled={busy}>
              <span className="material-symbols-outlined">content_copy</span>
              전체 결과 복사
            </button>
            <button className="btn" onClick={onReset} disabled={busy}>
              <span className="material-symbols-outlined">refresh</span>
              다시 보기
            </button>
          </div>
          {shareMsg && <div className="share-toast">{shareMsg}</div>}
        </div>

        <AdSlot label="하단" style={{ marginTop: 14 }} />
      </div>

      <div className="disclaimer">
        ※ 본 결과는 {year}년 {new Date().getMonth() + 1}월 기준이며, 재미를 위한 콘텐츠입니다<br />
        ※ 분석을 위해 사진이 Anthropic API로 전송되며, 모델 학습에 사용되지 않고 7일 후 자동 삭제됩니다
      </div>
    </div>
  )
}

function Section({ icon, title, children }) {
  return (
    <div className="section">
      <div className="section-title serif">
        <span className="material-symbols-outlined">{icon}</span>{title}
      </div>
      {children}
    </div>
  )
}
