// Netlify Function 프록시를 통해 Claude Vision 으로 관상 분석을 요청한다.
// 이미지(base64)와 face-api 가 잡은 좌표 힌트를 함께 보낸다.

export async function analyzeFace(base64Image, mediaType, faceHint) {
  const res = await fetch('/.netlify/functions/gwansang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image: base64Image,
      mediaType: mediaType || 'image/jpeg',
      faceHint: faceHint || null
    })
  })

  if (!res.ok) {
    const t = await res.text().catch(() => '')
    throw new Error(`분석 실패 (${res.status}) ${t}`)
  }

  const data = await res.json()
  return data // { type, typeHanja, typeDesc, samjeong:[...], scores:{...}, ogwan:[...], pros:[], cons:[], yearFortune }
}
