import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale, pagePath, type Locale } from '@/lib/site'
import { getPage, getSettings } from '@/lib/data'
import { buildMetadata } from '@/lib/seo'
import { Shell } from '@/components/Shell'
import { Blocks } from '@/components/Blocks'
import { JsonLd } from '@/components/JsonLd'
import { faqSchema, founderSchema, organizationSchema } from '@/lib/schema'

export const revalidate = 3600

type P = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const locale = lang as Locale
  const page = await getPage('home', locale)
  if (!page) return {}
  const langs = (page.languages as Locale[]) || ['en']
  return buildMetadata({
    locale,
    path: pagePath(locale, 'home'),
    alternates: Object.fromEntries(langs.map((l) => [l, pagePath(l, 'home')])),
    title: page.title as string,
    doc: page as never,
  })
}

export default async function Home({ params }: P) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const page = await getPage('home', lang)
  if (!page || !((page.languages as string[]) || []).includes(lang)) notFound()
  const settings = await getSettings(lang)
  const faq = faqSchema(page.layout as never)
  return (
    <Shell locale={lang} altHref={pagePath(lang === 'en' ? 'mn' : 'en', 'home')}>
      <JsonLd data={organizationSchema(settings as never, lang)} />
      <JsonLd data={founderSchema()} />
      {faq ? <JsonLd data={faq} /> : null}
      <Blocks blocks={page.layout as never} locale={lang} motion="stack" />
    </Shell>
  )
}
