import type { CollectionConfig, Where } from 'payload'
import { isStaff } from '@/access/bookstore'
import {
  revalidateCatalogChange,
  revalidateCatalogDelete,
} from '@/lib/cache-tags'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'headline',
    group: 'Commerce',
    defaultColumns: ['headline', 'book', 'rating', 'status', 'customer'],
  },
  access: {
    create: ({ req }) => req.user?.collection === 'users',
    read: ({ req }) => {
      if (isStaff(req.user)) return true
      if (req.user?.collection === 'users') {
        const ownOrApproved: Where = {
          or: [
            { status: { equals: 'approved' } } as Where,
            { customer: { equals: req.user.id } } as Where,
          ],
        }
        return ownOrApproved
      }
      return { status: { equals: 'approved' } }
    },
    update: ({ req }) => {
      if (isStaff(req.user)) return true
      if (req.user?.collection === 'users') {
        const ownPending: Where = {
          and: [
            { customer: { equals: req.user.id } } as Where,
            { status: { equals: 'pending' } } as Where,
          ],
        }
        return ownPending
      }
      return false
    },
    delete: ({ req }) => {
      if (isStaff(req.user)) return true
      if (req.user?.collection === 'users') {
        return { customer: { equals: req.user.id } }
      }
      return false
    },
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user?.collection === 'users') {
          data.customer = req.user.id
          data.status = 'pending'
        }
        return data
      },
    ],
    afterChange: [revalidateCatalogChange],
    afterDelete: [revalidateCatalogDelete],
  },
  fields: [
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: 'book',
      type: 'relationship',
      relationTo: 'books',
      required: true,
      index: true,
    },
    { name: 'rating', type: 'number', required: true, min: 1, max: 5 },
    { name: 'headline', type: 'text', required: true, maxLength: 100 },
    { name: 'body', type: 'textarea', required: true, maxLength: 1200 },
    {
      name: 'status',
      type: 'select',
      options: ['pending', 'approved', 'rejected'],
      defaultValue: 'pending',
      required: true,
      access: {
        create: ({ req }) => isStaff(req.user),
        update: ({ req }) => isStaff(req.user),
      },
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
