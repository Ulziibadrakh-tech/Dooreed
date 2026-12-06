export const SITE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://dooreed.com').replace(/\/$/, '')
export const LOCALES = ['en', 'mn'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v)
export const TIMEZONE = 'Asia/Ulaanbaatar'

/** Public path for a page/post in a locale, always with trailing slash. */
export function localePath(locale: Locale, path: string): string {
  const clean = ('/' + path.replace(/^\/+|\/+$/g, '')).replace(/\/$/, '')
  const p = clean === '' ? '/' : clean + '/'
  return locale === DEFAULT_LOCALE ? p : `/mn${p === '/' ? '/' : p}`
}
export const pagePath = (locale: Locale, slug: string) => localePath(locale, slug === 'home' ? '' : slug)
export const postPath = (locale: Locale, slug: string) => localePath(locale, `ip-news-insights/${slug}`)
export const categoryPath = (locale: Locale, slug: string) => localePath(locale, `ip-news-insights/${slug}`)
