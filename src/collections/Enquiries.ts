import type { CollectionConfig } from 'payload'
import { canEdit, isLoggedIn } from '../access'

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    group: 'Inbox',
    defaultColumns: ['name', 'subject', 'status', 'createdAt'],
    description: 'Messages sent through the website contact form.',
  },
  access: { read: isLoggedIn, create: () => false, update: canEdit, delete: canEdit },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'company', type: 'text' }] },
    { type: 'row', fields: [{ name: 'email', type: 'email', required: true }, { name: 'phone', type: 'text' }] },
    { type: 'row', fields: [{ name: 'country', type: 'text' }, { name: 'subject', type: 'text' }] },
    { name: 'message', type: 'textarea', required: true },
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'page', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal notes, never shown to the client.' } },
  ],
}
