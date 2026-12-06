import config from '@payload-config'
import { getPayload } from 'payload'
import { getCurrentUser } from '@/lib/app-auth'

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: 'Sign in to check out.' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const rawItems = Array.isArray(body.items) ? body.items : []
  const items: Array<{ book: string; quantity: number }> = rawItems
    .slice(0, 25)
    .map((item: Record<string, unknown>) => ({
    book: typeof item.book === 'string' ? item.book : '',
    quantity: Math.max(1, Math.min(10, Number(item.quantity) || 1)),
    }))
  const address = body.shippingAddress ?? {}
  const shippingAddress = {
    name: typeof address.name === 'string' ? address.name.trim() : '',
    line1: typeof address.line1 === 'string' ? address.line1.trim() : '',
    line2: typeof address.line2 === 'string' ? address.line2.trim() : '',
    city: typeof address.city === 'string' ? address.city.trim() : '',
    postalCode: typeof address.postalCode === 'string' ? address.postalCode.trim() : '',
    country: typeof address.country === 'string' ? address.country.trim() : '',
  }
  if (!items.length || items.some((item: { book: string }) => !item.book)) {
    return Response.json({ error: 'Your cart is empty.' }, { status: 400 })
  }
  if (!shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.country) {
    return Response.json({ error: 'Complete all required shipping fields.' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })
    const order = await payload.create({
      collection: 'orders',
      data: {
        items: items.map((item) => ({
          ...item,
          title: '',
          unitPrice: 0,
        })),
        shippingAddress,
        customer: user.id,
        orderNumber: `pending-${Date.now()}`,
        subtotal: 0,
        shipping: 0,
        total: 0,
        status: 'placed',
      },
      draft: false,
      user,
      overrideAccess: false,
    })
    return Response.json({
      success: true,
      orderNumber: order.orderNumber,
      message: `Order ${order.orderNumber} has been placed.`,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed.'
    return Response.json({ error: message }, { status: 400 })
  }
}
