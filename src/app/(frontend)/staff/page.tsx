import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import config from '@payload-config'
import { getPayload } from 'payload'
import { StaffClient } from '@/components/StaffClient'
import { getCurrentUser } from '@/lib/app-auth'

export const metadata: Metadata = { title: 'Staff | Storybound' }

export default async function StaffPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/account')
  if (user.role !== 'admin') redirect('/dashboard')
  const payload = await getPayload({ config })
  const [users, books, orders, categories] = await Promise.all([
    payload.find({ collection: 'users', limit: 100, sort: '-createdAt', depth: 0, user, overrideAccess: false }),
    payload.find({ collection: 'books', limit: 100, sort: 'title', depth: 0, user, overrideAccess: false }),
    payload.find({ collection: 'orders', limit: 100, sort: '-createdAt', depth: 0, user, overrideAccess: false }),
    payload.find({ collection: 'categories', limit: 100, sort: 'name', depth: 0, user, overrideAccess: false }),
  ])

  return (
    <main className="shell py-16 md:py-20">
      <p className="eyebrow">Administrator only</p>
      <h1 className="mt-3 font-serif text-6xl">Store operations</h1>
      <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">Manage customers, catalog inventory, and order progress. All permissions are enforced by the server.</p>
      <div className="mt-12">
        <StaffClient
          users={users.docs.map((item) => ({ id: String(item.id), name: item.name, email: item.email, role: item.role }))}
          books={books.docs.map((item) => ({ id: String(item.id), title: item.title, author: item.author, price: item.price, inventory: item.inventory }))}
          orders={orders.docs.map((item) => ({ id: String(item.id), orderNumber: item.orderNumber, status: item.status, total: item.total }))}
          categories={categories.docs.map((item) => ({ id: String(item.id), name: item.name }))}
        />
      </div>
    </main>
  )
}
