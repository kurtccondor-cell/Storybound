import Image from 'next/image'
import type { Book } from '@/payload-types'

const accentClasses: Record<string, string> = {
  navy: 'from-[#172a46] to-[#0b1729]',
  terracotta: 'from-[#b86247] to-[#6d3027]',
  sage: 'from-[#6f806f] to-[#35473e]',
  gold: 'from-[#c79b4b] to-[#745423]',
  plum: 'from-[#76506a] to-[#3e2638]',
}

export function BookCover({
  book,
  priority = false,
}: {
  book: Book
  priority?: boolean
}) {
  const cover = typeof book.cover === 'object' && book.cover ? book.cover : null
  if (cover?.url) {
    return (
      <Image
        src={cover.url}
        alt={cover.alt || `Cover of ${book.title}`}
        fill
        priority={priority}
        sizes="(max-width: 640px) 55vw, (max-width: 1024px) 30vw, 240px"
        className="object-cover"
      />
    )
  }

  const accent = book.accent || 'navy'
  return (
    <div className={`book-cover-fallback bg-gradient-to-br ${accentClasses[accent] || accentClasses.navy}`}>
      <div className="h-px w-12 bg-white/45" />
      <p className="font-serif text-[clamp(1.3rem,3vw,2rem)] leading-tight">{book.title}</p>
      <p className="text-[10px] uppercase tracking-[0.24em] text-white/65">{book.author}</p>
      <div className="mt-auto h-px w-12 bg-white/45" />
    </div>
  )
}
