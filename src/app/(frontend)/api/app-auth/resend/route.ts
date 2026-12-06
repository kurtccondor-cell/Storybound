import config from '@payload-config'
import { getPayload } from 'payload'
import { sendEmailCode } from '@/lib/supabase'
import { consumeRateLimit, requestKey } from '@/lib/rate-limit'

export async function POST(request: Request) {
  if (!consumeRateLimit(requestKey(request, 'resend'), 5, 60 * 60 * 1000)) {
    return Response.json(
      { error: 'Too many requests. Please wait before requesting another code.' },
      { status: 429 },
    )
  }

  const body = await request.json().catch(() => ({}))
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email) {
    return Response.json({ error: 'Enter your email address.' }, { status: 400 })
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
  if (user && !user.emailVerified) {
    try {
      await sendEmailCode(email)
    } catch (error) {
      console.error('[Storybound] Supabase code send failed', error)
      return Response.json(
        { error: 'Could not send the code right now. Try again in a minute.' },
        { status: 502 },
      )
    }
  }

  // Same answer whether or not the account exists.
  return Response.json({
    success: true,
    message: 'If an unverified account exists, a new code has been sent.',
  })
}
