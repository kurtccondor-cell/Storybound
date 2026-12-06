import 'server-only'

import { cookies } from 'next/headers'
import config from '@payload-config'
import { getPayload } from 'payload'

export const APP_SESSION_COOKIE = 'app-session'

export async function getCurrentUser() {
  const token = (await cookies()).get(APP_SESSION_COOKIE)?.value
  if (!token) return null

  const payload = await getPayload({ config })
  const authHeaders = new Headers({ Authorization: `JWT ${token}` })
  const { user } = await payload.auth({ headers: authHeaders })
  if (!user || user.collection !== 'users') return null
  return user
}

export async function requireCurrentUser() {
  const user = await getCurrentUser()
  if (!user) throw new Error('Please sign in to continue.')
  return user
}

export async function requireAppAdmin() {
  const user = await requireCurrentUser()
  if (user.role !== 'admin') throw new Error('Administrator access required.')
  return user
}

export async function setAppSession(token: string, expiresAt?: number) {
  const store = await cookies()
  store.set(APP_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt ? new Date(expiresAt * 1000) : undefined,
    maxAge: 60 * 60 * 24 * 7,
    priority: 'high',
  })
}

export async function clearAppSession() {
  const store = await cookies()
  store.set(APP_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}
