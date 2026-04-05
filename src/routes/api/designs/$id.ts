import { createFileRoute } from '@tanstack/react-router'
import { getAuthUser } from '@/server/auth.server'
import { getDesign, updateDesign, deleteDesign } from '@/server/designs.server'

export const Route = createFileRoute('/api/designs/$id')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        const design = await getDesign(user.id, params.id)
        if (!design) return Response.json({ error: 'Not found' }, { status: 404 })

        return Response.json(design)
      },

      PUT: async ({ request, params }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const body = await request.json()
          const updated = await updateDesign(user.id, params.id, body)
          if (!updated) return Response.json({ error: 'Not found' }, { status: 404 })
          return Response.json(updated)
        } catch (err) {
          console.error('Update design error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },

      DELETE: async ({ request, params }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        const design = await getDesign(user.id, params.id)
        if (!design) return Response.json({ error: 'Not found' }, { status: 404 })

        await deleteDesign(user.id, params.id)
        return new Response(null, { status: 204 })
      },
    },
  },
})
