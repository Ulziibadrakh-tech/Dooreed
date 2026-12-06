import type { CollectionConfig } from 'payload'
import { canEdit } from '../access'

export const ConsultationTypes: CollectionConfig = {
  slug: 'consultation-types',
  labels: { singular: 'Consultation type', plural: 'Consultation types' },
  admin: {
    useAsTitle: 'title',
    group: 'Booking setup / Цаг захиалгын тохиргоо',
    defaultColumns: ['title', 'durationMinutes', 'mode', 'active'],
    description: 'The kinds of meeting visitors can book.',
  },
  access: { read: () => true, create: canEdit, update: canEdit, delete: canEdit },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'description', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'durationMinutes', type: 'number', required: true, defaultValue: 30, min: 15, max: 180, label: 'Length (minutes)' },
        {
          name: 'mode',
          type: 'select',
          required: true,
          defaultValue: 'video',
          options: [
            { label: 'Video call', value: 'video' },
            { label: 'Phone call', value: 'phone' },
            { label: 'In person at the office', value: 'office' },
          ],
        },
        { name: 'price', type: 'text', localized: true, admin: { description: 'Optional, e.g. "Free" or "150,000 MNT".' } },
      ],
    },
    { name: 'meetingLink', type: 'text', admin: { description: 'Optional fixed video link sent in the confirmation (Zoom, Google Meet, Teams).' } },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
