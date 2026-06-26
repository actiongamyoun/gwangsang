// Vercel Serverless Function 을 통해 Claude Vision 으로 관상 분석을 요청한다.
// 이미지(base64)와 face-api 가 잡은 좌표 힌트를 함께 보낸다.

export async function analyzeFace(base64Image, mediaType, faceHint) {
  const res = await fetch('/api/gwansang', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image: base64Image,
      mediaType: mediaType || 'image/jpeg',
      faceHint: faceHint || null
    })
  })

  // 응답이 JSON 이 아닐 수도 있으므로 안전 파싱
  const text = await res.text()
  let data = null
  try { data = JSON.parse(text) } catch { /* keep as text */ }

  if (!res.ok) {
    console.error('analyzeFace failed:', res.status, data || text)
    const err = new Error((data && (data.message || data.error)) || `분석 실패 (${res.status})`)
    err.status = res.status
    err.detail = data || text
    throw err
  }

  return data
}
