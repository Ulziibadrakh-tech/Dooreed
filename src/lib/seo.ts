import type { Metadata } from 'next'
import { SITE_URL, type Locale } from './site'

type SeoDoc = {
  meta?: { title?: string | null; description?: string | null; image?: unknown } | null
}

export function buildMetadata(opts: {
  locale: Locale
  path: string // current locale path, with trailing slash
  alternates: Partial<Record<Locale, string>> // only languages that exist
  title: string
  description?: string | null
  doc?: SeoDoc | null
  image?: unknown
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  noindex?: boolean
}): Metadata {
  const metaTitle = opts.doc?.meta?.title || opts.title
  const description = opts.doc?.meta?.description || opts.description || undefined
  const img = (opts.doc?.meta?.image || opts.image) as { url?: string; sizes?: { og?: { url?: string } } } | undefined
  const imgUrl = img?.sizes?.og?.url || img?.url
  const languages: Record<string, string> = {}
  for (const [l, p] of Object.entries(opts.alternates)) if (p) languages[l] = SITE_URL + p
  if (opts.alternates.en) languages['x-default'] = SITE_URL + opts.alternates.en
  else if (opts.alternates.mn) languages['x-default'] = SITE_URL + opts.alternates.mn
  return {
    title: { absolute: metaTitle },
    description,
    alternates: { canonical: SITE_URL + opts.path, languages: Object.keys(languages).length > 1 ? languages : undefined },
    openGraph: {
      title: metaTitle,
      description,
      url: SITE_URL + opts.path,
      siteName: 'DOOREED',
      locale: opts.locale === 'mn' ? 'mn_MN' : 'en_US',
      type: opts.type || 'website',
      images: imgUrl ? [{ url: imgUrl.startsWith('http') ? imgUrl : SITE_URL + imgUrl, width: 1200, height: 630 }] : [{ url: SITE_URL + '/logo-512.png', width: 512, height: 512, alt: 'DOOREED' }],
      publishedTime: opts.publishedTime,
      modifiedTime: opts.modifiedTime,
    },
    twitter: { card: imgUrl ? 'summary_large_image' : 'summary', title: metaTitle, description },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  }
}
