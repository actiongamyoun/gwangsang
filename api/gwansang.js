// Vercel Serverless Function: Claude Vision 으로 관상을 분석하여 구조화 JSON 반환
// 환경변수: ANTHROPIC_API_KEY (Vercel Project Settings > Environment Variables)
//
// 모델 선택:
//  - claude-sonnet-4-6              : 품질 우선 (권장)
//  - claude-haiku-4-5-20251001      : 속도/비용 우선
const MODEL = 'claude-sonnet-4-6'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'api_key_missing', message: 'ANTHROPIC_API_KEY 환경변수가 설정되지 않았습니다.' })
  }

  const { image, mediaType, faceHint } = req.body || {}
  if (!image) {
    return res.status(400).json({ error: 'image_missing' })
  }

  const systemPrompt = `당신은 한국 전통 관상학(마의상법 기반)에 정통한 관상가입니다.
주어진 얼굴 사진을 보고 삼정(三停), 오관(五官)을 살펴 관상을 풀이합니다.
톤은 전통 관상 용어를 쓰되, MBTI 결과처럼 친근하고 재미있게, 긍정적으로 풀어주세요.
반드시 아래 JSON 형식 그대로만 출력하세요. 마크다운 코드블록(\`\`\`)이나 다른 설명은 절대 넣지 마세요.

만약 사진에 사람 얼굴이 또렷하게 보이지 않으면 {"error":"no_face"} 만 출력하세요.

JSON 형식:
{
  "type": "호걸상",
  "typeHanja": "豪傑相",
  "typeDesc": "큰 그릇의 상 - 한 줄 설명",
  "samjeong": [
    {"stage":"상정","age":"~30세","title":"초년운","desc":"이마 중심 초년 풀이 (2문장)"},
    {"stage":"중정","age":"31~50세","title":"중년운","desc":"코 중심 중년 풀이 (2문장)"},
    {"stage":"하정","age":"51세~","title":"말년운","desc":"턱 중심 말년 풀이 (2문장)"}
  ],
  "scores": {"wealth":75, "love":65, "health":80, "people":70},
  "ogwan": [
    {"name":"눈썹","hanja":"眉","gwan":"보수관","tag":"대인운","desc":"풀이 (1~2문장)"},
    {"name":"눈","hanja":"目","gwan":"감찰관","tag":"감정운","desc":"풀이"},
    {"name":"코","hanja":"鼻","gwan":"심변관","tag":"재물운","desc":"풀이"},
    {"name":"입","hanja":"口","gwan":"출납관","tag":"언변·복","desc":"풀이"},
    {"name":"귀","hanja":"耳","gwan":"채청관","tag":"초년·수명","desc":"풀이"}
  ],
  "pros": ["강점1","강점2","강점3"],
  "cons": ["주의점1","주의점2","주의점3"],
  "yearFortune": "올해 한 줄 운세 (붓글씨로 보여질 짧고 멋진 문장)"
}

scores 는 0~100 사이 정수. type 은 사진의 인상에 맞게 자유롭게 (호걸상/귀인상/학자상/예인상/덕인상/장군상 등).`

  const userText = faceHint
    ? `이 얼굴을 관상학적으로 풀이해주세요. 참고로 얼굴 부위 위치 힌트: ${JSON.stringify(faceHint)}`
    : '이 얼굴을 관상학적으로 풀이해주세요.'

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: image } },
            { type: 'text', text: userText }
          ]
        }]
      })
    })

    if (!resp.ok) {
      const t = await resp.text()
      console.error('Claude API error:', resp.status, t)
      return res.status(502).json({
        error: 'claude_api_error',
        status: resp.status,
        detail: t.slice(0, 500)
      })
    }

    const data = await resp.json()
    const text = (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('')
      .trim()
    const clean = text.replace(/```json|```/g, '').trim()

    let parsed
    try {
      parsed = JSON.parse(clean)
    } catch (e) {
      console.error('JSON parse failed:', clean.slice(0, 300))
      return res.status(502).json({
        error: 'parse_error',
        raw: clean.slice(0, 500)
      })
    }

    return res.status(200).json(parsed)
  } catch (e) {
    console.error('Server error:', e)
    return res.status(500).json({
      error: 'server_error',
      detail: String(e?.message || e)
    })
  }
}

// 이미지 base64 페이로드 허용 크기 확장
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    }
  }
}
