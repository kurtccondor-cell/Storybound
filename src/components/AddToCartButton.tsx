'use client'

import { Check, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { useCart } from './CartProvider'

export function AddToCartButton({
  book,
  disabled,
}: {
  book: { id: string; title: string; author: string; price: number; accent: string }
  disabled?: boolean
}) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)

  return (
    <button
      type="button"
      disabled={disabled}
      className="button-primary w-full sm:w-auto"
      onClick={() => {
        add(book)
        setAdded(true)
        window.setTimeout(() => setAdded(false), 1800)
      }}
    >
      {added ? <Check size={18} /> : <ShoppingBag size={18} />}
      {disabled ? 'Out of stock' : added ? 'Added to bag' : 'Add to bag'}
    </button>
  )
}
