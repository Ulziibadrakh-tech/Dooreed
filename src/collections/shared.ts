import type { Access, Field } from 'payload'

export const languagesField: Field = {
  name: 'languages',
  type: 'select',
  hasMany: true,
  required: true,
  defaultValue: ['en'],
  label: 'Published in',
  options: [
    { label: 'English', value: 'en' },
    { label: 'Монгол', value: 'mn' },
  ],
  admin: {
    position: 'sidebar',
    description: 'Tick a language once its translation is complete. Only ticked languages appear on the site and to Google.',
  },
}

export const slugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Web address, e.g. trademark-mongolia. If you change it, add a redirect from the old address.',
  },
  hooks: {
    beforeValidate: [
      ({ value }) =>
        typeof value === 'string'
          ? value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9-]+/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-|-$/g, '')
          : value,
    ],
  },
}

type U = { role?: string } | null | undefined
/** Editors may save drafts; only owners may publish. Viewers cannot change anything. */
export const updateWithApproval: Access = ({ req, data }) => {
  const role = (req.user as U)?.role
  if (role === 'owner') return true
  if (role === 'editor') return data?._status !== 'published'
  return false
}
export const createWithApproval: Access = updateWithApproval
