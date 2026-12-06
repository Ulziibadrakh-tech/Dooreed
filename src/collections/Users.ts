import type { CollectionConfig } from 'payload'
import { isOwner, ownerField } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'User', plural: 'Users' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'role'], group: 'Firm & users / Компани, хэрэглэгч' },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    create: isOwner,
    delete: isOwner,
    read: ({ req }) => Boolean(req.user),
    update: ({ req, id }) => (req.user as { role?: string })?.role === 'owner' || req.user?.id === id,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'owner',
      access: { update: ownerField },
      options: [
        { label: 'Owner: full access, publishes', value: 'owner' },
        { label: 'Editor: writes drafts, owner publishes', value: 'editor' },
        { label: 'Viewer: read only', value: 'viewer' },
      ],
    },
  ],
}
