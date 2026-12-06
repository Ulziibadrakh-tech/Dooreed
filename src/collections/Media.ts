import type { CollectionConfig } from 'payload'
import { canEdit } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image or file', plural: 'Images & files' },
  admin: {
    group: 'Website / Вэбсайт',
    description: 'Drag photos, posters or PDFs here. Images are resized and compressed automatically. / Зураг, PDF файлаа энд чирж оруулна.',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: { read: () => true, create: canEdit, update: canEdit, delete: canEdit },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      label: 'Description (for screen readers and Google)',
      admin: { description: 'Describe what the image shows, in one short sentence.' },
    },
    { name: 'caption', type: 'text', localized: true },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    focalPoint: true,
    crop: true,
    resizeOptions: { width: 2400, withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumb', width: 480, formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'card', width: 960, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1600, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumb',
  },
}
