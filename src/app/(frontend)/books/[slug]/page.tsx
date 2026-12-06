import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Star } from 'lucide-react'
import { AddToCartButton } from '@/components/AddToCartButton'
import { BookCover } from '@/components/BookCover'
import { ReviewForm } from '@/components/ReviewForm'
import { getBookBySlug, getCatalog, getReviewsForBook } from '@/lib/catalog'

export async function generateStaticParams() {
  const { books } = await getCatalog()
  return books.map((book) => ({ slug: book.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const book = await getBookBySlug(slug)
  if (!book) return { title: 'Book not found | Storybound' }
  return {
    title: `${book.title} by ${book.author} | Storybound`,
    description: book.description.slice(0, 155),
  }
}

export default async function BookPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const book = await getBookBySlug(slug)
  if (!book) notFound()
  const reviews = await getReviewsForBook(book.id, slug)
  const category =
    typeof book.category === 'object' && book.category ? book.category.name : 'Book'

  return (
    <main>
      <section className="book-detail-hero">
        <div className="shell grid items-center gap-12 py-16 lg:grid-cols-[.75fr_1.25fr] lg:py-24">
          <div className="relative mx-auto aspect-[2/3] w-full max-w-[390px] overflow-hidden rounded-sm shadow-2xl">
            <BookCover book={book} priority />
          </div>
          <div>
            <p className="eyebrow">{category}</p>
            <h1 className="mt-5 max-w-3xl font-serif text-6xl leading-[.92] md:text-8xl">{book.title}</h1>
            <p className="mt-5 text-xl text-[var(--muted)]">by {book.author}</p>
            <p className="mt-8 max-w-2xl text-lg leading-8">{book.description}</p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <span className="font-serif text-4xl">${book.price.toFixed(2)}</span>
              <AddToCartButton
                disabled={book.inventory < 1}
                book={{
                  id: String(book.id),
                  title: book.title,
                  author: book.author,
                  price: book.price,
                  accent: book.accent || 'navy',
                }}
              />
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
              {book.isbn && <span>ISBN {book.isbn}</span>}
              {book.publishedYear && <span>Published {book.publishedYear}</span>}
              <span>{book.inventory > 0 ? `${book.inventory} in stock` : 'Currently unavailable'}</span>
            </div>
          </div>
        </div>
      </section>
      <section className="shell grid gap-12 py-20 lg:grid-cols-[1fr_.8fr]">
        <div>
          <p className="eyebrow">Reader notes</p>
          <h2 className="mt-3 font-serif text-5xl">What readers are saying</h2>
          <div className="mt-8 grid gap-5">
            {reviews.length ? reviews.map((review) => {
              const customer = typeof review.customer === 'object' && review.customer ? review.customer : null
              return (
                <article className="review-card" key={review.id}>
                  <div className="flex text-[var(--gold)]">
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} size={15} fill={index < review.rating ? 'currentColor' : 'none'} />)}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl">{review.headline}</h3>
                  <p className="mt-2 leading-7 text-[var(--muted)]">{review.body}</p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wider">— {customer?.name || 'Verified reader'}</p>
                </article>
              )
            }) : (
              <div className="empty-state"><p>No published reviews yet. Be the first to leave a note.</p></div>
            )}
          </div>
        </div>
        <ReviewForm bookID={String(book.id)} />
      </section>
    </main>
  )
}
