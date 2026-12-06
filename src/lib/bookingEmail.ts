import type { PayloadRequest } from 'payload'
import { buildICS } from './ics'

type Booking = {
  id: string | number
  name: string
  email: string
  company?: string | null
  phone?: string | null
  country?: string | null
  topic?: string | null
  start: string
  end: string
  status: string
  locale?: string | null
  clientTimezone?: string | null
  meetingLink?: string | null
  consultationType: unknown
}

const T = {
  en: {
    requested: { subject: 'We have received your consultation request', lead: 'Thank you for your request. We will confirm the appointment by email shortly.' },
    confirmed: { subject: 'Your consultation with DOOREED is confirmed', lead: 'We are pleased to confirm your consultation.' },
    moved: { subject: 'Your consultation with DOOREED has been rescheduled', lead: 'Please note the new time of your consultation.' },
    cancelled: { subject: 'Your consultation with DOOREED has been cancelled', lead: 'Your consultation has been cancelled. We would be glad to arrange another time.' },
    completed: null,
    when: 'Time',
    type: 'Consultation',
    link: 'Meeting link',
    sign: 'Kind regards,\nDOOREED LLC\nip@dooreed.com',
    dear: 'Dear',
  },
  mn: {
    requested: { subject: 'Таны зөвлөгөөний хүсэлтийг хүлээн авлаа', lead: 'Хүсэлт илгээсэн танд баярлалаа. Уулзалтыг удахгүй имэйлээр баталгаажуулна.' },
    confirmed: { subject: 'DOOREED-тэй хийх зөвлөгөө баталгаажлаа', lead: 'Таны зөвлөгөөний цагийг баталгаажуулж байна.' },
    moved: { subject: 'Зөвлөгөөний цаг өөрчлөгдлөө', lead: 'Таны зөвлөгөөний шинэ цагийг анхаарна уу.' },
    cancelled: { subject: 'Зөвлөгөө цуцлагдлаа', lead: 'Таны зөвлөгөө цуцлагдлаа. Өөр цаг товлоход бид бэлэн байна.' },
    completed: null,
    when: 'Цаг',
    type: 'Зөвлөгөө',
    link: 'Уулзалтын холбоос',
    sign: 'Хүндэтгэсэн,\nDOOREED ХХК\nip@dooreed.com',
    dear: 'Эрхэм',
  },
}

function fmtTime(iso: string, tz: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale === 'mn' ? 'mn-MN' : 'en-GB', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: tz,
    }).format(new Date(iso))
  } catch {
    return new Date(iso).toISOString()
  }
}

export async function sendBookingEmails({
  req,
  booking,
  event,
}: {
  req: PayloadRequest
  booking: Booking
  event: string
}) {
  const locale = booking.locale === 'mn' ? 'mn' : 'en'
  const t = T[locale]
  const copy = (t as Record<string, unknown>)[event] as { subject: string; lead: string } | null
  if (!copy) return
  try {
    const settings = await req.payload.findGlobal({ slug: 'settings', req })
    const firmEmail = (settings?.email as string) || 'ip@dooreed.com'
    const notify = (settings?.notifyEmail as string) || firmEmail
    let typeTitle = ''
    let link = booking.meetingLink || ''
    const ct = booking.consultationType
    const ctDoc =
      ct && typeof ct === 'object'
        ? (ct as { title?: string; meetingLink?: string })
        : await req.payload.findByID({ collection: 'consultation-types', id: ct as string, locale, req }).catch(() => null)
    typeTitle = (ctDoc?.title as string) || ''
    link = link || (ctDoc?.meetingLink as string) || ''

    const clientTz = booking.clientTimezone || 'Asia/Ulaanbaatar'
    const when = `${fmtTime(booking.start, clientTz, locale)} (${clientTz})\n${fmtTime(booking.start, 'Asia/Ulaanbaatar', locale)} (Ulaanbaatar)`
    const lines = [
      `${t.dear} ${booking.name},`,
      '',
      copy.lead,
      '',
      `${t.type}: ${typeTitle}`,
      `${t.when}: ${when}`,
      link && event !== 'cancelled' && event !== 'requested' ? `${t.link}: ${link}` : '',
      '',
      t.sign,
    ].filter((l) => l !== null)
    const text = lines.join('\n')
    const attachments =
      event === 'confirmed' || event === 'moved' || event === 'cancelled'
        ? [
            {
              filename: 'consultation.ics',
              contentType: `text/calendar; method=${event === 'cancelled' ? 'CANCEL' : 'REQUEST'}`,
              content: buildICS({
                uid: `booking-${booking.id}`,
                start: new Date(booking.start),
                end: new Date(booking.end),
                summary: `DOOREED: ${typeTitle}`,
                description: link ? `${t.link}: ${link}` : typeTitle,
                location: link || undefined,
                organizerEmail: firmEmail,
                attendeeEmail: booking.email,
                method: event === 'cancelled' ? 'CANCEL' : 'REQUEST',
              }),
            },
          ]
        : undefined
    await req.payload.sendEmail({ to: booking.email, replyTo: firmEmail, subject: copy.subject, text, attachments })
    if (event === 'requested' || event === 'confirmed') {
      const admin = [
        `New appointment ${event === 'requested' ? 'request' : '(auto-confirmed)'} from the website.`,
        '',
        `Name: ${booking.name}`,
        `Company: ${booking.company || '-'}`,
        `Email: ${booking.email}`,
        `Phone: ${booking.phone || '-'}`,
        `Country: ${booking.country || '-'}`,
        `Type: ${typeTitle}`,
        `Time: ${fmtTime(booking.start, 'Asia/Ulaanbaatar', 'en')} (Ulaanbaatar)`,
        '',
        `Topic: ${booking.topic || '-'}`,
        '',
        `Open in admin: ${process.env.NEXT_PUBLIC_SERVER_URL || ''}/admin/collections/bookings/${booking.id}`,
      ].join('\n')
      await req.payload.sendEmail({ to: notify, replyTo: booking.email, subject: `Appointment ${event}: ${booking.name}`, text: admin })
    }
  } catch (err) {
    req.payload.logger.error({ err, msg: 'Booking email failed' })
  }
}
