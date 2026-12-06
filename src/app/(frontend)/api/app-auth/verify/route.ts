import config from '@payload-config'
import { getPayload } from 'payload'
import { checkEmailCode } from '@/lib/supabase'
import { consumeRateLimit, requestKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const code = typeof body.code === 'string' ? body.code.trim() : ''

  // Brute-force protection: per IP and per email.
  if (
    !consumeRateLimit(requestKey(request, 'verify'), 10) ||
    !consumeRateLimit(`verify-email:${email}`, 6)
  ) {
    return Response.json(
      { error: 'Too many attempts. Please wait a few minutes.' },
      { status: 429 },
    )
  }

  if (!email || !/^\d{6,10}$/.test(code)) {
    return Response.json({ error: 'Enter the code from your email.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const user = result.docs[0]
  const invalid = () =>
    Response.json({ error: 'That code is wrong or has expired.' }, { status: 400 })
  if (!user) return invalid()
  if (user.emailVerified) {
    return Response.json({ success: true, message: 'Email already verified. You can sign in.' })
  }

  const ok = await checkEmailCode(email, code)
  if (!ok) return invalid()

  await payload.update({
    collection: 'users',
    id: user.id,
    data: { emailVerified: true },
    overrideAccess: true,
  })
  return Response.json({ success: true, message: 'Email verified. You can now sign in.' })
}
