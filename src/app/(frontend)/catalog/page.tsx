import type { Metadata } from 'next'
import { CatalogClient } from '@/components/CatalogClient'
import { getCatalog } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Browse Books | Storybound',
  description: 'Search Storybound’s thoughtful collection by title, author, and category.',
}

export default async function CatalogPage() {
  const { books, categories } = await getCatalog()
  return (
    <main className="shell py-16 md:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">The full shelf</p>
        <h1 className="mt-4 font-serif text-6xl md:text-7xl">Books for every kind of curious</h1>
        <p className="mt-5 text-lg leading-8 text-[var(--muted)]">
          Search a focused collection of fiction, ideas, history, poetry, and enduring favorites.
        </p>
      </div>
      <div className="mt-12">
        <CatalogClient books={books} categories={categories} />
      </div>
    </main>
  )
}
