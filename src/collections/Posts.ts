import type { CollectionConfig } from 'payload'
import { isOwner, publishedOrLoggedIn } from '../access'
import { revalidateAfterDelete, revalidateAll } from '../hooks/revalidate'
import { postPath } from '../lib/site'
import { createWithApproval, languagesField, slugField, updateWithApproval } from './shared'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Articles' },
  admin: {
    useAsTitle: 'title',
    description: 'News and insights. Click "Create new" to write one. Save a draft any time; press Publish when it is ready. / Нийтлэл, мэдээ.',
    group: 'Website / Вэбсайт',
    defaultColumns: ['title', 'publishedAt', 'languages', '_status'],
    listSearchableFields: ['title', 'slug'],
    livePreview: {
      url: ({ data, locale }) =>
        `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/preview?path=${encodeURIComponent(postPath(locale?.code === 'mn' ? 'mn' : 'en', data?.slug || ''))}`,
    },
    preview: (doc, { locale }) =>
      `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/preview?path=${encodeURIComponent(postPath(locale === 'mn' ? 'mn' : 'en', (doc?.slug as string) || ''))}`,
  },
  access: { read: publishedOrLoggedIn, create: createWithApproval, update: updateWithApproval, delete: isOwner },
  defaultSort: '-publishedAt',
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 50 },
  hooks: { afterChange: [revalidateAll], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField,
    languagesField,
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, admin: { position: 'sidebar' } },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: { position: 'sidebar', description: 'Internal keywords for filtering. Not shown as separate pages.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Article',
          fields: [
            { name: 'excerpt', type: 'textarea', localized: true, admin: { description: 'One or two sentences shown in lists and to Google.' } },
            { name: 'featuredImage', type: 'upload', relationTo: 'media' },
            { name: 'content', type: 'richText', localized: true },
          ],
        },
      ],
    },
  ],
}
