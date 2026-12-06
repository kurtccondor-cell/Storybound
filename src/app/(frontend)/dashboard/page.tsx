import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'
import { DashboardClient } from '@/components/DashboardClient'
import { getCurrentUser } from '@/lib/app-auth'

export const metadata: Metadata = { title: 'Dashboard | Storybound' }

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/account')
  const payload = await getPayload({ config })
  const [orders, reviews] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { customer: { equals: user.id } },
      sort: '-createdAt',
      depth: 1,
      limit: 20,
      user,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'reviews',
      where: { customer: { equals: user.id } },
      sort: '-createdAt',
      depth: 1,
      limit: 20,
      user,
      overrideAccess: false,
    }),
  ])

  return (
    <main className="shell py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Your Storybound</p>
          <h1 className="mt-3 font-serif text-6xl">Hello, {user.name}</h1>
          <p className="mt-3 text-[var(--muted)]">{user.email}</p>
        </div>
        {user.role === 'admin' && <Link className="button-primary" href="/staff">Open staff area</Link>}
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
        <DashboardClient initialName={user.name} />
        <div className="grid gap-8">
          <section className="panel">
            <h2 className="font-serif text-3xl">Recent orders</h2>
            <div className="mt-5 divide-y divide-[var(--line)]">
              {orders.docs.length ? orders.docs.map((order) => (
                <div className="flex flex-wrap items-center justify-between gap-4 py-4" key={order.id}>
                  <div><strong>{order.orderNumber}</strong><p className="text-sm text-[var(--muted)]">{new Date(order.createdAt).toLocaleDateString()} · {order.items?.length || 0} items</p></div>
                  <div className="text-right"><strong>${order.total.toFixed(2)}</strong><p className="text-xs font-bold uppercase tracking-wider text-[var(--rust)]">{order.status}</p></div>
                </div>
              )) : <p className="py-5 text-[var(--muted)]">No orders yet. <Link className="underline" href="/catalog">Browse the shelf.</Link></p>}
            </div>
          </section>
          <section className="panel">
            <h2 className="font-serif text-3xl">Your reviews</h2>
            <div className="mt-5 divide-y divide-[var(--line)]">
              {reviews.docs.length ? reviews.docs.map((review) => {
                const book = typeof review.book === 'object' && review.book ? review.book : null
                return <div className="py-4" key={review.id}><div className="flex justify-between gap-4"><strong>{review.headline}</strong><span className="text-xs font-bold uppercase tracking-wider text-[var(--rust)]">{review.status}</span></div><p className="mt-1 text-sm text-[var(--muted)]">{book?.title || 'Book'} · {review.rating}/5</p></div>
              }) : <p className="py-5 text-[var(--muted)]">You have not reviewed a book yet.</p>}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
