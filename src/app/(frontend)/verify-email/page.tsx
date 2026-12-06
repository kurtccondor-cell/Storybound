import type { Metadata } from 'next'
import { VerifyEmailClient } from '@/components/VerifyEmailClient'

export const metadata: Metadata = { title: 'Verify Email | Storybound' }

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token = '' } = await searchParams
  return (
    <main className="auth-page">
      <VerifyEmailClient token={token} />
    </main>
  )
}
