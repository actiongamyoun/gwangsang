// 업로드된 얼굴 사진 위에 삼정(三停) 점선 + 오관(五官) 포인트를 그린다.
// faceData 가 없으면 사진만 표시한다.

export default function FaceOverlay({ src, faceData }) {
  const sj = faceData?.samjeong
  const pts = faceData?.points

  return (
    <div className="face-overlay-wrap">
      <img src={src} alt="얼굴" className="face-overlay-img" />
      {faceData && (
        <svg className="face-overlay-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* 삼정 선 */}
          {sj && (
            <>
              <line x1="0" y1={sj.line1 * 100} x2="100" y2={sj.line1 * 100}
                className="sj-line" />
              <line x1="0" y1={sj.line2 * 100} x2="100" y2={sj.line2 * 100}
                className="sj-line" />
            </>
          )}
          {/* 오관 점 */}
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
      {/* 삼정 라벨 (HTML로 겹쳐 표시) */}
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
