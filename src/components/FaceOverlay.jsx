// 업로드된 얼굴 사진 위에 삼정(三停) 점선 + 오관(五官) 포인트를 그린다.
// faceData 가 없으면 사진만 표시. 추가로 SCAN 라벨과 삼정 비율 퍼센트를 표시한다.

export default function FaceOverlay({ src, faceData }) {
  const sj = faceData?.samjeong
  const pts = faceData?.points

  // 삼정 비율 계산 (얼굴 윗선~턱끝 사이를 100으로 환산)
  let ratios = null
  if (sj) {
    const total = sj.bottom - sj.top
    if (total > 0) {
      ratios = {
        sang: Math.round(((sj.line1 - sj.top) / total) * 100),
        jung: Math.round(((sj.line2 - sj.line1) / total) * 100),
        ha: Math.round(((sj.bottom - sj.line2) / total) * 100),
      }
    }
  }

  return (
    <div className="face-overlay-wrap">
      <img src={src} alt="얼굴" className="face-overlay-img" />

      {/* HUD 오버레이 */}
      {faceData && (
        <>
          <div className="hud-tl">
            <div className="hud-row hud-status">
              <span className="hud-dot" />
              <span>SCAN · 觀相</span>
            </div>
            {pts?.nose && (
              <>
                <div className="hud-row hud-coord">X · {(pts.nose.x * 1000).toFixed(0)}</div>
                <div className="hud-row hud-coord">Y · {(pts.nose.y * 1000).toFixed(0)}</div>
              </>
            )}
          </div>

          {ratios && (
            <div className="hud-br">
              <div className="hud-row hud-ratio"><span>上停</span><b>{ratios.sang}%</b></div>
              <div className="hud-row hud-ratio"><span>中停</span><b>{ratios.jung}%</b></div>
              <div className="hud-row hud-ratio"><span>下停</span><b>{ratios.ha}%</b></div>
            </div>
          )}
        </>
      )}

      {faceData && (
        <svg className="face-overlay-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          {sj && (
            <>
              <line x1="0" y1={sj.line1 * 100} x2="100" y2={sj.line1 * 100} className="sj-line" />
              <line x1="0" y1={sj.line2 * 100} x2="100" y2={sj.line2 * 100} className="sj-line" />
            </>
          )}
          {pts && Object.entries({
            eyebrowL: pts.eyebrowL, eyebrowR: pts.eyebrowR,
            eyeL: pts.eyeL, eyeR: pts.eyeR,
            nose: pts.nose, mouth: pts.mouth,
            earL: pts.earL, earR: pts.earR
          }).map(([k, p]) => p && (
            <circle key={k} cx={p.x * 100} cy={p.y * 100} r="1.1" className="og-dot" />
          ))}
        </svg>
      )}

      {sj && (
        <>
          <span className="sj-label serif" style={{ top: `${((sj.top + sj.line1) / 2) * 100}%` }}>上停</span>
          <span className="sj-label serif" style={{ top: `${((sj.line1 + sj.line2) / 2) * 100}%` }}>中停</span>
          <span className="sj-label serif" style={{ top: `${((sj.line2 + sj.bottom) / 2) * 100}%` }}>下停</span>
        </>
      )}
    </div>
  )
}
