import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { categoryPath, isLocale, localePath, type Locale } from '@/lib/site'
import { getCategories, getPage, listPosts } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { Shell } from '@/components/Shell'
import { PostCard } from '@/components/PostCard'
import { t } from '@/lib/i18n'

export const revalidate = 3600
type P = { params: Promise<{ lang: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params, searchParams }: P): Promise<Metadata> {
  const { lang } = await params
  const { page } = await searchParams
  const locale = lang as Locale
  const doc = await getPage('ip-news-insights', locale)
  const n = Number(page || 1)
  const base = localePath(locale, 'ip-news-insights')
  return buildMetadata({
    locale,
    path: n > 1 ? `${base}?page=${n}` : base,
    alternates: { en: '/ip-news-insights/', mn: '/mn/ip-news-insights/' },
    title: (doc?.meta as { title?: string })?.title || (locale === 'mn' ? 'Оюуны өмчийн мэдээ, нийтлэл | DOOREED' : 'Intellectual Property News & Insights | DOOREED'),
    description: (doc?.meta as { description?: string })?.description,
    doc: doc as never,
  })
}

export function InsightsHeader({ locale, title, intro }: { locale: Locale; title: string; intro?: string | null }) {
  return (
    <section className="hero hero--compact">
      <div className="wrap grid">
        <p className="hero__eyebrow">{t(locale).insights}</p>
        <h1 className="hero__title">{title}</h1>
        {intro ? <p className="hero__intro lead">{intro}</p> : null}
      </div>
    </section>
  )
}

export async function Filters({ locale, active }: { locale: Locale; active?: string }) {
  const cats = await getCategories(locale)
  const d = t(locale)
  return (
    <nav className="filters" aria-label={d.categories}>
      <Link href={localePath(locale, 'ip-news-insights')} aria-current={!active ? 'page' : undefined}>{d.all}</Link>
      {cats.map((c) => (
        <Link key={c.id} href={categoryPath(locale, c.slug as string)} aria-current={active === c.slug ? 'page' : undefined}>{c.title as string}</Link>
      ))}
    </nav>
  )
}

export function Pager({ locale, base, page, totalPages }: { locale: Locale; base: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null
  const d = t(locale)
  return (
    <nav className="pager" aria-label={d.page}>
      {page > 1 ? <Link href={page === 2 ? base : `${base}?page=${page - 1}`} rel="prev">← {d.prev}</Link> : <span />}
      <span>{d.page} {page} / {totalPages}</span>
      {page < totalPages ? <Link href={`${base}?page=${page + 1}`} rel="next">{d.next} →</Link> : <span />}
    </nav>
  )
}

export default async function Insights({ params, searchParams }: P) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const page = Math.max(1, Number((await searchParams).page || 1))
  const [doc, posts] = await Promise.all([getPage('ip-news-insights', lang), listPosts(lang, { page, limit: 12 })])
  const hero = ((doc?.layout as { blockType: string; heading?: string; intro?: string }[]) || []).find((b) => b.blockType === 'hero')
  const base = localePath(lang, 'ip-news-insights')
  return (
    <Shell locale={lang} altHref={localePath(lang === 'en' ? 'mn' : 'en', 'ip-news-insights')}>
      <InsightsHeader locale={lang} title={hero?.heading || (doc?.title as string) || t(lang).insights} intro={hero?.intro} />
      <section className="section">
        <div className="wrap">
          <Filters locale={lang} />
          <div className="cards">
            {posts.docs.map((p) => <PostCard key={p.id} post={p as never} locale={lang} headingLevel={2} />)}
          </div>
          <Pager locale={lang} base={base} page={page} totalPages={posts.totalPages} />
        </div>
      </section>
    </Shell>
  )
}
