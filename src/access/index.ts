import type { Access, FieldAccess } from 'payload'

type U = { role?: string } | null | undefined
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)
export const isOwner: Access = ({ req }) => (req.user as U)?.role === 'owner'
export const canEdit: Access = ({ req }) => ['owner', 'editor'].includes((req.user as U)?.role || '')
export const ownerField: FieldAccess = ({ req }) => (req.user as U)?.role === 'owner'
/** Public sees published docs only; logged-in users see drafts too. */
export const publishedOrLoggedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: 'published' } })
