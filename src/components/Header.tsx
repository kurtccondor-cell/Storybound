'use client'

import Link from 'next/link'
import { BookOpen, Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { ThemeToggle } from './ThemeToggle'
import { useCart } from './CartProvider'

export function Header() {
  const [open, setOpen] = useState(false)
  const { count } = useCart()

  return (
    <header className="site-header">
      <div className="shell flex h-20 items-center justify-between gap-6">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark"><BookOpen size={19} /></span>
          <span>Storybound</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <Link href="/catalog" className="nav-link">Browse</Link>
          <Link href="/catalog?category=fiction" className="nav-link">Fiction</Link>
          <Link href="/catalog?category=non-fiction" className="nav-link">Non-fiction</Link>
          <Link href="/#our-story" className="nav-link">Our story</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/account" className="icon-button" aria-label="Account">
            <UserRound size={18} />
          </Link>
          <Link href="/cart" className="icon-button relative" aria-label={`Cart with ${count} items`}>
            <ShoppingBag size={18} />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>
          <button
            type="button"
            className="icon-button md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link href="/catalog" onClick={() => setOpen(false)}>Browse all books</Link>
          <Link href="/catalog?category=fiction" onClick={() => setOpen(false)}>Fiction</Link>
          <Link href="/catalog?category=non-fiction" onClick={() => setOpen(false)}>Non-fiction</Link>
          <Link href="/dashboard" onClick={() => setOpen(false)}>My dashboard</Link>
        </nav>
      )}
    </header>
  )
}
