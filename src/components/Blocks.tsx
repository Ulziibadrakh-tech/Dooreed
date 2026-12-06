import React from 'react'
import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { t } from '@/lib/i18n'
import { getAvailability, getConsultationTypes, getSettings, listPosts } from '@/lib/data'
import { localizeHref } from './href'
import { Img, type MediaDoc } from './Media'
import { RichText } from './RichText'
import { PostCard } from './PostCard'
import { ContactForm } from './ContactForm'
import { Booking } from './Booking'
import { NodeGraph } from './NodeGraph'
import { ScrollFx } from './fx/ScrollFx'
import { SocialLinks } from './SocialLinks'
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, practiceIconFor } from './Icons'

/* eslint-disable @typescript-eslint/no-explicit-any */
type B = Record<string, any> & { blockType: string; id?: string }

const Btn = ({ l, locale, ghost }: { l?: { label?: string; href?: string }; locale: Locale; ghost?: boolean }) =>
  l?.label && l?.href ? (
    <Link className={`btn arrow${ghost ? ' btn--ghost' : ''}`} href={localizeHref(l.href, locale)}>
      {l.label}
    </Link>
  ) : null

function Section({ label, title, children, id }: { label?: string; title?: string; children: React.ReactNode; id?: string }) {
  return (
    <section className="section" id={id}>
      <div className="wrap grid">
        <div className="section__label">
          {label ? <span className="section__dot" data-c={(parseInt(label, 10) || 0) % 4} aria-hidden="true" /> : null}
          {label}
        </div>
        <div className="section__body">
          {title ? <h2 className="section__title">{title}</h2> : null}
          {children}
        </div>
      </div>
    </section>
  )
}

/* Long rich text with several headings folds into open/close sections. */
function textOf(n: any): string {
  if (!n) return ''
  if (typeof n.text === 'string') return n.text
  return (n.children || []).map(textOf).join(' ')
}
function foldParts(body: any) {
  const kids: any[] = body?.root?.children || []
  const isHead = (k: any) => k?.type === 'heading' && (k.tag === 'h2' || k.tag === 'h3')
  const heads = kids.filter(isHead)
  const len = kids.reduce((a, k) => a + textOf(k).length, 0)
  if (heads.length < 3 || len < 1800) return null
  const wrap = (children: any[]) => ({ ...body, root: { ...body.root, children } })
  for (const level of ['h2', 'h3']) {
    const intro: any[] = []
    const sections: { title: string; body: any }[] = []
    let cur: { title: string; kids: any[] } | null = null
    for (const k of kids) {
      if (k?.type === 'heading' && k.tag === level) {
        if (cur) sections.push({ title: cur.title, body: wrap(cur.kids) })
        cur = { title: textOf(k).trim(), kids: [] }
      } else if (cur) cur.kids.push(k)
      else intro.push(k)
    }
    if (cur) sections.push({ title: cur.title, body: wrap(cur.kids) })
    // keep the intro short: if most text sits before the first fold, try the next level
    const introLen = intro.reduce((n, k) => n + textOf(k).length, 0)
    if (sections.length >= 3 && introLen < len * 0.4) return { intro: intro.length ? wrap(intro) : null, sections }
  }
  return null
}

async function Block({ b, locale, index, h1Done }: { b: B; locale: Locale; index: number; h1Done: boolean }) {
  const d = t(locale)
  const num = String(index + 1).padStart(2, '0')
  switch (b.blockType) {
    case 'hero': {
      const H = h1Done ? 'h2' : 'h1'
      return (
        <section className={`hero${b.variant === 'compact' ? ' hero--compact' : ''}`}>
          <div className="wrap grid">
            {b.eyebrow ? <p className="hero__eyebrow">{b.eyebrow}</p> : null}
            <H className="hero__title reveal">{b.heading}</H>
            {b.intro ? <p className="hero__intro lead">{b.intro}</p> : null}
            {b.primary?.label || b.secondary?.label ? (
              <div className="hero__actions">
                <Btn l={b.primary} locale={locale} />
                <Btn l={b.secondary} locale={locale} ghost />
              </div>
            ) : null}
            {b.image && typeof b.image === 'object' ? (
              <div className="hero__media">
                <Img media={b.image as MediaDoc} priority sizes="100vw" />
              </div>
            ) : b.variant !== 'compact' ? (
              <div className="hero__graph">
                <NodeGraph seed={locale === 'mn' ? 11 : 7} />
              </div>
            ) : (
              <div className="hero__mini">
                <NodeGraph seed={[...String(b.heading || '')].reduce((a, ch) => a + ch.charCodeAt(0), 0)} width={420} height={320} chains={2} length={5} />
              </div>
            )}
          </div>
        </section>
      )
    }
    case 'practiceGrid':
      return (
        <Section label={num} title={b.heading}>
          {b.intro ? <p className="lead" style={{ marginBottom: 'var(--space-m)' }}>{b.intro}</p> : null}
          <ol className="numgrid">
            {(b.items || []).map((it: any, i: number) => {
              const inner = (
                <>
                  {(() => {
                    const Ico = practiceIconFor(it)
                    return Ico ? <span className="numgrid__icon"><Ico size={40} /></span> : null
                  })()}
                  <span className="numgrid__n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{it.title}</h3>
                  {it.text ? <p>{it.text}</p> : null}
                </>
              )
              return <li key={it.id || i}>{it.href ? <Link href={localizeHref(it.href, locale)}>{inner}</Link> : inner}</li>
            })}
          </ol>
        </Section>
      )
    case 'facts':
      return (
        <Section label={num} title={b.heading}>
          {b.intro ? <p className="lead">{b.intro}</p> : null}
          <div className="facts">
            {(b.items || []).map((it: any, i: number) => (
              <div key={it.id || i}>
                <strong>{it.value}</strong>
                <span>{it.label}</span>
              </div>
            ))}
          </div>
        </Section>
      )
    case 'profile':
      return (
        <section className="section">
          <div className="wrap">
            {b.heading ? <p className="section__label" style={{ marginBottom: 'var(--space-m)' }}>{b.heading}</p> : null}
            <div className="profile">
              <div className="profile__img">{b.image ? <Img media={b.image} sizes="(max-width: 900px) 420px, 33vw" /> : null}</div>
              <div className="profile__text">
                <h2 className="profile__name">{b.name}</h2>
                {b.role ? <p className="profile__role">{b.role}</p> : null}
                <RichText data={b.bio} />
                <div style={{ marginTop: 'var(--space-m)' }}>
                  <Btn l={b.link} locale={locale} ghost />
                </div>
              </div>
            </div>
          </div>
        </section>
      )
    case 'content': {
      const cls = b.width === 'wide' ? 'prose prose--wide' : 'prose'
      const parts = foldParts(b.body)
      return (
        <Section label={b.heading ? num : undefined} title={b.heading}>
          {parts ? (
            <>
              {parts.intro ? <RichText data={parts.intro} className={cls} /> : null}
              <div className="fold">
                {parts.sections.map((s, i) => (
                  <details key={i} open={i === 0}>
                    <summary>
                      <span className="fold__n" aria-hidden="true" />
                      <span className="fold__t">{s.title}</span>
                    </summary>
                    <div className="fold__body">
                      <RichText data={s.body} className={cls} />
                    </div>
                  </details>
                ))}
              </div>
            </>
          ) : (
            <RichText data={b.body} className={cls} />
          )}
        </Section>
      )
    }
    case 'steps':
      return (
        <Section label={num} title={b.heading}>
          {b.intro ? <p className="lead" style={{ marginBottom: 'var(--space-m)' }}>{b.intro}</p> : null}
          <ol className="steps">
            {(b.steps || []).map((s: any, i: number) => (
              <li key={s.id || i}>
                <h3>{s.title}</h3>
                {s.text ? <p>{s.text}</p> : null}
              </li>
            ))}
          </ol>
        </Section>
      )
    case 'faq':
      return (
        <Section label={num} title={b.heading}>
          <div className="faq">
            {(b.items || []).map((q: any, i: number) => (
              <details key={q.id || i}>
                <summary>{q.question}</summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </Section>
      )
    case 'latestInsights': {
      const cat = b.category && typeof b.category === 'object' ? b.category.id : b.category
      const posts = await listPosts(locale, { limit: b.count || 3, category: cat || undefined })
      if (!posts.docs.length) return null
      return (
        <section className="section">
          <div className="wrap">
            <div className="grid" style={{ marginBottom: 'var(--space-m)', alignItems: 'end' }}>
              <h2 className="section__title" style={{ gridColumn: '1 / span 8', marginBottom: 0 }}>{b.heading || d.latest}</h2>
              <div style={{ gridColumn: '9 / span 4', textAlign: 'right' }}>
                <Link href={localizeHref('/ip-news-insights/', locale)} className="arrow" style={{ textDecoration: 'none' }}>
                  {d.allInsights}{' '}
                </Link>
              </div>
            </div>
            <div className="cards">
              {posts.docs.map((p) => (
                <PostCard key={p.id} post={p as never} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )
    }
    case 'cta':
      return (
        <section className="cta">
          <NodeGraph className="cta__graph" seed={23} width={640} height={420} chains={3} length={6} stroke="#8e8c86" />
          <div className="wrap grid">
            <h2>{b.heading}</h2>
            {b.text ? <p>{b.text}</p> : null}
            <div className="actions">
              <Btn l={b.primary} locale={locale} />
              <Btn l={b.secondary} locale={locale} ghost />
            </div>
          </div>
        </section>
      )
    case 'contactForm': {
      const s = await getSettings(locale)
      const mn = locale === 'mn'
      return (
        <Section label={num} title={b.heading}>
          {b.intro ? <p className="lead" style={{ marginBottom: 'var(--space-m)' }}>{b.intro}</p> : null}
          <div className="contact">
            <div className="contact__form">
              <ContactForm d={d} locale={locale} />
            </div>
            <aside className="contact__info" aria-label={mn ? 'Холбоо барих мэдээлэл' : 'Contact details'}>
              <ul className="contact__list">
                {s?.email ? (
                  <li><MailIcon /><div><span>{mn ? 'И-мэйл' : 'Email'}</span><a href={`mailto:${s.email}`}>{s.email}</a></div></li>
                ) : null}
                {s?.phone ? (
                  <li><PhoneIcon /><div><span>{mn ? 'Утас' : 'Phone'}</span><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></div></li>
                ) : null}
                {s?.address ? (
                  <li><PinIcon /><div><span>{mn ? 'Хаяг' : 'Office'}</span>{s.mapUrl ? <a href={s.mapUrl} target="_blank" rel="noopener" style={{ whiteSpace: 'pre-line' }}>{s.address}</a> : <address style={{ whiteSpace: 'pre-line', fontStyle: 'normal' }}>{s.address}</address>}</div></li>
                ) : null}
                {s?.officeHours ? (
                  <li><ClockIcon /><div><span>{mn ? 'Ажлын цаг' : 'Office hours'}</span>{s.officeHours}</div></li>
                ) : null}
              </ul>
              <p className="contact__follow">{mn ? 'Биднийг дагаарай' : 'Follow DOOREED'}</p>
              <SocialLinks s={s} labels />
            </aside>
          </div>
        </Section>
      )
    }
    case 'booking': {
      const [types, av] = await Promise.all([getConsultationTypes(locale), getAvailability()])
      return (
        <Section label={num} title={b.heading} id="book">
          {b.intro ? <p className="lead" style={{ marginBottom: 'var(--space-m)' }}>{b.intro}</p> : null}
          <Booking
            d={d}
            locale={locale}
            enabled={av?.bookingEnabled !== false && types.length > 0}
            types={types.map((x) => ({
              id: x.id,
              title: x.title as string,
              description: x.description as string | null,
              durationMinutes: x.durationMinutes as number,
              mode: x.mode as string,
              price: x.price as string | null,
            }))}
          />
        </Section>
      )
    }
    default:
      return null
  }
}

export async function Blocks({ blocks, locale, motion = 'flow' }: { blocks: B[] | null | undefined; locale: Locale; motion?: 'stack' | 'flow' }) {
  if (!blocks?.length) return null
  let h1Done = false
  let n = 0
  const out: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    const numbered = !['hero', 'cta', 'latestInsights', 'profile'].includes(b.blockType) && !(b.blockType === 'content' && !b.heading)
    out.push(
      <div key={b.id || i} className={`stack__card stack__card--${b.blockType}`}>
        <Block b={b} locale={locale} index={numbered ? n++ : n} h1Done={h1Done} />
      </div>,
    )
    if (b.blockType === 'hero') h1Done = true
  }
  return (
    <div className={`stack stack--${motion === 'stack' ? '3d' : 'flow'}`}>
      {out}
      <ScrollFx mode={motion} />
    </div>
  )
}
