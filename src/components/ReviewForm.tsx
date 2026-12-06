'use client'

import { LoaderCircle, Star } from 'lucide-react'
import { useState } from 'react'

export function ReviewForm({ bookID }: { bookID: string }) {
  const [rating, setRating] = useState(5)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    const form = new FormData(event.currentTarget)
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        book: bookID,
        rating,
        headline: form.get('headline'),
        body: form.get('body'),
      }),
    })
    const result = await response.json()
    setBusy(false)
    setMessage({ type: response.ok ? 'success' : 'error', text: result.message || result.error })
    if (response.ok) event.currentTarget.reset()
  }

  return (
    <form onSubmit={submit} className="review-form">
      <h3 className="font-serif text-3xl">Share your reading notes</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">Reviews are published after a quick moderation.</p>
      <div className="mt-5 flex gap-1" aria-label={`Rating: ${rating} stars`}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            type="button"
            key={value}
            className={value <= rating ? 'text-[var(--gold)]' : 'text-[var(--line)]'}
            onClick={() => setRating(value)}
            aria-label={`${value} stars`}
          >
            <Star size={23} fill="currentColor" />
          </button>
        ))}
      </div>
      <label className="field-label mt-5">
        Headline
        <input className="text-field" name="headline" required minLength={3} maxLength={100} />
      </label>
      <label className="field-label mt-4">
        Your review
        <textarea className="text-field min-h-32 resize-y" name="body" required minLength={10} maxLength={1200} />
      </label>
      {message && <div className={`form-message mt-4 ${message.type}`}>{message.text}</div>}
      <button className="button-primary mt-5" disabled={busy}>
        {busy && <LoaderCircle className="animate-spin" size={18} />} Submit review
      </button>
    </form>
  )
}
