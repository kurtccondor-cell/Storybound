import config from '@payload-config'
import { getPayload } from 'payload'
import { setAppSession } from '@/lib/app-auth'
import { consumeRateLimit, requestKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  if (!consumeRateLimit(requestKey(request, 'login'), 8)) {
    return Response.json(
      { error: 'Too many login attempts. Please try again later.' },
      { status: 429 },
    )
  }

  try {
    const body = await request.json()
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!email || !password) {
      return Response.json(
        { error: 'Email and password are required.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })
    const match = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const user = match.docs[0]
    if (user && !user.emailVerified) {
      return Response.json(
        {
          error:
            'Verify your email before signing in. You can request a new link below.',
          code: 'EMAIL_NOT_VERIFIED',
        },
        { status: 403 },
      )
    }

    const result = await payload.login({
      collection: 'users',
      data: { email, password },
      overrideAccess: false,
    })
    if (!result.token) throw new Error('No session token returned.')
    await setAppSession(result.token, result.exp)

    return Response.json({
      success: true,
      user: {
        id: result.user?.id,
        name: result.user?.name,
        role: result.user?.role,
      },
    })
  } catch {
    return Response.json(
      { error: 'Invalid email or password.' },
      { status: 401 },
    )
  }
}
