import { createFileRoute } from '@tanstack/react-router'
import { getAuthUser } from '@/server/auth.server'
import { listDesigns, createDesign } from '@/server/designs.server'

export const Route = createFileRoute('/api/designs/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const url = new URL(request.url)
          const status = url.searchParams.get('status')
          const platform = url.searchParams.get('platform')

          let designs = await listDesigns(user.id)

          if (status) designs = designs.filter((d) => d.status === status)
          if (platform) designs = designs.filter((d) => d.platform === platform)

          return Response.json(designs)
        } catch (err) {
          console.error('List designs error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },

      POST: async ({ request }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const body = await request.json()
          const { title, description, tags, platform, status, scheduledAt,
                  imageKey, imageMimeType, seoTitle, seoDescription, seoTags } = body

          if (!title || typeof title !== 'string') {
            return Response.json({ error: 'Title is required' }, { status: 400 })
          }

          const design = await createDesign(user.id, {
            title,
            description,
            tags: Array.isArray(tags) ? tags : [],
            platform: platform || 'Other',
            status: status || 'draft',
            scheduledAt,
            imageKey,
            imageMimeType,
            seoTitle,
            seoDescription,
            seoTags,
          })

          return Response.json(design, { status: 201 })
        } catch (err) {
          console.error('Create design error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
