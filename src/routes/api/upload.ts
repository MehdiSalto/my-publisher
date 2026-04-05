import { createFileRoute } from '@tanstack/react-router'
import { getAuthUser } from '@/server/auth.server'
import { storeImage } from '@/server/designs.server'

const MAX_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export const Route = createFileRoute('/api/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = await getAuthUser(request)
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        try {
          const formData = await request.formData()
          const file = formData.get('file') as File | null
          const designId = formData.get('designId') as string | null

          if (!file || !designId) {
            return Response.json({ error: 'file and designId are required' }, { status: 400 })
          }
          if (!ALLOWED_TYPES.includes(file.type)) {
            return Response.json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' }, { status: 400 })
          }
          if (file.size > MAX_SIZE) {
            return Response.json({ error: 'File size must be under 10MB' }, { status: 400 })
          }

          const buffer = await file.arrayBuffer()
          await storeImage(user.id, designId, buffer, file.type)

          return Response.json({
            imageKey: `${user.id}/${designId}`,
            imageMimeType: file.type,
          })
        } catch (err) {
          console.error('Upload error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
