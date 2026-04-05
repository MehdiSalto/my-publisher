import { createFileRoute } from '@tanstack/react-router'
import { getUserByEmail, createUser, signToken } from '@/server/auth.server'

export const Route = createFileRoute('/api/auth/register')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { email, password, name } = body

          if (!email || !password || !name) {
            return Response.json({ error: 'Email, password, and name are required' }, { status: 400 })
          }
          if (typeof email !== 'string' || !email.includes('@')) {
            return Response.json({ error: 'Invalid email' }, { status: 400 })
          }
          if (typeof password !== 'string' || password.length < 8) {
            return Response.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
          }

          const existing = await getUserByEmail(email.toLowerCase())
          if (existing) {
            return Response.json({ error: 'Email already registered' }, { status: 409 })
          }

          const user = await createUser({ email: email.toLowerCase(), name, password })
          const token = await signToken({ id: user.id, email: user.email, name: user.name })

          return Response.json({
            token,
            user: { id: user.id, email: user.email, name: user.name },
          }, { status: 201 })
        } catch (err) {
          console.error('Register error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
