import type { CollectionConfig } from 'payload'
import { staffOnly } from '@/access/bookstore'
import {
  revalidateCatalogChange,
  revalidateCatalogDelete,
} from '@/lib/cache-tags'

export const Books: CollectionConfig = {
  slug: 'books',
  admin: {
    useAsTitle: 'title',
    group: 'Catalog',
    defaultColumns: ['title', 'author', 'price', 'inventory', 'featured'],
    listSearchableFields: ['title', 'author', 'isbn'],
  },
  access: {
    read: () => true,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  hooks: {
    afterChange: [revalidateCatalogChange],
    afterDelete: [revalidateCatalogDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    { name: 'author', type: 'text', required: true, maxLength: 120, index: true },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      admin: { position: 'sidebar' },
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 0,
      admin: { step: 0.01, position: 'sidebar' },
    },
    {
      name: 'inventory',
      type: 'number',
      required: true,
      min: 0,
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'isbn', type: 'text', required: true, unique: true, index: true },
    { name: 'description', type: 'textarea', required: true, maxLength: 1600 },
    { name: 'publishedYear', type: 'number', min: 1000, max: 2100 },
    {
      name: 'accent',
      type: 'select',
      options: ['navy', 'terracotta', 'sage', 'gold', 'plum'],
      defaultValue: 'navy',
      admin: { position: 'sidebar' },
    },
  ],
  timestamps: true,
}
