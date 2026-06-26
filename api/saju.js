// Vercel Serverless Function: 사주 AI 해석 (Claude 스트리밍)
// 환경변수: ANTHROPIC_API_KEY
const MODEL = 'claude-sonnet-4-6'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'api_key_missing' })
  }

  const { messages } = req.body || {}
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages_missing' })
  }

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        stream: true,
        messages
      })
    })

    if (!anthropicRes.ok) {
      const text = await anthropicRes.text()
      console.error('Claude API error:', anthropicRes.status, text)
      return res.status(502).json({
        error: 'claude_api_error',
        status: anthropicRes.status,
        detail: text.slice(0, 500)
      })
    }

    // SSE 헤더 설정
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')

    // 스트림을 그대로 클라이언트에 전달
    const reader = anthropicRes.body.getReader()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      res.write(value)
    }
    res.end()
  } catch (e) {
    console.error('Server error:', e)
    if (!res.headersSent) {
      return res.status(500).json({ error: 'server_error', detail: String(e?.message || e) })
    }
    res.end()
  }
}

// Vercel: 스트리밍 모드 (Node runtime 기본, 응답 버퍼링 안 함)
export const config = {
  api: {
    bodyParser: { sizeLimit: '1mb' },
    responseLimit: false
  }
}
