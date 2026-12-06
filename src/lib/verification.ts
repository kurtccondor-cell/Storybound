import 'server-only'

import crypto from 'node:crypto'

export const verificationExpiresAt = () =>
  new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

export const createVerificationToken = () => crypto.randomBytes(32).toString('hex')

export const hashVerificationToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex')
