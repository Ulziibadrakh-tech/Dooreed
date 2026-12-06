import React from 'react'
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { isLocale, LOCALES, pagePath, type Locale } from '@/lib/site'
import { findRedirect, getPage, payloadClient } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { Shell } from '@/components/Shell'
import { Blocks } from '@/components/Blocks'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbSchema, faqSchema, founderSchema } from '@/lib/schema'
import { t } from '@/lib/i18n'

export const revalidate = 3600

type P = { params: Promise<{ lang: string; path: string[] }> }

export async function generateStaticParams() {
  // An empty or unreachable database must not fail the build: pages then render on first visit.
  try {
    const payload = await payloadClient()
    const res = await payload.find({ collection: 'pages', where: { _status: { equals: 'published' } }, limit: 500, depth: 0, select: { slug: true, languages: true } })
    return res.docs.flatMap((p) =>
      p.slug === 'home' ? [] : ((p.languages as Locale[]) || ['en']).filter((l) => LOCALES.includes(l)).map((lang) => ({ lang, path: [p.slug as string] })),
    )
  } catch (e) {
    console.warn('generateStaticParams: no content yet', (e as Error).message)
    return []
  }
}

async function resolve(lang: string, path: string[]) {
  if (!isLocale(lang) || path.length !== 1) return null
  const page = await getPage(decodeURIComponent(path[0]), lang)
  if (!page || page.slug === 'home') return null
  return page
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, path } = await params
  const page = await resolve(lang, path)
  if (!page) return {}
  const locale = lang as Locale
  const langs = (page.languages as Locale[]) || ['en']
  const hero = ((page.layout as { blockType: string; intro?: string }[]) || []).find((b) => b.blockType === 'hero')
  return buildMetadata({
    locale,
    path: pagePath(locale, page.slug as string),
    alternates: Object.fromEntries(langs.map((l) => [l, pagePath(l, page.slug as string)])),
    title: `${page.title} | DOOREED`,
    description: hero?.intro,
    doc: page as never,
  })
}

export default async function Page({ params }: P) {
  const { lang, path } = await params
  if (!isLocale(lang)) notFound()
  const page = await resolve(lang, path)
  const langs = (page?.languages as Locale[]) || []
  if (!page || !langs.includes(lang)) {
    if (page && !langs.includes(lang) && langs.length) permanentRedirect(pagePath(langs[0], page.slug as string))
    const original = '/' + (lang === 'mn' ? 'mn/' : '') + path.join('/') + '/'
    const to = (await findRedirect(original)) || (lang === 'en' ? null : await findRedirect('/' + path.join('/') + '/'))
    if (to) permanentRedirect(to)
    notFound()
  }
  const other: Locale = lang === 'en' ? 'mn' : 'en'
  const altHref = langs.includes(other) ? pagePath(other, page.slug as string) : pagePath(other, 'home')
  const faq = faqSchema(page.layout as never)
  return (
    <Shell locale={lang} altHref={altHref}>
      <JsonLd data={breadcrumbSchema([{ name: t(lang).home, path: pagePath(lang, 'home') }, { name: page.title as string, path: pagePath(lang, page.slug as string) }])} />
      {page.slug === 'about-dooreed' ? <JsonLd data={founderSchema()} /> : null}
      {faq ? <JsonLd data={faq} /> : null}
      <Blocks blocks={page.layout as never} locale={lang} />
    </Shell>
  )
}
