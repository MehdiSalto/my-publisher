import { createFileRoute } from '@tanstack/react-router'
import { getAuthUser } from '@/server/auth.server'
import { processScheduledDesigns } from '@/server/designs.server'

export const Route = createFileRoute('/api/publish/trigger')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const result = await processScheduledDesigns()
          return Response.json({
            message: `Processed ${result.processed} designs, ${result.errors} errors`,
            ...result,
          })
        } catch (err) {
          console.error('Trigger publish error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
