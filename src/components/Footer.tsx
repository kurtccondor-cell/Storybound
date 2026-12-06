import Link from 'next/link'
import { BookOpen } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--navy)] text-[var(--cream)]">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 font-serif text-2xl font-semibold">
            <BookOpen size={20} /> Storybound
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">
            Thoughtful books for curious minds, selected by real readers and delivered with care.
          </p>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <div className="mt-4 grid gap-3 text-sm text-white/70">
            <Link href="/catalog">All books</Link>
            <Link href="/catalog?category=fiction">Fiction</Link>
            <Link href="/catalog?category=non-fiction">Non-fiction</Link>
          </div>
        </div>
        <div>
          <p className="footer-heading">Your Storybound</p>
          <div className="mt-4 grid gap-3 text-sm text-white/70">
            <Link href="/account">Sign in or register</Link>
            <Link href="/dashboard">Account dashboard</Link>
            <Link href="/cart">Shopping bag</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs tracking-wide text-white/45">
        © {new Date().getFullYear()} Storybound Books. Made for unhurried reading.
      </div>
    </footer>
  )
}
