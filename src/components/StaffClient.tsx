'use client'

import { LoaderCircle, ShieldCheck, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type StaffUser = { id: string; name: string; email: string; role: string }
type StaffBook = { id: string; title: string; author: string; price: number; inventory: number }
type StaffOrder = { id: string; orderNumber: string; status: string; total: number }
type StaffCategory = { id: string; name: string }

export function StaffClient({
  users,
  books,
  orders,
  categories,
}: {
  users: StaffUser[]
  books: StaffBook[]
  orders: StaffOrder[]
  categories: StaffCategory[]
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  async function mutate(payload: Record<string, unknown>) {
    setBusy(true)
    setMessage(null)
    const response = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const result = await response.json()
    setBusy(false)
    setMessage({ type: response.ok ? 'success' : 'error', text: result.message || result.error })
    if (response.ok) router.refresh()
  }

  async function createBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    await mutate({ entity: 'book', action: 'create', ...data })
    if (!busy) event.currentTarget.reset()
  }

  const matchingUsers = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="grid gap-10">
      {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
      <section className="panel">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow"><ShieldCheck size={14} /> User management</p>
            <h2 className="mt-2 font-serif text-3xl">Customers & administrators</h2>
          </div>
          <input className="text-field max-w-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users" />
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="staff-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {matchingUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td><td>{user.email}</td><td className="capitalize">{user.role}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="small-button" disabled={busy} onClick={() => mutate({ entity: 'user', action: 'role', id: user.id, role: user.role === 'admin' ? 'customer' : 'admin' })}>
                        {user.role === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      <button className="small-button danger" disabled={busy} onClick={() => mutate({ entity: 'user', action: 'delete', id: user.id })}><Trash2 size={14} /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="grid gap-8 xl:grid-cols-[.8fr_1.2fr]">
        <form className="panel grid gap-4" onSubmit={createBook}>
          <h2 className="font-serif text-3xl">Add a book</h2>
          <label className="field-label">Title<input className="text-field" name="title" required /></label>
          <label className="field-label">Author<input className="text-field" name="author" required /></label>
          <label className="field-label">Category<select className="text-field" name="category" required>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="field-label">Price<input className="text-field" name="price" type="number" min="0" step="0.01" required /></label>
            <label className="field-label">Inventory<input className="text-field" name="inventory" type="number" min="0" required /></label>
          </div>
          <label className="field-label">ISBN<input className="text-field" name="isbn" required /></label>
          <label className="field-label">Description<textarea className="text-field min-h-28" name="description" required /></label>
          <label className="field-label">Cover accent<select className="text-field" name="accent"><option value="navy">Navy</option><option value="terracotta">Terracotta</option><option value="sage">Sage</option><option value="gold">Gold</option><option value="plum">Plum</option></select></label>
          <button className="button-primary" disabled={busy}>{busy && <LoaderCircle className="animate-spin" size={17} />} Create book</button>
        </form>
        <div className="panel">
          <h2 className="font-serif text-3xl">Catalog</h2>
          <div className="mt-6 divide-y divide-[var(--line)]">
            {books.map((book) => (
              <div className="flex items-center justify-between gap-4 py-4" key={book.id}>
                <div><strong>{book.title}</strong><p className="text-sm text-[var(--muted)]">{book.author} · ${book.price.toFixed(2)} · {book.inventory} in stock</p></div>
                <button className="small-button danger" disabled={busy} onClick={() => mutate({ entity: 'book', action: 'delete', id: book.id })}><Trash2 size={14} /> Delete</button>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="panel">
        <h2 className="font-serif text-3xl">Recent orders</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="staff-table">
            <thead><tr><th>Order</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td><td>${order.total.toFixed(2)}</td><td className="capitalize">{order.status}</td>
                  <td>
                    <select className="small-button" value={order.status} onChange={(event) => mutate({ entity: 'order', action: 'status', id: order.id, status: event.target.value })}>
                      {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
