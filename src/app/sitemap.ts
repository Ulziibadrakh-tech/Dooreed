import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { categoryPath, localePath, pagePath, postPath, SITE_URL, type Locale } from '@/lib/site'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const [pages, posts, cats] = await Promise.all([
    payload.find({ collection: 'pages', where: { _status: { equals: 'published' } }, limit: 500, depth: 0, select: { slug: true, languages: true, updatedAt: true } }),
    payload.find({ collection: 'posts', where: { _status: { equals: 'published' } }, limit: 2000, depth: 0, select: { slug: true, languages: true, updatedAt: true } }),
    payload.find({ collection: 'categories', limit: 100, depth: 0, select: { slug: true } }),
  ])
  const out: MetadataRoute.Sitemap = []
  const add = (paths: Partial<Record<Locale, string>>, lastModified?: string, priority = 0.6) => {
    const languages = Object.fromEntries(Object.entries(paths).map(([l, p]) => [l, SITE_URL + p]))
    for (const p of Object.values(paths)) {
      if (!p) continue
      out.push({ url: SITE_URL + p, lastModified, priority, alternates: Object.keys(languages).length > 1 ? { languages } : undefined })
    }
  }
  for (const p of pages.docs) {
    if (p.slug === 'ip-news-insights') continue
    const langs = (p.languages as Locale[]) || []
    add(Object.fromEntries(langs.map((l) => [l, pagePath(l, p.slug as string)])), p.updatedAt as string, p.slug === 'home' ? 1 : 0.8)
  }
  add({ en: localePath('en', 'ip-news-insights'), mn: localePath('mn', 'ip-news-insights') }, undefined, 0.7)
  for (const c of cats.docs) {
    const used = await payload.count({ collection: 'posts', where: { categories: { contains: c.id } } })
    if (used.totalDocs) add({ en: categoryPath('en', c.slug as string), mn: categoryPath('mn', c.slug as string) }, undefined, 0.5)
  }
  for (const p of posts.docs) {
    const langs = (p.languages as Locale[]) || []
    add(Object.fromEntries(langs.map((l) => [l, postPath(l, p.slug as string)])), p.updatedAt as string, 0.6)
  }
  return out
}
