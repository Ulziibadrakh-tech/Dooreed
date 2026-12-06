import type { GlobalConfig } from 'payload'
import { canEdit } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Firm details',
  admin: { group: 'Settings', description: 'Contact details and notices used across the whole site.' },
  access: { read: () => true, update: canEdit },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'firmName', type: 'text', defaultValue: 'DOOREED LLC' },
            { type: 'row', fields: [{ name: 'email', type: 'email', defaultValue: 'ip@dooreed.com' }, { name: 'phone', type: 'text' }] },
            { name: 'address', type: 'textarea', localized: true },
            { name: 'mapUrl', type: 'text', label: 'Google Maps link' },
            { name: 'officeHours', type: 'text', localized: true, defaultValue: 'Monday to Friday, 9:00 to 18:00 (Ulaanbaatar time)' },
            {
              name: 'notifyEmail',
              type: 'email',
              admin: { description: 'Where new enquiries and appointment requests are sent. Defaults to the email above.' },
            },
          ],
        },
        {
          label: 'Social',
          fields: [
            { name: 'facebook', type: 'text', defaultValue: 'https://www.facebook.com/dooreed' },
            { name: 'linkedin', type: 'text' },
            { name: 'medium', type: 'text', defaultValue: 'https://dooreed.medium.com' },
          ],
        },
        {
          label: 'Notice banner',
          description: 'A thin banner at the top of every page, e.g. holiday closures.',
          fields: [
            { name: 'noticeEnabled', type: 'checkbox', label: 'Show banner' },
            { name: 'noticeText', type: 'text', localized: true },
            { name: 'noticeHref', type: 'text', label: 'Banner link (optional)' },
          ],
        },
        {
          label: 'Search & sharing',
          fields: [
            { name: 'defaultDescription', type: 'textarea', localized: true },
            { name: 'defaultShareImage', type: 'upload', relationTo: 'media' },
            { name: 'googleVerification', type: 'text', label: 'Google Search Console verification code' },
          ],
        },
      ],
    },
  ],
}
