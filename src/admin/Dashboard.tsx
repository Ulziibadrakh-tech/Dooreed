import React from 'react'
import type { Payload } from 'payload'
import { Gutter } from '@payloadcms/ui'
import {
  ArticleIcon,
  ArrowsIcon,
  CalendarIcon,
  ClockIcon,
  GlobeIcon,
  ImageIcon,
  InboxIcon,
  MenuIcon,
  PageIcon,
  SettingsIcon,
  TagIcon,
  UsersIcon,
} from '@/components/Icons'

type Props = { payload: Payload; user?: { name?: string; role?: string } | null }

const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ulaanbaatar' }).format(new Date(iso))

type Tile = { href: string; title: string; mn: string; text: string; I: (p: { size?: number }) => React.ReactNode; tint: string; count?: number | string }

function Tiles({ items }: { items: Tile[] }) {
  return (
    <div className="dd-tiles">
      {items.map((t) => (
        <a key={t.href} href={t.href} className="dd-tile">
          <span className="dd-tile__icon" style={{ background: t.tint }}>
            <t.I size={30} />
          </span>
          <span className="dd-tile__body">
            <span className="dd-tile__title">
              {t.title}
              {t.count !== undefined ? <span className="dd-badge">{t.count}</span> : null}
            </span>
            <span className="dd-tile__mn">{t.mn}</span>
            <span className="dd-tile__text">{t.text}</span>
          </span>
          <span className="dd-tile__chev" aria-hidden="true">›</span>
        </a>
      ))}
    </div>
  )
}

export async function Dashboard({ payload, user }: Props) {
  const now = new Date().toISOString()
  const [bookings, requested, enquiries, posts, pages, media, drafts] = await Promise.all([
    payload.find({ collection: 'bookings', where: { and: [{ start: { greater_than: now } }, { status: { in: ['requested', 'confirmed'] } }] }, sort: 'start', limit: 4, depth: 0 }),
    payload.count({ collection: 'bookings', where: { and: [{ start: { greater_than: now } }, { status: { equals: 'requested' } }] } }),
    payload.find({ collection: 'enquiries', where: { status: { equals: 'new' } }, sort: '-createdAt', limit: 4, depth: 0 }),
    payload.find({ collection: 'posts', limit: 300, depth: 0, select: { title: true, languages: true } }),
    payload.find({ collection: 'pages', limit: 300, depth: 0, select: { title: true, languages: true } }),
    payload.count({ collection: 'media' }),
    payload.count({ collection: 'posts', where: { _status: { equals: 'draft' } } }),
  ])
  const missing = [...pages.docs.map((d) => ({ ...d, c: 'pages' })), ...posts.docs.map((d) => ({ ...d, c: 'posts' }))].filter((d) => {
    const l = (d.languages as string[]) || []
    return !l.includes('mn') || !l.includes('en')
  })
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Ulaanbaatar' }).format(new Date()))
  const greet = hour < 12 ? ['Good morning', 'Өглөөний мэнд'] : hour < 18 ? ['Good afternoon', 'Өдрийн мэнд'] : ['Good evening', 'Оройн мэнд']
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Ulaanbaatar' }).format(new Date())
  const first = user?.name ? user.name.split(' ')[0] : ''
  const isOwner = user?.role === 'owner'

  return (
    <Gutter className="dd">
      <header className="dd-head">
        <div>
          <p className="dd-date">{today}</p>
          <h1 className="dd-title">
            {greet[0]}{first ? `, ${first}` : ''}.
          </h1>
          <p className="dd-sub">{greet[1]}! What would you like to do today? · Өнөөдөр юу хийх вэ?</p>
        </div>
        <div className="dd-actions">
          <a className="dd-btn dd-btn--ghost" href="/" target="_blank" rel="noopener">View website ↗</a>
          <a className="dd-btn" href="/admin/collections/posts/create">+ New article</a>
        </div>
      </header>

      <section className="dd-stats">
        <a className="dd-stat" href="/admin/collections/bookings">
          <span className="dd-stat__label"><CalendarIcon size={22} /> Upcoming appointments</span>
          <span className="dd-stat__n">{bookings.totalDocs}</span>
          {requested.totalDocs ? <span className="dd-stat__warn">{requested.totalDocs} waiting for you to confirm</span> : <span className="dd-stat__ok">Nothing to confirm</span>}
          <ul>
            {bookings.docs.map((b) => (
              <li key={b.id}>{fmt(b.start as string)} · {b.name as string}</li>
            ))}
          </ul>
        </a>
        <a className="dd-stat" href="/admin/collections/enquiries">
          <span className="dd-stat__label"><InboxIcon size={22} /> New messages</span>
          <span className="dd-stat__n">{enquiries.totalDocs}</span>
          {enquiries.totalDocs ? <span className="dd-stat__warn">Unread messages</span> : <span className="dd-stat__ok">Inbox is clear</span>}
          <ul>
            {enquiries.docs.map((e) => (
              <li key={e.id}>{e.name as string}{e.subject ? ` · ${e.subject}` : ''}</li>
            ))}
          </ul>
        </a>
        <a className="dd-stat" href={missing[0] ? `/admin/collections/${missing[0].c}/${missing[0].id}` : '/admin/collections/posts'}>
          <span className="dd-stat__label"><GlobeIcon size={22} /> Missing a translation</span>
          <span className="dd-stat__n">{missing.length}</span>
          <span className="dd-stat__ok">Pages or articles in one language only</span>
          <ul>
            {missing.slice(0, 4).map((d) => (
              <li key={`${d.c}-${d.id}`}>{d.title as string} · {((d.languages as string[]) || []).includes('mn') ? 'needs English' : 'needs Монгол'}</li>
            ))}
          </ul>
        </a>
      </section>

      <h2 className="dd-h2">Edit the website <span>Вэбсайт засах</span></h2>
      <Tiles
        items={[
          { href: '/admin/collections/pages', title: 'Pages', mn: 'Хуудсууд', text: 'Home, services, about and contact pages.', I: PageIcon, tint: '#fff1ea', count: pages.totalDocs },
          { href: '/admin/collections/posts', title: 'Articles', mn: 'Нийтлэл', text: drafts.totalDocs ? `Write news and insights. ${drafts.totalDocs} draft(s) waiting.` : 'Write news and insights.', I: ArticleIcon, tint: '#fdf6dc', count: posts.totalDocs },
          { href: '/admin/collections/media', title: 'Images & files', mn: 'Зураг, файл', text: 'Upload photos, posters and PDFs.', I: ImageIcon, tint: '#eef0fb', count: media.totalDocs },
          { href: '/admin/globals/navigation', title: 'Menus', mn: 'Цэс', text: 'The top menu and footer links.', I: MenuIcon, tint: '#fbeeee' },
        ]}
      />

      <h2 className="dd-h2">Appointments <span>Цаг захиалга</span></h2>
      <Tiles
        items={[
          { href: '/admin/collections/bookings', title: 'Appointments', mn: 'Захиалсан цагууд', text: 'Confirm, move or cancel. The client is emailed.', I: CalendarIcon, tint: '#fdf6dc', count: bookings.totalDocs },
          { href: '/admin/collections/enquiries', title: 'Messages', mn: 'Ирсэн захидал', text: 'Messages from the contact form.', I: InboxIcon, tint: '#fff1ea', count: enquiries.totalDocs },
          { href: '/admin/globals/availability', title: 'Booking hours', mn: 'Ажлын цаг', text: 'Weekly hours, holidays and days off.', I: ClockIcon, tint: '#eef0fb' },
          { href: '/admin/collections/consultation-types', title: 'Consultation types', mn: 'Зөвлөгөөний төрөл', text: 'Length, price and video, phone or office.', I: TagIcon, tint: '#fbeeee' },
        ]}
      />

      <h2 className="dd-h2">Firm & settings <span>Тохиргоо</span></h2>
      <Tiles
        items={[
          { href: '/admin/globals/settings', title: 'Firm details & social media', mn: 'Компанийн мэдээлэл', text: 'Email, phone, address, LinkedIn, Instagram, Facebook.', I: SettingsIcon, tint: '#fdf6dc' },
          ...(isOwner ? [{ href: '/admin/collections/users', title: 'Users', mn: 'Хэрэглэгчид', text: 'Who can sign in, and what they may do.', I: UsersIcon, tint: '#eef0fb' }] : []),
          { href: '/admin/collections/redirects', title: 'Redirects', mn: 'Хуучин хаягууд', text: 'Old web addresses that forward to new pages.', I: ArrowsIcon, tint: '#fbeeee' },
        ]}
      />

      <section className="dd-help">
        <h2 className="dd-h2" style={{ marginTop: 0 }}>How editing works <span>Хэрхэн засах вэ</span></h2>
        <ol>
          <li><b>Open</b> a page or article from the tiles above. <i>Хуудас эсвэл нийтлэлээ нээнэ.</i></li>
          <li><b>Choose the language</b> with the <b>English / Монгол</b> menu at the top of the editor. Each language is edited separately. <i>Дээд талын хэлний цэснээс Монгол хэлийг сонгоно.</i></li>
          <li><b>Save draft</b> as often as you like. Use <b>Live preview</b> to see the page before it goes public. <i>Ноорог хадгалж, урьдчилан харна.</i></li>
          <li><b>Publish</b> when ready. The website updates within a minute. <i>Нийтлэх товч дарахад вэбсайт шинэчлэгдэнэ.</i></li>
        </ol>
      </section>
    </Gutter>
  )
}
