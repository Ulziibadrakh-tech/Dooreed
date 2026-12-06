import React from 'react'
import type { Payload } from 'payload'

type Props = { payload: Payload; user?: { name?: string } | null }

const card: React.CSSProperties = {
  background: 'var(--theme-elevation-0)',
  border: '1px solid var(--theme-elevation-100)',
  borderRadius: 16,
  padding: '20px 22px',
  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
}
const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ulaanbaatar' }).format(new Date(iso))

export async function Welcome({ payload, user }: Props) {
  const now = new Date().toISOString()
  const [bookings, enquiries, posts, pages] = await Promise.all([
    payload.find({ collection: 'bookings', where: { and: [{ start: { greater_than: now } }, { status: { in: ['requested', 'confirmed'] } }] }, sort: 'start', limit: 5, depth: 1 }),
    payload.find({ collection: 'enquiries', where: { status: { equals: 'new' } }, sort: '-createdAt', limit: 5, depth: 0 }),
    payload.find({ collection: 'posts', limit: 200, depth: 0, select: { title: true, languages: true } }),
    payload.find({ collection: 'pages', limit: 200, depth: 0, select: { title: true, languages: true } }),
  ])
  const missing = [...pages.docs.map((d) => ({ ...d, c: 'pages' })), ...posts.docs.map((d) => ({ ...d, c: 'posts' }))].filter(
    (d) => !((d.languages as string[]) || []).includes('mn') || !((d.languages as string[]) || []).includes('en'),
  )
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', timeZone: 'Asia/Ulaanbaatar' }).format(new Date()))
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div style={{ marginBottom: 36 }}>
      <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 6px' }}>
        {greet}{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.
      </h1>
      <p style={{ color: 'var(--theme-elevation-500)', margin: '0 0 24px', fontSize: 15 }}>Here is what needs your attention today.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        <div style={card}>
          <div style={{ fontSize: 13, color: 'var(--theme-elevation-500)', fontWeight: 600 }}>Upcoming appointments</div>
          <div style={{ fontSize: 32, fontWeight: 700, margin: '4px 0 10px' }}>{bookings.totalDocs}</div>
          {bookings.docs.map((b) => (
            <a key={b.id} href={`/admin/collections/bookings/${b.id}`} style={{ display: 'block', fontSize: 14, padding: '6px 0', borderTop: '1px solid var(--theme-elevation-50)', textDecoration: 'none' }}>
              {fmt(b.start as string)} · {b.name as string}
              {b.status === 'requested' ? <span style={{ color: '#c2410c', marginLeft: 6 }}>needs confirming</span> : null}
            </a>
          ))}
          <a href="/admin/collections/bookings" style={{ fontSize: 14, fontWeight: 600 }}>All appointments →</a>
        </div>
        <div style={card}>
          <div style={{ fontSize: 13, color: 'var(--theme-elevation-500)', fontWeight: 600 }}>New enquiries</div>
          <div style={{ fontSize: 32, fontWeight: 700, margin: '4px 0 10px' }}>{enquiries.totalDocs}</div>
          {enquiries.docs.map((e) => (
            <a key={e.id} href={`/admin/collections/enquiries/${e.id}`} style={{ display: 'block', fontSize: 14, padding: '6px 0', borderTop: '1px solid var(--theme-elevation-50)', textDecoration: 'none' }}>
              {e.name as string}{e.subject ? ` · ${e.subject}` : ''}
            </a>
          ))}
          <a href="/admin/collections/enquiries" style={{ fontSize: 14, fontWeight: 600 }}>Open inbox →</a>
        </div>
        <div style={card}>
          <div style={{ fontSize: 13, color: 'var(--theme-elevation-500)', fontWeight: 600 }}>Missing translations</div>
          <div style={{ fontSize: 32, fontWeight: 700, margin: '4px 0 10px' }}>{missing.length}</div>
          {missing.slice(0, 5).map((d) => (
            <a key={`${d.c}-${d.id}`} href={`/admin/collections/${d.c}/${d.id}`} style={{ display: 'block', fontSize: 14, padding: '6px 0', borderTop: '1px solid var(--theme-elevation-50)', textDecoration: 'none' }}>
              {d.title as string} <span style={{ color: 'var(--theme-elevation-500)' }}>· {((d.languages as string[]) || []).includes('mn') ? 'English missing' : 'Mongolian missing'}</span>
            </a>
          ))}
          <a href="/admin/collections/posts" style={{ fontSize: 14, fontWeight: 600 }}>All articles →</a>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
        {[
          ['New article', '/admin/collections/posts/create'],
          ['Edit home page', '/admin/collections/pages?where[slug][equals]=home'],
          ['Upload files', '/admin/collections/media/create'],
          ['Booking hours', '/admin/globals/availability'],
          ['View website', '/'],
        ].map(([l, h]) => (
          <a key={h} href={h} className="dr-pill">{l}</a>
        ))}
      </div>
    </div>
  )
}
