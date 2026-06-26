import { useNavigate } from 'react-router-dom'

export default function Saju() {
  const nav = useNavigate()

  return (
    <div className="screen">
      <div className="topbar">
        <button className="back" onClick={() => nav('/')}>
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2>사 주 보 기</h2>
        <span className="spacer" />
      </div>

      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        padding: '40px 28px', gap: '16px'
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: 64, color: 'var(--muted)' }}>
          hourglass_empty
        </span>
        <h3 className="serif" style={{ fontSize: 22, letterSpacing: 6 }}>준 비 중</h3>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.8 }}>
          사주풀이 기능은 곧 추가됩니다.<br />
          {/* 여기에 기존 사주앱 컴포넌트를 연결하세요 */}
          먼저 관상부터 살펴보시겠어요?
        </p>
        <button className="btn primary" style={{ marginTop: 12, width: '100%', maxWidth: 280 }}
          onClick={() => nav('/gwansang')}>
          <span className="material-symbols-outlined">face</span>
          관상 보러 가기
        </button>
      </div>
    </div>
  )
}
