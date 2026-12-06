import type { CollectionConfig } from 'payload'
import { canEdit, isLoggedIn } from '../access'
import { sendBookingEmails } from '../lib/bookingEmail'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Appointment', plural: 'Appointments' },
  admin: {
    useAsTitle: 'name',
    group: 'Inbox / Ирсэн',
    defaultColumns: ['start', 'name', 'consultationType', 'status'],
    description: 'Consultations booked through the website. Change the status to confirm, move or cancel; the client is emailed automatically.',
    listSearchableFields: ['name', 'email', 'company'],
  },
  access: { read: isLoggedIn, create: () => false, update: canEdit, delete: canEdit },
  defaultSort: '-start',
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== 'update' || req.context?.skipEmail) return doc
        const moved = previousDoc?.start !== doc.start
        if (previousDoc?.status !== doc.status || moved) {
          await sendBookingEmails({ req, booking: doc, event: moved && doc.status !== 'cancelled' ? 'moved' : doc.status })
        }
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Requested', value: 'requested' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Completed', value: 'completed' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'start', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', timeIntervals: 15 } } },
        { name: 'end', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', timeIntervals: 15 } } },
      ],
    },
    { name: 'consultationType', type: 'relationship', relationTo: 'consultation-types', required: true },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'company', type: 'text' }] },
    { type: 'row', fields: [{ name: 'email', type: 'email', required: true }, { name: 'phone', type: 'text' }] },
    { type: 'row', fields: [{ name: 'country', type: 'text' }, { name: 'clientTimezone', type: 'text', admin: { readOnly: true } }] },
    { name: 'topic', type: 'textarea', label: 'What they would like to discuss' },
    { name: 'meetingLink', type: 'text', admin: { description: 'Video link sent to the client when you confirm.' } },
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'manageToken', type: 'text', admin: { hidden: true }, access: { read: () => false } },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal notes, never shown to the client.' } },
  ],
}
