const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\;')

export function buildICS(o: {
  uid: string
  start: Date
  end: Date
  summary: string
  description: string
  location?: string
  organizerEmail: string
  attendeeEmail: string
  method?: 'REQUEST' | 'CANCEL'
}) {
  const method = o.method || 'REQUEST'
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DOOREED//Appointments//EN',
    `METHOD:${method}`,
    'BEGIN:VEVENT',
    `UID:${o.uid}@dooreed.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(o.start)}`,
    `DTEND:${fmt(o.end)}`,
    `SUMMARY:${esc(o.summary)}`,
    `DESCRIPTION:${esc(o.description)}`,
    o.location ? `LOCATION:${esc(o.location)}` : '',
    `ORGANIZER;CN=DOOREED:mailto:${o.organizerEmail}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;RSVP=TRUE:mailto:${o.attendeeEmail}`,
    `STATUS:${method === 'CANCEL' ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n')
}
