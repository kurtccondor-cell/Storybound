import config from '@payload-config'
import { getPayload } from 'payload'
import { getCurrentUser } from '@/lib/app-auth'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Sign in to review a book.' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const book = typeof body.book === 'string' ? body.book : ''
  const rating = Number(body.rating)
  const headline = typeof body.headline === 'string' ? body.headline.trim() : ''
  const reviewBody = typeof body.body === 'string' ? body.body.trim() : ''

  if (!book || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: 'Choose a rating from 1 to 5.' }, { status: 400 })
  }
  if (headline.length < 3 || headline.length > 100 || reviewBody.length < 10 || reviewBody.length > 1200) {
    return Response.json({ error: 'Add a short headline and a review of at least 10 characters.' }, { status: 400 })
  }

  const payload = await getPayload({ config })
  await payload.create({
    collection: 'reviews',
    data: {
      book,
      rating,
      headline,
      body: reviewBody,
      customer: user.id,
      status: 'pending',
    },
    draft: false,
    user,
    overrideAccess: false,
  })
  return Response.json({
    success: true,
    message: 'Thanks. Your review is awaiting moderation.',
  })
}
