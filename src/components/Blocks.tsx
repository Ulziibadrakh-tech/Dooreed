import React from 'react'
import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { t } from '@/lib/i18n'
import { getAvailability, getConsultationTypes, listPosts } from '@/lib/data'
import { localizeHref } from './href'
import { Img, type MediaDoc } from './Media'
import { RichText } from './RichText'
import { PostCard } from './PostCard'
import { ContactForm } from './ContactForm'
import { Booking } from './Booking'
import { NodeGraph } from './NodeGraph'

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
    case 'content':
      return (
        <Section label={b.heading ? num : undefined} title={b.heading}>
          <RichText data={b.body} className={b.width === 'wide' ? 'prose prose--wide' : 'prose'} />
        </Section>
      )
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
    case 'contactForm':
      return (
        <Section label={num} title={b.heading}>
          {b.intro ? <p className="lead" style={{ marginBottom: 'var(--space-m)' }}>{b.intro}</p> : null}
          <ContactForm d={d} locale={locale} />
        </Section>
      )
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

export async function Blocks({ blocks, locale }: { blocks: B[] | null | undefined; locale: Locale }) {
  if (!blocks?.length) return null
  let h1Done = false
  let n = 0
  const out: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    const numbered = !['hero', 'cta', 'latestInsights', 'profile'].includes(b.blockType) && !(b.blockType === 'content' && !b.heading)
    out.push(<Block key={b.id || i} b={b} locale={locale} index={numbered ? n++ : n} h1Done={h1Done} />)
    if (b.blockType === 'hero') h1Done = true
  }
  return <>{out}</>
}
