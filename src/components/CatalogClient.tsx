'use client'

import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Book, Category } from '@/payload-types'
import { BookCard } from './BookCard'

export function CatalogClient({
  books,
  categories,
}: {
  books: Book[]
  categories: Category[]
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('featured')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return [...books]
      .filter((book) => {
        const categorySlug =
          typeof book.category === 'object' && book.category
            ? book.category.slug
            : ''
        return (
          (category === 'all' || categorySlug === category) &&
          (!term ||
            book.title.toLowerCase().includes(term) ||
            book.author.toLowerCase().includes(term))
        )
      })
      .sort((a, b) => {
        if (sort === 'price-low') return a.price - b.price
        if (sort === 'price-high') return b.price - a.price
        if (sort === 'title') return a.title.localeCompare(b.title)
        return Number(b.featured) - Number(a.featured)
      })
  }, [books, category, query, sort])

  return (
    <>
      <div className="catalog-toolbar">
        <label className="search-field">
          <Search size={18} />
          <span className="sr-only">Search books</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or author"
          />
        </label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option value={item.slug} key={item.id}>{item.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort books">
          <option value="featured">Featured first</option>
          <option value="title">Title A–Z</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
      </div>
      <p className="mb-8 text-sm text-[var(--muted)]">{filtered.length} books found</p>
      {filtered.length ? (
        <div className="book-grid">
          {filtered.map((book) => <BookCard book={book} key={book.id} />)}
        </div>
      ) : (
        <div className="empty-state">
          <h2 className="font-serif text-3xl">No books found</h2>
          <p className="mt-2 text-[var(--muted)]">Try another title, author, or category.</p>
        </div>
      )}
    </>
  )
}
