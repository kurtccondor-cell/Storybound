import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Book } from '@/payload-types'
import { BookCover } from './BookCover'

export function BookCard({ book }: { book: Book }) {
  const category =
    typeof book.category === 'object' && book.category
      ? book.category.name
      : 'Book'
  return (
    <article className="group">
      <Link href={`/books/${book.slug}`} className="block">
        <div className="book-card-cover">
          <BookCover book={book} />
          <span className="book-card-arrow"><ArrowUpRight size={18} /></span>
        </div>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
          {category}
        </p>
        <h3 className="mt-1 font-serif text-2xl leading-tight text-[var(--ink)] transition-colors group-hover:text-[var(--rust)]">
          {book.title}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-3 text-sm">
          <span className="text-[var(--muted)]">{book.author}</span>
          <span className="font-bold">${book.price.toFixed(2)}</span>
        </div>
      </Link>
    </article>
  )
}
