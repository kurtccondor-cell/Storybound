import type { Metadata } from 'next'
import { AuthPanel } from '@/components/AuthPanel'

export const metadata: Metadata = { title: 'Account | Storybound' }

export default function AccountPage() {
  return (
    <main className="auth-page">
      <AuthPanel />
    </main>
  )
}
