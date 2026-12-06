import type { Metadata } from 'next'
import { CartPageClient } from '@/components/CartPageClient'

export const metadata: Metadata = { title: 'Shopping Bag | Storybound' }

export default function CartPage() {
  return <main className="shell py-16 md:py-20"><CartPageClient /></main>
}
