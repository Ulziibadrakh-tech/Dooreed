import 'server-only'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import { cache } from 'react'
import { draftMode } from 'next/headers'
import type { Locale } from './site'

export const payloadClient = cache(async () => getPayload({ config }))

async function isDraft() {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

export const getPage = cache(async (slug: string, locale: Locale) => {
  const payload = await payloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    locale,
    draft,
    overrideAccess: draft,
    limit: 1,
    depth: 2,
  })
  return res.docs[0] || null
})

export const getPost = cache(async (slug: string, locale: Locale) => {
  const payload = await payloadClient()
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    locale,
    draft,
    overrideAccess: draft,
    limit: 1,
    depth: 2,
  })
  return res.docs[0] || null
})

export const listPosts = cache(
  async (locale: Locale, opts: { page?: number; limit?: number; category?: string | number; exclude?: string | number } = {}) => {
    const payload = await payloadClient()
    const and: Where[] = [{ languages: { contains: locale } }, { _status: { equals: 'published' } }]
    if (opts.category) and.push({ categories: { contains: opts.category } })
    if (opts.exclude) and.push({ id: { not_equals: opts.exclude } })
    return payload.find({
      collection: 'posts',
      where: { and },
      locale,
      sort: '-publishedAt',
      page: opts.page || 1,
      limit: opts.limit || 12,
      depth: 1,
      select: { title: true, slug: true, excerpt: true, publishedAt: true, featuredImage: true, categories: true, languages: true },
    })
  },
)

export const getCategories = cache(async (locale: Locale) => {
  const payload = await payloadClient()
  const res = await payload.find({ collection: 'categories', locale, limit: 50, sort: 'title', depth: 0 })
  return res.docs
})

export const getCategory = cache(async (slug: string, locale: Locale) => {
  const payload = await payloadClient()
  const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, locale, limit: 1, depth: 0 })
  return res.docs[0] || null
})

export const getSettings = cache(async (locale: Locale) => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'settings', locale, depth: 1 })
})

export const getNavigation = cache(async (locale: Locale) => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'navigation', locale, depth: 0 })
})

export const getConsultationTypes = cache(async (locale: Locale) => {
  const payload = await payloadClient()
  const res = await payload.find({ collection: 'consultation-types', where: { active: { equals: true } }, locale, sort: 'order', limit: 20, depth: 0 })
  return res.docs
})

export const getAvailability = cache(async () => {
  const payload = await payloadClient()
  return payload.findGlobal({ slug: 'availability', depth: 0 })
})

/** Look up an old URL in the redirects collection. Tries the raw path, decoded path and with/without trailing slash. */
export async function findRedirect(pathname: string): Promise<string | null> {
  const payload = await payloadClient()
  let decoded = pathname
  try {
    decoded = decodeURIComponent(pathname)
  } catch {}
  const variants = new Set<string>()
  for (const p of [pathname, decoded, pathname.toLowerCase(), decoded.toLowerCase()]) {
    const base = p.replace(/\/+$/, '') || '/'
    variants.add(base)
    variants.add(base === '/' ? '/' : base + '/')
  }
  const res = await payload.find({
    collection: 'redirects',
    where: { from: { in: Array.from(variants) } },
    limit: 1,
    depth: 1,
  })
  const r = res.docs[0] as
    | { to?: { type?: string; url?: string; reference?: { relationTo: string; value: { slug?: string } | string } } }
    | undefined
  if (!r?.to) return null
  if (r.to.type === 'custom' && r.to.url) return r.to.url
  const ref = r.to.reference
  if (ref && typeof ref.value === 'object' && ref.value?.slug) {
    return ref.relationTo === 'posts' ? `/ip-news-insights/${ref.value.slug}/` : ref.value.slug === 'home' ? '/' : `/${ref.value.slug}/`
  }
  return null
}
