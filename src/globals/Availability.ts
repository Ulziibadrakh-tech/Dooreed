import type { GlobalConfig } from 'payload'
import { canEdit } from '../access'

const time = (name: string, label: string, def: string) => ({
  name,
  type: 'text' as const,
  label,
  defaultValue: def,
  required: true,
  validate: (v: unknown) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? true : 'Use 24-hour time, e.g. 09:00'),
})

export const Availability: GlobalConfig = {
  slug: 'availability',
  label: 'Booking hours',
  admin: {
    group: 'Booking setup / Цаг захиалгын тохиргоо',
    description: 'When clients can book consultations. All times are Ulaanbaatar time; visitors see them converted to their own time zone.',
  },
  access: { read: () => true, update: canEdit },
  fields: [
    { name: 'bookingEnabled', type: 'checkbox', defaultValue: true, label: 'Accept online bookings' },
    {
      name: 'weekly',
      type: 'array',
      label: 'Weekly hours',
      admin: { description: 'One row per block of time. Add two rows for a day with a lunch break.' },
      defaultValue: [1, 2, 3, 4, 5].flatMap((d) => [
        { day: String(d), from: '10:00', to: '12:30' },
        { day: String(d), from: '14:00', to: '17:30' },
      ]),
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'day',
              type: 'select',
              required: true,
              options: [
                { label: 'Monday', value: '1' },
                { label: 'Tuesday', value: '2' },
                { label: 'Wednesday', value: '3' },
                { label: 'Thursday', value: '4' },
                { label: 'Friday', value: '5' },
                { label: 'Saturday', value: '6' },
                { label: 'Sunday', value: '0' },
              ],
            },
            time('from', 'From', '10:00'),
            time('to', 'To', '17:00'),
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'slotStep', type: 'number', defaultValue: 30, min: 15, max: 120, label: 'Start times every (minutes)' },
        { name: 'bufferMinutes', type: 'number', defaultValue: 15, min: 0, max: 120, label: 'Gap between meetings (minutes)' },
        { name: 'minNoticeHours', type: 'number', defaultValue: 24, min: 0, label: 'Minimum notice (hours)' },
        { name: 'maxDaysAhead', type: 'number', defaultValue: 45, min: 1, max: 365, label: 'Bookable days ahead' },
      ],
    },
    {
      name: 'autoConfirm',
      type: 'checkbox',
      defaultValue: false,
      label: 'Confirm bookings automatically',
      admin: { description: 'If off, each booking arrives as a request and the client is told it will be confirmed shortly.' },
    },
    {
      name: 'closedDates',
      type: 'array',
      label: 'Closed days',
      admin: { description: 'Public holidays (Tsagaan Sar, Naadam), travel or leave.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'from', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
            { name: 'to', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' }, description: 'Leave empty for a single day.' } },
            { name: 'reason', type: 'text' },
          ],
        },
      ],
    },
  ],
}
