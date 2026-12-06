import type { Endpoint } from 'payload'
import { clientIp, rateLimited } from '../lib/rateLimit'

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

export const enquiryEndpoint: Endpoint = {
  path: '/enquiry',
  method: 'post',
  handler: async (req) => {
    if (rateLimited('enq:' + clientIp(req.headers), 5)) return json({ error: 'Too many requests' }, 429)
    const b = (await req.json?.().catch(() => null)) as Record<string, string> | null
    if (!b) return json({ error: 'Bad request' }, 400)
    if (b.website) return json({ ok: true })
    if (!b.name?.trim() || !b.message?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || ''))
      return json({ error: 'Please complete the required fields.' }, 400)
    const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : undefined)
    const doc = await req.payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        name: clip(b.name, 120)!,
        email: clip(b.email, 200)!,
        company: clip(b.company, 160),
        phone: clip(b.phone, 60),
        country: clip(b.country, 80),
        subject: clip(b.subject, 200),
        message: clip(b.message, 5000)!,
        locale: b.locale === 'mn' ? 'mn' : 'en',
        page: clip(b.page, 300),
      },
    })
    try {
      const s = await req.payload.findGlobal({ slug: 'settings' })
      const to = (s?.notifyEmail as string) || (s?.email as string) || 'ip@dooreed.com'
      await req.payload.sendEmail({
        to,
        replyTo: doc.email,
        subject: `Website enquiry: ${doc.subject || doc.name}`,
        text: `Name: ${doc.name}\nCompany: ${doc.company || '-'}\nEmail: ${doc.email}\nPhone: ${doc.phone || '-'}\nCountry: ${doc.country || '-'}\n\n${doc.message}\n\nOpen: ${process.env.NEXT_PUBLIC_SERVER_URL || ''}/admin/collections/enquiries/${doc.id}`,
      })
    } catch (err) {
      req.payload.logger.error({ err, msg: 'Enquiry email failed' })
    }
    return json({ ok: true })
  },
}
