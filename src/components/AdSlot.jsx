// AdSense 광고 자리. 승인 전에는 placeholder 만 표시.
// 승인 후: index.html 의 adsbygoogle 스크립트 주석 해제 + 아래 client/slot 입력 후
// SHOW_ADS 를 true 로 변경하세요.

import { useEffect } from 'react'

const SHOW_ADS = false
const AD_CLIENT = 'ca-pub-XXXXXXXXXXXXXXXX' // 승인 후 교체
const AD_SLOT = 'XXXXXXXXXX'                // 광고 단위 slot ID 교체

export default function AdSlot({ label = '광고', style }) {
  useEffect(() => {
    if (SHOW_ADS) {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch (e) { /* noop */ }
    }
  }, [])

  if (!SHOW_ADS) {
    return <div className="ad-slot" style={style}>A D · {label} 영역</div>
  }

  return (
    <ins className="adsbygoogle"
      style={{ display: 'block', ...style }}
      data-ad-client={AD_CLIENT}
      data-ad-slot={AD_SLOT}
      data-ad-format="auto"
      data-full-width-responsive="true" />
  )
}
