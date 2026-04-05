import { SignJWT, jwtVerify } from 'jose'
import { getStore } from '@netlify/blobs'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'pod-publisher-secret-change-in-production'
)

export interface User {
  id: string
  email: string
  name: string
  passwordHash: string
  createdAt: string
}

export interface TokenPayload {
  id: string
  email: string
  name: string
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  )
  const saltB64 = btoa(String.fromCharCode(...salt))
  const hashB64 = btoa(String.fromCharCode(...new Uint8Array(bits)))
  return `${saltB64}:${hashB64}`
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [saltB64, storedHashB64] = stored.split(':')
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0))
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  )
  const newHashB64 = btoa(String.fromCharCode(...new Uint8Array(bits)))
  return newHashB64 === storedHashB64
}

export async function signToken(payload: TokenPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET)
}

export async function verifyToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as unknown as TokenPayload
  } catch {
    return null
  }
}

export async function getAuthUser(
  request: Request
): Promise<TokenPayload | null> {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  return verifyToken(auth.slice(7))
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const emailStore = getStore({ name: 'user-emails', consistency: 'strong' })
  const userId = await emailStore.get(email, { type: 'text' })
  if (!userId) return null
  return getUserById(userId)
}

export async function getUserById(id: string): Promise<User | null> {
  const usersStore = getStore({ name: 'users', consistency: 'strong' })
  return usersStore.get(`user:${id}`, { type: 'json' }) as Promise<User | null>
}

export async function createUser(data: {
  email: string
  name: string
  password: string
}): Promise<User> {
  const { v4: uuidv4 } = await import('uuid')
  const id = uuidv4()
  const passwordHash = await hashPassword(data.password)
  const user: User = {
    id,
    email: data.email,
    name: data.name,
    passwordHash,
    createdAt: new Date().toISOString(),
  }
  const usersStore = getStore({ name: 'users', consistency: 'strong' })
  const emailStore = getStore({ name: 'user-emails', consistency: 'strong' })
  await usersStore.setJSON(`user:${id}`, user)
  await emailStore.set(data.email, id)
  return user
}
