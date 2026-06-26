import { useNavigate } from 'react-router-dom'
import './Home.css'

export default function Home() {
  const nav = useNavigate()
  const year = new Date().getFullYear()

  return (
    <div className="screen home">
      <div className="home-bg">相</div>

      <div className="home-top fade-up">
        <div className="brand-mark serif">占</div>
        <h1 className="serif">A I 점 집</h1>
        <p className="brush tagline">얼굴과 사주가 들려주는 이야기</p>
      </div>

      <div className="menu">
        {/* 관상 카드 */}
        <button className="menu-card large fade-up" style={{ animationDelay: '0.1s' }} onClick={() => nav('/gwansang')}>
          <div className="mc-label">
            <span className="mc-tag serif">觀相 · PHYSIOGNOMY</span>
          </div>
          <div className="mc-body">
            <div className="mc-text">
              <div className="mc-title serif">관 상 보 기</div>
              <div className="mc-sub">
                얼굴 사진 한 장으로 보는<br />
                삼정·오관·올해의 운세
              </div>
            </div>
            <div className="mc-icon">
              <span className="material-symbols-outlined">face</span>
            </div>
          </div>
          <div className="mc-cta">
            <span className="serif">START</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </div>
        </button>

        {/* 사주 카드 */}
        <button className="menu-card large fade-up" style={{ animationDelay: '0.2s' }} onClick={() => nav('/saju')}>
          <div className="mc-label">
            <span className="mc-tag serif">四柱 · DESTINY</span>
          </div>
          <div className="mc-body">
            <div className="mc-text">
              <div className="mc-title serif">사 주 보 기</div>
              <div className="mc-sub">
                생년월일시로 풀어내는<br />
                사주팔자·오행·신강신약
              </div>
            </div>
            <div className="mc-icon">
              <span className="material-symbols-outlined">calendar_month</span>
            </div>
          </div>
          <div className="mc-cta">
            <span className="serif">START</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </div>
        </button>
      </div>

      <div className="home-foot fade-up" style={{ animationDelay: '0.3s' }}>
        <div className="seal">AI<br/>占</div>
        <p>{year} 丙午年 · 오늘 당신의 운을 살펴보세요</p>
      </div>
    </div>
  )
}
