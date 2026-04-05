import { createFileRoute } from '@tanstack/react-router'
import { getAuthUser } from '@/server/auth.server'

export const Route = createFileRoute('/api/seo/generate')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const body = await request.json()
          const { title, description } = body

          if (!title) {
            return Response.json({ error: 'title is required' }, { status: 400 })
          }

          const apiKey = process.env.OPENAI_API_KEY
          if (!apiKey) {
            return Response.json({ error: 'AI service not configured' }, { status: 503 })
          }

          const prompt = `You are an SEO expert for print-on-demand products. Generate optimized SEO content for this design.

Design Title: ${title}
${description ? `Description: ${description}` : ''}

Please generate:
1. An SEO-optimized title (max 60 characters, compelling and keyword-rich)
2. A detailed description (150-200 words, include relevant keywords naturally)
3. 20-25 relevant tags (single words or short phrases, comma-separated)

Respond with valid JSON in this exact format:
{
  "title": "...",
  "description": "...",
  "tags": ["tag1", "tag2", ...]
}`

          const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [{ role: 'user', content: prompt }],
              response_format: { type: 'json_object' },
              max_tokens: 800,
            }),
          })

          if (!response.ok) {
            const errText = await response.text()
            console.error('OpenAI error:', errText)
            return Response.json({ error: 'AI service error' }, { status: 502 })
          }

          const data = await response.json()
          const content = data.choices?.[0]?.message?.content
          if (!content) {
            return Response.json({ error: 'No response from AI' }, { status: 502 })
          }

          const parsed = JSON.parse(content)
          return Response.json({
            seoTitle: parsed.title || title,
            seoDescription: parsed.description || '',
            seoTags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 30) : [],
          })
        } catch (err) {
          console.error('SEO generate error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
