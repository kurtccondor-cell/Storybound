'use client'

import { BookOpen, LoaderCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Message = { type: 'error' | 'success'; text: string } | null

async function post(path: string, body: unknown) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => ({}))
  return { ok: response.ok, result }
}

export function AuthPanel() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message>(null)
  // When set, we show the "enter your code" step for this email.
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setBusy(true)
    setMessage(null)
    const form = new FormData(formElement)
    const email = String(form.get('email') || '')
    const { ok, result } = await post(`/api/app-auth/${mode}`, {
      name: form.get('name'),
      email,
      password: form.get('password'),
    })
    setBusy(false)

    if (!ok) {
      if (result.code === 'EMAIL_NOT_VERIFIED') {
        // Send a fresh code and go straight to the code step.
        await post('/api/app-auth/resend', { email })
        setPendingEmail(email.trim().toLowerCase())
        setMessage({ type: 'success', text: 'Enter the code we just emailed you.' })
        return
      }
      setMessage({ type: 'error', text: result.error })
      return
    }
    if (mode === 'login') {
      router.push('/dashboard')
      router.refresh()
      return
    }
    setPendingEmail(result.email)
    setMessage({ type: 'success', text: result.message })
    formElement.reset()
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const { ok, result } = await post('/api/app-auth/verify', {
      email: pendingEmail,
      code: form.get('code'),
    })
    setBusy(false)
    if (!ok) {
      setMessage({ type: 'error', text: result.error })
      return
    }
    setPendingEmail(null)
    setMode('login')
    setMessage({ type: 'success', text: result.message })
  }

  async function resend() {
    setBusy(true)
    const { ok, result } = await post('/api/app-auth/resend', { email: pendingEmail })
    setBusy(false)
    setMessage({
      type: ok ? 'success' : 'error',
      text: result.message || result.error,
    })
  }

  return (
    <div className="auth-card">
      <div className="mb-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--navy)] text-[var(--cream)]">
          <BookOpen size={21} />
        </span>
        <h1 className="mt-5 font-serif text-4xl">
          {pendingEmail
            ? 'Check your email'
            : mode === 'login'
              ? 'Welcome back'
              : 'Begin your next chapter'}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {pendingEmail
            ? `We sent a code to ${pendingEmail}.`
            : mode === 'login'
              ? 'Sign in to view orders, reviews, and your profile.'
              : 'Create an account to order and review your favorite books.'}
        </p>
      </div>

      {pendingEmail ? (
        <form onSubmit={verify} className="grid gap-4">
          <label className="field-label">
            Verification code
            <input
              className="text-field text-center text-2xl tracking-[0.4em]"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6,10}"
              maxLength={10}
              required
              autoFocus
            />
          </label>
          {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
          <button className="button-primary w-full" disabled={busy} type="submit">
            {busy && <LoaderCircle className="animate-spin" size={18} />}
            Verify email
          </button>
          <button type="button" className="button-secondary w-full" disabled={busy} onClick={resend}>
            Resend code
          </button>
          <button
            type="button"
            className="text-sm text-[var(--muted)] underline"
            onClick={() => {
              setPendingEmail(null)
              setMessage(null)
            }}
          >
            Use a different email
          </button>
        </form>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 rounded-full bg-[var(--wash)] p-1">
            {(['login', 'register'] as const).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => {
                  setMode(item)
                  setMessage(null)
                }}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  mode === item ? 'bg-[var(--surface)] shadow-sm' : 'text-[var(--muted)]'
                }`}
              >
                {item === 'login' ? 'Sign in' : 'Register'}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="grid gap-4">
            {mode === 'register' && (
              <label className="field-label">
                Name
                <input className="text-field" name="name" autoComplete="name" required minLength={2} maxLength={100} />
              </label>
            )}
            <label className="field-label">
              Email
              <input className="text-field" name="email" type="email" autoComplete="email" required />
            </label>
            <label className="field-label">
              Password
              <input
                className="text-field"
                name="password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={8}
                maxLength={128}
              />
              {mode === 'register' && (
                <span className="text-xs font-normal text-[var(--muted)]">At least 8 characters</span>
              )}
            </label>
            {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
            <button className="button-primary mt-2 w-full" disabled={busy} type="submit">
              {busy && <LoaderCircle className="animate-spin" size={18} />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </>
      )}
    </div>
  )
}
