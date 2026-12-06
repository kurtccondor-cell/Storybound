import config from '@payload-config'
import { getPayload } from 'payload'
import { requireAppAdmin } from '@/lib/app-auth'

const cleanText = (value: unknown, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export async function POST(request: Request) {
  try {
    const admin = await requireAppAdmin()
    const body = await request.json()
    const payload = await getPayload({ config })

    if (body.entity === 'user') {
      const id = cleanText(body.id, 100)
      if (!id || id === String(admin.id)) {
        return Response.json({ error: 'You cannot modify your own administrator account here.' }, { status: 400 })
      }
      if (body.action === 'delete') {
        await payload.delete({ collection: 'users', id, user: admin, overrideAccess: false })
        return Response.json({ success: true, message: 'User deleted.' })
      }
      if (body.action === 'role' && ['admin', 'customer'].includes(body.role)) {
        await payload.update({
          collection: 'users',
          id,
          data: { role: body.role },
          user: admin,
          overrideAccess: false,
        })
        return Response.json({ success: true, message: 'User role updated.' })
      }
    }

    if (body.entity === 'book') {
      if (body.action === 'delete') {
        await payload.delete({
          collection: 'books',
          id: cleanText(body.id, 100),
          user: admin,
          overrideAccess: false,
        })
        return Response.json({ success: true, message: 'Book deleted.' })
      }

      const data = {
        title: cleanText(body.title, 160),
        slug: slugify(cleanText(body.title, 160)),
        author: cleanText(body.author, 120),
        category: cleanText(body.category, 100),
        price: Number(body.price),
        inventory: Math.max(0, Math.floor(Number(body.inventory))),
        isbn: cleanText(body.isbn, 40),
        description: cleanText(body.description, 1600),
        featured: Boolean(body.featured),
        accent: ['navy', 'terracotta', 'sage', 'gold', 'plum'].includes(body.accent)
          ? body.accent
          : 'navy',
      }
      if (!data.title || !data.author || !data.category || !data.isbn || !data.description || !Number.isFinite(data.price) || data.price < 0) {
        return Response.json({ error: 'Complete all required book fields.' }, { status: 400 })
      }
      if (body.action === 'create') {
        await payload.create({ collection: 'books', data, draft: false, user: admin, overrideAccess: false })
        return Response.json({ success: true, message: 'Book created.' })
      }
      if (body.action === 'update') {
        await payload.update({
          collection: 'books',
          id: cleanText(body.id, 100),
          data,
          user: admin,
          overrideAccess: false,
        })
        return Response.json({ success: true, message: 'Book updated.' })
      }
    }

    if (body.entity === 'order' && body.action === 'status') {
      const status = cleanText(body.status, 30) as
        | 'placed'
        | 'processing'
        | 'shipped'
        | 'delivered'
        | 'cancelled'
      if (!['placed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
        return Response.json({ error: 'Invalid order status.' }, { status: 400 })
      }
      await payload.update({
        collection: 'orders',
        id: cleanText(body.id, 100),
        data: { status },
        user: admin,
        overrideAccess: false,
      })
      return Response.json({ success: true, message: 'Order status updated.' })
    }

    return Response.json({ error: 'Unsupported staff operation.' }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Forbidden.'
    return Response.json({ error: message }, { status: 403 })
  }
}
