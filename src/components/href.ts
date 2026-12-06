import type { Locale } from '@/lib/site'

/** Prefix internal paths with /mn for Mongolian; leave external, mailto and anchors untouched. */
export function localizeHref(href: string | null | undefined, locale: Locale): string {
  if (!href) return '#'
  if (!href.startsWith('/') || href.startsWith('//')) return href
  if (locale === 'en' || href.startsWith('/mn/') || href === '/mn') return href
  return href === '/' ? '/mn/' : `/mn${href}`
}
