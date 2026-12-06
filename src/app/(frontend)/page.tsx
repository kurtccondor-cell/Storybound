import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookHeart, PackageCheck, Sparkles } from 'lucide-react'
import { BookCard } from '@/components/BookCard'
import { getCatalog } from '@/lib/catalog'

export default async function HomePage() {
  const { books, categories } = await getCatalog()
  const featured = books.filter((book) => book.featured).slice(0, 4)
  const displayBooks = featured.length ? featured : books.slice(0, 4)

  return (
    <main>
      <section className="hero">
        <Image
          src="/images/storybound-hero.png"
          alt="An open book beside a stack of clothbound books under a reading lamp"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[65%_center]"
        />
        <div className="hero-overlay" />
        <div className="shell relative z-10 flex min-h-[710px] items-center py-24">
          <div className="max-w-2xl text-[var(--cream)]">
            <p className="eyebrow text-[#e7c989]"><Sparkles size={14} /> Independent bookselling, reimagined</p>
            <h1 className="mt-6 font-serif text-[clamp(4rem,9vw,7.8rem)] leading-[.84] tracking-[-.045em]">
              Find the book<br />that finds <em className="font-normal text-[#e7c989]">you.</em>
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-8 text-white/72">
              A considered collection of stories, ideas, and beautiful editions—selected for readers who still believe the right book can change everything.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link className="button-light" href="/catalog">Browse the collection <ArrowRight size={17} /></Link>
              <Link className="button-ghost-light" href="#our-story">Our philosophy</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-24">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The books on our nightstand</p>
            <h2 className="mt-3 font-serif text-5xl md:text-6xl">Books worth lingering over</h2>
          </div>
          <Link href="/catalog" className="text-link">See the full shelf <ArrowRight size={16} /></Link>
        </div>
        {displayBooks.length ? (
          <div className="book-grid mt-12">
            {displayBooks.map((book) => <BookCard book={book} key={book.id} />)}
          </div>
        ) : (
          <div className="empty-state mt-12">
            <BookHeart className="mx-auto text-[var(--rust)]" size={36} />
            <h3 className="mt-4 font-serif text-3xl">The first shelf is being curated</h3>
            <p className="mt-2 text-[var(--muted)]">Add books in the staff area or Payload admin to begin.</p>
          </div>
        )}
      </section>

      <section className="bg-[var(--wash)] py-20">
        <div className="shell">
          <p className="eyebrow justify-center">Browse by curiosity</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {categories.length ? categories.map((category) => (
              <Link className="category-pill" href={`/catalog?category=${category.slug}`} key={category.id}>
                {category.name}
              </Link>
            )) : ['Fiction', 'Non-fiction', 'Poetry', 'History', 'Essays'].map((category) => (
              <span className="category-pill opacity-60" key={category}>{category}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="our-story" className="shell grid items-center gap-12 py-24 lg:grid-cols-2">
        <div className="story-panel">
          <span className="story-number">01</span>
          <div>
            <p className="eyebrow text-[#e7c989]">Why Storybound</p>
            <h2 className="mt-4 max-w-lg font-serif text-5xl leading-[.98] text-white md:text-6xl">
              Less scrolling.<br />More discovering.
            </h2>
          </div>
        </div>
        <div className="lg:pl-10">
          <p className="font-serif text-3xl leading-snug">
            We built Storybound as an antidote to endless recommendation engines: a smaller, more human collection shaped by taste, conversation, and genuine enthusiasm.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div><BookHeart className="text-[var(--rust)]" /><h3 className="mt-4 font-bold">Humanly curated</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Every title earns its place on our shelf.</p></div>
            <div><PackageCheck className="text-[var(--rust)]" /><h3 className="mt-4 font-bold">Carefully delivered</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Free shipping on orders over $50.</p></div>
          </div>
          <Link href="/catalog" className="text-link mt-9">Find your next read <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  )
}
