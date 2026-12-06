import type { CollectionConfig } from 'payload'
import { isStaff, ownerOrStaff } from '@/access/bookstore'

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: {
    useAsTitle: 'orderNumber',
    group: 'Commerce',
    defaultColumns: ['orderNumber', 'customer', 'status', 'total', 'createdAt'],
  },
  access: {
    create: ({ req }) => req.user?.collection === 'users',
    read: ownerOrStaff('customer'),
    update: ({ req }) => isStaff(req.user),
    delete: ({ req }) => isStaff(req.user),
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || req.user?.collection !== 'users') return data
        const nextData = data ?? {}
        const items = Array.isArray(nextData.items) ? nextData.items : []
        if (!items.length) throw new Error('Your cart is empty.')

        let subtotal = 0
        const normalized = []
        for (const item of items) {
          const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1))
          const bookID =
            typeof item.book === 'object' && item.book ? item.book.id : item.book
          const book = await req.payload.findByID({
            collection: 'books',
            id: bookID,
            depth: 0,
            overrideAccess: false,
            user: req.user,
          })
          if (!book || book.inventory < quantity) {
            throw new Error('One or more books are no longer available.')
          }
          subtotal += book.price * quantity
          normalized.push({
            book: book.id,
            title: book.title,
            unitPrice: book.price,
            quantity,
          })
        }
        nextData.customer = req.user.id
        nextData.items = normalized
        nextData.subtotal = Number(subtotal.toFixed(2))
        nextData.shipping = subtotal >= 50 ? 0 : 5
        nextData.total = Number((nextData.subtotal + nextData.shipping).toFixed(2))
        nextData.status = 'placed'
        nextData.orderNumber = `SB-${Date.now().toString(36).toUpperCase()}`
        return nextData
      },
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        { name: 'book', type: 'relationship', relationTo: 'books', required: true },
        { name: 'title', type: 'text', required: true, access: { create: () => false, update: () => false } },
        { name: 'unitPrice', type: 'number', required: true, access: { create: () => false, update: () => false } },
        { name: 'quantity', type: 'number', required: true, min: 1, max: 10 },
      ],
    },
    {
      name: 'shippingAddress',
      type: 'group',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 100 },
        { name: 'line1', type: 'text', required: true, maxLength: 160 },
        { name: 'line2', type: 'text', maxLength: 160 },
        { name: 'city', type: 'text', required: true, maxLength: 100 },
        { name: 'postalCode', type: 'text', required: true, maxLength: 24 },
        { name: 'country', type: 'text', required: true, maxLength: 80 },
      ],
    },
    { name: 'subtotal', type: 'number', required: true, access: { create: () => false, update: () => false } },
    { name: 'shipping', type: 'number', required: true, access: { create: () => false, update: () => false } },
    { name: 'total', type: 'number', required: true, access: { create: () => false, update: () => false } },
    {
      name: 'status',
      type: 'select',
      options: ['placed', 'processing', 'shipped', 'delivered', 'cancelled'],
      defaultValue: 'placed',
      required: true,
      access: {
        create: () => false,
        update: ({ req }) => isStaff(req.user),
      },
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
