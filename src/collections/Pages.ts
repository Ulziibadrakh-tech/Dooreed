import type { CollectionConfig } from 'payload'
import { isOwner, publishedOrLoggedIn } from '../access'
import { pageBlocks } from '../blocks/config'
import { revalidateAfterDelete, revalidateAll } from '../hooks/revalidate'
import { pagePath } from '../lib/site'
import { createWithApproval, languagesField, slugField, updateWithApproval } from './shared'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'languages', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, locale }) => {
        const l = locale?.code === 'mn' ? 'mn' : 'en'
        return `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/preview?path=${encodeURIComponent(pagePath(l, data?.slug || 'home'))}`
      },
    },
    preview: (doc, { locale }) =>
      `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/api/preview?path=${encodeURIComponent(pagePath(locale === 'mn' ? 'mn' : 'en', (doc?.slug as string) || 'home'))}`,
  },
  access: { read: publishedOrLoggedIn, create: createWithApproval, update: updateWithApproval, delete: isOwner },
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 50 },
  hooks: { afterChange: [revalidateAll], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, admin: { description: 'Name of the page in menus and the browser tab.' } },
    slugField,
    languagesField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Sections',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: pageBlocks,
              admin: { initCollapsed: true, description: 'Add, reorder or remove the sections of this page.' },
            },
          ],
        },
      ],
    },
  ],
}
