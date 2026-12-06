import type { Endpoint } from 'payload'
import crypto from 'crypto'
import { computeSlots, officeDate, type AvailabilityConfig } from '../lib/slots'
import { sendBookingEmails } from '../lib/bookingEmail'
import { clientIp, rateLimited } from '../lib/rateLimit'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

async function busyBetween(req: Parameters<Endpoint['handler']>[0], from: Date, to: Date) {
  const res = await req.payload.find({
    collection: 'bookings',
    where: {
      and: [
        { status: { in: ['requested', 'confirmed'] } },
        { start: { less_than: to.toISOString() } },
        { end: { greater_than: from.toISOString() } },
      ],
    },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
    select: { start: true, end: true },
  })
  return res.docs.map((d) => ({ start: d.start as string, end: d.end as string }))
}

export const bookingEndpoints: Endpoint[] = [
  {
    path: '/booking/slots',
    method: 'get',
    handler: async (req) => {
      const url = new URL(req.url || '', 'http://x')
      const typeId = url.searchParams.get('type')
      const from = url.searchParams.get('from') || officeDate(new Date())
      const days = Math.min(Number(url.searchParams.get('days') || 7), 31)
      if (!typeId || !/^\d{4}-\d{2}-\d{2}$/.test(from)) return json({ error: 'Bad request' }, 400)
      const type = await req.payload.findByID({ collection: 'consultation-types', id: typeId, depth: 0 }).catch(() => null)
      if (!type || !type.active) return json({ error: 'Unknown consultation type' }, 404)
      const config = (await req.payload.findGlobal({ slug: 'availability', depth: 0 })) as AvailabilityConfig
      const start = new Date(from + 'T00:00:00+08:00')
      const busy = await busyBetween(req, new Date(start.getTime() - 86400000), new Date(start.getTime() + (days + 1) * 86400000))
      const result = computeSlots({ config, durationMinutes: type.durationMinutes as number, busy, fromDate: from, days })
      return json({ days: result, enabled: config.bookingEnabled !== false })
    },
  },
  {
    path: '/booking/book',
    method: 'post',
    handler: async (req) => {
      const ip = clientIp(req.headers)
      if (rateLimited('book:' + ip, 5)) return json({ error: 'Too many requests. Please try again later.' }, 429)
      const body = (await req.json?.().catch(() => null)) as Record<string, string> | null
      if (!body) return json({ error: 'Bad request' }, 400)
      if (body.website) return json({ ok: true, status: 'requested' }) // honeypot
      const { type: typeId, start, name, email } = body
      if (!typeId || !start || !name?.trim() || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return json({ error: 'Please complete the required fields.' }, 400)
      const type = await req.payload.findByID({ collection: 'consultation-types', id: typeId, depth: 0 }).catch(() => null)
      if (!type || !type.active) return json({ error: 'Unknown consultation type' }, 404)
      const config = (await req.payload.findGlobal({ slug: 'availability', depth: 0 })) as AvailabilityConfig & { autoConfirm?: boolean }
      const startDate = new Date(start)
      if (isNaN(startDate.getTime())) return json({ error: 'Invalid time' }, 400)
      const day = officeDate(startDate)
      const busy = await busyBetween(req, new Date(startDate.getTime() - 86400000), new Date(startDate.getTime() + 2 * 86400000))
      const free = computeSlots({ config, durationMinutes: type.durationMinutes as number, busy, fromDate: day, days: 1 })
      if (!free[0]?.slots.includes(startDate.toISOString()))
        return json({ error: 'This time is no longer available. Please choose another.', code: 'taken' }, 409)
      const end = new Date(startDate.getTime() + (type.durationMinutes as number) * 60000)
      const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : undefined)
      const status = config.autoConfirm ? 'confirmed' : 'requested'
      const booking = await req.payload.create({
        collection: 'bookings',
        overrideAccess: true,
        context: { skipEmail: true },
        data: {
          status,
          start: startDate.toISOString(),
          end: end.toISOString(),
          consultationType: type.id,
          name: clip(name, 120)!,
          email: clip(email, 200)!,
          company: clip(body.company, 160),
          phone: clip(body.phone, 60),
          country: clip(body.country, 80),
          topic: clip(body.topic, 3000),
          clientTimezone: clip(body.timezone, 64),
          locale: body.locale === 'mn' ? 'mn' : 'en',
          meetingLink: (type.meetingLink as string) || undefined,
          manageToken: crypto.randomBytes(16).toString('hex'),
        },
      })
      await sendBookingEmails({ req, booking: booking as never, event: status })
      return json({ ok: true, status })
    },
  },
]
