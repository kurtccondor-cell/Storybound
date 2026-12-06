import config from '@payload-config'
import { getPayload } from 'payload'
import { sendEmailCode } from '@/lib/supabase'
import { consumeRateLimit, requestKey } from '@/lib/rate-limit'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  if (!consumeRateLimit(requestKey(request, 'register'), 5)) {
    return Response.json(
      { error: 'Too many registration attempts. Please try again later.' },
      { status: 429 },
    )
  }

  try {
    const body = await request.json()
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (name.length < 2 || name.length > 100) {
      return Response.json({ error: 'Enter a valid name.' }, { status: 400 })
    }
    if (!emailPattern.test(email) || email.length > 254) {
      return Response.json({ error: 'Enter a valid email address.' }, { status: 400 })
    }
    if (password.length < 8 || password.length > 128) {
      return Response.json(
        { error: 'Password must be between 8 and 128 characters.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.totalDocs > 0) {
      return Response.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      )
    }

    await payload.create({
      collection: 'users',
      data: { name, email, password, role: 'customer' },
      draft: false,
      overrideAccess: false,
    })

    // The account exists but stays unverified until the code is entered.
    try {
      await sendEmailCode(email)
    } catch (error) {
      console.error('[Storybound] Supabase code send failed', error)
      return Response.json({
        success: true,
        needsCode: true,
        email,
        message:
          'Account created, but we could not send the code. Press "Resend code".',
      })
    }

    return Response.json({
      success: true,
      needsCode: true,
      email,
      message: 'We sent a verification code to your email.',
    })
  } catch (error) {
    console.error('[Storybound] Registration failed', error)
    return Response.json(
      { error: 'We could not create your account. Please try again.' },
      { status: 500 },
    )
  }
}
