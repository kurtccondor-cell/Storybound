import config from '@payload-config'
import { getPayload } from 'payload'
import { getCurrentUser } from '@/lib/app-auth'

export async function PATCH(request: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Unauthorized.' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (name.length < 2 || name.length > 100) {
    return Response.json({ error: 'Enter a valid name.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const updated = await payload.update({
    collection: 'users',
    id: user.id,
    data: { name },
    user,
    overrideAccess: false,
  })
  return Response.json({
    success: true,
    message: 'Profile updated.',
    name: updated.name,
  })
}
