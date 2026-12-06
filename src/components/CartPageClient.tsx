'use client'

import Link from 'next/link'
import { LoaderCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCart } from './CartProvider'

export function CartPageClient() {
  const { items, update, remove, clear } = useCart()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 5

  async function checkout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    const form = new FormData(event.currentTarget)
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: items.map((item) => ({ book: item.id, quantity: item.quantity })),
        shippingAddress: {
          name: form.get('name'),
          line1: form.get('line1'),
          line2: form.get('line2'),
          city: form.get('city'),
          postalCode: form.get('postalCode'),
          country: form.get('country'),
        },
      }),
    })
    const result = await response.json()
    setBusy(false)
    setMessage({ type: response.ok ? 'success' : 'error', text: result.message || result.error })
    if (response.ok) clear()
  }

  if (!items.length && !message) {
    return (
      <div className="empty-state my-16">
        <ShoppingBag className="mx-auto text-[var(--rust)]" size={38} />
        <h1 className="mt-5 font-serif text-4xl">Your bag is waiting</h1>
        <p className="mt-2 text-[var(--muted)]">Find a story you cannot leave behind.</p>
        <Link href="/catalog" className="button-primary mt-7">Browse books</Link>
      </div>
    )
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1.35fr_.8fr]">
      <section>
        <h1 className="font-serif text-5xl">Your bag</h1>
        <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((item) => (
            <article className="flex gap-5 py-6" key={item.id}>
              <div className={`h-28 w-20 shrink-0 rounded bg-[var(--navy)] p-3 text-[10px] font-bold uppercase tracking-wider text-white`}>
                {item.title}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-2xl">{item.title}</h2>
                <p className="text-sm text-[var(--muted)]">{item.author}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center rounded-full border border-[var(--line)]">
                    <button className="p-2" type="button" onClick={() => update(item.id, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button className="p-2" type="button" onClick={() => update(item.id, item.quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                  </div>
                  <div className="flex items-center gap-4">
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                    <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`} className="text-[var(--muted)] hover:text-red-600"><Trash2 size={17} /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <aside className="checkout-card">
        <h2 className="font-serif text-3xl">Checkout</h2>
        <div className="mt-5 grid gap-2 border-b border-[var(--line)] pb-5 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
          <div className="flex justify-between"><span>Shipping</span><strong>{shipping ? `$${shipping.toFixed(2)}` : 'Free'}</strong></div>
          <div className="mt-2 flex justify-between text-lg"><span>Total</span><strong>${(subtotal + shipping).toFixed(2)}</strong></div>
        </div>
        <form onSubmit={checkout} className="mt-6 grid gap-4">
          <p className="text-xs leading-5 text-[var(--muted)]">Sign in before checkout. Payment is not collected in this demo; placing an order records it securely.</p>
          {[
            ['name', 'Full name'],
            ['line1', 'Address'],
            ['line2', 'Apartment, suite (optional)'],
            ['city', 'City'],
            ['postalCode', 'Postal code'],
            ['country', 'Country'],
          ].map(([name, label]) => (
            <label className="field-label" key={name}>
              {label}
              <input className="text-field" name={name} required={!['line2'].includes(name)} maxLength={160} />
            </label>
          ))}
          {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
          <button className="button-primary w-full" disabled={busy || !items.length}>
            {busy && <LoaderCircle className="animate-spin" size={18} />} Place order
          </button>
        </form>
      </aside>
    </div>
  )
}
