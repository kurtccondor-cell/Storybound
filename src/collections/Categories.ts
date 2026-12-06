import type { CollectionConfig } from 'payload'
import { staffOnly } from '@/access/bookstore'
import {
  revalidateCatalogChange,
  revalidateCatalogDelete,
} from '@/lib/cache-tags'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'slug', 'description'],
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
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'description', type: 'textarea', maxLength: 220 },
  ],
  timestamps: true,
}
