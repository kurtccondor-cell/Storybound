'use client'

import Link from 'next/link'
import { CheckCircle2, LoaderCircle, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'

export function VerifyEmailClient({ token }: { token: string }) {
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Verifying your email…')

  useEffect(() => {
    let active = true
    fetch('/api/app-auth/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => ({ ok: response.ok, data: await response.json() }))
      .then(({ ok, data }) => {
        if (!active) return
        setState(ok ? 'success' : 'error')
        setMessage(data.message || data.error)
      })
      .catch(() => {
        if (active) {
          setState('error')
          setMessage('We could not verify this email. Please request a new link.')
        }
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <div className="auth-card text-center">
      {state === 'loading' && <LoaderCircle className="mx-auto animate-spin text-[var(--rust)]" size={42} />}
      {state === 'success' && <CheckCircle2 className="mx-auto text-emerald-600" size={42} />}
      {state === 'error' && <XCircle className="mx-auto text-red-600" size={42} />}
      <h1 className="mt-5 font-serif text-4xl">
        {state === 'loading' ? 'One moment' : state === 'success' ? 'Email verified' : 'Link problem'}
      </h1>
      <p className="mt-3 leading-7 text-[var(--muted)]">{message}</p>
      <Link className="button-primary mt-7" href="/account">
        {state === 'success' ? 'Sign in' : 'Return to account'}
      </Link>
    </div>
  )
}
