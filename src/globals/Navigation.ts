import type { GlobalConfig } from 'payload'
import { canEdit } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

const item = [
  { name: 'label', type: 'text' as const, localized: true, required: true },
  { name: 'href', type: 'text' as const, required: true },
]

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus',
  admin: { group: 'Website / Вэбсайт', description: 'The top menu and the footer links.' },
  access: { read: () => true, update: canEdit },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'header', type: 'array', label: 'Top menu', fields: item },
    { name: 'headerCta', type: 'group', label: 'Top menu button', fields: item.map((f) => ({ ...f, required: false })) },
    {
      name: 'footerColumns',
      type: 'array',
      label: 'Footer columns',
      maxRows: 4,
      fields: [{ name: 'title', type: 'text', localized: true }, { name: 'links', type: 'array', fields: item }],
    },
    { name: 'footerNote', type: 'textarea', localized: true },
  ],
}
