'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type CartItem = {
  id: string
  title: string
  author: string
  price: number
  quantity: number
  accent: string
}

type CartContextValue = {
  items: CartItem[]
  count: number
  add: (item: Omit<CartItem, 'quantity'>) => void
  update: (id: string, quantity: number) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('storybound-cart') || '[]')
      if (Array.isArray(saved)) setItems(saved)
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem('storybound-cart', JSON.stringify(items))
  }, [items, ready])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      add: (item) =>
        setItems((current) => {
          const existing = current.find((entry) => entry.id === item.id)
          if (existing) {
            return current.map((entry) =>
              entry.id === item.id
                ? { ...entry, quantity: Math.min(10, entry.quantity + 1) }
                : entry,
            )
          }
          return [...current, { ...item, quantity: 1 }]
        }),
      update: (id, quantity) =>
        setItems((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) }
              : item,
          ),
        ),
      remove: (id) =>
        setItems((current) => current.filter((item) => item.id !== id)),
      clear: () => setItems([]),
    }),
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used within CartProvider.')
  return value
}
