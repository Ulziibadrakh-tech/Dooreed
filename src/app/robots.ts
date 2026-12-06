import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.SITE_INDEXABLE === 'true'
  return {
    rules: isProd ? [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
