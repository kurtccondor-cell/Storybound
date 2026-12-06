'use client'

import { LoaderCircle, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function DashboardClient({ initialName }: { initialName: string }) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  async function updateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const response = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    const result = await response.json()
    setBusy(false)
    setMessage({ type: response.ok ? 'success' : 'error', text: result.message || result.error })
    if (response.ok) router.refresh()
  }

  async function logout() {
    setBusy(true)
    await fetch('/api/app-auth/logout', { method: 'POST' })
    router.push('/')
    router.refresh()
  }

  return (
    <div className="panel">
      <h2 className="font-serif text-3xl">Profile</h2>
      <form onSubmit={updateProfile} className="mt-5 grid gap-4">
        <label className="field-label">
          Display name
          <input className="text-field" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} />
        </label>
        {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
        <button className="button-secondary justify-self-start" disabled={busy}>
          {busy && <LoaderCircle className="animate-spin" size={16} />} Save profile
        </button>
      </form>
      <button type="button" className="mt-8 flex items-center gap-2 text-sm font-bold text-[var(--rust)]" onClick={logout} disabled={busy}>
        <LogOut size={16} /> Sign out
      </button>
    </div>
  )
}
