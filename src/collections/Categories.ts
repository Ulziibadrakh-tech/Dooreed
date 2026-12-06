import type { CollectionConfig } from 'payload'
import { canEdit } from '../access'
import { revalidateAll } from '../hooks/revalidate'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Category', plural: 'Categories' },
  admin: { useAsTitle: 'title', group: 'Advanced / Нэмэлт', defaultColumns: ['title', 'slug'] },
  access: { read: () => true, create: canEdit, update: canEdit, delete: canEdit },
  hooks: { afterChange: [revalidateAll] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    { name: 'description', type: 'textarea', localized: true },
  ],
}
