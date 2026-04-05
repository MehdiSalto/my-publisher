import { createFileRoute } from '@tanstack/react-router'
import { getImage } from '@/server/designs.server'

export const Route = createFileRoute('/api/images/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        // The client sends: /api/images/userId__designId
        const [userId, designId] = params.id.split('__')
        if (!userId || !designId) {
          return new Response('Not found', { status: 404 })
        }

        const image = await getImage(userId, designId)
        if (!image) return new Response('Not found', { status: 404 })

        return new Response(image.data, {
          headers: {
            'Content-Type': image.mimeType,
            'Cache-Control': 'public, max-age=86400',
          },
        })
      },
    },
  },
})
