import { createFileRoute } from '@tanstack/react-router'
import { getUserByEmail, verifyPassword, signToken } from '@/server/auth.server'

export const Route = createFileRoute('/api/auth/login')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const { email, password } = body

          if (!email || !password) {
            return Response.json({ error: 'Email and password are required' }, { status: 400 })
          }

          const user = await getUserByEmail(email.toLowerCase())
          if (!user) {
            return Response.json({ error: 'Invalid email or password' }, { status: 401 })
          }

          const valid = await verifyPassword(password, user.passwordHash)
          if (!valid) {
            return Response.json({ error: 'Invalid email or password' }, { status: 401 })
          }

          const token = await signToken({ id: user.id, email: user.email, name: user.name })

          return Response.json({
            token,
            user: { id: user.id, email: user.email, name: user.name },
          })
        } catch (err) {
          console.error('Login error:', err)
          return Response.json({ error: 'Internal server error' }, { status: 500 })
        }
      },
    },
  },
})
