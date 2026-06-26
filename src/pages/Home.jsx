import { useNavigate } from 'react-router-dom'
import './Home.css'

export default function Home() {
  const nav = useNavigate()

  return (
    <div className="screen home">
      <div className="home-bg">相</div>

      <div className="home-top fade-up">
        <div className="brand-mark serif">占</div>
        <h1 className="serif">A I 점 집</h1>
        <p className="brush tagline">얼굴과 사주가 들려주는 이야기</p>
      </div>

      <div className="menu">
        <button className="menu-card fade-up" style={{ animationDelay: '0.1s' }} onClick={() => nav('/gwansang')}>
          <span className="material-symbols-outlined">face</span>
          <div className="mc-text">
            <div className="mc-title serif">관 상 보 기</div>
            <div className="mc-sub">얼굴 사진으로 보는 관상풀이</div>
          </div>
          <span className="material-symbols-outlined arrow">chevron_right</span>
        </button>

        <button className="menu-card fade-up" style={{ animationDelay: '0.2s' }} onClick={() => nav('/saju')}>
          <span className="material-symbols-outlined">calendar_month</span>
          <div className="mc-text">
            <div className="mc-title serif">사 주 보 기</div>
            <div className="mc-sub">생년월일로 보는 사주풀이</div>
          </div>
          <span className="material-symbols-outlined arrow">chevron_right</span>
        </button>
      </div>

      <div className="home-foot fade-up" style={{ animationDelay: '0.3s' }}>
        <div className="seal">AI<br/>占</div>
        <p>오늘, 당신의 운을 살펴보세요</p>
      </div>
    </div>
  )
}
