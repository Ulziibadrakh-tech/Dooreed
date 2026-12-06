import type { GlobalConfig } from 'payload'
import { canEdit } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Firm details & social media',
  admin: { group: 'Firm & users / Компани, хэрэглэгч', description: 'Email, phone, address, social media and notices used across the whole site. / Компанийн холбоо барих мэдээлэл, сошиал хаягууд.' },
  access: { read: () => true, update: canEdit },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'firmName', type: 'text', label: 'Firm name', defaultValue: 'DOOREED LLC' },
            { type: 'row', fields: [{ name: 'email', type: 'email', defaultValue: 'ip@dooreed.com' }, { name: 'phone', type: 'text' }] },
            { name: 'address', type: 'textarea', label: 'Office address', localized: true, admin: { description: 'Shown on the Contact page and in the footer. Write it in each language.' } },
            { name: 'mapUrl', type: 'text', label: 'Google Maps link' },
            { name: 'officeHours', type: 'text', label: 'Office hours', localized: true, defaultValue: 'Monday to Friday, 9:00 to 18:00 (Ulaanbaatar time)' },
            {
              name: 'notifyEmail',
              type: 'email',
              label: 'Send notifications to',
              admin: { description: 'Where new enquiries and appointment requests are sent. Defaults to the email above.' },
            },
          ],
        },
        {
          label: 'Social media',
          description: 'Shown as icons in the footer and on the Contact page. Leave a field empty to hide that icon.',
          fields: [
            { name: 'facebook', type: 'text', label: 'Facebook link', defaultValue: 'https://www.facebook.com/dooreed' },
            { name: 'linkedin', type: 'text', label: 'LinkedIn page link', defaultValue: 'https://www.linkedin.com/company/dooreed-ip/' },
            { name: 'medium', type: 'text', label: 'Medium blog link (optional)', defaultValue: 'https://dooreed.medium.com' },
            { name: 'instagram', type: 'text', label: 'Instagram link', defaultValue: 'https://www.instagram.com/dooreed_ip/' },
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
