import type { Access } from 'payload'

type AppUser = {
  collection?: string
  id?: string | number
  role?: string
}

export const isCMSAdmin = (user: AppUser | null | undefined) =>
  user?.collection === 'admins'

export const isAppAdmin = (user: AppUser | null | undefined) =>
  user?.collection === 'users' && user.role === 'admin'

export const isStaff = (user: AppUser | null | undefined) =>
  isCMSAdmin(user) || isAppAdmin(user)

export const staffOnly: Access = ({ req }) => isStaff(req.user as AppUser)

export const appUserOnly: Access = ({ req }) =>
  req.user?.collection === 'users'

export const ownerOrStaff =
  (ownerField = 'customer'): Access =>
  ({ req }) => {
    const user = req.user as AppUser | null
    if (isStaff(user)) return true
    if (user?.collection !== 'users' || user.id == null) return false
    return { [ownerField]: { equals: user.id } }
  }
