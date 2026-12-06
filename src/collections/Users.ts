import type { CollectionConfig } from 'payload'
import { isStaff } from '@/access/bookstore'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    verify: false,
  },
  admin: {
    useAsTitle: 'email',
    group: 'Commerce',
    defaultColumns: ['name', 'email', 'role', 'emailVerified', 'createdAt'],
    listSearchableFields: ['name', 'email'],
  },
  access: {
    create: () => true,
    read: ({ req }) => {
      if (isStaff(req.user)) return true
      if (req.user?.collection === 'users') {
        return { id: { equals: req.user.id } }
      }
      return false
    },
    update: ({ req }) => {
      if (isStaff(req.user)) return true
      if (req.user?.collection === 'users') {
        return { id: { equals: req.user.id } }
      }
      return false
    },
    delete: ({ req }) => isStaff(req.user),
    admin: ({ req }) => req.user?.collection === 'admins',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Customer', value: 'customer' },
        { label: 'Administrator', value: 'admin' },
      ],
      defaultValue: 'customer',
      required: true,
      saveToJWT: true,
      access: {
        create: ({ req }) => isStaff(req.user),
        update: ({ req }) => isStaff(req.user),
      },
    },
    {
      name: 'emailVerified',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: ({ req }) => isStaff(req.user),
        update: ({ req }) => isStaff(req.user),
      },
    },
    {
      name: 'verificationTokenHash',
      type: 'text',
      hidden: true,
      access: {
        read: () => false,
        create: () => false,
        update: () => false,
      },
    },
    {
      name: 'verificationExpiresAt',
      type: 'date',
      hidden: true,
      access: {
        read: () => false,
        create: () => false,
        update: () => false,
      },
    },
  ],
  timestamps: true,
}
