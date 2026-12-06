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
    description: 'The pages of the website: home, services, about, contact. Open one to edit its sections. Switch English / Монгол with the language menu at the top. / Вэбсайтын хуудсууд.',
    group: 'Website / Вэбсайт',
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
          label: 'Sections / Хэсгүүд',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Page sections',
              labels: { singular: 'Section', plural: 'Sections' },
              blocks: pageBlocks.map((b) => ({ ...b, admin: { ...b.admin, components: { ...b.admin?.components, Label: '/admin/BlockLabel#BlockLabel' } } })),
              admin: { initCollapsed: true, description: 'Each row is one section of the page, top to bottom. Click a row to edit it, drag ⠿ to reorder, or press "Add Section" to add a new one.' },
            },
          ],
        },
      ],
    },
  ],
}
